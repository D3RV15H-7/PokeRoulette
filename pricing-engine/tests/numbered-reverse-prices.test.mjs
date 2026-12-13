import test from 'node:test';
import assert from 'node:assert/strict';
import {applyNumberedReversePrices} from '../scripts/numbered-reverse-prices.mjs';

const now='2026-12-13T10:00:00Z';
const reverse={type:'reverse',foil:'',subtype:'',size:'standard',stamp:[]};
const base={amount:7,source:'Cardmarket trend'};
const make=(patch={})=>({setId:'dp1',number:'005',name:'Dusknoir',baseFinish:'holo',quote:base,
 printingQuotes:[{printing:reverse,quote:null,reason:'printing_identity_not_verified'}],...patch});
const sku={productId:35,categoryId:3,groupId:1430,name:'Dusknoir (5)',extendedData:[{name:'Number',value:'5/130'}]};
const market={productId:35,subTypeName:'Reverse Holofoil',marketPrice:12};
const apply=(card=make(),feed={updated:now,products:[sku],prices:[market]},previous=null)=>{
 const snapshot={cards:{'dp1-005':card}};
 const result=applyNumberedReversePrices(snapshot,previous,{dp1:feed},now);
 return [result,snapshot.cards['dp1-005']];
};
test('only fills a known plain numbered Reverse gap; a verified base quote never changes',()=>{
 const [r,c]=apply();assert.equal(r.numberedReverseRepaired,1);assert.equal(c.quote,base);
 assert.equal(c.printingQuotes[0].quote.amount,12);
 const present=make({printingQuotes:[{printing:reverse,quote:base}]});
 assert.equal(apply(present)[1],present);
 assert.equal(apply(make({printingQuotes:[{printing:reverse},{printing:{...reverse,stamp:['set-logo']}}]}))[0].numberedReverseRepaired,0);
 assert.equal(apply(make({baseFinish:'reverse'}))[0].numberedReverseRepaired,0);
});
test('reject wrong set, collector number, name, stale feed, ambiguous products, and incorrect market buckets',()=>{
 for(const p of [{...sku,categoryId:2},{...sku,groupId:111},{...sku,name:'Dusknoir LV.X'},{...sku,extendedData:[{name:'Number',value:'5/100'}]}])
  assert.equal(apply(make(),{updated:now,products:[p],prices:[market]})[0].numberedReverseRepaired,0);
 for(const f of [{updated:now,products:[sku,sku],prices:[market]},
  {updated:now,products:[sku],prices:[market,market]},
  {updated:now,products:[sku],prices:[{...market,subTypeName:'Holofoil'}]},
  {updated:'2026-11-25T00:00:00Z',products:[sku],prices:[market]}])
  assert.equal(apply(make(),f)[0].numberedReverseRepaired,0);
 const prev={cards:{'dp1-005':apply()[1]}};
 assert.equal(apply(make(),{},prev)[0].numberedReverseRetained,1);
});
test('First Edition uses a distinct bucket and rejects contradictory or composite stamp prices',()=>{
 const id='gym1-1',first={type:'holo',foil:'',subtype:'',size:'standard',stamp:['1st-edition']};
 const card=make({setId:'gym1',number:'1',name:"Blaine's Moltres",printingQuotes:[{printing:first,quote:null}]});
 const P={categoryId:3,groupId:1441,productId:22,name:card.name,extendedData:[{name:'Number',value:'1/132'}]};
 const prices=[{productId:22,subTypeName:'1st Edition Holofoil',marketPrice:300,lowPrice:310},
  {productId:22,subTypeName:'Unlimited Holofoil',marketPrice:50}];
 const f={updated:now,products:[P],prices};
 const snapshot={cards:{[id]:card}};
 assert.equal(applyNumberedReversePrices(snapshot,null,{gym1:f},now).numberedFirstEditionRepaired,1);
 assert.equal(snapshot.cards[id].quote,base);
 assert.equal(snapshot.cards[id].printingQuotes[0].quote.amount,300);
 snapshot.cards[id]=card;
 assert.equal(applyNumberedReversePrices(snapshot,null,{gym1:{...f,prices:[{...prices[0],marketPrice:5},prices[1]]}},now).numberedFirstEditionRepaired,0);
 snapshot.cards[id]={...card,printingQuotes:[{printing:{...first,stamp:['1st-edition','set-logo']},quote:null}]};
 assert.equal(applyNumberedReversePrices(snapshot,null,{gym1:f},now).numberedFirstEditionRepaired,0);
});
