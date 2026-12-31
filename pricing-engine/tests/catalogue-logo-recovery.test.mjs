import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync('index.html','utf8');
const zoomPath='assets/variant-artwork/zoom-variant-artwork.js';
const zoom=readFileSync(existsSync(zoomPath)?zoomPath:'../'+zoomPath,'utf8');
function fn(source,name,indent=''){
 const start=source.indexOf('function '+name+'(');
 assert.ok(start>=0,name);
 return source.slice(start,source.indexOf('\n'+indent+'}',start)+indent.length+2);
}
const funcs=['observeCatalogueSetLogo','restoreCachedSetLogos','attachSetLogo','disposeSetLogos'];
function fixture(){
 const timers=new Map(), micro=[], observers=[];
 let timer=0;
 const set={id:'sv10.5b',name:'Black Bolt'};
 const src='https://example.test/black-bolt-logo.avif';
 const fallback={hidden:true};
 const img={dataset:{},classList:{toggle(){},contains:s=>s==='tcg-set-logo'},
  src:'',currentSrc:'',naturalWidth:0,complete:false,isConnected:true,parentElement:{querySelector:()=>fallback}};
 const tile={_progressSet:set,querySelectorAll:()=>[img]};
 const grid={querySelectorAll:()=>[tile]};
 class IntersectionObserver{
  constructor(callback,options){this.callback=callback;this.options=options;this.observed=new Set();observers.push(this);}
  observe(el){this.observed.add(el);}
  unobserve(el){this.observed.delete(el);}
  disconnect(){this.observed.clear();}
 }
 const ctx=vm.createContext({window:{IntersectionObserver},document:{getElementById:()=>grid},
  getSetLogoSources:()=>[src],rememberSetLogoUrl(){},normalizeHolidayCalendarLogo(){},keyOutLightBackground:()=>false,
  YELLOW_A_SET_ID:'xya',YELLOW_A_VIRTUAL_SET:{},setLogoRecords:new Map(),setLogoObserver:null,
  setTimeout(fn){const id=++timer;timers.set(id,fn);return id;},clearTimeout:id=>timers.delete(id),queueMicrotask:fn=>micro.push(fn),URL});
 vm.runInContext(funcs.map(name=>fn(html,name)).join('\n'),ctx);
 return {ctx,img,grid,observers,timers,micro,set,src,fallback};
}
test('cached catalogue restores callbacks and reveals logos expanded after entering another set',()=>{
 const {ctx,img,grid,observers,timers,set,src,fallback}=fixture();
 ctx.attachSetLogo(img,set,false);
 assert.equal(img.loading,'lazy');
 assert.equal(timers.size,0);
 assert.ok(observers[0].observed.has(img));
 ctx.disposeSetLogos();
 assert.equal(img.onload,null);
 assert.equal(ctx.setLogoRecords.size,0);
 assert.equal(observers[0].observed.size,0);
 // The same DOM node, still incomplete, returns from set detail.
 ctx.restoreCachedSetLogos(grid);
 assert.equal(img.dataset.logoState,'loading');
 assert.equal(typeof img.onload,'function');
 observers[1].callback([{target:img,isIntersecting:true}]);
 assert.equal(img.loading,'eager');
 assert.equal(timers.size,1);
 img.currentSrc=src;img.complete=true;img.naturalWidth=480;
 img.onload();
 assert.equal(img.dataset.logoState,'ready');
 assert.equal(timers.size,0);
 assert.equal(fallback.hidden,true);
 // No redundant download when an already loaded logo comes back.
 ctx.disposeSetLogos();
 ctx.restoreCachedSetLogos(grid);
 assert.equal(ctx.setLogoRecords.size,0);
});
test('cached decoded-but-unpainted logo reconciles without needing another load event',()=>{
 const {ctx,img,grid,micro,set,src}=fixture();
 ctx.attachSetLogo(img,set,false);
 ctx.disposeSetLogos();
 img.currentSrc=src;img.complete=true;img.naturalWidth=480;
 ctx.restoreCachedSetLogos(grid);
 for(const f of micro)f();
 assert.equal(img.dataset.logoState,'ready');
 assert.ok(html.includes('grid.replaceChildren(...cachedReturn.nodes);\n    restoreCachedSetLogos(grid);'));
});
test('Psychic Energy exact Poké Ball reverse is permitted only for correct numbered English printing',async()=>{
 const start=zoom.indexOf('async function alternateArtworkUrl(');
 const end=zoom.indexOf('    if(typeof isReviewedPoffinCard',start);
 const mock=vm.createContext({
  artworkManifest:async()=>({}),ownerUploadedArtwork:()=>'',decodeNamedVariantKey:()=>null,
  sortSetCardVariantDefinitions:(_c,options)=>options,
  approvedImageUrl:v=>v
 });
 vm.runInContext(['normaliseVariantToken','isExcludedCardPrinting','normaliseNamedPrinting','namedVariantKey','getScarletVioletEnergyVariantNumber','getScarletVioletEnergyVariantDefinitions'].map(n=>fn(html,n)).join('\n'),mock);
 vm.runInContext(zoom.slice(start,end)+'\nreturn "";\n}',mock);
 const card={id:'sve-5',number:'005',setId:'sve',name:'Basic Psychic Energy',language:'en'};
 const option=mock.getScarletVioletEnergyVariantDefinitions(card).find(o=>o.label==='Poke Ball Reverse');
 const printing=option.printing;
 assert.equal(printing.subtype,'pokeball');
 assert.equal(printing.foil,'');
 const url='https://tcgplayer-cdn.tcgplayer.com/product/562157_400w.jpg';
 assert.equal(await mock.alternateArtworkUrl({card,options:[option]},option),url);
 for(const wrong of [{...card,name:'Basic Fire Energy'},{...card,number:'013'},{...card,setId:'mee'},{...card,language:'ja'}]){
  assert.equal(await mock.alternateArtworkUrl({card:wrong,options:[option]},option),'');
 }
 for(const p of [{...printing,foil:'cosmos'},{...printing,subtype:'masterball'},{...printing,type:'holo'},{...printing,stamp:['promo']}])
  assert.equal(await mock.alternateArtworkUrl({card,options:[option]},{...option,printing:p}),'');
 assert.ok(zoom.includes("if(value==='"+url+"')return value;"));
});
