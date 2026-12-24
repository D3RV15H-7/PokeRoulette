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

test('only the five exact English Pitch Black non-holos use the verified crop and scan',()=>{
 const start=source.indexOf('  const pitchBlackDeckScans'),end=source.indexOf('  // Capture native load events',start);
 const c=vm.createContext({});
 const {reviewedPitchBlackDeckArtwork,pitchBlackDeckScans,applyScanOutline}=vm.runInContext(source.slice(start,end)+';({reviewedPitchBlackDeckArtwork,pitchBlackDeckScans,applyScanOutline})',c);
 const printing={type:'normal',size:'standard',foil:'',subtype:'',stamp:[]};
 for(const [n,[name,hash]] of Object.entries(pitchBlackDeckScans)){
  const card={id:'me05-'+n.padStart(3,'0'),number:n+'/84',setId:'me05',name};
  const url='https://img.cardcorpus.com/s1/480/'+hash+'.avif';
  assert.equal(reviewedPitchBlackDeckArtwork(card,printing),url);
  for(const invalid of [{...card,name:'Unrelated'},{...card,setId:'me06'},{...card,language:'ja'},{...card,number:n+'/141'}])assert.equal(reviewedPitchBlackDeckArtwork(invalid,printing),'');
  assert.equal(reviewedPitchBlackDeckArtwork(card,{...printing,type:'holo'}),'');
  let crop=false;const img={src:url,naturalWidth:480,naturalHeight:669,style:{setProperty(){},removeProperty(){}},toggleAttribute:(k,v)=>{assert.equal(k,'data-reviewed-card-face');crop=v;}};
  applyScanOutline(img);assert.equal(crop,true);
  img.naturalHeight=670;applyScanOutline(img);assert.equal(crop,false);
 }
 const {artworkIdentity}=setup(()=>null);
 assert.equal(artworkIdentity({src:'https://tcgplayer-cdn.tcgplayer.com/product/704792_200w.jpg'}),artworkIdentity({src:'https://tcgplayer-cdn.tcgplayer.com/product/704792_in_1000x1000.jpg'}));
 assert.notEqual(artworkIdentity({src:'https://tcgplayer-cdn.tcgplayer.com/product/704792_200w.jpg'}),artworkIdentity({src:'https://tcgplayer-cdn.tcgplayer.com/product/707028_in_1000x1000.jpg'}));
});

test('portrait artwork reserves enough space for the next-card peek and all metadata badges',async()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const start=html.indexOf('function getZoomCarouselMetrics()'),end=html.indexOf('function paintZoomCarousel',start);
 const c=vm.createContext({zoomViewArea:{clientWidth:270,clientHeight:320,style:{setProperty(){}}},isLandscapeAppLayout:()=>false});
 vm.runInContext(html.slice(start,end),c);
 let height=0;c.zoomViewArea.style.setProperty=(k,v)=>{if(k==='--zoom-card-height')height=parseFloat(v)};
 c.getZoomCarouselMetrics();
 // The centre is lifted 4px and the row is 14px below the front.
 const bottom=160-4+height/2;
 const rowTop=160+height/2+10;
 assert.equal(rowTop-bottom,14);
 assert.ok(rowTop>=bottom+7+7);
 assert.ok(rowTop+32<=320);
});
