import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const eligibility=html.slice(html.indexOf('const BW_RELEASED_PROMO_TOTAL'),html.indexOf('function getSetCardVariantKey('));
const f=n=>{
 const start=html.indexOf('function '+n+'(');
 assert.notEqual(start,-1,n);
 return html.slice(start,html.indexOf('\n}',start)+2);
};
const promoSet={id:'bwp',name:'BW Black Star Promos',total:101,printedTotal:101};
const checklist=Array.from({length:101},(_,i)=>{
 const number='BW'+String(i+1).padStart(2,'0');
 return {id:'bwp-'+number,number,setName:promoSet.name};
});
const refs=checklist.filter(card=>['BW77','BW78'].includes(card.number));
const released=checklist.filter(card=>!refs.includes(card));
const fp=card=>'fp_'+card.setName.toLowerCase().replace(/[^a-z0-9]/g,'')+'_'+card.number.toLowerCase();
const std={key:'standard'},rev={key:'reverseHolo'};
function ctx(count){
 const real=released.slice(0,count).map(card=>fp(card)+'__standard');
 const oldRef=refs.map(card=>fp(card)+'__standard');
 const sandbox={getCardFingerprint:fp,filterCollectorCards:cards=>cards,hasAnySetCardVariant:card=>sandbox.memSetCardVariants.has(fp(card)+'__standard'),
  memSetCardCol:new Set(['bwp-BW77','bwp-BW78',fp(refs[0]),fp(refs[1])]),memSetCardVariants:new Set([...real,...oldRef]),isStoredSetVariantName:k=>k==='standard',is30thClassicCollectionSet:()=>false,resolveSetName:s=>s.name,getMcDonaldsSetInfo:()=>null,
  localStorage:{getItem:()=>null},window:{},getSetCardsCacheKey:()=>'',getAvailableSetCardVariants:()=>[std,rev],
  getSetVariantCategory:(_card,key)=>key===rev.key?'reverse':'base',getOwnedSetCardVariants:card=>sandbox.memSetCardVariants.has(fp(card)+'__standard')?['standard']:[],getSetVariantDisplayLabel:(_card,option)=>option.key,collectorDisplaySetName:card=>card.setName,
  getCardDisplayNumber:card=>card.number,document:{createElement:()=>({})}};
 vm.createContext(sandbox);
 vm.runInContext(eligibility+'\n'+['getSetCardVariantKey','isSetCardCollected','getDisplayedSetCardTotal','isSavedOverviewBaseKey','buildSavedSetProgressIndex','savedSetCardCount','getSetVersionProgress',
  'calculateOverviewSetProgressOriginal','getSetCompletionLevel','getSetCompletionLabel','getSetCompletionTicks','getSetDetailProgress','getSetBulkAddVariants','getSetCollectionDotGroups','renderZoomCardMeta','isHoloBaseCollectionOption','collectionTickMarkup','getSetVariantOptionsMarkup','getZoomEbayLinksByVariant'].map(f).join('\n'),sandbox);
 return sandbox;
}
test('all 99 released promos earn gold in cached and cold Sets progress',()=>{
 const c=ctx(99);
 for(const cards of [undefined,checklist]){
  const p=c.calculateOverviewSetProgressOriginal(promoSet,c.buildSavedSetProgressIndex(),cards);
  assert.equal(p.total,99);assert.equal(p.collected,99);assert.equal(p.percentage,100);
  assert.match(c.getSetDetailProgress(p.collected,p.total).stamp,/Complete/);
 }
});
test('missing a released card is not hidden by stale artwork keys, even with a partial checklist',()=>{
 const c=ctx(98);
 const keys=Array.from(c.memSetCardVariants),old=Array.from(c.memSetCardCol);
 for(const cards of [undefined,checklist,released.slice(0,98)]){
  const p=c.calculateOverviewSetProgressOriginal(promoSet,c.buildSavedSetProgressIndex(),cards);
  assert.equal(p.collected,98);assert.equal(p.total,99);assert.equal(p.percentage,99);
  assert.equal(c.getSetDetailProgress(p.collected,p.total).stamp,'');
 }
 assert.deepEqual(Array.from(c.memSetCardVariants),keys);assert.deepEqual(Array.from(c.memSetCardCol),old);
});
test('flag and block artwork-only references before pricing and leave other cards alone',()=>{
 const c=ctx(99);
 for(const card of refs){
  const out={replaceChildren:(...nodes)=>{out.children=nodes;}};
  c.renderZoomCardMeta(out,card);
  assert.equal(out.children.length,1);
  assert.match(out.children[0].textContent,/Unreleased/);
  assert.match(c.getSetVariantOptionsMarkup(card),/Artwork only/);
  assert.equal(c.getSetCollectionDotGroups(card,[],new Set()).length,0);
  assert.equal(c.getZoomEbayLinksByVariant(card,[]).size,0);
  assert.equal(c.getSetBulkAddVariants(card,'base').length,0);
  assert.equal(c.getSetBulkAddVariants(card,'reverse').length,0);
  assert.equal(c.getSetCardVariantKey(card,'standard'),'');assert.equal(c.isSetCardCollected(card),false);
 }
 const other={id:'bw3-77',number:'77',set:{id:'bw3'},setName:'Noble Victories'};
 assert.equal(c.getSetBulkAddVariants(other,'base')[0],std);
 assert.equal(c.getSetBulkAddVariants(other,'reverse')[0],rev);
 assert.equal(c.getDisplayedSetCardTotal({id:'bw3',total:102},[other]),1);
});
