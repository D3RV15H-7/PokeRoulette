import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(name){
  const n=html.indexOf('function '+name+'(');
  assert.ok(n>=0,name);
  return html.slice(n,html.indexOf('\n}',n)+2);
}
const std={key:'standard',label:'Standard'},rev={key:'reverseHolo',label:'Reverse Holo'},alt={key:'cosmos',label:'Cosmos Holo'},zap={key:'error-key',label:'Holo (Evolution Box Error)',primary:true};
const fp=card=>'fp_'+card.setName.toLowerCase().replace(/[^a-z0-9]/g,'')+'_'+card.number.toLowerCase();
const plain=x=>JSON.parse(JSON.stringify(x));
const baseProgress=({total,collected,percentage})=>({total,collected,percentage});
function context(cards,owned){
 const ctx={
  memSetCardVariants:new Set(owned),memSetCardCol:new Set(),window:{tcgSetCardsCache:{}},
  setOverviewDetailCards:new Map(),
  filterCollectorCards:cards=>cards.filter(c=>!c.excluded),
  getAvailableSetCardVariants:card=>card.variants,
  getOwnedSetCardVariants:card=>Array.from(ctx.memSetCardVariants).filter(k=>k.startsWith(fp(card)+'__')).map(k=>k.split('__')[1]),
  isSetCardCollected:card=>ctx.memSetCardCol.has(fp(card))||ctx.memSetCardCol.has(card.id)||ctx.getOwnedSetCardVariants(card).length>0,
  isUnreleasedEnglishPromo:card=>!!card.unreleased,
  getSetVariantDisplayLabel:(_card,option)=>option.label,
  decodeNamedVariantKey:()=>null,isRegularExpansionReverse:()=>false,
  isStoredSetVariantName:key=>['standard','reverseHolo','cosmos','error-key'].includes(key),
  getCardFingerprint:fp,
  namedVariantKey:()=> 'error-key',normaliseNamedPrinting:p=>p,
  getDisplayedSetCardTotal:set=>set.total,
  resolveSetName:set=>set.name,getMcDonaldsSetInfo:()=>null,
  localStorage:{getItem:()=>null},getSetCardsCacheKey:id=>id,
  normalizedCollectorSetId:id=>id,COLLECTOR_SUBSET_MERGES:{merge:[{id:'sub',count:1}],'30th':[{id:'30th-c',count:30}]}
 };
 vm.createContext(ctx);
 vm.runInContext(['getThirtyRgbMewRank','getSetVariantCategory','getSetCollectionDotGroups','getSetVersionProgress','getSetCompletionLevel','getSetCompletionLabel','getSetCompletionTicks','getSetDetailProgress','isSavedOverviewBaseKey','buildSavedSetProgressIndex','savedSetCardCount','calculateOverviewSetProgressOriginal','calculateOverviewSetProgress'].map(extract).join('\n'),ctx);
 return ctx;
}
const set={id:'me06',name:'Delta Reign',total:141,printedTotal:103};
const cards=Array.from({length:141},(_,i)=>({id:'me06-'+(i+1),setName:set.name,number:String(i+1),variants:[std,rev,alt]}));
test('cached or cold overview matches 105/141 green, not 107 cards with any owned version',()=>{
 const c=context(cards,[...cards.slice(0,105).map(card=>fp(card)+'__standard'),fp(cards[105])+'__reverseHolo',fp(cards[106])+'__cosmos']);
 const index=c.buildSavedSetProgressIndex();
 for(const cached of [undefined,cards])assert.deepEqual(baseProgress(c.calculateOverviewSetProgress(set,index,cached)),{total:141,collected:105,percentage:74});
 assert.deepEqual(plain(c.getSetVersionProgress(cards).base),{total:141,collected:105});
 for(const card of cards.slice(105))c.memSetCardVariants.add(fp(card)+'__standard');
 assert.equal(c.calculateOverviewSetProgress(set,c.buildSavedSetProgressIndex(),cards).percentage,100);
 assert.match(c.getSetDetailProgress(141,141).stamp,/Complete/);
});
test('loaded checklists override stale saved keys and exclude artwork-only cards; legacy base supported without modifying storage',()=>{
 const set={id:'t',name:'Test Set',total:4};
 const cards=[1,2,3,4].map(n=>({id:'t-'+n,setName:set.name,number:String(n),variants:[std,rev]}));
 cards[3].unreleased=true;
 const c=context(cards,[fp(cards[0])+'__standard',fp(cards[1])+'__reverseHolo',fp(cards[3])+'__standard','fp_testset_999__standard']);
 c.memSetCardCol.add(fp(cards[1])); // Explicit Reverse wins over old tick.
 c.memSetCardCol.add(fp(cards[2])); // Legacy maps to Base.
 let result=c.calculateOverviewSetProgress(set,c.buildSavedSetProgressIndex(),cards);
 assert.deepEqual(baseProgress(result),{total:3,collected:2,percentage:67});
 assert.equal(c.memSetCardCol.size,2);
});
test('Fossil named primary is green even when corrected foil uses the standard storage key',()=>{
 const set={id:'base3',name:'Fossil',total:1};
 const card={id:'base3-15',setName:set.name,number:'15',variants:[zap,std,alt]};
 const c=context([card],[fp(card)+'__standard']);
 for(const cached of [undefined,[card]])assert.deepEqual(baseProgress(c.calculateOverviewSetProgress(set,c.buildSavedSetProgressIndex(),cached)),{total:1,collected:0,percentage:0});
 c.memSetCardVariants.add(fp(card)+'__error-key');
 for(const cached of [undefined,[card]])assert.deepEqual(baseProgress(c.calculateOverviewSetProgress(set,c.buildSavedSetProgressIndex(),cached)),{total:1,collected:1,percentage:100});
});
test('merged overview uses each subset base; opened merged checklist is authoritative',()=>{
 const set={id:'merge',name:'Merged',total:2,printedTotal:2};
 const main={id:'merge-1',setName:'Merged',number:'1',variants:[std,rev]};
 const sub={id:'sub-1',setName:'Sub',number:'1',variants:[std,rev]};
 const c=context([main,sub],[fp(main)+'__standard',fp(sub)+'__reverseHolo']);
 c.window.tcgSetCardsCache={merge:[main],sub:[sub]};
 assert.deepEqual(baseProgress(c.calculateOverviewSetProgress(set,c.buildSavedSetProgressIndex())),{total:2,collected:1,percentage:50});
 c.setOverviewDetailCards.set('merge',[main,sub]);
 c.memSetCardVariants.add(fp(sub)+'__standard');
 assert.deepEqual(baseProgress(c.calculateOverviewSetProgress(set,c.buildSavedSetProgressIndex())),{total:2,collected:2,percentage:100});
});

test('overview awards highest actual tier, cold counts cannot invent missing alternate roster',()=>{
 const set={id:'t',name:'Test Set',total:2};
 const cards=[1,2].map(n=>({id:'t-'+n,setName:set.name,number:String(n),variants:[std,rev,alt]}));
 const c=context(cards,cards.map(card=>fp(card)+'__standard'));
 const check=(expected,cached=cards)=>{
  const p=c.calculateOverviewSetProgress(set,c.buildSavedSetProgressIndex(),cached);
  assert.equal(p.completionLevel,expected);
  assert.match(c.getSetDetailProgress(p.collected,p.total,p.completionLevel).stamp,new RegExp('data-completion-level="'+expected+'"'));
 };
 check(1);
 cards.forEach(card=>c.memSetCardVariants.add(fp(card)+'__reverseHolo'));
 check(2);
 cards.forEach(card=>c.memSetCardVariants.add(fp(card)+'__cosmos'));
 check(3);
 assert.equal(c.calculateOverviewSetProgress(set,c.buildSavedSetProgressIndex()).completionLevel,1);
 c.memSetCardVariants.delete(fp(cards[0])+'__cosmos');check(2);
 c.memSetCardVariants.delete(fp(cards[0])+'__reverseHolo');check(1);
});

test('merged higher awards require every subset and actual alternate ownership',()=>{
 const set={id:'merge',name:'Merged',total:2,printedTotal:2};
 const main={id:'merge-1',setName:'Merged',number:'1',variants:[std,rev]};
 const sub={id:'sub-1',setName:'Sub',number:'1',variants:[std,alt]};
 const c=context([main,sub],[fp(main)+'__standard',fp(sub)+'__standard',fp(main)+'__reverseHolo']);
 c.window.tcgSetCardsCache={merge:[main],sub:[sub]};
 const progress=()=>c.calculateOverviewSetProgress(set,c.buildSavedSetProgressIndex());
 assert.equal(progress().completionLevel,2);
 c.memSetCardVariants.add(fp(sub)+'__cosmos');assert.equal(progress().completionLevel,3);
 delete c.window.tcgSetCardsCache.sub;
 c.memSetCardCol.add('sub-1');assert.equal(progress().completionLevel,1);
});
test('a partial cached checklist does not invent a higher award',()=>{
 const set={id:'t',name:'Test Set',total:2};
 const card={id:'t-1',setName:set.name,number:'1',variants:[std,rev,alt]};
 const c=context([card],[fp(card)+'__standard',fp(card)+'__reverseHolo',fp(card)+'__cosmos']);
 const p=c.calculateOverviewSetProgress(set,c.buildSavedSetProgressIndex(),[card]);
 assert.equal(p.completionLevel,1);
 assert.equal(p.versionTotals,null);
});

test('30th base progress excludes RGB in cold, cached and merged views; ticks remain intact',()=>{
 const set={id:'30th',name:'30th Celebration',total:191,printedTotal:128};
 const main=Array.from({length:158},(_,i)=>({id:'30th-'+(i+1),name:'Pokémon',number:String(i+1),setName:set.name,variants:[std]}));
 const classic=Array.from({length:30},(_,i)=>({id:'30th-c-'+(i+1),name:'Pokémon',number:String(i+1),setName:'30th Celebration: Classic Collection',variants:[std]}));
 const rgb=['R','G','B'].map(number=>({id:'30th-'+number.toLowerCase(),name:'Mew',setName:set.name,number,variants:[std]}));
 const c=context([...main,...classic,...rgb],[...main,...classic].map(card=>fp(card)+'__standard'));
 c.memSetCardVariants.add(fp(rgb[0])+'__standard');
 c.memSetCardCol.add('30th-g');
 const progress=()=>c.calculateOverviewSetProgress(set,c.buildSavedSetProgressIndex());
 assert.deepEqual(baseProgress(progress()),{total:188,collected:188,percentage:100});
 c.window.tcgSetCardsCache={'30th':[...main,...rgb],'30th-c':classic};
 assert.deepEqual(baseProgress(progress()),{total:188,collected:188,percentage:100});
 c.setOverviewDetailCards.set('30th',[...main,...classic,...rgb]);
 assert.deepEqual(baseProgress(progress()),{total:188,collected:188,percentage:100});
 assert.equal(progress().versionTotals.alternative.total,3);
 assert.equal(progress().versionTotals.alternative.collected,1);
 assert.equal(c.memSetCardVariants.has(fp(rgb[0])+'__standard'),true);
 assert.equal(c.memSetCardCol.has('30th-g'),true);
 c.memSetCardVariants.add(fp(rgb[1])+'__standard');c.memSetCardVariants.add(fp(rgb[2])+'__standard');
 assert.equal(progress().completionLevel,3);
});
