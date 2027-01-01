import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync('index.html','utf8');
function fn(name){const p=html.indexOf('function '+name+'(');assert(p>=0,name);return html.slice(p,html.indexOf('\n}',p)+2)}
function image(){
 return {dataset:{},isConnected:true,naturalWidth:630,naturalHeight:880,assignments:[],
  set src(url){this._src=url;this.assignments.push(url)},get src(){return this._src},
  getAttribute(key){return key==='src'?this._src:null},
  removeAttribute(key){if(key==='src')delete this._src}
 };
}
test('141 verified local fronts use the four-request viewport queue; exact sources, retries and stale callbacks remain safe',()=>{
 let observer,clock=0;const timers=new Map();
 class IO{constructor(callback,options){this.callback=callback;this.options=options;observer=this;this.items=[]}observe(img){this.items.push(img)}disconnect(){this.disconnected=true}}
 const root={addEventListener(){},removeEventListener(){}},listeners={};
 const ctx=vm.createContext({window:{IntersectionObserver:IO,addEventListener(k,v){listeners[k]=v},removeEventListener(k){delete listeners[k]}},
  setTimeout(cb){const id=++clock;timers.set(id,cb);return id},clearTimeout(id){timers.delete(id)},
  verifiedDeltaReignArtworkNumber:c=>c.number,verifiedSveArtworkNumber:()=>false,
  getVerifiedLocalArtworkFallbacks:c=>['./images/me06/'+c.number+'.webp','https://raw.example/me06/'+c.number+'.webp'],
  cancelTcgZoomArtworkUpgrade(){},setTcgArtworkUnavailable(){},setCardImageLoading(){},TCG_CARD_ARTWORK_UNAVAILABLE:'missing',
  setTcgImageFallbacks(){throw Error('verified local front must never switch provider')}});
 for(const name of ['showVerifiedDeltaReignFrontDirect','createSetThumbnailLoader'])vm.runInContext(fn(name),ctx);
 const cards=Array.from({length:141},(_,i)=>({number:String(i+1).padStart(3,'0')})),imgs=cards.map(()=>image());
 const loader=ctx.createSetThumbnailLoader(root);
 imgs.forEach((img,i)=>loader.observe(img,cards[i]));
 assert.equal(imgs.filter(i=>i.src).length,0);assert.equal(observer.items.length,141);
 observer.callback(imgs.map((img,i)=>({target:img,isIntersecting:i<12})));
 assert.equal(imgs.filter(i=>i.src).length,4);
 assert.equal(imgs[0].src,'./images/me06/001.webp');
 assert.equal(imgs[0].dataset.verifiedFront,'delta-reign');
 const stale=imgs[0].onload;
 imgs[0].onerror();assert.equal(imgs[0].src,'https://raw.example/me06/001.webp');
 imgs[0].onload();assert.equal(cards[0].resolvedSmallImg,'https://raw.example/me06/001.webp');
 assert.equal(imgs[4].src,'./images/me06/005.webp');
 for(let i=1;i<12;i++)imgs[i].onload();
 assert.equal(imgs.filter(i=>i.src).length,12);
 assert.equal(imgs.filter(i=>i.dataset.artworkStatus==='verified-front-loaded').length,12);
 assert.equal(imgs.slice(12).filter(i=>i.assignments.length).length,0);
 observer.callback([...imgs.slice(0,12).map(img=>({target:img,isIntersecting:false})),...imgs.slice(70,82).map(img=>({target:img,isIntersecting:true}))]);
 assert.equal(imgs.slice(0,12).filter(i=>i.src).length,0);
 assert.equal(imgs.filter(i=>i.src).length,4);
 assert.equal(imgs[70].src,'./images/me06/071.webp');
 stale();assert.equal(imgs[0].src,undefined);
 imgs[70].onerror();imgs[70].onerror();assert.equal(imgs[70].src,'missing');
 assert.equal(imgs[74].src,'./images/me06/075.webp');
 loader.dispose();assert.equal(imgs.filter(i=>i.src).length,0);assert.equal(observer.disconnected,true);assert.equal(timers.size,0);
 // The actual scrolling grid invokes the observer for every tile, not the old
 // eager verified-front helper, while a large card may still use it directly.
 assert.match(fn('renderCurrentSetCards'),/for\(const \[img,card\] of thumbnails\)setThumbnailLoader.observe\(img,card\)/);
 assert.doesNotMatch(fn('renderCurrentSetCards'),/showVerifiedDeltaReignFrontDirect/);
 assert.match(fn('showTcgZoomArtwork'),/showVerifiedDeltaReignFrontDirect\(img, card\)/);
});
test('one render snapshot shares exact variants, ticks and groups across progress, filters and card dots; recollecting creates fresh state',()=>{
 const n=280,stats={variants:0,owned:0,groups:0};
 const cards=Array.from({length:n},(_,i)=>({id:'set-'+i,name:'Pokémon '+i,number:String(i+1),variants:[{key:'standard',kind:'base'},...(i%2?[{key:'reverseHolo',kind:'reverse'}]:[]),...(i%5===0?[{key:'stamp',kind:'alternative'}]:[])],owned:i%3===0?['standard']:[]}));
 const ctx=vm.createContext({currentCardsList:cards,activeTcgSetFilter:'not-owned',activeSetOwnedVersion:'reverse',activeTcgSetSearch:'',
  getAvailableSetCardVariants:c=>(stats.variants++,c.variants),getOwnedSetCardVariants:c=>(stats.owned++,c.owned),
  getSetCollectionDotGroups:(c,o,k)=>{stats.groups++;o=o||ctx.getAvailableSetCardVariants(c);k=k||new Set(ctx.getOwnedSetCardVariants(c));return o.map(v=>({kind:v.kind,versions:[{owned:k.has(v.key)}]}))},
  normalizeSetCardSearch:v=>v.toLowerCase(),getCardDisplayTitle:c=>c.name,paintSetCollectionDots:(b,c,options,ownedKeys,groups)=>{assert.equal(options,c.variants);assert.deepEqual(Array.from(ownedKeys),c.owned);assert.equal(groups.length,options.length)}
 });
 for(const name of ['buildSetCardPresentation','buildSetPresentationSnapshot','getSetVersionProgress','getVisibleCurrentSetCards','matchesSetVersionOwnership','paintSetCardOwnershipIndicator'])vm.runInContext(fn(name),ctx);
 const baseline=JSON.stringify(ctx.getSetVersionProgress(cards)),baselineVisible=Array.from(ctx.getVisibleCurrentSetCards(),e=>e.originalIndex);
 const baselineCalls={...stats};stats.variants=stats.owned=stats.groups=0;
 const snapshot=ctx.buildSetPresentationSnapshot(cards);
 assert.equal(JSON.stringify(ctx.getSetVersionProgress(cards,snapshot)),baseline);
 const visible=Array.from(ctx.getVisibleCurrentSetCards(snapshot),e=>e.originalIndex);
 assert.deepEqual(visible,baselineVisible);
 for(const {card} of ctx.getVisibleCurrentSetCards(snapshot))ctx.paintSetCardOwnershipIndicator({matches:()=>true,classList:{toggle(k,owned){assert.equal(owned,card.owned.length>0)}},querySelector:()=>({})},card,snapshot.get(card));
 assert.deepEqual(stats,{variants:n,owned:n,groups:n});assert.equal(baselineCalls.variants,2*n);
 cards[0].owned=[];const fresh=ctx.buildSetPresentationSnapshot(cards);
 assert.notEqual(JSON.stringify(ctx.getSetVersionProgress(cards,fresh)),baseline);
 assert.equal(snapshot.get(cards[0]).ownedKeys.has('standard'),true);
 assert.equal(fresh.get(cards[0]).ownedKeys.has('standard'),false);
 assert.equal(stats.variants,n*2);
});
test('set title sizing performs all reset writes before any layout measurement and all size adjustments after reads',()=>{
 const log=[],title=(id,w)=>({textContent:'Long set name',style:{setProperty(k,v){log.push(['write',id,v])},removeProperty(){}},getBoundingClientRect(){log.push(['read',id]);return {width:w}}});
 const rows=[title(1,48),title(2,200),title(3,50)];let frames=[];
 const ctx=vm.createContext({isLandscapeAppLayout:()=>false,requestAnimationFrame:cb=>frames.push(cb),getComputedStyle:()=>({fontWeight:'700',fontSize:'14px',fontFamily:'sans-serif',letterSpacing:'0px'}),document:{createElement:()=>({getContext:()=>({measureText:()=>({width:110})})})}});
 vm.runInContext(fn('fitSetOverviewTitles'),ctx);ctx.fitSetOverviewTitles({querySelectorAll:()=>rows});
 assert.deepEqual(log.slice(0,3),[['write',1,'0.90rem'],['write',2,'0.90rem'],['write',3,'0.90rem']]);
 assert.deepEqual(log.slice(3,6),[['read',1],['read',2],['read',3]]);
 assert.deepEqual(log.slice(6).map(a=>a.slice(0,2)),[['write',1],['write',3]]);
 assert.equal(frames.length,1);
});
test('artwork manifest and early catalogue requests start concurrently before exact set loading',async()=>{
 const calls=[],pending=[];
 const ctx=vm.createContext({YELLOW_A_SET_ID:'xya',loadLocalArtworkManifest:x=>{calls.push(['manifest',x]);return new Promise(resolve=>pending.push(resolve))},
  loadPublishedEarlyCatalogue:x=>{calls.push(['early',x]);return new Promise(resolve=>pending.push(resolve))},
  isExcludedDeckProductSet:()=>false,tcgSetRequests:new Map(),loadCardsForSet:async(id,force)=>{calls.push(['load',id,force]);return [{number:'1'}]},
  applyCachedVariantSupplements:x=>x,getPublishedEarlyCardList:()=>[],console:{warn(){}}
 });
 vm.runInContext('async '+fn('fetchCardsForSetOriginal'),ctx);
 const job=ctx.fetchCardsForSetOriginal('sv1',true);
 assert.deepEqual(calls,[['manifest',true],['early',true]]);
 pending.forEach(resolve=>resolve());assert.equal((await job).length,1);
 assert.deepEqual(calls.at(-1),['load','sv1',true]);
});
