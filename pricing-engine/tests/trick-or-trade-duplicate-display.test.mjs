import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync('index.html','utf8');
const extract=name=>{const i=html.indexOf('function '+name+'(');assert.ok(i>=0);return html.slice(i,html.indexOf('\n}',i)+2);};
const start=html.indexOf('const ZOOM_REVIEWED_COLLECTION_RARITIES=Object.freeze(');
const proof=html.slice(start,html.indexOf('\n});',start)+4);
const ctx={reviewedJungleVariantNumber:()=>'',isReviewedFossilAerodactyl:()=>false,isReviewedIvyPikachu:()=>false,getReviewedWizardsMovieNumber:()=>'',decodeNamedVariantKey:key=>key==='saved-tot'?{type:'normal',stamp:['trick-or-trade']}:null};
const api=runInNewContext(proof+'\n'+['isExcludedReviewedVariantPrinting','isExcludedReviewedVariantKey'].map(extract).join('\n')+'\n;({isExcludedReviewedVariantPrinting,isExcludedReviewedVariantKey})',ctx);
const halloween={type:'normal',stamp:['trick-or-trade']};
const original={id:'sv02-097',setId:'sv02',name:'Mimikyu',number:'097'};
test('duplicates are suppressed only when exact original identity appears in a Halloween set',()=>{
 assert.equal(api.isExcludedReviewedVariantPrinting(original,halloween),true);
 for(const p of [{type:'holo',stamp:['trick-or-trade']},{type:'normal',stamp:['halloween']},{type:'holo',stamp:['trick-or-trade-2023']}])
  assert.equal(api.isExcludedReviewedVariantPrinting(original,p),true);
 assert.equal(api.isExcludedReviewedVariantPrinting({...original,id:'sv02-97',number:'97'},halloween),true);
 assert.equal(api.isExcludedReviewedVariantPrinting({...original,number:'098'},halloween),false);
 assert.equal(api.isExcludedReviewedVariantPrinting({...original,name:'Pikachu'},halloween),false);
 assert.equal(api.isExcludedReviewedVariantPrinting({...original,id:'sv03-097'},halloween),false);
 assert.equal(api.isExcludedReviewedVariantPrinting({...original,id:'tot23-515672',setId:'tot23'},halloween),false);
 assert.equal(api.isExcludedReviewedVariantPrinting({...original,id:'tot23-515672',setId:'tot23',_tcgDexDetailId:'sv02-097'},halloween),false);
 assert.equal(api.isExcludedReviewedVariantPrinting({id:'me01-087',name:'Spiritomb',number:'087',setId:'me01'},halloween),false);
 assert.equal(api.isExcludedReviewedVariantPrinting(original,{type:'reverse',stamp:[]}),false);
 assert.equal(api.isExcludedReviewedVariantPrinting(original,{type:'holo',stamp:['player-rewards-program']}),false);
});
test('saved duplicate is hidden rather than deleted, and price rows cannot create a fake base',()=>{
 assert.equal(api.isExcludedReviewedVariantKey(original,'saved-tot'),true);
 const body=extract('getOwnedSetCardVariants');assert.match(body,/!isExcludedReviewedVariantKey\(card,key\)/);assert.doesNotMatch(body,/memSetCardVariants\.delete/);
 assert.match(extract('getAvailableSetCardVariants'),/!isExcludedReviewedVariantPrinting\(card, option\.printing/);
 assert.match(extract('getNamedCardVariantDefinitions'),/Exclude seasonal duplicates before choosing the green base/);
});
