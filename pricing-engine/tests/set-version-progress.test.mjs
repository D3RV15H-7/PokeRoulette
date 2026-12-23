import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(name) {
  const start=html.indexOf('function '+name+'(');
  assert.ok(start>=0,name);
  return html.slice(start,html.indexOf('\n}',start)+2);
}
const api=runInNewContext(['getThirtyRgbMewRank','getSetVariantCategory','getSetCollectionDotGroups','getSetVersionProgress','getSetVersionProgressMarkup','getSetCompletionLevel','getSetCompletionLabel','getSetCompletionTicks','getSetDetailProgress','getSetBulkAddVariants','matchesSetVersionOwnership'].map(extract).join('\n')+'\n;({getSetVersionProgress,getSetVersionProgressMarkup,getSetBulkAddVariants,matchesSetVersionOwnership,getSetCompletionLevel})',{
  getAvailableSetCardVariants:card=>card.variants,
  getOwnedSetCardVariants:card=>card.owned,
  isUnreleasedEnglishPromo:card=>card.unreleased,
  getSetVariantDisplayLabel:(_card,option)=>option.label,
  decodeNamedVariantKey:()=>null,
  isRegularExpansionReverse:()=>false,
});
const base={key:'standard',label:'Holo'};
const reverse={key:'reverseHolo',label:'Reverse'};
const secondReverse={key:'other-reverse',label:'Reverse · Stamp (30th Anniversary)'};
const league={key:'league',label:'Reverse Holo · Stamp (Pokémon League)',printing:{foil:'league',type:'reverse'}};
const deck={key:'deck',label:'Cosmos Holo'};
const cards=[
  {variants:[base,reverse,secondReverse,league,deck],owned:['standard','reverseHolo','league','old-excluded-key']},
  {variants:[reverse],owned:['reverseHolo']}, // sole reverse finish is the green base
  {variants:[base,reverse],owned:['reverseHolo']},
  {variants:[base],owned:['standard'],unreleased:true},
];
const plain=x=>JSON.parse(JSON.stringify(x));
test('progress counts exact printings; Master target is base and reverse, alternates are bonus copies',()=>{
  assert.deepEqual(plain(api.getSetVersionProgress(cards)),{
    base:{collected:2,total:3},reverse:{collected:2,total:2},alternative:{collected:1,total:3},master:{collected:5,total:8}
  });
  const totals=api.getSetVersionProgress(cards);
  const master=api.getSetVersionProgressMarkup(totals,'master');
  assert.match(master,/Master<\/span><span class="tcg-version-progress-count"[^>]*>5\/5 · 80%/);
  assert.match(master,/data-progress-kind="base"/);
  assert.match(master,/data-progress-kind="reverse"/);
  assert.match(master,/data-progress-kind="alternative"/);
  assert.equal((master.match(/tcg-version-completion-box/g)||[]).length,4);
  const baseOnly=api.getSetVersionProgressMarkup(totals,'base');
  assert.match(baseOnly,/2\/3 · 67%/);
  assert.doesNotMatch(baseOnly,/data-progress-kind="(?:alternative|reverse)"/);
  assert.equal((baseOnly.match(/tcg-version-completion-box/g)||[]).length,1);
});
test('completion indicators update by exact tick; zero-version categories never appear complete',()=>{
  const fixture={variants:[base,reverse,league],owned:['standard','reverseHolo']};
  const a=api.getSetVersionProgress([fixture]);
  const master=api.getSetVersionProgressMarkup(a,'master');
  assert.match(master,/aria-label="Base: Complete"/);
  assert.match(master,/aria-label="Reverse: Complete"/);
  assert.match(master,/aria-label="Alternate: Incomplete"/);
  assert.match(master,/aria-label="Master Set"/);
  fixture.owned=['standard','league'];
  const b=api.getSetVersionProgress([fixture]);
  assert.match(api.getSetVersionProgressMarkup(b,'master'),/aria-label="Reverse: Incomplete"/);
  assert.match(api.getSetVersionProgressMarkup(b,'master'),/aria-label="Alternate: Complete"/);
  fixture.owned=['standard','reverseHolo','league'];
  assert.match(api.getSetVersionProgressMarkup(api.getSetVersionProgress([fixture]),'master'),/aria-label="Master Set Plus"/);
  const sole=api.getSetVersionProgress([{variants:[base],owned:['standard']}]);
  const m=api.getSetVersionProgressMarkup(sole,'master');
  assert.match(m,/aria-label="Reverse: No versions"/);
  assert.match(m,/aria-label="Alternate: No versions"/);
  assert.match(m,/aria-label="Complete Set"/);
  assert.equal((m.match(/is-complete/g)||[]).length,2);
});
test('rounded almost-complete percentages and ticks cannot claim 100% before all owned',()=>{
  const t={base:{collected:999,total:1000}};
  const row=api.getSetVersionProgressMarkup(t,'base');
  assert.match(row,/999\/1000 · 99%/);
  assert.match(row,/aria-label="Base: Incomplete"/);
  assert.doesNotMatch(row,/is-complete/);
});

test('stamped deck copies are blue and excluded from Add All Reverse, with saved ownership intact',()=>{
  const chiYu={name:'Chi-Yu',number:'059',setId:'me05',variants:[base,reverse,secondReverse],owned:['standard','reverseHolo']};
  const totals=api.getSetVersionProgress([chiYu]);
  assert.deepEqual(plain(totals),{base:{collected:1,total:1},reverse:{collected:1,total:1},alternative:{collected:0,total:1},master:{collected:2,total:3}});
  assert.equal(api.matchesSetVersionOwnership(chiYu,'not-owned','reverse'),false);
  assert.equal(api.matchesSetVersionOwnership(chiYu,'not-owned','alternative'),true);
  assert.deepEqual(Array.from(api.getSetBulkAddVariants(chiYu,'reverse'),v=>v.key),['reverseHolo']);
  chiYu.owned.push(secondReverse.key);
  assert.equal(api.matchesSetVersionOwnership(chiYu,'not-owned','alternative'),false);
  assert.equal(api.getSetVersionProgress([chiYu]).master.collected,3);
  const booster={key:'reverseHolo',label:'Stamped Reverse',printing:{type:'reverse',stamp:['set-logo']}};
  const ex={variants:[base,booster],owned:['standard',booster.key]};
  assert.equal(api.getSetVersionProgress([ex]).reverse.collected,1);
  assert.deepEqual(Array.from(api.getSetBulkAddVariants(ex,'reverse'),v=>v.key),['reverseHolo']);
});

test('completion levels require actual ownership; empty categories cannot confer a higher award',()=>{
 const card={variants:[base,reverse,secondReverse],owned:[]};
 const check=(expected,label)=>{
   const totals=api.getSetVersionProgress([card]);
   assert.equal(api.getSetCompletionLevel(totals),expected);
   const markup=api.getSetVersionProgressMarkup(totals,'master');
   if(label)assert.match(markup,new RegExp(label+'</span>'));
   if(expected)assert.match(markup,new RegExp('data-completion-ticks="'+expected+'"'));
 };
 card.owned=['reverseHolo',secondReverse.key];check(0);
 card.owned=['standard'];check(1,'Complete Set');
 card.owned.push('reverseHolo');check(2,'Master Set');
 card.owned.push(secondReverse.key);check(3,'Master Set Plus');
 card.owned.pop();check(2,'Master Set');
 card.variants=[base];card.owned=['standard'];check(1,'Complete Set');
 card.variants=[base,secondReverse];card.owned=['standard',secondReverse.key];check(3,'Master Set Plus');
});

test('Pitch Black Master count can exceed 194 only as extras, and Plus requires all eleven alternates',()=>{
 const make=(b,r,a)=>({base:{collected:b,total:120},reverse:{collected:r,total:74},alternative:{collected:a,total:11},master:{collected:b+r+a,total:205}});
 const summary=(b,r,a)=>api.getSetVersionProgressMarkup(make(b,r,a),'master').split('data-progress-kind="base"')[0];
 assert.match(summary(120,74,0),/Master Set<\/span>.*194\/194 · 100%.*data-completion-ticks="2"/);
 assert.match(summary(120,74,1),/Master Set<\/span>.*195\/194 · 100%.*data-completion-ticks="2"/);
 assert.match(summary(120,74,10),/Master Set<\/span>.*204\/194 · 100%.*data-completion-ticks="2"/);
 assert.match(summary(120,74,11),/Master Set Plus<\/span>.*205\/194 · 100%.*data-completion-ticks="3"/);
 assert.match(summary(119,74,11),/Master<\/span>.*204\/194 · 99%/);
 assert.doesNotMatch(summary(119,74,11),/data-completion-ticks=|Master Set Plus/);
 assert.match(summary(120,73,11),/Complete Set<\/span>.*204\/194 · 99%.*data-completion-ticks="1"/);
 assert.doesNotMatch(summary(120,73,11),/Master Set Plus/);
});

test('30th RGB Mews are blue bonus printings with stable standard ownership',()=>{
 const numbered={id:'30th-001',name:'Bulbasaur',setName:'30th Celebration',number:'001',variants:[base],owned:['standard']};
 const rgb=['R','G','B'].map(number=>({id:'30th-'+number.toLowerCase(),name:'Mew',setName:'30th Celebration',number,variants:[base],owned:[]}));
 const roster=[numbered,...rgb];
 assert.deepEqual(plain(api.getSetVersionProgress(roster).base),{total:1,collected:1});
 assert.deepEqual(plain(api.getSetVersionProgress(roster).alternative),{total:3,collected:0});
 for(const card of rgb){
  assert.equal(api.getSetBulkAddVariants(card,'base').length,0);
  assert.equal(api.getSetBulkAddVariants(card,'reverse').length,0);
  assert.equal(api.matchesSetVersionOwnership(card,'missing','base'),false);
  assert.equal(api.matchesSetVersionOwnership(card,'missing','alternative'),true);
  card.owned.push('standard');
  assert.equal(api.matchesSetVersionOwnership(card,'owned','alternative'),true);
 }
 assert.equal(api.getSetCompletionLevel(api.getSetVersionProgress(roster)),3);
 assert.match(api.getSetVersionProgressMarkup(api.getSetVersionProgress(roster),'master'),/4\/1 · 100%/);
 assert.equal(api.getSetBulkAddVariants({...rgb[0],id:'me06-r',setName:'Delta Reign'},'base').length,1);
});
