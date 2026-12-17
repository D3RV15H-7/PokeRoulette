import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';

const path='assets/variant-artwork/zoom-variant-artwork.js';
const source=readFileSync(existsSync(path)?path:'../'+path,'utf8');
const find=source.slice(source.indexOf('  const artworkIdentity'),source.indexOf('  let peekGeneration'));
const scan=(hash,width=480)=>({src:`https://img.cardcorpus.com/s1/${width}/${hash}.avif`,complete:true,naturalWidth:width,naturalHeight:width*88/63});
const unavailable={src:'missing',complete:true,naturalWidth:0,naturalHeight:0};
const setup=decodedArtwork=>{
  const sandbox={decodedArtwork,isUsableArtwork:img=>!!(img?.complete && img.naturalWidth>=10 && img.naturalHeight>=10)};
  return vm.runInNewContext(find+';({nearestArtwork,artworkIdentity})',sandbox);
};

test('vertical navigation uses the closest decoded, distinct artwork in each direction',async()=>{
  const base=scan('base'), league=scan('league');
  const calls=[];
  const {nearestArtwork,artworkIdentity}=setup((_,i)=>{calls.push(i);return options[i];});
  const options=[base,null,scan('base',960),unavailable,league];
  const state={options:options.map((_,i)=>i)};
  const next=await nearestArtwork(state,0,1,new Set([artworkIdentity(base)]),()=>true);
  assert.equal(next.index,4);
  assert.equal(next.img,league);
  assert.deepEqual(calls,[1,2,3,4]);
  // The same provider scan at a different resolution is not a second artwork.
  assert.equal(artworkIdentity(base),artworkIdentity(options[2]));
  assert.equal(await nearestArtwork(state,4,1,new Set(),()=>true),null);
});

test('a late result on a different card cannot be selected or start loading more previews',async()=>{
  let live=true, release;
  let calls=0;
  const {nearestArtwork}=setup(()=>{++calls;return new Promise(resolve=>{release=resolve;});});
  const request=nearestArtwork({options:[0,1,2]},0,1,new Set(),()=>live);
  live=false;release(scan('late'));
  assert.equal(await request,null);
  assert.equal(calls,1);
});
