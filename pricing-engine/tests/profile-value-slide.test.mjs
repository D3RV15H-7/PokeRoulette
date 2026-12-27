import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
function fixture(reduced=false){
  const ctx={window:{matchMedia:()=>({matches:reduced})},document:{activeElement:null}};
  vm.createContext(ctx);
  vm.runInContext(html.slice(html.indexOf('const profileValueSlides='),html.indexOf('function clearProfileValueSelections(')),ctx);
  let height=300, animation, prepared=0;
  const markers=new Set();
  const summary={focus(){}};
  const panel={inert:false,getBoundingClientRect:()=>({height}),setAttribute:k=>markers.add(k),removeAttribute:k=>markers.delete(k),contains:()=>false,
    animate(frames,options){animation={frames,options,cancel(){this.cancelled=true;}};return animation;}};
  const details={open:false,querySelector:k=>k==='summary'?summary:panel};
  const toggle=()=>ctx.toggleProfileValueSlide(details,()=>{prepared++;height=300;});
  return {details,panel,markers,toggle,setHeight:v=>height=v,getAnimation:()=>animation,getPrepared:()=>prepared,stop:()=>ctx.stopProfileValueSlide(details)};
}
test('slide prepares rows before measuring, keeps details open until collapse ends and returns to natural height',()=>{
 const f=fixture();f.toggle();assert.equal(f.getPrepared(),1);assert.equal(f.details.open,true);
 assert.deepEqual(Array.from(f.getAnimation().frames,x=>x.height),['0px','300px']);
 assert.equal(f.getAnimation().options.duration,550);
 f.getAnimation().onfinish();assert.equal(f.markers.size,0);
 f.toggle();assert.equal(f.details.open,true);assert.equal(f.panel.inert,true);
 assert.deepEqual(Array.from(f.getAnimation().frames,x=>x.height),['300px','0px']);
 f.getAnimation().onfinish();assert.equal(f.details.open,false);assert.equal(f.panel.inert,false);
});
test('rapid reversal starts from visible height and ignores cancelled animation completion',()=>{
 const f=fixture();f.toggle();f.getAnimation().onfinish();f.toggle();const old=f.getAnimation();f.setHeight(120);f.toggle();
 assert.equal(old.cancelled,true);assert.deepEqual(Array.from(f.getAnimation().frames,x=>x.height),['120px','300px']);
 old.onfinish();assert.equal(f.details.open,true);f.getAnimation().onfinish();assert.equal(f.markers.size,0);
});
test('reduced motion opens and closes without animating',()=>{
 const f=fixture(true);f.toggle();assert.equal(f.details.open,true);f.toggle();assert.equal(f.details.open,false);assert.equal(f.getAnimation(),undefined);
});
