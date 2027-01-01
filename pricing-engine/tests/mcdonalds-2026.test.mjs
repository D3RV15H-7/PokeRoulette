import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {reviewedGapPriceRows} from '../scripts/reviewed-gap-price-rows.mjs';
import {applyCatalogueGapPrices} from '../scripts/thirtieth-variant-prices.mjs';
import {applyRollingMarketPolicy} from '../scripts/rolling-market-policy.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const between=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const c=vm.createContext({normalizeCardNumber:x=>String(x||'').split('/')[0].replace(/^0+(?=\d)/,''),normalizePokemonCardName:x=>String(x||'').toLowerCase().trim(),
  normaliseNamedPrinting:p=>({...p,subtype:'',size:'standard',stamp:[]}),isRemovedMcDonalds2013Set:()=>false,ensureSupplementalPromoSets:sets=>sets});
vm.runInContext(between('const MCDONALDS_CATALOGUE','// Checked English standalone promo releases')+between('function getMcDonalds2026Variant','function getNamedCardVariantDefinitions'),c);
const cards=c.getMcDonaldsCatalogueCards('mcd26');
const specs=reviewedGapPriceRows.filter(r=>r.set==='mcd26');
const holo=new Set([2,3,4,5,6,8,12]);
test('M26 has 15 single English base printings, correct collector numbers and exact artwork',()=>{
 assert.equal(cards.length,15);
 for(let i=0;i<15;i++){
  const card=cards[i], spec=specs[i], number=i+1;
  assert.equal(card.id,'mcd26-'+number);assert.equal(card.printedNumber,String(number).padStart(3,'0')+'/015');
  assert.equal(card.name,spec.name);assert.equal(card.language,'en');assert.ok(card.artist);
  assert.equal(card.variants.baseFinish,holo.has(number)?'holo':'normal');assert.equal(card.variants.reverseHolo,false);
  assert.equal(card.images.large,`https://tcgplayer-cdn.tcgplayer.com/product/${spec.productId}_in_1000x1000.jpg`);
  const options=c.getMcDonalds2026Variant(card);assert.equal(options.length,1);assert.equal(options[0].key,'standard');assert.equal(options[0].label,holo.has(number)?'Confetti Holo':'Standard');
  assert.equal(options[0].printing.type,spec.printing.type);assert.equal(options[0].printing.foil,spec.printing.foil);assert.equal(c.getMcDonalds2026Variant({...card,language:'ja'}),null);
 }
 assert.equal(new Set(cards.map(x=>x.corpusImage)).size,15);
 assert.equal(c.getMcDonalds2026Variant({...cards[3],name:'Pichu'}),null);
 assert.equal(c.getMcDonalds2026Variant({id:'mcd24-4',name:'Pikachu',number:'4'}),null);
});
test('old cached set list and future provider duplicate produce one canonical M26 set',()=>{
 const result=c.ensureMcDonaldsSets([{id:'mcd26',name:"McDonald's Collection 2026",total:15},{id:'new-id',name:"McDonald's Collection 2026",total:15}]);
 const m26=result.filter(x=>x.name==="McDonald's Collection 2026");assert.equal(m26.length,1);assert.equal(m26[0].id,'mcd26');assert.equal(m26[0].total,15);
 assert.match(m26[0].logo,/cardcorpus/);assert.match(m26[0].symbol,/mcdonald-s-collection-2026/);
});
test('all exact daily price mappings use AVG30 first and correct TCGplayer fallback',()=>{
 const now='2027-01-01T09:00:00Z',snapshot={sets:{mcd26:{name:"McDonald's Collection 2026"}},cards:{}};
 const updated=now, direct={updated,catalogue:new Map(),guide:new Map()}, feed={24938:{updated,products:[],prices:[]}};
 for(const s of specs){
  const [id,expansion,name]=s.cm;
  direct.catalogue.set(id,{idProduct:id,idExpansion:expansion,name});
  direct.guide.set(id,{idProduct:id,avg30:1.25,avg7:1.10,trend:1.05,low:0.80});
  feed[24938].products.push({productId:s.productId,categoryId:3,groupId:24938,name:s.title,extendedData:[{name:'Number',value:s.printed}]});
  feed[24938].prices.push({productId:s.productId,subTypeName:s.bucket,marketPrice:1.80});
 }
 applyCatalogueGapPrices(snapshot,null,feed,direct,now);applyRollingMarketPolicy(snapshot,null,direct,now);
 assert.equal(Object.keys(snapshot.cards).length,15);
 for(const s of specs){
  const rec=snapshot.cards[s.id];assert.equal(rec.quote.productId,s.cm[0]);assert.equal(rec.quote.source,'Cardmarket 30-day avg');assert.equal(rec.quote.amount,1.25);
  assert.equal(rec.printingQuotes.length,1);assert.deepEqual(rec.printingQuotes[0].printing,s.printing);
 }
 const fallback={sets:snapshot.sets,cards:{}};
 applyCatalogueGapPrices(fallback,null,feed,null,now);
 for(const s of specs){assert.equal(fallback.cards[s.id].quote.productId,s.productId);assert.equal(fallback.cards[s.id].quote.finishBucket,s.bucket);}
 const wrong={sets:snapshot.sets,cards:{}};direct.catalogue.get(specs[0].cm[0]).idExpansion=999;
 applyCatalogueGapPrices(wrong,null,{},direct,now);assert.equal(wrong.cards[specs[0].id],undefined);
});
