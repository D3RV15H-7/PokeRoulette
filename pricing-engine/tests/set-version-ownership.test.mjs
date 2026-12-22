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
const ctx={
  getAvailableSetCardVariants:card=>card.variants,
  getOwnedSetCardVariants:card=>card.owned,
  isUnreleasedEnglishPromo:card=>card.unreleased,
  getSetVariantDisplayLabel:(_card,option)=>option.label,
  decodeNamedVariantKey:()=>null,
  isRegularExpansionReverse:()=>false,
  getCardDisplayTitle:card=>card.name,
  activeTcgSetSearch:'',
  activeTcgSetFilter:'not-owned',
  activeSetOwnedVersion:'reverse',
  currentCardsList:[],
};
const api=runInNewContext(['getSetVariantCategory','getSetCollectionDotGroups','normalizeSetCardSearch','matchesSetVersionOwnership','getVisibleCurrentSetCards'].map(extract).join('\n')+'\n;({matchesSetVersionOwnership,getVisibleCurrentSetCards})',ctx);
const match=api.matchesSetVersionOwnership;
const base={key:'standard',label:'Holo',primary:true};
const reverse={key:'reverseHolo',label:'Reverse Holo'};
const alt1={key:'cosmos',label:'Cosmos Holo'};
const alt2={key:'league',label:'Reverse Holo · Stamp (Pokémon League)'};
test('base ownership never hides a missing reverse or alternate; all versions includes partial cards',()=>{
  const c={variants:[base,reverse,alt1,alt2],owned:['standard','cosmos','stale']};
  assert.equal(match(c,'owned','base'),true);
  assert.equal(match(c,'not-owned','base'),false);
  assert.equal(match(c,'owned','reverse'),false);
  assert.equal(match(c,'not-owned','reverse'),true);
  assert.equal(match(c,'owned','alternative'),true);
  assert.equal(match(c,'not-owned','alternative'),true);
  assert.equal(match(c,'owned','all'),true);
  assert.equal(match(c,'not-owned','all'),true);
  c.owned.push('reverseHolo','league');
  assert.equal(match(c,'not-owned','all'),false);
  assert.equal(match(c,'owned','reverse'),true);
});
test('nonexistent categories and unreleased artwork-only cards are not missing printings',()=>{
  const only={variants:[reverse],owned:[]}; // sole physical printing is always Base
  assert.equal(match(only,'not-owned','reverse'),false);
  assert.equal(match(only,'not-owned','alternative'),false);
  assert.equal(match(only,'not-owned','base'),true);
  assert.equal(match(only,'owned','all'),false);
  assert.equal(match({...only,unreleased:true},'not-owned','all'),false);
  assert.equal(match({...only,unreleased:true},'all','base'),true);
});
test('search and ownership compose; original indices retained and All removes version filtering',()=>{
  ctx.currentCardsList=[
    {name:'Tropius',number:'001',variants:[base,reverse],owned:['standard','reverseHolo']},
    {name:'Grubbin',number:'002',variants:[base,reverse],owned:['standard']},
    {name:'Fomantis',number:'003',variants:[base,alt1],owned:['standard']},
  ];
  assert.deepEqual(Array.from(api.getVisibleCurrentSetCards(),x=>x.originalIndex),[1]);
  ctx.activeSetOwnedVersion='alternative';
  assert.deepEqual(Array.from(api.getVisibleCurrentSetCards(),x=>x.originalIndex),[2]);
  ctx.activeTcgSetSearch='003';
  assert.deepEqual(Array.from(api.getVisibleCurrentSetCards(),x=>x.originalIndex),[2]);
  ctx.activeTcgSetSearch='002';
  assert.equal(api.getVisibleCurrentSetCards().length,0);
  ctx.activeTcgSetFilter='all';
  ctx.activeTcgSetSearch='';
  assert.deepEqual(Array.from(api.getVisibleCurrentSetCards(),x=>x.originalIndex),[0,1,2]);
});
