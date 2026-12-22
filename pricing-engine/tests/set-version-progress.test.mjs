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
const api=runInNewContext(['getSetVariantCategory','getSetCollectionDotGroups','getSetVersionProgress','getSetVersionProgressMarkup','getSetDetailProgress'].map(extract).join('\n')+'\n;({getSetVersionProgress,getSetVersionProgressMarkup})',{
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
test('progress counts exact printings in each coloured category; All excludes blue',()=>{
  assert.deepEqual(plain(api.getSetVersionProgress(cards)),{
    base:{collected:2,total:3},reverse:{collected:2,total:3},alternative:{collected:1,total:2},all:{collected:4,total:6}
  });
  const totals=api.getSetVersionProgress(cards);
  const all=api.getSetVersionProgressMarkup(totals,'all');
  assert.match(all,/Base \+ Reverse · 4\/6/);
  assert.match(all,/67%/);
  assert.match(all,/data-progress-kind="base"/);
  assert.match(all,/data-progress-kind="reverse"/);
  assert.doesNotMatch(all,/data-progress-kind="alternative"/);
  const alternate=api.getSetVersionProgressMarkup(totals,'alternative');
  assert.match(alternate,/1\/2 · 50%/);
  assert.doesNotMatch(alternate,/data-progress-kind="(?:base|reverse)"/);
});
test('progress changes with a specific tick; zero-version categories never appear complete',()=>{
  const fixture={variants:[base,reverse,league],owned:['standard','reverseHolo']};
  const a=api.getSetVersionProgress([fixture]);
  assert.match(api.getSetVersionProgressMarkup(a,'all'),/Complete/);
  assert.match(api.getSetVersionProgressMarkup(a,'alternative'),/0\/1 · 0%/);
  fixture.owned=['standard','league'];
  const b=api.getSetVersionProgress([fixture]);
  assert.match(api.getSetVersionProgressMarkup(b,'all'),/Base \+ Reverse · 1\/2/);
  assert.match(api.getSetVersionProgressMarkup(b,'reverse'),/0\/1 · 0%/);
  const sole=api.getSetVersionProgress([{variants:[base],owned:['standard']}]);
  assert.match(api.getSetVersionProgressMarkup(sole,'reverse'),/No versions/);
  assert.doesNotMatch(api.getSetVersionProgressMarkup(sole,'reverse'),/Complete/);
  assert.doesNotMatch(api.getSetVersionProgressMarkup(sole,'all'),/data-progress-kind="reverse"/);
});
