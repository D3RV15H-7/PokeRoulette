import test from 'node:test';
import assert from 'node:assert/strict';
import {applyPrimalClashPrices as apply} from '../scripts/primal-clash-prices.mjs';
const now='2026-12-20T21:06:00Z';
const id='xy5-84', product=273615, title='Groudon [Rock Smash | Break Ground]';
const snapshot=()=>({generatedAt:now,cards:{[id]:{setId:'xy5',name:'Groudon',number:'84'}}});
const cardmarket=(name=title)=>({updated:now,catalogue:new Map([[product,{idProduct:product,idExpansion:1585,name}]]),guide:new Map([[product,{idProduct:product,trend:1.58,avg7:1.77,avg30:1.76,'trend-holo':.04,'low-holo':.25,'avg1-holo':5,'avg7-holo':2.32,'avg30-holo':5.24}]])});
function tcg(){
 return {1840:{updated:now,products:[{productId:131321,name:'Groudon - 84/160 (XY Primal Clash)',categoryId:3,groupId:1840,extendedData:[{name:'Number',value:'084/160'}]}],prices:[{productId:131321,subTypeName:'Holofoil',marketPrice:5.28}]}};
}
test('Groudon uses the credible Reverse weekly average, with its deck Cracked Ice separate',()=>{
 const s=snapshot(); apply(s,null,tcg(),cardmarket());
 assert.deepEqual(s.cards[id].printingQuotes.map(p=>[p.printing.type,p.printing.foil,p.quote.currency,p.quote.amount]),[
  ['normal','','EUR',1.58],['reverse','','EUR',2.32],['holo','cracked-ice','USD',5.28]
 ]);
 assert.equal(s.cards[id].printingQuotes[1].quote.field,'avg7');
});
test('missing sources may retain exact recent quotes; positive conflicts do not',()=>{
 const prior=snapshot();apply(prior,null,tcg(),cardmarket());
 const outage=snapshot(),conflict=snapshot();
 apply(outage,prior,null,null);
 apply(conflict,prior,tcg(),cardmarket('Groudon EX [Rip Claw | Massive Rend]'));
 assert.deepEqual(outage.cards[id].printingQuotes,prior.cards[id].printingQuotes);
 assert.deepEqual(conflict.cards[id].printingQuotes.map(p=>p.quote?.amount||null),[null,null,5.28]);
});
