import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {applyGreatEncountersPrices as apply} from '../scripts/great-encounters-prices.mjs';

const now='2026-12-16T19:00:00Z';
const mk=(number,name)=>({id:'dp4-'+number,setId:'dp4',number:String(number),name});
const snap=(...cards)=>({generatedAt:now,cards:Object.fromEntries(cards.map(c=>[c.id,c]))});
const read=(f)=>readFileSync(f,'utf8');
const moduleSource=read('scripts/great-encounters-prices.mjs');
const roster=vm.runInNewContext(moduleSource.slice(moduleSource.indexOf('const cards ='),moduleSource.indexOf('const via='))+';({cards,extras})');
const fixture=()=>{
 const candidates=roster.cards.map(([name,cmName,productId,title,number],index)=>({n:index+1,card:mk(index+1,name),cmName,productId,title,number}));
 const build=(group,id,name,number)=>({productId:id,groupId:group,categoryId:3,name,extendedData:[{name:'Number',value:number}]});
 return {candidates,direct:{updated:now,guide:new Map(candidates.map(c=>[277902+c.n,{idProduct:277902+c.n,trend:c.n,'trend-holo':c.n+100}])),catalogue:new Map(candidates.map(c=>[277902+c.n,{idProduct:277902+c.n,name:c.cmName,idExpansion:1558}]))},feeds:{
  1405:{updated:now,products:candidates.map(c=>build(1405,c.productId,c.title,c.number)),prices:candidates.flatMap(c=>['Normal','Holofoil','Reverse Holofoil'].map(subTypeName=>({productId:c.productId,subTypeName,marketPrice:123})))},
  ...Object.fromEntries([1539,1840].map(group=>{const rows=Object.values(roster.extras).filter(x=>x[3]===group);return [group,{updated:now,products:rows.map(x=>build(...x.slice(3,7))),prices:rows.map(x=>({productId:x[4],subTypeName:x[10],marketPrice:4}))}]}))
 }};
};
test('all 106 base releases, 102 booster reverses, and five deck and League prints price separately',()=>{
 const {candidates,direct,feeds}=fixture(),s=snap(...candidates.map(c=>c.card));
 assert.deepEqual(apply(s,null,feeds,direct),{greatEncountersBasePrices:106,greatEncountersReverses:102,greatEncountersExtras:5});
 for(const n of [3,4,104]){
  assert.equal(s.cards['dp4-'+n].quote.productId,277902+n);
  assert.equal(s.cards['dp4-'+n].printingQuotes.length,n===104?1:2);
 }
 assert.equal(s.cards['dp4-6'].quote.productId,88315);
 assert.equal(s.cards['dp4-6'].printingQuotes[2].quote.productId,168358);
 assert.equal(s.cards['dp4-15'].printingQuotes[2].printing.foil,'league');
 assert.equal(s.cards['dp4-16'].printingQuotes[2].quote.productId,227094);
 assert.equal(s.cards['dp4-26'].printingQuotes[2].quote.productId,228152);
 assert.equal(s.cards['dp4-98'].printingQuotes[2].quote.productId,123192);
 assert.equal(s.cards['dp4-49'].printingQuotes.length,2);
});
test('repaired Cardmarket estimates use only the same printing; wrong number and stale fallback are rejected',()=>{
 const {direct,feeds}=fixture();
 direct.guide.set(277905,{idProduct:277905,trend:1.63,avg1:9.36,avg7:11.22,avg30:14.53,'trend-holo':37.77});
 direct.guide.set(278007,{idProduct:278007,trend:31.21,avg1:110,avg7:74.34,avg30:120.34});
 const s=snap(mk(3,'Darkrai'),mk(4,'Darkrai'),mk(105,'Dialga'),mk(29,'Unown [H]'));
 direct.guide.delete(277906);
 feeds[1405].products=feeds[1405].products.map(p=>p.productId===84699?{...p,extendedData:[{name:'Number',value:'3/106'}]}:p);
 apply(s,null,feeds,direct);
 assert.equal(s.cards['dp4-3'].quote.amount,11.22);
 assert.equal(s.cards['dp4-3'].printingQuotes[1].quote.amount,37.77);
 assert.equal(s.cards['dp4-4'].quote,null);
 assert.equal(s.cards['dp4-105'].quote.amount,74.34);
 assert.equal(s.cards['dp4-29'].printingQuotes[1].quote.productId,277931);
 apply(s,structuredClone(s),{},null,'2026-12-28T13:45:00Z');
 assert.equal(s.cards['dp4-3'].quote,null);
});
test('all UI rows use exact roster, artwork and legacy League ownership keys',()=>{
 const html=read('index.html');
 const printing=p=>({type:p.type,foil:p.foil||'',subtype:'',size:'standard',stamp:p.stamp||[]});
 const key=p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp]));
 const decode=v=>{ if(!v.startsWith('v141:'))return null;const [type,foil,subtype,size,stamp]=JSON.parse(decodeURIComponent(v.slice(5)));return {type,foil,subtype,size,stamp}; };
 const ctx=vm.createContext({normaliseNamedPrinting:printing,namedVariantKey:key,decodeNamedVariantKey:decode});
 vm.runInContext(html.slice(html.indexOf('const GREAT_ENCOUNTERS_NAMES'),html.indexOf('// Secret Wonders numbered')),ctx);
 for(const [i,[name]] of roster.cards.entries()){
  const n=i+1;
  const opts=ctx.getReviewedGreatEncountersOptions({...mk(n,name),printedNumber:n+'/106'});
  assert.equal(opts?.some(r=>r.key==='reverseHolo'),n<=102);
  assert.equal(opts.length,1+(n<=102?1:0)+(roster.extras[n]?1:0));
 }
 assert.equal(ctx.getReviewedGreatEncountersOptions(mk(103,'Cresselia LV.X')).length,1);
 assert.equal(ctx.getReviewedGreatEncountersOptions({...mk(29,'Unown [H]'),language:'ja'}),null);
 assert.equal(ctx.getReviewedGreatEncountersOptions(mk(7,'Darkrai')),null);
 const league=ctx.getGreatEncountersOwnershipAlias(mk(15,'Claydol'),key(printing({type:'holo',foil:'league'})));
 assert.equal(league,key(printing({type:'reverse',foil:'league'})));
 const manifest=JSON.parse(readFileSync(new URL('../../assets/variant-artwork/manifest.json',import.meta.url),'utf8')).byVariant;
 assert.equal(Object.keys(manifest).filter(k=>/^dp4-/.test(k)).length,5);
 for(const n of Object.keys(roster.extras)){
  const row=ctx.getReviewedGreatEncountersOptions(mk(n,roster.cards[n-1][0]))[2];
  assert.match(manifest['dp4-'+n+':'+row.key].image,/^https:\/\/img\.cardcorpus\.com\/s1\/480\/[a-f0-9]+\.avif$/);
 }
});
