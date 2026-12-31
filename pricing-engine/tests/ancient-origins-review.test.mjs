import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync,existsSync} from 'node:fs';
import {reviewedGapPriceRows} from '../scripts/reviewed-gap-price-rows.mjs';
import {applyCatalogueGapPrices} from '../scripts/thirtieth-variant-prices.mjs';
const root=existsSync('index.html')?'':'../';
const h=readFileSync(root+'index.html','utf8');
const assets=existsSync('assets/variant-artwork/manifest.json')?'assets/variant-artwork/':'../assets/variant-artwork/';
const manifest=JSON.parse(readFileSync(assets+'manifest.json','utf8')).byVariant;
const context=vm.createContext({sortSetCardVariantDefinitions:(_,o)=>o,isRegularExpansionReverse:()=>false});
const part=(a,b)=>h.slice(h.indexOf(a),h.indexOf(b));
vm.runInContext(part('function normaliseVariantToken(','function variantDisplayName('),context);
vm.runInContext(part('const LATE_BLACK_WHITE_REVIEW=','const DRAGONS_EXALTED_NAMES=')+'\nglobalThis.aor=ANCIENT_ORIGINS_REVIEW;',context);
const start=h.indexOf('function getSetVariantCategory(');vm.runInContext(h.slice(start,h.indexOf('\n}',start)+2),context);
const card=(n)=>({id:'xy7-'+n,setId:'xy7',number:String(n),name:context.aor.names[n-1],language:'en'});
const options=n=>context.getReviewedLateBlackWhiteOptions(card(n));
test('Ancient Origins has 100 numbered cards, 72 ordinary reverses and 16 distinct documented alternates',()=>{
 const counts={base:0,reverse:0,alternative:0};
 for(let n=1;n<=100;n++){
  const c=card(n), rows=options(n);assert.ok(rows,n);assert.equal(rows[0].key,'standard');
  assert.equal(rows[0].requiresExactBaseQuote,false,'retain verified numbered base product even for provider Normal bucket on full-art');
  assert.equal(new Set(rows.map(r=>r.key)).size,rows.length);
  for(const r of rows)counts[context.getSetVariantCategory(c,r.key,r.label,rows)]++;
  assert.equal(context.getReviewedLateBlackWhiteOptions({...c,name:'Not the correct card'}),null);
  assert.equal(context.getReviewedLateBlackWhiteOptions({...c,language:'ja'}),null);
  assert.equal(context.getReviewedLateBlackWhiteOptions({...c,setId:'xy8'}),null);
  assert.equal(context.getReviewedLateBlackWhiteOptions({...c,number:n+'a'}),null);
 }
 assert.deepEqual(counts,{base:100,reverse:72,alternative:16});
 for(const n of [11,14,18,20])assert.equal(options(n)[0].label,'Standard');
 for(const n of [12,15,17,21,26,54,60,67])assert.equal(options(n)[0].label,'Holo');
 for(const n of [15,17,26,54,60,67])assert.ok(options(n).slice(1).every(r=>r.printing.type!=='normal'));
 for(const n of [12,21])assert.ok(options(n).slice(1).some(r=>r.printing.type==='normal'));
 assert.equal(options(69).length,4);
 assert.equal(options(69)[1].key,'reverseHolo');
 assert.ok(options(69).slice(2).every(r=>r.printing.type==='reverse'&&r.printing.stamp.length===1&&r.label.includes('Stamp')));
 assert.equal(options(68).length,2);assert.equal(options(68)[1].printing.foil,'sheen');
});
test('exact scan keys preserve owner uploads and do not report shared base artwork for absent reverse scans',()=>{
 for(const n of [11,15,18,21]){
  const row=manifest['xy7-'+n+':reverseHolo'];assert.ok(row.manualUpload);assert.match(row.image,/^assets\/variant-artwork\/scans\/manual_xy7-/);
 }
 // The five review-time gaps may subsequently be filled by the owner upload workflow.
 // Accept only exact owner-upload routes, never the base scan or a generic fallback.
 const originalGaps=[32,35,50,67].map(n=>({n,key:'reverseHolo'}));
 originalGaps.push({n:68,key:options(68)[1].key});
 let recovered=0;
 for(const {n,key} of originalGaps){
  const id='xy7-'+n, scan=manifest[id+':'+key];
  if(!scan)continue;
  assert.equal(scan.manualUpload,true,id+' '+key);
  assert.equal(scan.cardId,id);
  assert.equal(scan.variantKey,key);
  assert.match(scan.image,new RegExp('^assets/variant-artwork/scans/manual_'+id+'_[a-f0-9]+\\.webp$'));
  assert.match(scan.uploadSha256,/^[a-f0-9]{64}$/);
  assert.notEqual(scan.image,manifest[id+':standard']?.image);
  recovered++;
 }
 const expected=[];
 for(let i=1;i<=100;i++)for(const r of options(i).slice(1)){
  const scan=manifest['xy7-'+i+':'+r.key];
  if(scan)expected.push(scan.image);
  assert.equal(context.getLateBlackWhiteOwnershipAlias(card(i),r.key),r.key);
 }
 assert.equal(expected.length,83+recovered);
 assert.equal(new Set(expected).size,expected.length);
 assert.equal(context.getLateBlackWhiteOwnershipAlias(card(15),'holo'),'standard');
 assert.equal(context.getLateBlackWhiteOwnershipAlias(card(21),options(21).find(r=>r.key!=='standard'&&r.printing.type==='normal').key),options(21).find(r=>r.key!=='standard'&&r.printing.type==='normal').key);
});
test('exact numbered prices only; daily refresh retains base and never fills a distinct alternate using a booster price',()=>{
 const specs=reviewedGapPriceRows.filter(r=>r.set==='xy7');assert.equal(specs.length,26);
 const now='2026-12-31T16:46:00Z',feed={},cards={};
 for(const s of specs){
   const c=card(+s.number), priced={amount:4,currency:'EUR',source:'Cardmarket 30-day avg'};
   cards[s.id]??={name:c.name.replace('-EX',' EX'),number:c.number,setId:'xy7',quote:priced,printingQuotes:[]};
   const g=feed[s.group]??={updated:now,products:[],prices:[]};
   g.products.push({productId:s.productId,groupId:s.group,categoryId:3,name:s.title,extendedData:[{name:'Number',value:s.printed}]});
   if(s.productId!==183196)g.prices.push({productId:s.productId,subTypeName:s.bucket,marketPrice:5});
 }
 const snap={cards,sets:{xy7:{}}};
 applyCatalogueGapPrices(snap,null,feed,null,now);
 for(const spec of specs){
  const r=snap.cards[spec.id];assert.equal(r.quote.amount,4);
  const row=r.printingQuotes.find(q=>JSON.stringify(q.printing)===JSON.stringify(spec.printing));
  if(spec.productId===183196)assert.equal(row,undefined);
  else assert.equal(row?.quote.productId,spec.productId,spec.id+' '+spec.productId);
 }
});
