import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(name){const start=html.indexOf('function '+name+'(');assert.ok(start>=0,name);return html.slice(start,html.indexOf('\n}',start)+2);}
test('original local 8-bit theme is stereo, finite, restrained and ends at a zero crossing',()=>{
 const c=vm.createContext({});vm.runInContext(extract('buildAdventureThemeBuffer'),c);
 const fake={createBuffer:(channels,length,rate)=>{const data=Array.from({length:channels},()=>new Float32Array(length));return {length,sampleRate:rate,duration:length/rate,numberOfChannels:channels,getChannelData:i=>data[i]};}};
 const b=c.buildAdventureThemeBuffer(fake);
 assert.equal(b.numberOfChannels,2);assert.ok(b.duration>34&&b.duration<35);
 let peak=0,sum=0,different=false;
 const l=b.getChannelData(0),r=b.getChannelData(1);
 for(let i=0;i<b.length;i++){
   assert.ok(Number.isFinite(l[i])&&Number.isFinite(r[i]));
   peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));sum+=l[i]*l[i];
   if(Math.abs(l[i]-r[i])>.01)different=true;
 }
 assert.ok(peak>.5&&peak<=.721);
 assert.ok(Math.sqrt(sum/b.length)>.1);assert.ok(different);
 assert.equal(Math.abs(l[0]),0);assert.equal(Math.abs(l.at(-1)),0);
 assert.equal(Math.abs(r[0]),0);assert.equal(Math.abs(r.at(-1)),0);
});
test('music is opt in, resumes only from the toggle, loops and separates battle effects',()=>{
 const script=html.match(/<script id="app-background-music-script">([\s\S]*?)<\/script>/)[1];
 assert.match(html,/<button type="button" id="appMusicToggle" aria-pressed="false"/);
 assert.match(script,/const appMusic=\{enabled:false,context:null,buffer:null,source:null/);
 assert.match(script,/const resumed=ctx.state==='running'\?Promise.resolve\(\):ctx.resume\(\)/);
 assert.match(script,/source.buffer=appMusic.buffer;source.loop=true/);
 assert.match(script,/source.start\(0,appMusic.offset\)/);
 assert.match(script,/if\(appMusic.enabled\)\{stopAppMusic\(\);return;\}/);
 assert.match(script,/battleModal'\)\?\.style.display==='flex' \? .095 : .23/);
 assert.doesNotMatch(script,/fetch\(|new Audio\(|https?:\/\//);
});
