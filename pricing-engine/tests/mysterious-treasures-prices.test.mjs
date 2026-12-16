import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {applyMysteriousTreasuresPrices as apply} from '../scripts/mysterious-treasures-prices.mjs';
const now='2026-12-16T15:55:00Z';
const card=(n,name)=>({id:'dp2-'+n,setId:'dp2',number:String(n),name});
const snap=(...cards)=>({generatedAt:now,cards:Object.fromEntries(cards.map(c=>[c.id,c]))});
const script=readFileSync(new URL('../scripts/mysterious-treasures-prices.mjs',import.meta.url),'utf8');
const roster=script.split('\n').filter(l=>l.startsWith(' ["')).map(l=>JSON.parse(l.trimEnd().slice(1,-1)));
const cm=(...items)=>({updated:now,catalogue:new Map(items.map(([n])=>[277629+n,{idProduct:277629+n,idExpansion:1556,name:roster[n-1][1]}])),
 guide:new Map(items.map(([n,q])=>[277629+n,{idProduct:277629+n,...q}]))});
test('Mysterious Treasures replaces contradicted low trends without crossing finishes',()=>{
 const s=snap(card(2,'Alakazam'),card(15,'Raichu'),card(91,'Nidoran♀'));
 const direct=cm([2,{trend:2.71,avg1:25,avg7:13.75,avg30:48.58,low:1.99,'trend-holo':12.19}],
 [15,{trend:18.72,'trend-holo':.02,'low-holo':1.95,'avg1-holo':5.5,'avg7-holo':5.41,'avg30-holo':7.28}],
 [91,{trend:.19,'trend-holo':3.52}]);
 apply(s,null,null,direct);
 assert.deepEqual(Object.values(s.cards).map(c=>c.printingQuotes.map(q=>q.quote?.amount)),[[13.75,12.19],[18.72,5.41],[.19,3.52]]);
 assert.equal(s.cards['dp2-15'].printingQuotes[1].quote.field,'avg7');
});
test('Roster excludes reverse variants for LV.X and the secret rare, and preserves both deck rows',()=>{
 const s=snap(...roster.map(([name],i)=>card(i+1,name)));
 apply(s,null,null,cm([124,{trend:45.22,'trend-holo':27.77}]));
 assert.equal(roster.length,124);
 for(const [i,c] of Object.values(s.cards).entries()){
  assert.equal(c.baseFinish,i<18||i>=120?'holo':'normal');
  assert.equal(c.printingQuotes.some(q=>q.printing.type==='reverse'),i<120);
 }
 assert.equal(s.cards['dp2-124'].quote.amount,45.22);
 assert.equal(s.cards['dp2-21'].printingQuotes[2].printing.foil,'cosmos');
 assert.equal(s.cards['dp2-33'].printingQuotes[2].quote,null);
});
test('Viewer handles exact printed name variants, retains ownership keys and has distinct Rampardos artwork',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const normaliseNamedPrinting=p=>({type:p.type,foil:p.foil||'',subtype:'',size:'standard',stamp:[]});
 const namedVariantKey=p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp]));
 const cx=vm.createContext({normaliseNamedPrinting,namedVariantKey,decodeNamedVariantKey:()=>null});
 vm.runInContext(html.slice(html.indexOf('const MYSTERIOUS_TREASURES_NAMES'),html.indexOf('// Diamond & Pearl numbered')),cx);
 for(const [i,[name]] of roster.entries())assert.equal(cx.getReviewedMysteriousTreasuresOptions(card(i+1,name)).some(r=>r.key==='reverseHolo'),i<120);
 assert.equal(cx.getReviewedMysteriousTreasuresOptions(card(91,'Nidoran ♀')).length,2);
 assert.equal(cx.getReviewedMysteriousTreasuresOptions(card(121,'Electivire LV.X')).length,1);
 assert.equal(cx.getReviewedMysteriousTreasuresOptions(card(37,'Unown [I]')).length,2);
 const r=card(33,'Rampardos'), k=cx.getReviewedMysteriousTreasuresOptions(r)[2].key;
 assert.equal(cx.getMysteriousTreasuresOwnershipAlias(r,k),k);
 const m=JSON.parse(readFileSync(new URL('../../assets/variant-artwork/manifest.json',import.meta.url),'utf8')).byVariant;
 assert.match(m['dp2-33:'+k].image,/2bac77d4673b448b0ec04d84e4e81b44/);
});
