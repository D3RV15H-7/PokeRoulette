import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {existsSync,readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const script=html.match(/<script id="app-background-music-script">([\s\S]*?)<\/script>/)[1];
function makeHarness(){
 const requests=[],nodes=[],values=new Map(),events=new Map();
 const stub={setAttribute(){},addEventListener(){},querySelectorAll(){return []},hidden:true,style:{}};
 let delay=null;
 const ctx={state:'running',currentTime:1,destination:{},resume:async()=>{ctx.state='running'},suspend:async()=>{ctx.state='suspended'},decodeAudioData:(bytes,ok)=>ok({duration:40,sampleRate:100,length:4000,numberOfChannels:1,getChannelData:()=>new Float32Array(4000)}),createBufferSource(){const node={connect(){},disconnect(){},start(_,offset){this.offset=offset},stop(){this.stopped=true}};nodes.push(node);return node},createGain(){return {connect(){},disconnect(){},gain:{setValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}}}}};
 const c=vm.createContext({AbortController,window:{AudioContext:function(){return ctx},addEventListener(){}},localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)},document:{getElementById:()=>stub,addEventListener:(k,v)=>events.set(k,v),querySelectorAll:()=>[],hidden:false},fetch:async url=>{requests.push(url);if(delay)await delay;return {ok:true,arrayBuffer:async()=>new ArrayBuffer(16)}},setTimeout:()=>{},showToast:()=>{}});
 vm.runInContext(script,c);return {c,ctx,requests,nodes,values,get music(){return vm.runInContext('appMusic',c)},run:s=>vm.runInContext(s,c),hold(p){delay=p}};
}
test('three exact user-supplied repo assets are present and no network request before opt-in',()=>{
 const h=makeHarness(),tracks=h.run('APP_MUSIC_TRACKS');
 assert.equal(h.requests.length,0);assert.equal(h.music.enabled,false);
 assert.deepEqual(Array.from(tracks,t=>t.label),['Horizon','Sunlight','Leagues North']);
 for(const track of tracks){
  const path=decodeURIComponent(track.url.split('?')[0]);
  const staged=new URL('../'+path,import.meta.url);
  const asset=readFileSync(existsSync(staged)?staged:new URL('../../'+path,import.meta.url));
  assert.ok(asset.length>100000);assert.ok(asset.subarray(0,3).toString()==='ID3'||asset[0]===0xff);
 }
});
test('muted selection persists without downloading, playing, or changing mute',async()=>{
 const h=makeHarness();h.run("selectAppMusicTrack('sunlight')");
 assert.equal(h.music.track.id,'sunlight');assert.equal(h.music.enabled,false);assert.equal(h.requests.length,0);
 assert.equal(h.values.get('pokeroulette.music.track.v1'),'sunlight');
 assert.equal(h.run('savedAppMusicTrack().id'),'sunlight');
 await h.run('toggleAppMusic()');assert.equal(h.requests[0],'assets/audio/Sunlight.mp3?v=1');
 assert.equal(h.music.source.loop,true);assert.ok(h.music.source.loopEnd<h.music.buffer.duration);
 h.run('stopAppMusic()');await h.run('toggleAppMusic()');assert.equal(h.requests.length,1);
});
test('playing track switch stops previous source and only the latest selection may start',async()=>{
 const h=makeHarness();await h.run('toggleAppMusic()');const first=h.music.source;
 let release;h.hold(new Promise(r=>release=r));
 h.run("selectAppMusicTrack('sunlight')");h.run("selectAppMusicTrack('leagues-north')");
 assert.ok(first.stopped);assert.equal(h.music.track.id,'leagues-north');
 release();await new Promise(r=>setImmediate(r));
 assert.equal(h.music.loadedTrack,'leagues-north');assert.equal(h.nodes.length,2);assert.equal(h.music.source,h.nodes[1]);
 assert.equal(h.requests.at(-1),'assets/audio/Leagues%20North.mp3?v=1');
 h.run('stopAppMusic()');assert.equal(h.music.enabled,false);
});
test('music retries a failed request and does not autoplay after reload',async()=>{
 const h=makeHarness();h.run("fetch=async()=>({ok:false})");await h.run('toggleAppMusic()');
 assert.equal(h.music.enabled,false);assert.equal(h.music.bufferPromise,null);
 h.run("fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)})");await h.run('toggleAppMusic()');
 assert.ok(h.music.source);assert.equal(makeHarness().music.enabled,false);
});
test('crossfade joins exact adjacent sample and excludes trimmed original quiet outro',()=>{
 const h=makeHarness(),rate=100,length=1000,head=10,end=900,fade=120;
 const l=Float32Array.from({length},(_,i)=>.6*Math.sin(i/9)),old=new Float32Array(l);
 h.c.buffer={sampleRate:rate,length,numberOfChannels:1,getChannelData:()=>l};
 assert.equal(h.run('crossfadeMainThemeLoop(buffer,1.2,.1,9)'),1.3);
 assert.deepEqual(l.slice(0,end-fade),old.slice(0,end-fade));
 assert.deepEqual(l.slice(end),old.slice(end));
 assert.equal(l[end-1],old[head+fade-1]);assert.equal(l[head+fade]-l[end-1],old[head+fade]-old[head+fade-1]);
 const i=50,phase=Math.PI/2*i/(fade-1);
 assert.ok(Math.abs(l[end-fade+i]-(old[end-fade+i]*Math.cos(phase)+old[head+i]*Math.sin(phase)))<1e-6);
});
test('loop offset and dock controls preserve independent battle sound',()=>{
 const h=makeHarness();
 assert.ok(Math.abs(h.run('mainThemePlaybackOffset(32.8,1,33.3,.95)')-1.45)<1e-9);
 assert.match(html,/<button type="button" id="appMusicToggle" aria-pressed="false"/);
 assert.match(html,/<button type="button" id="appMusicSelect"/);
 assert.match(script,/source.loopStart=appMusic.loopStart;source.loopEnd=appMusic.loopEnd/);
 assert.match(script,/battleModal'\)\?\.style.display==='flex' \? .095 : .23/);
 assert.doesNotMatch(script,/https?:\/\//);
});
