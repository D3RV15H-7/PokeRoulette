import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {applyStormfrontPrices} from '../scripts/stormfront-prices.mjs';

const date='2026-12-17T12:00:00Z', now='2026-12-17T16:00:00Z';
const product=(groupId,productId,name,number)=>({groupId,categoryId:3,productId,name,extendedData:[{name:'Number',value:number}]});
const price=(productId,subTypeName,marketPrice)=>({productId,subTypeName,marketPrice});
const feed=(products,prices)=>({products,prices,updated:date});
const fixtures={
 1369:feed([product(1369,85994,'Gyarados','19/100'),product(1369,84190,'Charizard','103/100'),product(1369,84958,'Drifloon (Shiny)','SH1')],
   [price(85994,'Reverse Holofoil',52.7),price(84190,'Holofoil',527.91),price(84958,'Reverse Holofoil',81.29)]),
 1840:feed([product(1840,123196,'Gyarados - 19/100 (DP Stormfront)','019/100')],[price(123196,'Holofoil',51.46)]),
 1423:feed([product(1423,213015,'Piloswine - 46/100 (Prerelease)','46/100')],[price(213015,'Normal',16.74)]),
};
const products=[[278317,'Gyarados Lv.52 [Tail Revenge | Wreak Havoc | Dragon Beat]'],
 [278401,'Charizard Lv.76 [Energy Burn | Fire Spin]'],[278297,'Drifloon Lv.16 [Unburden | Tackle | Big Explosion]']];
const direct={catalogue:new Map(products.map(([idProduct,name])=>[idProduct,{idProduct,name,idExpansion:1561}])),
 guide:new Map([[278317,{idProduct:278317,trend:4.29,avg7:6.05,avg30:4,avg1:5.49,low:.4,'trend-holo':25.14}],
  [278401,{idProduct:278401,trend:65.44,avg7:157,avg30:259.09,avg1:59,low:35}],
  [278297,{idProduct:278297,trend:26.34,'trend-holo':36.02,'avg7-holo':32.81,'avg30-holo':32.77,'avg1-holo':69.69,'low-holo':10}]]),updated:date};
const card=(name,number)=>({name,number,setId:'dp7'});
const sample=()=>({cards:{'dp7-19':card('Gyarados','19'),'dp7-103':card('Charizard','103'),
 'dp7-SH1':card('Drifloon','SH1'),'dp7-46':card('Piloswine','46'),'dp7-45':card('Pichu','46')}});
test('Stormfront matches the exact number and finish, not deck, secret or Staff lookalikes',()=>{
 const s=sample(), stats=applyStormfrontPrices(s,null,fixtures,direct,now);
 assert.deepEqual(stats,{stormfrontBasePrices:3,stormfrontReverses:1,stormfrontExtras:2});
 const gy=s.cards['dp7-19'].printingQuotes;
 assert.deepEqual(gy.map(r=>r.quote.productId),[278317,85994,123196]);
 assert.equal(gy[2].printing.foil,'pixel-cosmos');
 assert.equal(s.cards['dp7-103'].quote.amount,157);
 assert.equal(s.cards['dp7-103'].quote.source,'Cardmarket 7-day avg');
 assert.equal(s.cards['dp7-103'].printingQuotes.length,1);
 assert.equal(s.cards['dp7-SH1'].quote.fieldSuffix,'-holo');
 assert.equal(s.cards['dp7-SH1'].printingQuotes[0].printing.type,'reverse');
 assert.equal(s.cards['dp7-46'].printingQuotes[2].quote.productId,213015);
 assert.deepEqual(s.cards['dp7-46'].printingQuotes[2].printing.stamp,['pre-release']);
 assert.equal(s.cards['dp7-45'].printingQuotes,undefined);
 const bad=structuredClone(fixtures);bad[1423].products[0].name+=' [Staff]';
 const untrusted=sample();applyStormfrontPrices(untrusted,null,bad,direct,now);
 assert.equal(untrusted.cards['dp7-46'].printingQuotes[2].quote,null);
});
test('Stormfront viewer preserves the base and keeps each exact foil and stamp selectable once',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const names=['normaliseVariantToken','isExcludedCardPrinting','normaliseNamedPrinting','namedVariantKey','decodeNamedVariantKey','reviewedStormfrontNumber','getReviewedStormfrontOptions','getStormfrontOwnershipAlias'];
 const api=runInNewContext(html.match(/^const STORMFRONT_(?:NAMES|EXTRAS)=.*$/gm).join('\n')+'\n'+names.map(name=>{
   const a=html.indexOf('function '+name+'('); assert.ok(a>=0,name);return html.slice(a,html.indexOf('\n}',a)+2);
 }).join('\n')+'\n;({'+names.join(',')+'})');
 const rows=(name,n)=>api.getReviewedStormfrontOptions({...card(name,n),id:'dp7-'+n});
 assert.equal(rows('Dusknoir LV.X','96').map(r=>r.label).join('|'),'Holo');
 assert.equal(rows('Dusknoir','17').map(r=>r.label).join('|'),'Standard|Reverse Holo');
 assert.equal(rows('Drifloon (Shiny)','SH1').map(r=>r.label).join('|'),'Shiny Reverse Holo');
 assert.equal(rows('Pichu','45').map(r=>r.label).join('|'),'Standard|Reverse Holo');
 assert.equal(rows('Piloswine','46').map(r=>r.label).join('|'),'Standard|Reverse Holo|Stamp (Prerelease)');
 assert.equal(rows('Gyarados','19').map(r=>r.label).join('|'),'Standard|Reverse Holo|Pixel Cosmos Holo (Raging Sea Deck)');
 assert.equal(rows('Voltorb','SH1'),null);
 assert.equal(api.getStormfrontOwnershipAlias({...card('Drifloon','SH1'),id:'dp7-SH1'},'reverseHolo'),'standard');
 const old=api.namedVariantKey(api.normaliseNamedPrinting({type:'holo',foil:'cosmos'}));
 assert.equal(api.getStormfrontOwnershipAlias({...card('Gyarados','19'),id:'dp7-19'},old),rows('Gyarados','19')[2].key);
 assert.equal(api.getStormfrontOwnershipAlias({...card('Pichu','45'),id:'dp7-45'},old),old);
});
