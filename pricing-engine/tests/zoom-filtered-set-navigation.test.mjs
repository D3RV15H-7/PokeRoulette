import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const h=readFileSync('index.html','utf8');
function extract(name) {
  const start=h.indexOf('function '+name+'(');
  assert.ok(start>=0,name);
  return h.slice(start,h.indexOf('\n}',start)+2);
}
const source=['getSetVariantCategory','getSetCollectionDotGroups','normalizeSetCardSearch','matchesSetVersionOwnership','getVisibleCurrentSetCards',
 'getZoomBrowsePosition','getZoomBrowseLength','getZoomBrowseIndex','getZoomBrowseOffsetIndex','setZoomBrowseScope','jumpToZoomCardEnd','navigateZoomCard'].map(extract).join('\n');
const base={key:'standard',label:'Standard',primary:true};
const reverse={key:'reverseHolo',label:'Reverse Holo'};
const alternate={key:'cosmos',label:'Cosmos Holo'};
function fixture(){
 const cards=[
 {name:'Tangela',number:'007',variants:[base,reverse,alternate],owned:[]},
 {name:'Oddish',number:'009',variants:[base,reverse],owned:[]},
 {name:'Charmander',number:'020',variants:[base,alternate],owned:['cosmos']},
 {name:'Tepig',number:'029',variants:[base,alternate],owned:[]},
 {name:'Psyduck',number:'039',variants:[base,reverse,alternate],owned:['standard']},
 {name:'Golduck',number:'040',variants:[base],owned:[]}
 ];
 const ctx={currentCardsList:cards,currentZoomIndex:0,zoomBrowseScope:null,
  activeTcgSetSearch:'',activeTcgSetFilter:'not-owned',activeSetOwnedVersion:'alternative',
  getAvailableSetCardVariants:c=>c.variants,getOwnedSetCardVariants:c=>c.owned,
  isUnreleasedEnglishPromo:()=>false,getSetVariantDisplayLabel:(_c,v)=>v.label,
  decodeNamedVariantKey:()=>null,isRegularExpansionReverse:()=>false,getCardDisplayTitle:c=>c.name,
  stopZoomAutoplay(){},cancelZoomCarousel(){},zoomCarousel:{animating:false},updateZoomModalContent(){}};
 ctx.settleZoomCarousel=d=>{ctx.currentZoomIndex=api.getZoomBrowseOffsetIndex(d);};
 const api=runInNewContext(source+'\n;({getVisibleCurrentSetCards,getZoomBrowsePosition,getZoomBrowseLength,getZoomBrowseIndex,getZoomBrowseOffsetIndex,setZoomBrowseScope,navigateZoomCard,jumpToZoomCardEnd})',ctx);
 return {ctx,api,cards};
}
test('missing alternates traverse only displayed cards and count filtered positions',()=>{
 const {ctx,api,cards}=fixture();
 const indices=Array.from(api.getVisibleCurrentSetCards(),x=>x.originalIndex);
 assert.deepEqual(indices,[0,3,4]);
 api.setZoomBrowseScope(indices,3);ctx.currentZoomIndex=3;
 assert.equal(api.getZoomBrowsePosition(),1);
 assert.equal(api.getZoomBrowseLength(),3);
 assert.equal(api.getZoomBrowseOffsetIndex(-1),0);
 assert.equal(api.getZoomBrowseOffsetIndex(1),4);
 api.navigateZoomCard(1);assert.equal(ctx.currentZoomIndex,4);
 api.navigateZoomCard(1);assert.equal(ctx.currentZoomIndex,4);
 api.jumpToZoomCardEnd(-1);assert.equal(ctx.currentZoomIndex,0);
 api.navigateZoomCard(-1);assert.equal(ctx.currentZoomIndex,0);
 api.jumpToZoomCardEnd(1);assert.equal(ctx.currentZoomIndex,4);
 // Ticking a missing version doesn't rearrange a viewer halfway through a swipe.
 cards[0].owned.push('cosmos');assert.equal(api.getZoomBrowseLength(),3);
 assert.deepEqual(Array.from(api.getVisibleCurrentSetCards(),x=>x.originalIndex),[3,4]);
 assert.equal(ctx.currentCardsList.length,6);
});
test('owned, reverse and search compose; next open resets to actual grid selection',()=>{
 const {ctx,api}=fixture();
 ctx.activeTcgSetFilter='owned';
 let indices=Array.from(api.getVisibleCurrentSetCards(),x=>x.originalIndex);
 assert.deepEqual(indices,[2]);
 api.setZoomBrowseScope(indices,2);ctx.currentZoomIndex=2;
 assert.equal(api.getZoomBrowseLength(),1);assert.equal(api.getZoomBrowseOffsetIndex(1),-1);
 ctx.activeTcgSetFilter='not-owned';ctx.activeSetOwnedVersion='reverse';
 indices=Array.from(api.getVisibleCurrentSetCards(),x=>x.originalIndex);
 assert.deepEqual(indices,[0,1,4]);
 ctx.activeTcgSetSearch='Psyduck';
 indices=Array.from(api.getVisibleCurrentSetCards(),x=>x.originalIndex);
 assert.deepEqual(indices,[4]);
 api.setZoomBrowseScope(indices,4);ctx.currentZoomIndex=4;
 assert.equal(api.getZoomBrowsePosition(),0);
 api.setZoomBrowseScope(null,4);
 assert.equal(api.getZoomBrowseLength(),6);
 assert.equal(api.getZoomBrowseOffsetIndex(1),5);
});
test('grid supplies visible indices and every viewer navigation path uses scoped position',()=>{
 assert.match(extract('renderCurrentSetCards'),/openTcgZoom\(originalIndex, false, setCardImg, visibleIndices\)/);
 assert.match(extract('openTcgZoom'),/setZoomBrowseScope\(visibleIndices, index\)/);
 assert.match(extract('renderZoomCarousel'),/currentCardsList\[getZoomBrowseOffsetIndex\(offset\)\]/);
 assert.match(extract('commitZoomCarousel'),/currentZoomIndex = getZoomBrowseOffsetIndex\(direction\)/);
 assert.match(extract('updateZoomModalContent'),/getZoomBrowsePosition\(\) \+ 1.*getZoomBrowseLength\(\)/);
 assert.match(extract('paintZoomAutoplayButton'),/getZoomBrowseLength\(\)/);
 assert.match(extract('syncZoomAutoplay'),/getZoomBrowseLength\(\)/);
 assert.match(extract('endZoomSwipe'),/getZoomBrowseOffsetIndex\(direction\)/);
 assert.match(extract('finishCloseTcgZoom'),/zoomBrowseScope = null/);
});
