import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const html=readFileSync(new URL('../index.html', import.meta.url),'utf8');
function fn(name){
 const start=html.indexOf('function '+name+'(');
 assert.notEqual(start,-1,name);
 return html.slice(start,html.indexOf('\n}',start)+2);
}
function launch(previous,next,reduced=false){
 const calls=[],panels=new Map();
 const surface=(type,display='none')=>({style:{display,clipPath:''},dataset:{},inert:false,
  getBoundingClientRect:()=>type==='panel'?{top:270}:{bottom:800},animate(frames,options){
   calls.push(['animate',type,frames,options]);return {cancel(){}};
  }});
 for(const id of ['setsModal','dexModal','infoModal','battleModal','accountModal','tcgZoomModal','dexCardsModal']){
  panels.set(id,{...surface('backdrop',id===previous?'flex':'none'),panel:surface('panel')});
 }
 const c=vm.createContext({
  HUB_DOCK_MODAL_IDS:new Set(['setsModal','dexModal','infoModal','battleModal','accountModal']),
  hubSheetMotions:new WeakMap(),openedFromDexModal:false,stopHubSheetMotion(){},getHubModalPanel:m=>m.panel,
  getComputedStyle:()=>({transform:'none',opacity:'1'}),matchMedia:()=>({matches:reduced}),
  openModal(id){for(const [k,e] of panels)e.style.display=k===id?'flex':'none';},
  closeDexCardsModal(){},renderTcgSets(...args){calls.push(['render',...args]);},
  battleRenderLeaderboard(){},
  document:{getElementById:id=>panels.get(id),querySelectorAll:()=>[...panels.values()]}
 });
 vm.runInContext([fn('animateHubSheet'),fn('navigateHub')].join('\n'),c);
 c.navigateHub(next);
 return calls;
}
test('when Dex or Info opens Sets, the sheet moves without fading out the backdrop',()=>{
 for(const previous of ['dexModal','infoModal']){
  const calls=launch(previous,'setsModal');
  assert.equal(calls.length,2);
  assert.equal(calls[0][1],'panel');assert.equal(calls[0][2][0].transform,'translateY(22px)');
  assert.equal(calls[0][2][1].transform,'translateY(0)');
  assert.equal(calls[0][3].duration,290);
  assert.deepEqual(calls[1],['render',false,true]);
 }
});
test('the wheel still opens the full Sets sheet, and reduced motion skips the slide',()=>{
 const calls=launch(null,'setsModal');
 assert.equal(calls[0][2][0].transform,'translateY(532px)');
 assert.equal(calls[0][3].duration,380);
 assert.equal(calls[1][1],'backdrop');
 assert.deepEqual(launch('infoModal','setsModal',true),[['render',false,true]]);
});
