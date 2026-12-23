import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
import {applyGenerationsPrices as apply,GENERATIONS_ROWS as rows,GENERATIONS_STAMPS as stamps} from '../scripts/generations-prices.mjs';
const now='2026-12-23T20:53:07Z';
const create=()=>({generatedAt:now,cards:Object.fromEntries(rows.map(([number,name])=>['g1-'+number,{setId:'g1',number,name}]))});
const direct=()=>({updated:now,catalogue:new Map(rows.flatMap(([n,name,id,title])=>[[id,{idProduct:id,idExpansion:1693,name:title}],...(stamps[n]?[[stamps[n],{idProduct:stamps[n],idExpansion:1693,name:title}]]:[])])),guide:new Map(rows.flatMap(([n,name,id])=>[[id,{idProduct:id,trend:2,'trend-holo':3}],...(stamps[n]?[[stamps[n],{idProduct:stamps[n],trend:20}]]:[])]))});
const feeds=Object.fromEntries([1728,1729].map(group=>[group,{updated:now,products:rows.filter(r=>r[4]===group).map(r=>({categoryId:3,groupId:group,productId:r[5],name:r[6],extendedData:[{name:'Number',value:r[7]}]})),prices:rows.filter(r=>r[4]===group).flatMap(r=>[{productId:r[5],subTypeName:r[8],marketPrice:5},...(r[9]?[{productId:r[5],subTypeName:'Reverse Holofoil',marketPrice:6}]:[])])}]));
test('115 numbered bases, 69 regular reverses, 8 separately priced UK GAME stamps',()=>{
 const s=create();
 assert.deepEqual(apply(s,null,feeds,direct(),now),{generationsBasePrices:115,generationsReversePrices:69,generationsStampPrices:8,generationsUnpriced:0});
 for(const r of rows){
  const c=s.cards['g1-'+r[0]];
  assert.equal(c.printingQuotes.length,1+Number(r[9])+Number(Boolean(stamps[r[0]])));
  assert.equal(c.quote.productId,r[2]);
  assert(c.printingQuotes.every(q=>q.quote.source==='Cardmarket trend'));
  if(stamps[r[0]])assert.equal(c.printingQuotes[2].quote.productId,stamps[r[0]]);
 }
});
test('TCG fallback matches exact group, printed collector number and bucket; RC no parallel',()=>{
 const s=create();apply(s,null,feeds,null,now);
 assert.equal(s.cards['g1-15'].printingQuotes[1].quote.amount,6);
 assert.equal(s.cards['g1-23'].printingQuotes[1].quote.productId,113681);
 assert.equal(s.cards['g1-RC29'].quote.productId,113771);
 assert(s.cards['g1-RC8'].printingQuotes.every(q=>q.printing.type!=='reverse'));
 assert(s.cards['g1-14'].printingQuotes[2].quote===null);
 const broken=create(),wrong=structuredClone(feeds);
 wrong[1728].products.find(p=>p.productId===113681).extendedData[0].value='22/83';
 apply(broken,null,wrong,null,now);
 assert(broken.cards['g1-23'].printingQuotes.every(q=>!q.quote));
});
test('missing sources retain recent exact quote, wrong source identity does not; variant aliases preserved',()=>{
 const prior=create();apply(prior,null,feeds,direct(),now);
 const next=create();apply(next,prior,null,null,now);
 assert.deepEqual(next.cards['g1-14'].printingQuotes,prior.cards['g1-14'].printingQuotes);
 const conflict=create(),d=direct();d.catalogue.get(stamps[14]).name='Wrong product';apply(conflict,prior,feeds,d,now);
 assert.equal(conflict.cards['g1-14'].printingQuotes[2].quote,null);
});
test('viewer exact roster uses stable base/reverse ownership keys and hides unsupported RC rows',()=>{
 const staged=new URL('../index.html',import.meta.url);
 const html=readFileSync(existsSync(staged)?staged:new URL('../../index.html',import.meta.url),'utf8');
 const c=vm.createContext({});
 const slice=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b));
 vm.runInContext(slice('function normaliseVariantToken(','function variantDisplayName('),c);
 vm.runInContext(slice('function reviewedRuleNameMatchesV322(','function getReviewedPriceRuleV322('),c);
 vm.runInContext(slice('const GENERATIONS_REVIEWED_PRINTINGS =','function getNamedCardVariantDefinitions('),c);
 for(const r of rows){
  const [n,name,,,,,,,bucket,reverse]=r;
  const card={id:'g1-'+n,setId:'g1',number:n,name};
  const options=c.reviewedGenerationsOptions(card);
  assert.equal(options[0].key,'standard');
  assert.equal(options[0].printing.type,bucket==='Holofoil'?'holo':'normal');
  assert.equal(options.some(o=>o.key==='reverseHolo'),reverse,n);
  assert.equal(options.length,1+Number(reverse)+Number(Boolean(stamps[n])));
  assert.equal(c.reviewedGenerationsOptions({...card,language:'ja'}),null);
  assert.equal(c.reviewedGenerationsOptions({...card,number:n+'/99'}),null);
 }
});

test('182 exact Generations artwork entries do not duplicate base scans for missing reverses',()=>{
 const staged=new URL('../assets/variant-artwork/manifest.json',import.meta.url);
 const manifest=JSON.parse(readFileSync(existsSync(staged)?staged:new URL('../../assets/variant-artwork/manifest.json',import.meta.url),'utf8')).byVariant;
 const entries=Object.entries(manifest).filter(([key])=>key.startsWith('g1-'));
 assert.equal(entries.length,182);
 const missing=new Set(['35','75','76','77','78','79','80','81','82','83']);
 for(const [n,name,,,,,,,,reverse] of rows){
   const base=manifest['g1-'+n+':standard'];
   assert.ok(base?.image.includes('img.cardcorpus.com'),n);
   const rev=manifest['g1-'+n+':reverseHolo'];
   if(reverse&&!missing.has(n)){assert.ok(rev,n);assert.notEqual(rev.image,base.image,n);}
   else assert.equal(rev,undefined,n);
   if(stamps[n]){
     const key='g1-'+n+':v141:'+encodeURIComponent(JSON.stringify(['holo','','','standard',['20th-anniversary']]));
     assert.ok(manifest[key],key);assert.notEqual(manifest[key].image,base.image,n);
   }
 }
});
