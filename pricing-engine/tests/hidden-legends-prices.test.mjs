import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {applyHiddenLegendsPrices as apply} from '../scripts/hidden-legends-prices.mjs';
const now='2026-12-15T23:00:00Z';
const card=(n,name)=>({id:'ex5-'+n,setId:'ex5',number:String(n),name,printingQuotes:[]});
const snapshot=(...cards)=>({generatedAt:now,cards:Object.fromEntries(cards.map(c=>[c.id,c]))});
const cm=(...rows)=>({updated:now,catalogue:new Map(rows.map(([idProduct,name])=>[idProduct,{idProduct,idExpansion:1543,name}])),
 guide:new Map(rows.map(([idProduct,,guide])=>[idProduct,{idProduct,...guide}]))});
const read=(s,n)=>s.cards['ex5-'+n].printingQuotes;
test('Beldum standard and Energy Foil bind to the booster product, never Gym Challenge',()=>{
 const d=cm([276103,'Beldum [Magnetic Call | Metal Charge]',{trend:1.1,'trend-holo':4.49}],
  [280585,'Beldum [Magnetic Call | Metal Charge]',{trend:31.27}]);
 const s=snapshot(card(29,'Beldum'),card(50,'Swalot'),card(93,'Groudon ex'));
 apply(s,null,null,d);
 assert.deepEqual(read(s,29).map(x=>[x.printing.type,x.printing.foil,x.quote.amount,x.quote.productId]),
  [['normal','',1.1,276103],['reverse','energy',4.49,276103]]);
 assert.equal(read(s,50).length,2);
 assert.equal(read(s,93).length,1);
 const t=snapshot(card(29,'Beldum'));
 d.catalogue.delete(276103);
 apply(t,{cards:s.cards},null,d,'2026-12-25T00:00:00Z');
 assert.equal(read(t,29)[0].quote,null);
});
test('Wish Maker deck uses exact non-Holo TCG product, separate from holo',()=>{
 const s=snapshot(card(11,'Metagross'));
 const feed={updated:now,products:[{productId:125058,categoryId:3,groupId:1840,name:'Metagross - 11/101 (EX Hidden Legends)',extendedData:[{name:'Number',value:'011/101'}]}],
  prices:[{productId:125058,subTypeName:'Normal',marketPrice:4.8}]};
 const d=cm([276085,'Metagross [Metal Juncture | Squared Attack]',{trend:8.67,'trend-holo':40.31}]);
 apply(s,null,{1840:feed},d);
 assert.equal(read(s,11)[2].quote.source,'TCGplayer market');
 assert.deepEqual(read(s,11).map(x=>x.quote.amount),[8.67,40.31,4.8]);
 feed.products[0].extendedData[0].value='012/101';
 apply(s,null,{1840:feed},d,'2026-12-25T00:00:00Z');
 assert.equal(read(s,11)[2].quote,null);
});
test('UK tournament identity and exact UK championship rows survive; no documented UK row for foreign stamps',()=>{
 const s=snapshot(card(9,'Machamp'),card(64,'Machop'),card(29,'Beldum'),card(41,'Machoke'),card(21,'Metang'));
 const d=cm([449903,'Machamp [Overzealous | Brick Smash | Cross Chop]',{trend:57.73}],
  [449913,'Machop [Knuckle Punch | Karate Chop]',{trend:11.79}]);
 const stats=apply(s,null,null,d);
 assert.equal(stats.hiddenLegendsStampedPrices,2);
 assert.equal(read(s,9)[2].quote.productId,449903);
 assert.equal(read(s,64)[2].quote.productId,449913);
 for(const n of [29,41,21])assert.equal(read(s,n).length,2);
});
test('large-view rows use Energy Foil, preserve legacy ticks and keep exact variants separate',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const src=html.slice(html.indexOf('const HIDDEN_LEGENDS_NAMES='),html.indexOf('const FIRERED_LEAFGREEN_NAMES'));
 const cx=vm.createContext({
  normaliseNamedPrinting:p=>({foil:'',stamp:[],size:'standard',...p}),
  namedVariantKey:p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,'',p.size,p.stamp])),
  decodeNamedVariantKey:k=>k==='old-energy-holo'?{type:'holo',foil:'energy',size:'standard',stamp:[]}:null
 });
 vm.runInContext(src,cx);
 const rows=cx.getReviewedHiddenLegendsOptions(card(11,'Metagross'));
 assert.deepEqual(Array.from(rows,x=>x.label),['Holo','Reverse Holo (Energy Foil)','Non Holo (Wish Maker Deck)']);
 const legacy=(stamp)=>'v141:'+encodeURIComponent(JSON.stringify(['normal','','','standard',[stamp]]));
 assert.equal(cx.getLegacyHiddenLegendsEventKey(card(9,'Machamp'),legacy('national-championships')),cx.getReviewedHiddenLegendsOptions(card(9,'Machamp'))[2].key);
 assert.equal(cx.getLegacyHiddenLegendsEventKey(card(11,'Metagross'),legacy('national-championships')),'');
 assert.equal(cx.getReviewedHiddenLegendsOptions(card(93,'Groudon ex')).length,1);
 assert.equal(cx.isHiddenLegendsReverseAlias(card(11,'Metagross'),'old-energy-holo'),true);
 assert.equal(cx.isHiddenLegendsReverseAlias(card(29,'Beldum'),'reverseHolo'),true);
 assert.equal(cx.isHiddenLegendsReverseAlias(card(93,'Groudon ex'),'reverseHolo'),false);
 assert.equal(cx.getReviewedHiddenLegendsOptions({...card(11,'Metagross'),language:'ja'}),null);
});
