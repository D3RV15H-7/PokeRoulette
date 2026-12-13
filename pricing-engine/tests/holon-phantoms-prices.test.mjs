import test from 'node:test';
import assert from 'node:assert/strict';
import {applyHolonPhantomsPrices,HOLON_PHANTOMS as H} from '../scripts/holon-phantoms-prices.mjs';
const now='2026-12-13T17:00:00Z';
const p=(type,stamp=[])=>({type,stamp,foil:'',subtype:'',size:'standard'});
const card=(n,opts={})=>({name:H[n][0],setId:'ex13',number:String(n),printingQuotes:[],...opts});
const direct=(numbers,overrides={})=>{
 const ids=numbers.map(n=>[276970+n,H[n][1]]);
 return {updated:now,catalogue:new Map(ids.map(([idProduct,name])=>[idProduct,{idProduct,name,idExpansion:1551}])),
  guide:new Map(ids.map(([idProduct])=>[idProduct,{idProduct,trend:3,'trend-holo':10,...overrides}]))};
};
const feed=(group,id,name,num,subTypeName,marketPrice)=>({updated:now,
 products:[{groupId:group,productId:id,name,categoryId:3,extendedData:[{name:'Number',value:num}]}],
 prices:[{productId:id,subTypeName,marketPrice}]});
test('stamped Holon Phantoms Reverse uses the exact reverse bucket and leaves ordinary base untouched',()=>{
 const base={amount:5};
 const cards={'ex13-1':card(1,{quote:base,printingQuotes:[{printing:p('holo',['set-logo']),quote:null}]}),
  'ex13-2':card(2,{name:'Not Cradily'})};
 const result=applyHolonPhantomsPrices({cards},null,{},direct([1,2]),now);
 assert.equal(result.holonStampedReversePriced,1);
 assert.equal(cards['ex13-1'].quote,base);
 assert.deepEqual(cards['ex13-1'].printingQuotes[0].printing,p('reverse',['set-logo']));
 assert.equal(cards['ex13-1'].printingQuotes[0].quote.amount,10);
 assert.equal(cards['ex13-1'].printingQuotes[0].quote.fieldSuffix,'-holo');
 assert.deepEqual(cards['ex13-2'].printingQuotes,[]);
});
test('an implausible Cardmarket reverse trend uses corroborated weekly price and never a base price',()=>{
 const cards={'ex13-1':card(1)};
 applyHolonPhantomsPrices({cards},null,{},direct([1],{'trend-holo':.02,'avg7-holo':20,'avg30-holo':21,'low-holo':12}),now);
 assert.equal(cards['ex13-1'].printingQuotes[0].quote.amount,20);
 assert.equal(cards['ex13-1'].printingQuotes[0].quote.source,'Cardmarket 7-day avg');
});
test('gold star is one Holo using default product field, not an unrelated reverse field',()=>{
 const cards={'ex13-103':card(103,{printingQuotes:[{printing:p('normal'),quote:null}]})};
 applyHolonPhantomsPrices({cards},null,{},direct([103]),now);
 assert.equal(cards['ex13-103'].baseFinish,'holo');
 assert.equal(cards['ex13-103'].quote.amount,3);
 assert.deepEqual(cards['ex13-103'].printingQuotes.map(x=>x.printing),[p('holo')]);
});
test('separates DVD Mew and deck Latias from their booster products',()=>{
 const cards={'ex13-111':card(111,{quote:{amount:3,productId:277081}}),'ex13-21':card(21)};
 const feeds={2374:feed(2374,162457,'Mew - 111/110 (Non-Holo DVD Promo)','111/110','Normal',60),
  1840:feed(1840,97087,'Latias - 21/110','021/110','Holofoil',90)};
 applyHolonPhantomsPrices({cards},null,feeds,direct([21,111]),now);
 assert.equal(cards['ex13-111'].quote.productId,162457);
 assert.equal(cards['ex13-111'].printingQuotes.find(x=>x.printing.type==='holo').quote.productId,277081);
 assert.equal(cards['ex13-21'].printingQuotes.find(x=>x.printing.type==='holo').quote.productId,97087);
 assert.equal(cards['ex13-21'].printingQuotes.find(x=>x.printing.type==='reverse').quote.productId,276991);
});
test('rejects a wrong TCGplayer collector number and does not reuse the booster estimate for the DVD',()=>{
 const cards={'ex13-111':card(111,{quote:{amount:3,productId:277081},printingQuotes:[{printing:p('normal'),quote:{amount:3,productId:277081}}]})};
 applyHolonPhantomsPrices({cards},null,{2374:feed(2374,162457,'Mew - 111/110 (Non-Holo DVD Promo)','055/165','Normal',60)},direct([111]),now);
 assert.equal(cards['ex13-111'].quote,null);
 assert.deepEqual(cards['ex13-111'].printingQuotes.map(x=>x.printing),[p('holo')]);
});
