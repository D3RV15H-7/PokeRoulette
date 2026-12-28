import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(name){const i=html.indexOf('function '+name+'(');assert.ok(i>=0,name);return html.slice(i,html.indexOf('\n}',i)+2);}
const gym={type:'normal',stamp:['gym-challenge']},cosmos={type:'holo',foil:'cosmos',stamp:[]};
const c=vm.createContext({reviewedJungleVariantNumber:()=>'',isReviewedFossilAerodactyl:()=>false,isReviewedIvyPikachu:()=>false,getReviewedWizardsMovieNumber:()=>'',decodeNamedVariantKey:key=>key==='saved-gym'?gym:key==='saved-cosmos'?cosmos:null});
for(const n of ['isExcludedReviewedVariantPrinting','isExcludedReviewedVariantKey'])vm.runInContext(extract(n),c);
test('JTG 149 and 150 Asian Gym stamps are hidden for original and provider IDs only',()=>{
 for(const [number,name] of [['149',"Iris's Fighting Spirit"],['150','Levincia']])for(const id of ['sv9-'+number,'sv09-'+number]){
  const card={id,name,number};
  assert(c.isExcludedReviewedVariantPrinting(card,gym));
  assert(c.isExcludedReviewedVariantKey(card,'saved-gym'));
  assert(c.isExcludedReviewedVariantPrinting({...card,id:'legacy',_tcgDexDetailId:'sv09-'+number},gym));
  for(const p of [{type:'normal',stamp:[]},{type:'reverse',stamp:[]},{type:'normal',stamp:['player-rewards-program']},{type:'holo',foil:'cosmos',stamp:['player-rewards-program']},{type:'reverse',stamp:['30th-anniversary']}])assert(!c.isExcludedReviewedVariantPrinting(card,p));
  assert(!c.isExcludedReviewedVariantPrinting({...card,id:'sv8-'+number},gym));
  assert(!c.isExcludedReviewedVariantPrinting({...card,name:'Other'},gym));
 }
});
test('only plain unconfirmed DRI 024 Cosmos Holo is hidden, with no stored ownership deletion',()=>{
 for(const id of ['sv10-24','sv10-024']){
  const card={id,number:'024',name:'Rellor'};
  assert(c.isExcludedReviewedVariantPrinting(card,cosmos));
  assert(c.isExcludedReviewedVariantKey(card,'saved-cosmos'));
  assert(!c.isExcludedReviewedVariantPrinting({...card,id:'sv8-024'},cosmos));
  assert(!c.isExcludedReviewedVariantPrinting({...card,name:'Other'},cosmos));
  assert(!c.isExcludedReviewedVariantPrinting(card,{...cosmos,stamp:['player-rewards-program']}));
  assert(!c.isExcludedReviewedVariantPrinting(card,{type:'normal',stamp:[]}));
  assert(!c.isExcludedReviewedVariantPrinting(card,{type:'reverse',stamp:[]}));
 }
 assert.match(extract('getAvailableSetCardVariants'),/!isExcludedReviewedVariantPrinting/);
 assert.match(extract('getOwnedSetCardVariants'),/!isExcludedReviewedVariantKey/);
 assert.doesNotMatch(extract('getOwnedSetCardVariants'),/memSetCardVariants\.delete/);
});
