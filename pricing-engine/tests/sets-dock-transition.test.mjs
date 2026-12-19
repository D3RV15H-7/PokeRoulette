import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(name){
 const start=html.indexOf('function '+name+'(');
 assert.notEqual(start,-1,name);
 return html.slice(start,html.indexOf('\n}',start)+2);
}
function launch(previous,next,{reduced=false,nested=false}={}){
 const calls=[],panels=new Map(),order=['accountModal','infoModal','setsModal','dexModal','battleModal'];
 const surface=(type,display='none')=>({style:{display,clipPath:''},dataset:{},inert:false,classList:new Set(),
  getBoundingClientRect:()=>type==='panel'?{top:270,left:5,right:385}:{bottom:800},animate(frames,options){
   const handle={cancel(){}};calls.push(['animate',type,frames,options,handle]);return handle;
  }});
 for(const id of [...order,'tcgZoomModal','dexCardsModal']){
  const el={...surface('backdrop',id===previous||(nested&&id==='dexCardsModal')?'flex':'none'),id,panel:surface('panel')};
  el.classList.remove=el.classList.delete.bind(el.classList);panels.set(id,el);
 }
 const c=vm.createContext({
  HUB_DOCK_MODAL_IDS:new Set(order),hubSheetMotions:new WeakMap(),openedFromDexModal:false,stopHubSheetMotion(){},getHubModalPanel:m=>m.panel,
  getComputedStyle:()=>({transform:'none',opacity:'1'}),matchMedia:()=>({matches:reduced}),window:{innerWidth:390},
  resetAccountAuthViewport(){},resetDexScrollToTop(){},disposeSetThumbnails(){},resetSetsScrollToTop(){},
  openModal(id,_force,outgoing){if(outgoing){outgoing.classList.add('dock-page-leaving');outgoing.inert=true;}
   for(const [k,e] of panels)e.style.display=k===id?'flex':'none';},
  closeDexCardsModal(){panels.get('dexCardsModal').style.display='none';},renderTcgSets(...args){calls.push(['render',...args]);},
  battleRenderLeaderboard(){},
  document:{getElementById:id=>panels.get(id),querySelectorAll:selector=>selector.startsWith('.hub')?order.map(name=>({dataset:{hubModal:name}})):[...panels.values()]}
 });
 vm.runInContext('let dockPageSlide=null;const dockPageReduceMotion=matchMedia();\n'+
  ['animateHubSheet','resetInactiveDockPage','finishDockPageSlide','beginDockPageSlide','navigateHub'].map(extract).join('\n'),c);
 c.navigateHub(next);
 return {calls,panels,c};
}
test('dock direction follows visual tab order and cleans up the outgoing panel',()=>{
 for(const [previous,next,dir] of [['infoModal','setsModal',1],['dexModal','setsModal',-1],['battleModal','accountModal',-1]]){
  const {calls,panels}=launch(previous,next);
  assert.equal(calls[0][1],'panel');assert.equal(calls[0][2][1].transform,'translateX('+(-dir*386)+'px)');
  assert.equal(calls[1][2][0].transform,'translateX('+(dir*386)+'px)');
  assert.equal(calls[1][2][1].transform,'translateX(0px)');
  assert.equal(calls[1][3].duration,350);
  assert.equal(panels.get(previous).style.display,'none');
  assert(panels.get(previous).inert&&panels.get(previous).classList.has('dock-page-leaving'));
  calls[1][4].onfinish();
  assert(!panels.get(previous).inert&&!panels.get(previous).classList.has('dock-page-leaving'));
  assert.equal(panels.get(next).style.clipPath,'');
 }
});
test('the wheel uses the vertical entrance and reduced motion skips slides',()=>{
 const {calls}=launch(null,'setsModal');
 assert.equal(calls[0][2][0].transform,'translateY(532px)');
 assert.equal(calls[0][3].duration,380);
 assert.equal(calls[1][1],'backdrop');
 assert.deepEqual(launch('infoModal','setsModal',{reduced:true}).calls,[['render',false,true]]);
});
test('opening Sets from the Dex card grid does not animate that nested overlay sideways',()=>{
 const {calls}=launch('dexModal','setsModal',{nested:true});
 assert.equal(calls[0][2][0].transform,'translateY(22px)');
 assert.equal(calls[0][3].duration,290);
 assert.deepEqual(calls[1],['render',false,true]);
});
