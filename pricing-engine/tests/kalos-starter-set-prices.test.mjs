import assert from 'node:assert/strict';
import test from 'node:test';
import {applyKalosStarterSetPrices as run} from '../scripts/kalos-starter-set-prices.mjs';

const now='2026-12-20T20:00:00Z';
const id='xy0-14';
const make=()=>({generatedAt:now,cards:{[id]:{id,name:'Greninja',number:'14',setId:'xy0'}}});
const cmId=281280;
const cmName='Greninja [Mat Block | Aqua Edge]';
const tcgId=85903;
function cm(name=cmName,trend=3){
 return {updated:now,catalogue:new Map([[cmId,{idProduct:cmId,idExpansion:1637,name}]]),
   guide:new Map([[cmId,{idProduct:cmId,trend,avg7:3,avg30:3,avg1:3,'trend-holo':999}]])};
}
function tcg(name='Greninja'){
 return {1522:{updated:now,products:[{productId:tcgId,categoryId:3,groupId:1522,name,
  extendedData:[{name:'Number',value:'14/39'}]}],prices:[
  {productId:tcgId,subTypeName:'Normal',marketPrice:6},
  {productId:tcgId,subTypeName:'Holofoil',marketPrice:19},
  {productId:tcgId,subTypeName:'Reverse Holofoil',marketPrice:99}
 ]}};
}
test('Kalos Greninja has Non Holo and separately priced Sheen, never ordinary Reverse',()=>{
 const result=make();
 run(result,null,tcg(),cm(),now);
 assert.equal(result.cards[id].printingQuotesVersion,272);
 assert.deepEqual(result.cards[id].printingQuotes.map(row=>[row.printing.type,row.printing.foil,row.quote.amount,row.quote.currency]),
 [['normal','',3,'EUR'],['holo','sheen',19,'USD']]);
});
test('Kalos pricing keeps recent exact history for missing data, not for conflicting identity',()=>{
 const history=make();
 run(history,null,tcg(),cm(),now);
 const absent=make(),bad=make(),independent=make(),tcgBad=make();
 run(absent,history,null,null,now);
 run(bad,history,null,cm('Unrelated Card',99),now);
 run(independent,history,tcg(),cm('Unrelated Card',99),now);
 run(tcgBad,history,tcg('Unrelated Card'),cm(),now);
 assert.equal(absent.cards[id].quote.amount,3);
 assert.equal(bad.cards[id].quote,null);
 assert.equal(bad.cards[id].printingQuotes[0].reason,'verified_printing_identity_conflict');
 assert.equal(independent.cards[id].quote.amount,6);
 assert.equal(tcgBad.cards[id].quote.amount,3);
 assert.equal(tcgBad.cards[id].printingQuotes[1].quote,null);
});
test('Kalos pricing refuses a wrong set, name or collector number',()=>{
 for(const mismatch of [{name:'Other'},{setId:'xy1'},{number:'41'}]){
  const result=make();
  Object.assign(result.cards[id],mismatch);
  run(result,null,tcg(),cm(),now);
  assert.equal(result.cards[id].printingQuotes,undefined);
 }
});
