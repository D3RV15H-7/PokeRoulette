import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {existsSync,readFileSync} from 'node:fs';
import {reviewedGapPriceRows} from '../scripts/reviewed-gap-price-rows.mjs';
import {applyCatalogueGapPrices} from '../scripts/thirtieth-variant-prices.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const art=readFileSync(existsSync(new URL('../../assets/variant-artwork/zoom-variant-artwork.js',import.meta.url))?new URL('../../assets/variant-artwork/zoom-variant-artwork.js',import.meta.url):new URL('../assets/variant-artwork/zoom-variant-artwork.js',import.meta.url),'utf8');
const c={};vm.createContext(c);
for(const f of ['normaliseVariantToken','getMeeDeckAnniversaryNumber']){const i=html.indexOf('function '+f+'(');vm.runInContext(html.slice(i,html.indexOf('\n}',i)+2),c);}
const maps=[[2,'Fire',729817,922138],[4,'Lightning',729816,922139],[5,'Psychic',729818,922141],[7,'Darkness',729815,922142]];
const specs=reviewedGapPriceRows.filter(s=>s.set==='mee'&&s.printing.stamp.includes('30th-anniversary'));
test('exact UK deck list identifies four only, not the 009–016 art or other sets',()=>{
 assert.equal(specs.length,4);
 for(const [n,type,tcg,cm] of maps){
  const number=String(n).padStart(3,'0'),spec=specs.find(s=>s.number===number);
  const card={id:'mee-'+number,setId:'mee',number,name:'Basic '+type+' Energy'};
  assert.equal(c.getMeeDeckAnniversaryNumber(card),n);
  assert.equal(c.getMeeDeckAnniversaryNumber({...card,name:type+' Energy'}),n);
  assert.equal(c.getMeeDeckAnniversaryNumber({...card,setId:'sve'}),0);
  assert.equal(c.getMeeDeckAnniversaryNumber({...card,number:n+8}),0);
  assert.equal(c.getMeeDeckAnniversaryNumber({...card,name:'Other Energy'}),0);
  assert.equal(spec.productId,tcg);assert.equal(spec.cm[0],cm);
  assert.equal(spec.bucket,'Holofoil');assert.equal(spec.printing.type,'reverse');
  assert.ok(art.includes(String(tcg)));
 }
 assert.match(art,/meeDeck&&p\?\.type==='reverse'/);
});
test('daily exact Cardmarket + TCGplayer prices attach to alternate only, never change ordinary reverse or base',()=>{
 const now='2026-12-29T08:00:00Z',cards={},products=[],prices=[],catalogue=new Map(),guide=new Map();
 for(const spec of specs){
  cards[spec.id]={name:spec.name,number:spec.number,setId:'mee',baseFinish:'normal',quote:{amount:1},printingQuotes:[{printing:{...spec.printing,stamp:[]},quote:{amount:2}}]};
  products.push({productId:spec.productId,groupId:24461,categoryId:3,name:spec.title,extendedData:[{name:'Number',value:spec.printed}]});
  prices.push({productId:spec.productId,subTypeName:'Holofoil',marketPrice:0.22});
  const [id,exp,name]=spec.cm;catalogue.set(id,{idProduct:id,idExpansion:exp,name});guide.set(id,{'idProduct':id,'trend-holo':.12,'avg7-holo':.12,'avg30-holo':.12,'low-holo':.05});
 }
 const snapshot={sets:{mee:{}},cards};const original=JSON.parse(JSON.stringify(snapshot));
 applyCatalogueGapPrices(snapshot,null,{24461:{products,prices,updated:now}},{catalogue,guide,updated:now},now);
 for(const spec of specs){
  const r=snapshot.cards[spec.id];assert.deepEqual(r.quote,original.cards[spec.id].quote);
  assert.deepEqual(r.printingQuotes[0],original.cards[spec.id].printingQuotes[0]);
  assert.equal(r.printingQuotes[1].quote.productId,spec.cm[0]);assert.equal(r.printingQuotes[1].quote.fieldSuffix,'-holo');
 }
 applyCatalogueGapPrices(original,null,{24461:{products,prices,updated:now}},null,now);
 for(const spec of specs)assert.equal(original.cards[spec.id].printingQuotes[1].quote.productId,spec.productId);
});
