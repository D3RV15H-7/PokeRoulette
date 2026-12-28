import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {existsSync,readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(name){const start=html.indexOf('function '+name+'(');assert.ok(start>=0,name);return html.slice(start,html.indexOf('\n}',start)+2);}
test('main theme lazily decodes the bundled user-supplied audio once and supports retry',async()=>{
 const ctx={decodeAudioData:(bytes,ok)=>ok({duration:33.3})};let calls=0,fail=true;
 const c={appMusic:{context:ctx,buffer:null,bufferPromise:null},APP_MAIN_THEME_URL:'assets/audio/main-theme.mp3?v=1',fetch:async url=>{assert.equal(url,c.APP_MAIN_THEME_URL);calls++;return {ok:!fail,arrayBuffer:async()=>new ArrayBuffer(16)}}};
 vm.createContext(c);vm.runInContext(extract('loadMainThemeBuffer'),c);
 await assert.rejects(c.loadMainThemeBuffer(ctx),/Theme audio unavailable/);assert.equal(c.appMusic.bufferPromise,null);
 fail=false;
 const [a,b]=await Promise.all([c.loadMainThemeBuffer(ctx),c.loadMainThemeBuffer(ctx)]);
 assert.equal(a,b);assert.equal(c.appMusic.buffer,a);assert.equal(calls,2);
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
