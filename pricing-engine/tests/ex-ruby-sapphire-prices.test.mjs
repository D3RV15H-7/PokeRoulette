import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {applyExRubySapphirePrices as apply} from '../scripts/ex-ruby-sapphire-prices.mjs';

const now='2026-12-16T11:00:00Z';
const card=(n,name)=>({id:'ex1-'+n,setId:'ex1',number:String(n),name});
const snap=(...cards)=>({generatedAt:now,cards:Object.fromEntries(cards.map(c=>[c.id,c]))});
const code=readFileSync(new URL('../scripts/ex-ruby-sapphire-prices.mjs',import.meta.url),'utf8');
const roster=code.split('\n').filter(l=>l.startsWith(' ["')).map(l=>JSON.parse(l.trimEnd().slice(1,-1)));
const cm=(...items)=>({updated:now,catalogue:new Map(items.map(([n])=>[275648+n,{idProduct:275648+n,idExpansion:1539,name:roster[n-1][1]}])),
 guide:new Map(items.map(([n,b,r])=>[275648+n,{idProduct:275648+n,trend:b,'trend-holo':r}]))});

test('Ruby & Sapphire prices Goldeen and Makuhita decks and Reverse separately',()=>{
 const s=snap(card(55,'Goldeen'),card(57,'Makuhita'),card(93,'Darkness Energy'));
 const title='Darkness Energy (Special) - 93/109 (No E-Reader)';
 const tcg={1840:{updated:now,products:[{productId:560540,categoryId:3,groupId:1840,name:title,extendedData:[{name:'Number',value:'93/109'}]}],prices:[{productId:560540,subTypeName:'Normal',marketPrice:1.43}]}};
 const result=apply(s,null,tcg,cm([55,.3,5.26],[57,.29,2.68],[93,.9,.79]));
 assert.equal(result.exRubySapphireMirrorReverses,3);
 assert.deepEqual(Object.values(s.cards).map(c=>c.printingQuotes.map(q=>q.quote?.amount)),[[.3,5.26],[.29,2.68],[.9,.79,1.43]]);
 assert.equal(s.cards['ex1-93'].printingQuotes[2].printing.subtype,'no-e-reader');
});

test('Ruby & Sapphire booster roster has 109 main printings and 101 Reverses, without artist or League rows',()=>{
 const s=snap(...roster.map(([name],i)=>card(i+1,name)));
 apply(s,null,null,cm());
 for(const [i,c] of Object.values(s.cards).entries()){
  const n=i+1;
  assert.equal(c.baseFinish,n<=14 || n>=96&&n<=103?'holo':'normal');
  assert.equal(c.printingQuotes.some(r=>r.printing.type==='reverse'),n<=95||n>=104);
  assert.ok(c.printingQuotes.every(r=>r.printing.stamp.every(stamp=>stamp==='professor-program')));
 }
 assert.equal(Object.values(s.cards).filter(c=>c.printingQuotes.some(r=>r.printing.type==='reverse')).length,101);
 assert.equal(s.cards['ex1-104'].printingQuotes[2].quote,null);
});

test('UI exposes identical Ruby & Sapphire finish boundaries and exact scans without changing saved variant keys',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const cx=vm.createContext({normaliseNamedPrinting:p=>p,namedVariantKey:p=>JSON.stringify(p),decodeNamedVariantKey:()=>null});
 vm.runInContext(html.slice(html.indexOf('const EX_RUBY_SAPPHIRE_NAMES'),html.indexOf('// EX Sandstorm has unstamped')),cx);
 for(const [i,[name]] of roster.entries()){
  const c=card(i+1,name),rows=cx.getReviewedExRubySapphireOptions(c);
  assert.equal(rows.some(row=>row.key==='reverseHolo'),i<95||i>=103);
  assert.equal(rows[0].key,'standard');
  assert.equal(cx.getExRubySapphireOwnershipAlias(c,'unknown-event-stamp'),'unknown-event-stamp');
 }
 assert.equal(cx.getReviewedExRubySapphireOptions(card(55,'Makuhita')),null);
 const m=JSON.parse(readFileSync(new URL('../../assets/variant-artwork/manifest.json',import.meta.url),'utf8')).byVariant;
 assert.equal(Object.keys(m).filter(k=>/^ex1-.*:reverseHolo$/.test(k)).length,61);
 assert.equal(Object.keys(m).filter(k=>/^ex1-/.test(k)).length,72);
 assert.ok(m['ex1-109:v141:'+encodeURIComponent(JSON.stringify(['normal','','','standard',['professor-program']]))]);
});
