import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {existsSync,readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(name){const start=html.indexOf('function '+name+'(');assert.ok(start>=0,name);return html.slice(start,html.indexOf('\n}',start)+2);}
test('main theme lazily decodes the bundled user-supplied audio once and supports retry',async()=>{
 const ctx={decodeAudioData:(bytes,ok)=>ok({duration:33.3,sampleRate:100,length:3330,numberOfChannels:1,getChannelData:()=>new Float32Array(3330)})};let calls=0,fail=true;
 const c={appMusic:{context:ctx,buffer:null,bufferPromise:null},APP_MAIN_THEME_URL:'assets/audio/main-theme.mp3?v=1',fetch:async url=>{assert.equal(url,c.APP_MAIN_THEME_URL);calls++;return {ok:!fail,arrayBuffer:async()=>new ArrayBuffer(16)}}};
 vm.createContext(c);vm.runInContext(extract('crossfadeMainThemeLoop'),c);vm.runInContext(extract('loadMainThemeBuffer'),c);
 await assert.rejects(c.loadMainThemeBuffer(ctx),/Theme audio unavailable/);assert.equal(c.appMusic.bufferPromise,null);
 fail=false;
 const [a,b]=await Promise.all([c.loadMainThemeBuffer(ctx),c.loadMainThemeBuffer(ctx)]);
 assert.equal(a,b);assert.equal(c.appMusic.buffer,a);assert.equal(c.appMusic.loopStart,.95);assert.equal(calls,2);
 await c.loadMainThemeBuffer(ctx);assert.equal(calls,2);
 const staged=new URL('../assets/audio/main-theme.mp3',import.meta.url);
 const asset=readFileSync(existsSync(staged)?staged:new URL('../../assets/audio/main-theme.mp3',import.meta.url));assert.ok(asset.length>100000);
 assert.ok(asset.subarray(0,3).toString()==='ID3'||asset[0]===0xff);
});
test('music is opt in, resumes only from the toggle, loops and separates battle effects',()=>{
 const script=html.match(/<script id="app-background-music-script">([\s\S]*?)<\/script>/)[1];
 assert.match(html,/<button type="button" id="appMusicToggle" aria-pressed="false"/);
 assert.match(script,/const appMusic=\{enabled:false,context:null,buffer:null,bufferPromise:null,source:null/);
 assert.match(script,/const resumed=ctx.state==='running'\?Promise.resolve\(\):ctx.resume\(\)/);
 assert.match(script,/source.buffer=buffer;source.loop=true/);
 assert.match(script,/source.start\(0,appMusic.offset\)/);
 assert.match(script,/if\(appMusic.enabled\)\{stopAppMusic\(\);return;\}/);
 assert.match(script,/battleModal'\)\?\.style.display==='flex' \? .095 : .23/);
 assert.match(script,/APP_MAIN_THEME_URL='assets\/audio\/main-theme.mp3\?v=1'/);
 assert.doesNotMatch(script,/https?:\/\//);
 assert.match(html,/#appMusicToggle\{[\s\S]*?width:32px;height:32px/);
});

test('crossfade blends only the original tail and intro, leaving a continuous loop seam',()=>{
 const c=vm.createContext({});vm.runInContext(extract('crossfadeMainThemeLoop'),c);
 const rate=100,length=1000,fade=95;
 const l=Float32Array.from({length},(_,i)=>.6*Math.sin(i/9)),r=Float32Array.from({length},(_,i)=>.55*Math.cos(i/11));
 const before=[new Float32Array(l),new Float32Array(r)];
 const buffer={sampleRate:rate,length,numberOfChannels:2,getChannelData:i=>[l,r][i]};
 assert.equal(c.crossfadeMainThemeLoop(buffer),.95);
 for(let channel=0;channel<2;channel++){
  const out=[l,r][channel],old=before[channel];
  assert.deepEqual(out.slice(0,length-fade),old.slice(0,length-fade));
  assert.equal(out[length-fade],old[length-fade]);
  assert.equal(out[length-1],old[fade-1]);
  assert.equal(out[fade]-out[length-1],old[fade]-old[fade-1]);
  const i=47,phase=Math.PI/2*i/(fade-1);
  assert.ok(Math.abs(out[length-fade+i]-(old[length-fade+i]*Math.cos(phase)+old[i]*Math.sin(phase)))<1e-6);
  assert.ok(out.every(x=>Math.abs(x)<=.85));
 }
});
test('pause and resume retain the correct position even after overlapping multiple loops',()=>{
 const c=vm.createContext({});vm.runInContext(extract('mainThemePlaybackOffset'),c);
 assert.equal(c.mainThemePlaybackOffset(0,.5,33.3,.95),.5);
 assert.ok(Math.abs(c.mainThemePlaybackOffset(32.8,1,33.3,.95)-1.45)<1e-9);
 assert.ok(Math.abs(c.mainThemePlaybackOffset(32.8,33.35,33.3,.95)-1.45)<1e-9);
 assert.match(html,/source.loopStart=appMusic.loopStart;source.loopEnd=buffer.duration/);
});

 test('equal-power overlap keeps a constant combined gain for independent audio layers',()=>{
 const c=vm.createContext({});vm.runInContext(extract('crossfadeMainThemeLoop'),c);
 const rate=100,length=1000,fade=95,a=new Float32Array(length),b=new Float32Array(length);
 a.fill(.5,length-fade);b.fill(.5,0,fade);
 const buffer={sampleRate:rate,length,numberOfChannels:2,getChannelData:i=>[a,b][i]};
 c.crossfadeMainThemeLoop(buffer);
 for(let i=length-fade;i<length;i++)assert.ok(Math.abs(a[i]**2+b[i]**2-.25)<1e-6);
 });
