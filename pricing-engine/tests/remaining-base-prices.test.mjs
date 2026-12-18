import test from 'node:test';
import assert from 'node:assert/strict';
import {applyRemainingBasePrices,reviewedGapPrices} from '../scripts/remaining-base-prices.mjs';
const now='2026-12-18T19:00:00.000Z',updated='2026-12-18T03:00:00.000Z';
function check(id,opt={}){
 const [name,number,,[group,productId,title,printed,bucket],cm]=reviewedGapPrices[id];
 const card={name,number,setId:id.slice(0,id.lastIndexOf('-')),quote:null,printingQuotes:[],...opt.card};
 const snapshot={cards:{[id]:card}};
 const tcg={groupId:group,categoryId:3,productId,name:title,extendedData:[{name:'Number',value:printed}],...opt.product};
 const feed={updated,products:[tcg],prices:[{productId,subTypeName:bucket,marketPrice:14},{productId,subTypeName:'Reverse Holofoil',marketPrice:19}],...opt.feed};
 const direct=cm?{updated,catalogue:new Map([[cm[1],{idProduct:cm[1],idExpansion:cm[0],name:cm[2],...opt.cmProduct}]]),
  guide:new Map([[cm[1],{idProduct:cm[1],trend:8,'trend-holo':22,...opt.guide}]])}:null;
 const count=applyRemainingBasePrices(snapshot,opt.previous,{[group]:feed},direct,now);
 return {card:snapshot.cards[id],count};
}
test('normal and Secret Rare Energy numbers do not share quotes',()=>{
 const a=check('sm6-118').card,b=check('sm6-146').card;
 assert.equal(a.quote.productId,355629);assert.equal(a.baseFinish,'normal');
 assert.equal(a.printingQuotes.find(r=>r.printing.type==='reverse').quote.amount,22);
 assert.equal(b.quote.productId,355657);assert.equal(b.baseFinish,'holo');assert.equal(b.printingQuotes.length,1);
});
test('suspicious Cardmarket trend defers to exact weekly price',()=>{
 const {card}=check('sm10-199',{guide:{trend:.02,avg7:125,avg30:130,low:90}});
 assert.equal(card.quote.source,'Cardmarket 7-day avg');assert.equal(card.quote.amount,125);
});
test('wrong marketplace group or printed number is not a fallback',()=>{
 const bad=check('sm10-199',{cmProduct:{idExpansion:9999},product:{extendedData:[{name:'Number',value:'198/214'}]}});
 assert.equal(bad.card.quote,null);
 const wrongFinish=check('xy1-143',{cmProduct:{idExpansion:9999},feed:{prices:[{productId:85196,marketPrice:9,subTypeName:'Normal'}]}});
 assert.equal(wrongFinish.card.quote,null);
});
test('version-only entries keep their exact foil or stamp signatures',()=>{
 const misc=check('miscp-001',{card:{printingQuotes:[{printing:{type:'holo',foil:'cosmos',stamp:[]},quote:null},{printing:{type:'holo',stamp:[]},quote:null}]}});
 assert.equal(misc.card.printingQuotes.length,1);assert.equal(misc.card.printingQuotes[0].printing.foil,'cosmos');
 assert.deepEqual(check('xyp-XY60').card.printingQuotes[0].printing.stamp,['prerelease']);
 assert.deepEqual(check('30th-c-003').card.printingQuotes[0].printing.stamp,['30th-anniversary']);
});
test('same-name Professor printings stay separate and stamped quotes are untouched',()=>{
 const stamp={printing:{type:'holo',size:'standard',stamp:['professor-program']},quote:{amount:50,productId:777}};
 const a=check('svp-221',{card:{printingQuotes:[stamp]}}).card;
 const b=check('svp-222').card,c=check('svp-223').card;
 assert.deepEqual([a.quote.productId,b.quote.productId,c.quote.productId],[855674,855675,855676]);
 assert.deepEqual(a.printingQuotes[0],stamp);
});
test('a verified result is not applied to a different collector number or existing unrelated quote',()=>{
 assert.equal(check('xy9-98a',{card:{number:'98b'}}).card.quote,null);
 const old={amount:30,productId:555,source:'TCGplayer market',currency:'USD'};
 assert.equal(check('xy9-98a',{card:{quote:old}}).card.quote,old);
});
