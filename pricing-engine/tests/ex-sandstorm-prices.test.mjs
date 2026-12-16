import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {applyExSandstormPrices as apply} from '../scripts/ex-sandstorm-prices.mjs';
const now='2026-12-16T10:30:00Z';
const card=(n,name)=>({id:'ex2-'+n,setId:'ex2',number:String(n),name});
const snap=(...cards)=>({generatedAt:now,cards:Object.fromEntries(cards.map(c=>[c.id,c]))});
const cm=(...items)=>({updated:now,catalogue:new Map(items.map(([idProduct,name])=>[idProduct,{idProduct,idExpansion:1540,name}])),
 guide:new Map(items.map(([idProduct,,data])=>[idProduct,{idProduct,...data}]))});
test('Sandstorm Eevee and its evolutions price each numbered finish independently',()=>{
 const x=snap(card(16,'Espeon'),card(24,'Umbreon'),card(63,'Eevee'));
 const title=n=>['Espeon','Umbreon','Eevee'][[16,24,63].indexOf(n)];
 const actual=readFileSync(new URL('../scripts/ex-sandstorm-prices.mjs',import.meta.url),'utf8');
 const listings=Object.fromEntries(actual.split('\n').filter(l=>l.startsWith(' ["')).map(l=>JSON.parse(l.trimEnd().slice(1,-1))).map(x=>[x[0],x[1]]));
 apply(x,null,null,cm(...[[16,5.45,43.13],[24,9.91,129.19],[63,2.69,25.68]].map(([n,b,r])=>[275777+n,listings[title(n)],{trend:b,'trend-holo':r}])));
 assert.deepEqual(Object.values(x.cards).map(c=>c.printingQuotes.map(q=>[q.printing.type,q.quote?.amount])),[
 [['normal',5.45],['reverse',43.13]],[['normal',9.91],['reverse',129.19]],[['normal',2.69],['reverse',25.68]]]);
});
test('Gardevoir and Typhlosion use corroborated weekly values for severely low trends',()=>{
 const x=snap(card(96,'Gardevoir ex'),card(99,'Typhlosion ex'));
 const code=readFileSync(new URL('../scripts/ex-sandstorm-prices.mjs',import.meta.url),'utf8');
 const cmName=name=>JSON.parse(code.split('\n').find(l=>l.startsWith(' ["'+name+'"')).slice(1,-1))[1];
 apply(x,null,null,cm([275873,cmName('Gardevoir ex'),{trend:1.85,avg1:28,avg7:27.27,avg30:55.24,low:7.5}],
 [275876,cmName('Typhlosion ex'),{trend:14.09,avg1:99.9,avg7:70.18,avg30:87.58,low:7.48}]));
 assert.deepEqual(Object.values(x.cards).map(c=>[c.quote?.amount,c.quote?.source,c.printingQuotes.length]),
 [[27.27,'Cardmarket 7-day avg',1],[70.18,'Cardmarket 7-day avg',1]]);
});
test('UI keeps the numbered finishes, unmodified ownership keys, and 70 distinct foil scans',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const code=html.slice(html.indexOf('const EX_SANDSTORM_NAMES'),html.indexOf('// EX Dragon has unstamped'));
 const cx=vm.createContext({normaliseNamedPrinting:p=>p,decodeNamedVariantKey:()=>null});
 vm.runInContext(code,cx);
 assert.deepEqual(Array.from(cx.getReviewedExSandstormOptions(card(1,'Armaldo')),v=>v.label),['Holo','Reverse Holo (Mirror Foil)']);
 assert.deepEqual(Array.from(cx.getReviewedExSandstormOptions(card(93,'Multi Energy')),v=>v.key),['standard','reverseHolo']);
 assert.equal(cx.getReviewedExSandstormOptions(card(94,'Aerodactyl ex')).length,1);
 assert.equal(cx.getReviewedExSandstormOptions(card(98,'Aerodactyl ex')),null);
 assert.equal(cx.getExSandstormOwnershipAlias(card(1,'Armaldo'),'prerelease-key'),'prerelease-key');
 const m=JSON.parse(readFileSync(new URL('../../assets/variant-artwork/manifest.json',import.meta.url),'utf8')).byVariant;
 for(const n of [16,24,63])assert.match(m['ex2-'+n+':reverseHolo'].image,/^https:\/\/img[.]cardcorpus[.]com\//);
 assert.equal(Object.keys(m).filter(k=>k.startsWith('ex2-')).length,70);
});
