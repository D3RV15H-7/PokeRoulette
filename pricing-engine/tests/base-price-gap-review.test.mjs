import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {reviewedGapPriceRows} from '../scripts/reviewed-gap-price-rows.mjs';
import {applyCatalogueGapPrices} from '../scripts/thirtieth-variant-prices.mjs';
const now='2026-12-29T12:00:00Z';
const ids=['ex15-100','ex15-101','pop5-17','np-5','np-7','2021swsh-5','2021swsh-16'];
const cmSpecs=ids.map(id=>reviewedGapPriceRows.find(s=>s.id===id&&s.cm&&s.main));
const direct={updated:now,catalogue:new Map(cmSpecs.map(s=>[s.cm[0],{idProduct:s.cm[0],idExpansion:s.cm[1],name:s.cm[2]}])),
 guide:new Map(cmSpecs.map(s=>[s.cm[0],{idProduct:s.cm[0],trend:12.34}]))};
const mk=s=>({setId:s.set,name:s.name,number:s.number,quote:null,baseFinish:s.printing.type,printingQuotes:[{printing:s.printing,quote:null}],identityStatus:'conflict',noPriceReason:'identity_conflict'});
test('seven missing bases use independently matched numbered Cardmarket products, preserving other foil prices',()=>{
 const cards=Object.fromEntries(cmSpecs.map(s=>[s.id,mk(s)]));
 const holo={printing:{...cards['2021swsh-5'].printingQuotes[0].printing,type:'holo'},quote:{amount:.85,productId:538823}};
 cards['2021swsh-5'].printingQuotes.push(holo);
 const snapshot={cards,sets:{}};
 assert.equal(applyCatalogueGapPrices(snapshot,null,{},direct,now).catalogueGapPrices,7);
 for(const s of cmSpecs){assert.equal(cards[s.id].quote.productId,s.cm[0]);assert.equal(cards[s.id].quote.amount,12.34);assert.equal(cards[s.id].noPriceReason,null);assert.equal(cards[s.id].baseFinish,s.printing.type);}
 assert.deepEqual(cards['2021swsh-5'].printingQuotes[1],holo);
 for(const s of cmSpecs){
   const wrong={cards:{[s.id]:{...mk(s),number:'999'}},sets:{}};
   assert.equal(applyCatalogueGapPrices(wrong,null,{},direct,now).catalogueGapPrices,0);
 }
 const wrongProduct={...direct,catalogue:new Map(direct.catalogue)};
 wrongProduct.catalogue.set(277305,{...wrongProduct.catalogue.get(277305),idExpansion:999});
 const wrong={cards:{'ex15-100':mk(cmSpecs[0])},sets:{}};
 assert.equal(applyCatalogueGapPrices(wrong,null,{},wrongProduct,now).catalogueGapPrices,0);
});
test('four Yellow A prices use only the displayed League Challenge 1st Place printing',()=>{
 const specs=['sm3-112a','sm5-135a','sm5-153a','sm8-188a'].map(id=>reviewedGapPriceRows.find(s=>s.id===id&&s.virtual));
 const feed={1539:{updated:now,products:specs.map(s=>({productId:s.productId,groupId:1539,categoryId:3,name:s.title,extendedData:[{name:'Number',value:s.printed}]})),prices:specs.map(s=>({productId:s.productId,subTypeName:'Reverse Holofoil',marketPrice:10}))}};
 const make=()=>({cards:{},sets:Object.fromEntries(specs.map(s=>[s.set,{}]))});
 const snapshot=make();
 assert.equal(applyCatalogueGapPrices(snapshot,null,feed,null,now).catalogueManualBases,4);
 for(const s of specs){assert.match(s.title,/\[1st Place\]/);assert.equal(snapshot.cards[s.id].quote.productId,s.productId);assert.equal(snapshot.cards[s.id].printingQuotes.length,1);}
 const wrong=structuredClone(feed);wrong[1539].products.forEach(p=>p.name=p.name.replace('1st Place','2nd Place'));
 assert.equal(applyCatalogueGapPrices(make(),null,wrong,null,now).catalogueManualBases,0);
});
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const extract=name=>{const start=html.indexOf('function '+name+'(');assert(start>=0);return html.slice(start,html.indexOf('\n}',start)+2);};
const yellow=['xy4-24a','g1-28a','xy10-54a','xy3-55a','xy9-107a','sm3-112a','sm5-135a','sm5-153a','sm8-188a'];
const api=runInNewContext(['sharedPriceCanonicalNumber','normalizePokemonCardName','sharedPriceRecordForCard'].map(extract).join('\n')+'\n;({sharedPriceRecordForCard})',{
 validSharedPriceDocument:d=>!!d?.cards,sharedPriceLookup:d=>new Map(),getCardOwnershipKeys:()=>[],sharedPriceNumberAliases:n=>[n],
 AUDITED_ARTWORK_SET_ALIASES:{},YELLOW_A_CARD_ID_SET:new Set(yellow)
});
test('five historical Gold Stars match their exact Star spelling, not any other number or species',()=>{
 for(const [id,species] of [['ex11-111','Groudon'],['ex11-112','Kyogre'],['ex11-113','Metagross'],['ex13-103','Mewtwo'],['ex13-104','Pikachu']]){
  const [setId,number]=id.split('-');const card={id,_tcgDexDetailId:id,name:species+' ★',number};
  const record={setId,number,name:species+' Star',quote:{amount:100}};
  const doc={cards:{[id]:record},sets:{}};
  assert.equal(api.sharedPriceRecordForCard(card,doc).record,record);
  assert.equal(api.sharedPriceRecordForCard({...card,name:'Pikachu ☆ wrong'},doc),null);
  assert.equal(api.sharedPriceRecordForCard({...card,number:'999'},doc),null);
  assert.equal(api.sharedPriceRecordForCard(card,{cards:{[id]:{...record,setId:'ex15'}},sets:{}}),null);
 }
});
test('nine Yellow A cards resolve exact suffix IDs even if generic alias lookup is ambiguous',()=>{
 const names=['M Manectric EX','Jolteon EX','Zygarde EX','M Lucario EX','Professor Sycamore','Acerola','Volkner','Lusamine',"Professor Elm's Lecture"];
 for(const [i,id] of yellow.entries()){
  const [setId,number]=id.split('-');const card={id,_bundledYellowA:true,artworkPokemonSetId:setId,name:names[i],number:number.toUpperCase()};
  const record={setId,number,name:names[i],quote:{amount:10}};
  const doc={cards:{[id]:record},sets:{}};
  assert.equal(api.sharedPriceRecordForCard(card,doc).record,record);
  assert.equal(api.sharedPriceRecordForCard({...card,number:number.replace('a','')},doc),null);
  assert.equal(api.sharedPriceRecordForCard({...card,name:'Pikachu'},doc),null);
  assert.equal(api.sharedPriceRecordForCard({...card,artworkPokemonSetId:'wrong'},doc),null);
 }
});
