import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {applyFireRedLeafGreenPrices} from '../scripts/firered-leafgreen-prices.mjs';

const now='2026-12-15T21:00:00Z';
const card=(n,name)=>({id:'ex6-'+n,setId:'ex6',number:String(n),name,printingQuotes:[]});
const snapshot=(...cards)=>({generatedAt:now,cards:Object.fromEntries(cards.map(c=>[c.id,c]))});
const cm=(...rows)=>({updated:now,
 catalogue:new Map(rows.map(([idProduct,idExpansion,name])=>[idProduct,{idProduct,idExpansion,name}])),
 guide:new Map(rows.map(([idProduct,,,guide])=>[idProduct,{idProduct,...guide}]))});
const read=(s,n)=>s.cards['ex6-'+n].printingQuotes;
test('FireRed & LeafGreen has one Energy Foil parallel, not Holo or stamped duplicates',()=>{
 const s=snapshot(card(3,'Dewgong'),card(77,'Rattata'),card(105,'Charizard ex'));
 const d=cm([276179,1544,'Dewgong [Safeguard | Cold Breath | Aurora Beam]',{trend:12,'trend-holo':24}],
  [276253,1544,'Rattata [Collect | Scratch]',{trend:.32,'trend-holo':3,'avg1-holo':16,'avg7-holo':13,'avg30-holo':15}],
  [276281,1544,'Charizard ex [Energy Flame | Slash | Burn Down]',{trend:1700,'trend-holo':175}]);
 const stats=applyFireRedLeafGreenPrices(s,null,null,d);
 assert.deepEqual(read(s,3).map(x=>[x.printing.type,x.printing.foil,x.quote.amount]),[['holo','',12],['reverse','energy',24]]);
 assert.equal(read(s,77)[1].quote.amount,13);
 assert.equal(read(s,77)[1].quote.source,'Cardmarket 7-day avg');
 assert.equal(s.cards['ex6-105'].quote.amount,1700);
 assert.equal(read(s,105).length,1);
 assert.equal(stats.fireRedLeafGreenEnergyReverses,2);
});
test('FireRed & LeafGreen fallback uses only the exact reverse bucket and source number',()=>{
 const nowFeed={updated:now,products:[{productId:86456,groupId:1419,categoryId:3,name:'Kingler',
  extendedData:[{name:'Number',value:'26/112'}]}],prices:[{productId:86456,subTypeName:'Normal',marketPrice:2},
  {productId:86456,subTypeName:'Reverse Holofoil',marketPrice:26}]};
 const a=snapshot(card(26,'Kingler'),card(28,'Kingler'));
 applyFireRedLeafGreenPrices(a,null,{1419:nowFeed},null);
 assert.equal(read(a,26)[0].quote.amount,2);
 assert.equal(read(a,26)[1].quote.amount,26);
 assert.equal(a.cards['ex6-28'].quote,undefined);
 nowFeed.products[0].extendedData[0].value='27/112';
 const b=snapshot(card(26,'Kingler'));
 applyFireRedLeafGreenPrices(b,null,{1419:nowFeed},null);
 assert.equal(read(b,26)[1].quote,null);
});
test('Stamp products are distinct; rarity errors do not borrow regular prices',()=>{
 const s=snapshot(card(50,'Wartortle'),card(98,"Prof. Oak's Research"),card(67,'Magikarp'));
 const d=cm([881786,1544,'Wartortle [Water Gun | Smash Turn]',{trend:78}],
  [450633,3108,"Professor Oak's Research",{trend:127}],
  [276243,1544,'Magikarp [Surprise Attack | Ascension]',{trend:5,'trend-holo':80}]);
 applyFireRedLeafGreenPrices(s,null,null,d);
 assert.equal(read(s,50).find(x=>x.printing.stamp[0]==='pre-release').quote.amount,78);
 assert.equal(read(s,98).find(x=>x.printing.stamp[0]==='professor-program').quote.amount,127);
 assert.equal(read(s,67).filter(x=>x.printing.subtype==='rarity-error').length,2);
 assert(read(s,67).filter(x=>x.printing.subtype==='rarity-error').every(x=>x.quote===null));
});
test('FireRed & LeafGreen UI keeps exact numbers and reads legacy reverse ticks as the same printing',()=>{
 const h=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const code=h.slice(h.indexOf('const FIRERED_LEAFGREEN_NAMES'),h.indexOf('const ROCKET_RETURNS_NAMES'));
 const cx=vm.createContext({normaliseNamedPrinting:p=>p,namedVariantKey:p=>JSON.stringify(p),
   decodeNamedVariantKey:key=>key==='old-energy-holo'?{type:'holo',foil:'energy',size:'standard',stamp:[]}:null});
 vm.runInContext(code,cx);
 const row=(n,name)=>cx.getReviewedFireRedLeafGreenOptions(card(n,name));
 assert.equal(row(3,'Dewgong')[1].printing.foil,'energy');
 assert.equal(row(50,'Wartortle')[2].label,'Stamp (Prerelease)');
 assert.equal(row(98,"Prof. Oak's Research")[2].label,'Stamp (Professor Program)');
 assert.equal(row(103,'Multi Energy').length,2);
 assert.equal(row(104,'Blastoise ex').length,1);
 assert.equal(row(67,'Magikarp').length,4);
 assert.equal(cx.isFireRedLeafGreenReverseAlias(card(3,'Dewgong'),'old-energy-holo'),true);
 assert.equal(cx.isFireRedLeafGreenReverseAlias(card(3,'Dewgong'),'reverseHolo'),true);
 assert.equal(cx.isFireRedLeafGreenReverseAlias(card(104,'Blastoise ex'),'reverseHolo'),false);
 assert.equal(cx.getReviewedFireRedLeafGreenOptions({...card(50,'Wartortle'),language:'ja'}),null);
});
