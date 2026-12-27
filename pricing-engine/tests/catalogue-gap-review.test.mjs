import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {reviewedGapPriceRows} from '../scripts/reviewed-gap-price-rows.mjs';
import {applyCatalogueGapPrices,applyCatalogueSeasonalAliases} from '../scripts/thirtieth-variant-prices.mjs';
const now='2026-12-27T12:39:00Z';
const mkSpec=(id,foil)=>reviewedGapPriceRows.find(s=>s.id===id&&s.printing.foil===foil);
const makeRecord=s=>({name:s.name,setId:s.set,number:s.number,baseFinish:'normal',quote:{amount:.06,currency:'EUR'},printingQuotes:[],printingQuotesVersion:252});
const cm=(s,price=.85)=>({catalogue:new Map([[s.cm[0],{idProduct:s.cm[0],idExpansion:s.cm[1],name:s.cm[2]}]]),guide:new Map([[s.cm[0],{idProduct:s.cm[0],['trend'+s.cm[3]]:price}]]),updated:now});
const market=(s,amount=.58)=>({[s.group]:{updated:now,products:[{productId:s.productId,groupId:s.group,categoryId:3,name:s.title,extendedData:[{name:'Number',value:s.printed}]}],prices:[{productId:s.productId,subTypeName:s.bucket,marketPrice:amount}]}});
test('exact ASC Mimikyu Cosmos uses its distinct CM ID and leaves base unchanged; exact TCG fallback and conflicts',()=>{
 const spec=mkSpec('me02.5-097','cosmos');assert.equal(spec.cm[0],914414);assert.equal(spec.productId,714066);
 const snapshot={cards:{[spec.id]:makeRecord(spec)},sets:{[spec.set]:{}}};
 const base=snapshot.cards[spec.id].quote;
 assert.equal(applyCatalogueGapPrices(snapshot,null,market(spec),cm(spec),now).catalogueGapPrices,1);
 const r=snapshot.cards[spec.id];assert.deepEqual(r.quote,base);assert.equal(r.printingQuotes[0].quote.productId,914414);assert.equal(r.printingQuotes[0].quote.amount,.85);
 const separate={cards:{[spec.id]:makeRecord(spec)},sets:{[spec.set]:{}}};
 assert.equal(applyCatalogueGapPrices(separate,null,market(spec),null,now).catalogueGapPrices,1);
 assert.equal(separate.cards[spec.id].printingQuotes[0].quote.productId,714066);
 const wrong={cards:{[spec.id]:{...makeRecord(spec),number:'098'}},sets:{[spec.set]:{}}};
 assert.equal(applyCatalogueGapPrices(wrong,null,market(spec),cm(spec),now).catalogueGapPrices,0);
});
test('Champion’s Path reverse uses the exact same numbered product but never its normal CM column',()=>{
 const spec=mkSpec('swsh3.5-2','');assert.equal(spec.cm[3],'-holo');assert.equal(spec.printing.type,'reverse');
 const s={cards:{[spec.id]:makeRecord(spec)},sets:{[spec.set]:{}}};
 applyCatalogueGapPrices(s,null,market(spec),cm(spec,.41),now);
 assert.equal(s.cards[spec.id].printingQuotes[0].quote.fieldSuffix,'-holo');
 assert.equal(s.cards[spec.id].printingQuotes[0].quote.amount,.41);
 assert.equal(s.cards[spec.id].quote.amount,.06);
});
test('manual Yellow A rows require exact numbered product and refresh without replacing stronger provider quote',()=>{
 const spec=reviewedGapPriceRows.find(s=>s.id==='sm2-19a'&&s.virtual);
 const s={cards:{},sets:{[spec.set]:{}}};const f=market(spec,5.76);
 const bad=structuredClone(f);bad[spec.group].products[0].extendedData[0].value='019/145';
 assert.equal(applyCatalogueGapPrices(s,null,bad,null,now).catalogueManualBases,0);
 assert.equal(applyCatalogueGapPrices(s,null,f,null,now).catalogueManualBases,1);
 assert.equal(s.cards[spec.id].catalogueGapManual,true);assert.equal(s.cards[spec.id].rejectCachedQuote,false);
 assert.equal(s.cards[spec.id].quote.amount,5.76);
 applyCatalogueGapPrices(s,structuredClone(s),market(spec,6.21),null,now);assert.equal(s.cards[spec.id].quote.amount,6.21);
 delete s.cards[spec.id].catalogueGapManual;s.cards[spec.id].quote={amount:9,currency:'EUR',source:'Cardmarket trend'};
 applyCatalogueGapPrices(s,null,f,null,now);assert.equal(s.cards[spec.id].quote.amount,9);
});
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(name){const a=html.indexOf('function '+name+'(');assert(a>=0,name);return html.slice(a,html.indexOf('\n}',a)+2);}
const variant=(type,foil='',subtype='',stamp=[])=>({type,foil,subtype,size:'standard',stamp});
const k=p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp]));
const context={isExcludedReviewedVariantKey:()=>false,hasExSetLogoBoosterReverse:()=>false,
 decodeNamedVariantKey:key=>{const [type,foil,subtype,size,stamp]=JSON.parse(decodeURIComponent(key.slice(5)));return {type,foil,subtype,size,stamp};},
 getNamedCardVariantDefinitions:()=>[],isReviewedPerfectOrderCosmosPrize:()=>false,
 normaliseNamedPrinting:p=>variant(p.type,p.foil,p.subtype,p.stamp),namedVariantKey:k,sortSetCardVariantDefinitions:(_,v)=>v};
const api=runInNewContext(['getScarletVioletEnergyVariantNumber','getScarletVioletEnergyVariantDefinitions','selectedPrintingQuote'].map(extract).join('\n')+'\n;({getScarletVioletEnergyVariantDefinitions,selectedPrintingQuote})',context);
test('LC Firework is a narrow same-card alias, not a general reverse fallback',()=>{
 const q={amount:535,currency:'EUR'},card={id:'lc-1',setId:'lc',number:'1',_printingQuotes:[{printing:variant('reverse','firework'),quote:q}]};
 assert.equal(api.selectedPrintingQuote(card,'reverseHolo'),q);
 assert.equal(api.selectedPrintingQuote({...card,setId:'base1'},'reverseHolo'),null);
 assert.equal(api.selectedPrintingQuote({...card,_printingQuotes:[...card._printingQuotes,...card._printingQuotes]},'reverseHolo'),null);
});
test('SVE keeps original selectable keys and resolves only the exact known energy foil aliases',()=>{
 const row={printing:variant('reverse','pokeball'),quote:{amount:.46,currency:'USD'}};
 const card={id:'sve-001',setId:'sve',number:'001',name:'Grass Energy',_printingQuotes:[row]};
 const opt=api.getScarletVioletEnergyVariantDefinitions(card).find(v=>v.label==='Poke Ball Reverse');
 assert.equal(api.selectedPrintingQuote(card,opt.key),row.quote);
 assert.equal(api.selectedPrintingQuote({...card,setId:'mee',id:'mee-001'},opt.key),null);
 for(const n of ['017','024']){
  const options=api.getScarletVioletEnergyVariantDefinitions({id:'sve-'+n,setId:'sve',number:n});
  assert.deepEqual(Array.from(options,v=>v.label),['Standard','Tinsel Reverse']);
 }
});

test('seasonal source alias only copies the exact numbered stamp; Darkrai non-Holo never shares Cosmos price',()=>{
 const q={amount:.42,currency:'USD',source:'TCGplayer market',productId:568826,updated:now};
 const card={name:'Darkrai',number:'136',setId:'sv03',printingQuotes:[]};
 const source={name:'Darkrai',number:'136',setId:'tot24',printingQuotes:[{printing:variant('holo','cosmos','',['trick-or-trade']),quote:q}]};
 const snapshot={cards:{'sv03-136':card,'tot24-568826':source}};
 assert.equal(applyCatalogueSeasonalAliases(snapshot,now),1);
 assert.deepEqual(snapshot.cards['sv03-136'].printingQuotes[0].quote,q);
 assert.equal(snapshot.cards['sv03-136'].printingQuotes[0].printing.type,'holo');
 const conflict={cards:{'sv03-136':{...card,number:'135'},'tot24-568826':source}};
 assert.equal(applyCatalogueSeasonalAliases(conflict,now),0);
});
