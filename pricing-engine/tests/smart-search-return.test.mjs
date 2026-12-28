import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(name){const start=html.indexOf('function '+name+'(');assert.ok(start>=0,name);return html.slice(start,html.indexOf('\n}',start)+2);}
test('restore the exact prior viewport before returning from a hidden SmartSearch grid',()=>{
 const ctx={smartSearchCardNodes:new Map()};vm.createContext(ctx);
 for(const name of ['smartCaptureResultsPosition','smartApplyResultsPosition'])vm.runInContext(extract(name),ctx);
 const list={scrollTop:647,getBoundingClientRect:()=>({top:200,bottom:650}),contains:n=>n===node,querySelectorAll:()=>[node]};
 let absoluteTop=920;
 const node={dataset:{smartResultKey:'groudon'},getBoundingClientRect:()=>({top:absoluteTop-list.scrollTop,bottom:absoluteTop-list.scrollTop+200})};
 ctx.smartSearchCardNodes.set('groudon',node);
 const state=ctx.smartCaptureResultsPosition(list,'groudon');
 assert.equal(state.top,647);assert.equal(state.offset,73);assert.equal(state.key,'groudon');
 // display:none resets scrollTop; saved state survives.
 list.scrollTop=0;ctx.smartApplyResultsPosition(list,state);assert.equal(list.scrollTop,647);
 // More matching cards were found while hidden, shifting the anchor down.
 absoluteTop+=240;list.scrollTop=0;ctx.smartApplyResultsPosition(list,state);assert.equal(list.scrollTop,887);
 assert.equal(node.getBoundingClientRect().top-list.getBoundingClientRect().top,73);
 ctx.smartSearchCardNodes.clear();ctx.smartApplyResultsPosition(list,state);assert.equal(list.scrollTop,647);
});
test('return state is saved before staging the preview and restored without hiding search',()=>{
 const render=extract('smartSearchRender'),restore=extract('smartRestoreResults'),close=extract('smartSearchClose');
 assert.match(render,/smartSearchReturnPosition=smartCaptureResultsPosition\(list,key\);\s*smartSearchReturn=true;[\s\S]*?smartSetPreviewUnderlay\(overlay,true\)/);
 assert.doesNotMatch(render,/overlay.style.display='none'/);
 assert.match(render,/openTcgZoom\(index,false,img\)/);
 assert.match(render,/if \(!list\|\|smartSearchReturn\) return/);
 assert.match(render,/if\(index>=smartSearchLimit\)smartSearchLimit=Math.ceil/);
 assert.match(restore,/const position=smartSearchReturnPosition/);
 assert.match(restore,/closeModal\(null,'setsModal',true\);[\s\S]*smartSetPreviewUnderlay\(overlay,false\);[\s\S]*smartSearchRender\(true,position\)/);
 assert.doesNotMatch(restore,/scrollTop/);
 assert.match(close,/smartSearchReturnPosition=null/);
});

test('card viewer contracts to the search tile and never reveals its staging set',()=>{
 const target=extract('getZoomReturnThumbnailRect'),underlay=extract('smartSetPreviewUnderlay');
 assert.match(target,/if\(smartSearchReturn\)\{[\s\S]*smartSearchCardNodes.get\(smartSearchReturnPosition\?\.key\)[\s\S]*return zoomMotionRect\(thumb\)\|\|zoomCardMotion.rect;/);
 assert.match(underlay,/classList.toggle\('is-card-underlay',active\)/);
 assert.match(underlay,/panel.inert=active/);
 assert.match(html,/#smartSearchOverlay.is-card-underlay\{z-index:299\}/);
 assert.match(html,/body.smart-search-preview-active #setsModal,\s*body.smart-search-preview-active \.hub-outer-wrap\{visibility:hidden!important;pointer-events:none!important\}/);
 assert.match(html,/<option value="rarity">Rarity \/ Full Art<\/option>/);
 const c={smartSearchReturn:true,smartSearchReturnPosition:{key:'original'},smartSearchCardNodes:new Map([['original',{querySelector:()=>({id:'search-thumb'})}]]),zoomMotionRect:thumb=>thumb,zoomCardMotion:{rect:null}};
 vm.createContext(c);vm.runInContext(target,c);
 assert.equal(c.getZoomReturnThumbnailRect().id,'search-thumb');
});
