import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {applyUnseenForcesPrices} from '../scripts/unseen-forces-prices.mjs';

const now='2026-12-15T21:25:00Z';
const make=(setId,number,name)=>({id:setId+'-'+number,setId,number:String(number),name,printingQuotes:[]});
const snap=(...cards)=>({cards:Object.fromEntries(cards.map(c=>[c.id,c]))});
const cm=(...a)=>({updated:now,
 catalogue:new Map(a.map(([idProduct,name])=>[idProduct,{idProduct,name,idExpansion:1548}])),
 guide:new Map(a.map(([idProduct,,v])=>[idProduct,{idProduct,...v}]))});
const quote=(s,id,stamp='',foil='')=>s.cards[id].printingQuotes.find(x=>x.printing.stamp.join()===stamp&&x.printing.foil===foil)?.quote;
test('Unown pins each printed symbol to its own listing and filters wrong history',()=>{
 const a=make('exu','A','Unown'),o=make('exu','O','Unown'),bang=make('exu','!','Unown'),q=make('exu','%3F','Unown');
 const info=(id,letter,values)=>[id,'Unown ['+letter+'] [Shuffle | Hidden Power]',values];
 const d=cm(info(276620,'A',{trend:218.17,avg7:17.44,avg1:20.65,avg30:102.54}),info(276623,'O',{trend:13.32}),
  info(276638,'!',{trend:47.61}),info(276646,'?',{trend:40.86}));
 const s=snap(a,o,bang,q);
 applyUnseenForcesPrices(s,null,null,d,now);
 assert.deepEqual(Object.keys(s.cards).map(id=>[quote(s,id).productId,quote(s,id).amount]),
  [[276620,17.44],[276623,13.32],[276638,47.61],[276646,40.86]]);
 const wrong=snap({...o,printingQuotes:s.cards[bang.id].printingQuotes});
 applyUnseenForcesPrices(wrong,null,null,cm(),now);
 assert.equal(wrong.cards[o.id].quote,null);
});
test('Unseen Forces uses a corroborated week for a nominal base and never for the deck copy',()=>{
 const s=snap(make('ex10',27,'Ho-Oh'));
 const d=cm([276673,'Ho-Oh [Gust | Sacred Fire]',{trend:0.02,avg7:5.15,avg1:19.89,avg30:25.72,
  'trend-holo':0.02,'avg7-holo':56.2,'avg30-holo':236.54,'low-holo':5}]);
 applyUnseenForcesPrices(s,null,null,d,now);
 assert.equal(s.cards['ex10-27'].quote.amount,5.15);
 assert.equal(quote(s,'ex10-27','set-logo').amount,56.2);
 assert.equal(quote(s,'ex10-27','','cosmos'),null);
 d.guide.get(276673).avg1=0.02;
 applyUnseenForcesPrices(s,null,null,d,now);
 assert.equal(s.cards['ex10-27'].quote.amount,0.02);
});
test('Unseen Forces UI has one Holo per symbol and stops booster Reverses at #100',()=>{
 const h=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const c=vm.createContext({normaliseNamedPrinting:p=>p,namedVariantKey:p=>JSON.stringify(p)});
 vm.runInContext(h.slice(h.indexOf('const UNSEEN_FORCES_NAMES'),h.indexOf('function hasExSetLogoBoosterReverse')),c);
 assert.equal(c.reviewedUnseenUnownSymbol(make('exu','%3F','Unown')),'?');
 assert.equal(c.reviewedUnseenUnownSymbol({...make('exu','%3F','Unown'),number:'!'}),'');
 assert.equal(c.getReviewedUnseenForcesOptions(make('exu','%3F','Unown')).length,1);
 assert.equal(c.getReviewedUnseenForcesOptions(make('ex10',100,'Warp Energy'))[1].key,'reverseHolo');
 assert.equal(c.getReviewedUnseenForcesOptions(make('ex10',101,'Blissey ex')).length,1);
 assert.deepEqual(JSON.parse(JSON.stringify(c.getReviewedUnseenForcesOptions(make('ex10',29,'Lugia')))).map(x=>x.label),
   ['Standard','Stamped Reverse','Pixel Cosmos Holo (Silvery Ocean Deck)']);
});
test('Unown question-mark lookup does not fall back to exclamation',async()=>{
 const c=vm.createContext({});
 vm.runInContext(readFileSync('../assets/variant-artwork/cardcorpus-artwork.js','utf8'),c);
 const a=c.cardCorpusArtwork, set='english/ex-unseen-forces';
 const makeScan=(symbol)=>({name:'Unown',set,language:'en',number:{printed:symbol+'/28',short:symbol},defaultVariant:'holo',
   variants:[{id:'holo',role:'standard',finish:'holo',picture:{front:{image:a.unseenUnownFront(symbol).split('/').at(-1).split('.')[0]}}}]});
 const resolve=a.createResolver({loadMap:async()=>({exu:set}),fetchSet:async()=>({id:set,language:'en',cards:['!','?'].map(makeScan)})});
 const printing={type:'holo',foil:'',stamp:[],size:'standard',subtype:''};
 const found=await resolve(make('exu','%3F','Unown'),printing,true,[]);
 assert.equal(found.image,a.unseenUnownFront('?'));
 assert.notEqual(found.image,a.unseenUnownFront('!'));
});
