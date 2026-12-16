import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {applyExDragonPrices as apply} from '../scripts/ex-dragon-prices.mjs';
const now='2026-12-16T10:00:00Z';
const card=(n,name,productId)=>({id:'ex3-'+n,setId:'ex3',number:String(n),name,quote:{productId}});
const snap=(...cards)=>({generatedAt:now,cards:Object.fromEntries(cards.map(c=>[c.id,c]))});
const cm=(...items)=>({updated:now,
 catalogue:new Map(items.map(([idProduct,name])=>[idProduct,{idProduct,idExpansion:1541,name}])),
 guide:new Map(items.map(([idProduct,,data])=>[idProduct,{idProduct,...data}]))});
test('Flygon #15 and Salamence #19 no longer borrow the e-League prices',()=>{
 const f=card(15,'Flygon',280583),s=card(19,'Salamence',280584);
 const x=snap(f,s,card(4,'Flygon'));
 apply(x,null,null,cm(
 [275892,'Flygon [Sand Guard | Air Slash]',{trend:2.5,'trend-holo':16.22}],
 [280583,'Flygon [Sand Guard | Air Slash]',{trend:54.18}],
 [275896,'Salamence [Intimidating Fang | Dragon Flame]',{trend:2.61,'trend-holo':42.84}],
 [280584,'Salamence [Intimidating Fang | Dragon Flame]',{trend:74.59}]));
 for(const [n,id,b,r] of [[15,275892,2.5,16.22],[19,275896,2.61,42.84]]){
  assert.deepEqual(x.cards['ex3-'+n].printingQuotes.map(q=>[q.printing.type,q.quote.productId,q.quote.amount]),[['normal',id,b],['reverse',id,r]]);
 }
 assert.equal(x.cards['ex3-4'].quote,null);
});
test('no tournament price is borrowed for secrets or Gyarados',()=>{
 const x=snap(card(100,'Charizard',449323),card(32,'Gyarados',881760));
 apply(x,null,null,cm(
 [275977,'Charizard [Collect Fire | Flame Pillar]',{trend:478.44,'trend-holo':169.55}],
 [449323,'Charizard [Collect Fire | Flame Pillar]',{trend:1446.97}],
 [275909,'Gyarados [Dragon Crush | Aqua Sonic]',{trend:5.87,'trend-holo':94.55}],
 [881760,'Gyarados [Dragon Crush | Aqua Sonic]',{trend:250.03}]));
 assert.deepEqual(x.cards['ex3-100'].printingQuotes.map(q=>[q.printing.type,q.quote.productId]),[['holo',275977]]);
 assert.deepEqual(x.cards['ex3-32'].printingQuotes.map(q=>[q.printing.type,q.quote.productId]),[['normal',275909],['reverse',275909]]);
});
test('reviewed UI keeps legacy reverse key and grants exact scans only for the verified printings',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const code=html.slice(html.indexOf('const EX_DRAGON_NAMES'),html.indexOf('// EX Team Magma vs Team Aqua has unstamped'));
 const cx=vm.createContext({normaliseNamedPrinting:p=>p,decodeNamedVariantKey:k=>k==='mirror'?{type:'reverse',foil:'mirror',size:'standard',stamp:[]}:null});
 vm.runInContext(code,cx);
 assert.deepEqual(Array.from(cx.getReviewedExDragonOptions(card(15,'Flygon')),x=>x.label),['Standard','Reverse Holo (Mirror Foil)']);
 for (const [n,name] of [[89,'Ampharos ex'],[98,'Charmander'],[99,'Charmeleon'],[100,'Charizard']])
  assert.deepEqual(Array.from(cx.getReviewedExDragonOptions(card(n,name)),x=>x.label),['Holo']);
 assert.equal(cx.getExDragonOwnershipAlias(card(15,'Flygon'),'mirror'),'reverseHolo');
 assert.equal(cx.getExDragonOwnershipAlias(card(15,'Flygon'),'old-event'),'old-event');
 assert.equal(cx.getReviewedExDragonOptions({...card(15,'Flygon'),language:'ja'}),null);
 const m=JSON.parse(readFileSync(new URL('../../assets/variant-artwork/manifest.json',import.meta.url),'utf8')).byVariant;
 assert.match(m['ex3-32:reverseHolo'].image,/30d643eec7fe163e13dc212e29e41a29/);
 assert.equal(m['ex3-1:reverseHolo'],undefined);
 assert.equal(Object.keys(m).filter(k=>k.startsWith('ex3-')).length,68);
});
