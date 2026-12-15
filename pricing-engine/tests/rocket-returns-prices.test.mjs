import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {applyRocketReturnsPrices} from '../scripts/rocket-returns-prices.mjs';

const now='2026-12-15T21:00:00Z';
const card=(n,name)=>({id:'ex7-'+n,setId:'ex7',number:String(n),name,printingQuotes:[]});
const snap=(...cards)=>({cards:Object.fromEntries(cards.map(c=>[c.id,c]))});
const cm=(...a)=>({updated:now,
 catalogue:new Map(a.map(([idProduct,name])=>[idProduct,{idProduct,name,idExpansion:1545}])),
 guide:new Map(a.map(([idProduct,,v])=>[idProduct,{idProduct,...v}]))});
const tcg=(groupId,productId,name,number,subTypeName,marketPrice)=>({updated:now,
 products:[{categoryId:3,groupId,productId,name,extendedData:[{name:'Number',value:number}]}],
 prices:[{productId,subTypeName,marketPrice}]});
const quote=(s,id,stamp,foil='')=>s.cards['ex7-'+id].printingQuotes
 .find(x=>x.printing.stamp.join()===stamp&&x.printing.foil===foil)?.quote;

test('Rocket Returns booster, deck and prerelease prices stay separate',()=>{
 const s=snap(card(15,'Dark Dragonite'),card(37,'Dark Houndoom'));
 const d=cm([276307,'Dark Dragonite [Dark Trance | Double Wing Attack | Claw Swipe]',{trend:22,'trend-holo':880}],
  [276329,'Dark Houndoom [Fire Breath | Fire Payback]',{trend:30,'trend-holo':64}],
  [881787,'Dark Houndoom [Fire Breath | Fire Payback]',{trend:250}]);
 const f={1840:tcg(1840,97956,'Dark Dragonite - 15/109 (EX Team Rocket Returns)','015/109','Holofoil',140)};
 applyRocketReturnsPrices(s,null,f,d,now);
 assert.equal(quote(s,15,'set-logo').amount,880);
 assert.equal(quote(s,15,'','cosmos').productId,97956);
 assert.equal(quote(s,37,'pre-release').productId,881787);
 d.catalogue.delete(881787);
 applyRocketReturnsPrices(s,null,null,d,now);
 // The previous exact quote can persist temporarily; an ordinary card quote cannot.
 assert.equal(quote(s,37,'pre-release').productId,881787);
 const fresh=snap(card(37,'Dark Houndoom'));
 applyRocketReturnsPrices(fresh,null,null,d,now);
 assert.equal(quote(fresh,37,'pre-release'),null);
});
test('Gold Star uses the numbered base quote, never the cheap reverse column',()=>{
 const d=cm([276399,'Mudkip Gold Star [Whirlpool | Spring Back]',{trend:8000,'trend-holo':500}]);
 const s=snap(card(107,'Mudkip ☆'),card(109,'Mudkip ☆'));
 applyRocketReturnsPrices(s,null,null,d,now);
 assert.equal(s.cards['ex7-107'].quote.amount,8000);
 assert.equal(s.cards['ex7-107'].quote.productId,276399);
 assert.deepEqual(s.cards['ex7-107'].printingQuotes.map(x=>x.printing.type),['holo']);
 assert.equal(s.cards['ex7-109'].quote,undefined);
});
test('Rocket Returns viewer preserves canonical collection keys and removes phantom choices',()=>{
 const h=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const code=h.slice(h.indexOf('const ROCKET_RETURNS_NAMES'),h.indexOf('function hasExSetLogoBoosterReverse'));
 const cx=vm.createContext({normaliseNamedPrinting:(p)=>p,namedVariantKey:p=>JSON.stringify(p)});
 vm.runInContext(code,cx);
 const options=cx.getReviewedRocketReturnsOptions;
 const disk=options(card(15,'Dark Dragonite'));
 assert.equal(disk[0].key,'standard');
 assert.equal(disk[1].key,'reverseHolo');
 assert.equal(disk[2].label,'Pixel Cosmos Holo (James Deck)');
 assert.equal(disk[2].printing.foil,'cosmos');
 assert.equal(options(card(95,'R Energy')).length,2);
 assert.equal(options(card(96,"Rocket's Articuno ex")).length,1);
 assert.equal(options({...card(37,'Dark Houndoom'),number:'5'}),null);
 assert.equal(options({...card(37,'Dark Houndoom'),language:'ja'}),null);
 assert.equal(options({...card(37,'Dark Houndoom'),setId:'ex8'}),null);
});
