import assert from 'node:assert/strict';
import test from 'node:test';
import {applyWotcNyPrices,wotcNySpecs} from '../scripts/thirtieth-variant-prices.mjs';

test('NY stamp products are nonfoil, exact numbered and never replace the unstamped base price',()=>{
 const now='2026-12-13T10:00:00Z';
 const specs=wotcNySpecs;
 const quote={amount:132.4,productId:275470,source:'Cardmarket trend'};
 const cards=Object.fromEntries(specs.map(s=>['basep-'+s.number,{name:s.name,number:s.number,setId:'basep',quote,printingQuotes:[]}]));
 const group={updated:now,products:specs.map(s=>({name:s.title,productId:s.productId,categoryId:3,groupId:1418,extendedData:[{name:'Number',value:s.number+'/53'}]})),
  prices:specs.map((s,i)=>({productId:s.productId,subTypeName:'Normal',marketPrice:147-i}))};
 assert.equal(applyWotcNyPrices({cards},null,{1418:group},now).wotcNyStampPrices,2);
 for(const s of specs){
  const c=cards['basep-'+s.number];
  assert.equal(c.quote,quote);
  assert.deepEqual(c.printingQuotes[0].printing.stamp,['pokemon-center-ny']);
  assert.equal(c.printingQuotes[0].quote.productId,s.productId);
 }
 group.products[0].extendedData[0].value='52/53';
 group.prices[1].subTypeName='Holofoil';
 assert.equal(applyWotcNyPrices({cards},null,{1418:group},now).wotcNyStampPrices,0);
});
