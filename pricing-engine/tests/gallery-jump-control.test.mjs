import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync('index.html','utf8');
const script=source.match(/<script id="gallery-jump-control">([\s\S]*?)<\/script>/)[1];
function fixture(reduce=false){
  const element=extra=>({events:{},addEventListener(k,f){this.events[k]=f;},...extra});
  const dialog=element({open:false}),host=element({open:false}),icon={style:{}},button=element({hidden:true,title:'Jump to bottom',label:'Jump to bottom',querySelector:()=>icon,setAttribute(k,v){if(k==='aria-label')this.label=v;}});
  const scroller=element({scrollTop:0,scrollHeight:1500,clientHeight:500});
  const pane=element({hidden:false,querySelector:()=>scroller}),grid=element({hasTiles:true,querySelector(){return this.hasTiles?{}:null;}}),more=element({hidden:true});
  const elements={illustratorBrowser:dialog,illustratorGridPane:pane,raritySetZoomHost:host,illustratorBrowserGrid:grid,illustratorBrowserJump:button,illustratorBrowserMore:more};
  let seq=0,now=0,stopped=0,observer,resize,frames=new Map();
  const context={document:{getElementById:k=>elements[k]},window:element({matchMedia:()=>({matches:reduce}),visualViewport:element({})}),performance:{now:()=>now},requestAnimationFrame:f=>{frames.set(++seq,f);return seq;},cancelAnimationFrame:id=>frames.delete(id),MutationObserver:class{constructor(f){observer=f;}observe(){}},ResizeObserver:class{constructor(f){resize=f;}observe(){}}};
  vm.runInNewContext(script,context);
  const tick=(ms=16)=>{now+=ms;const work=[...frames.values()];frames.clear();work.forEach(f=>f(now));};
  return {dialog,host,button,icon,scroller,pane,grid,more,frames,tick,change(){observer();tick();},resize(){resize();tick();},scroll(){scroller.events.scroll();tick();},click(){button.events.click({stopPropagation(){stopped++;}});},stopped:()=>stopped};
}
test('rarity and illustrator gallery use one shared floating Sets-style control, outside scroller',()=>{
  assert.match(source,/<button type="button" id="illustratorBrowserJump" class="tcg-set-back-top"[^>]*hidden>/);
  assert.equal((source.match(/id="illustratorBrowserJump"/g)||[]).length,1);
  assert.match(source,/#illustratorBrowser #illustratorBrowserJump\{[\s\S]*?bottom:calc\(var\(--app-visible-height,100dvh\) - var\(--app-content-height,[^;]+ \+ 10px\)/);
  assert.match(source,/#illustratorPreviewNext,#illustratorBrowserJump,\.tcg-collection-dots/);
  assert.match(source,/function openZoomRarityBrowser\(card,row\)[\s\S]*?getElementById\('illustratorBrowser'\)/);
  assert.match(source,/function openIllustratorBrowser\(event\)[\s\S]*?getElementById\('illustratorBrowser'\)/);
});
test('arrow reflects current filtered scroll distance and half-way direction',()=>{
  const f=fixture();assert.equal(f.button.hidden,true);f.dialog.open=true;f.change();assert.equal(f.button.hidden,false);assert.equal(f.button.label,'Jump to bottom');assert.equal(f.icon.style.transform,'rotate(180deg)');
  f.scroller.scrollTop=499;f.scroll();assert.equal(f.button.title,'Jump to bottom');f.scroller.scrollTop=500;f.scroll();assert.equal(f.button.title,'Back to top');assert.equal(f.icon.style.transform,'');
  f.scroller.scrollHeight=503;f.resize();assert.equal(f.button.hidden,true);f.scroller.scrollHeight=1200;f.scroller.scrollTop=0;f.grid.hasTiles=false;f.change();assert.equal(f.button.hidden,true);
  f.grid.hasTiles=true;f.change();assert.equal(f.button.hidden,false);assert.equal(f.button.label,'Jump to bottom');
});
test('jump travels smoothly to rendered list edge and back, preserving active gallery',()=>{
  const f=fixture();f.dialog.open=true;f.change();f.click();f.tick(160);assert.ok(f.scroller.scrollTop>0&&f.scroller.scrollTop<1000);f.tick(160);assert.equal(f.scroller.scrollTop,1000);assert.equal(f.button.label,'Back to top');
  f.click();f.tick(320);assert.equal(f.scroller.scrollTop,0);assert.equal(f.button.label,'Jump to bottom');assert.equal(f.stopped(),2);assert.equal(f.dialog.open,true);
});
test('manual scrolling, filtering, previews and dismissal cancel stale animation',()=>{
  const f=fixture();f.dialog.open=true;f.change();f.click();f.tick(80);f.scroller.events.touchstart();const pos=f.scroller.scrollTop;f.tick(400);assert.equal(f.scroller.scrollTop,pos);
  f.scroller.scrollTop=0;f.scroll();f.click();f.tick(80);f.pane.hidden=true;f.change();assert.equal(f.button.hidden,true);const pos2=f.scroller.scrollTop;f.tick(400);assert.equal(f.scroller.scrollTop,pos2);
  f.pane.hidden=false;f.change();assert.equal(f.button.hidden,false);f.host.open=true;f.change();assert.equal(f.button.hidden,true);f.host.open=false;f.change();assert.equal(f.button.hidden,false);
  f.scroller.scrollHeight=500;f.scroller.scrollTop=0;f.change();assert.equal(f.button.hidden,true);f.scroller.scrollHeight=2000;f.change();assert.equal(f.button.hidden,false);f.dialog.open=false;f.change();assert.equal(f.button.hidden,true);
});
test('reduced motion jumps immediately to each edge; paging changes the range',()=>{
 const f=fixture(true);f.dialog.open=true;f.change();f.click();assert.equal(f.scroller.scrollTop,1000);f.scroller.scrollHeight=3000;f.change();assert.equal(f.button.label,'Jump to bottom');f.click();assert.equal(f.scroller.scrollTop,2500);f.click();assert.equal(f.scroller.scrollTop,0);assert.equal(f.frames.size,0);
});
