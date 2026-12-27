import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync('index.html','utf8');
const start=source.indexOf('let publishedIllustratorIndex=null,');
const end=source.indexOf('function closeZoomIllustratorGuide()',start);
assert.ok(start>0&&end>start);
const sandbox={normalizePokemonCardName:value=>String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/-/g,' ').trim()};
vm.createContext(sandbox);vm.runInContext(source.slice(start,end),sandbox);
const row=(name,number,setId,artist,extra={})=>({name,number,setId,artist,...extra});
const data={schemaVersion:1,aliases:{old:'real'},cards:{
 'real-001':row('Pikachu','001','real','A. Artist'),
 'real-002':row('Pikachu','002','real','B Artist'),
 'real-001a':row('Pikachu','001a','real','C Artist'),
 'real-003':row('Mew','003','real','A Artist'),
 'other-001':row('Pikachu','001','other','D Artist'),
 'exu-?':row('Unown','?','exu','E Artist'),
 'exu-!':row('Unown','!','exu','F Artist'),
 'amb-01':row('Mew','01','amb','G Artist'),
 'amb-1':row('Mew','1','amb','H Artist')
}};
const index=sandbox.makePublishedIllustratorIndex(data);
const resolve=card=>sandbox.resolvePublishedCardIllustrator(card,index);
test('exact English artist credit is independent of variants and prices',()=>{
 const card={id:'real-001',setId:'real',number:'1',name:'Pikachu'};
 assert.equal(resolve(card).artist,'A. Artist');
 assert.equal(resolve({...card,priceGBP:null,variants:{reverseHolo:true}}).artist,'A. Artist');
 assert.equal(resolve({...card,name:'Raichu'}),null);
 assert.equal(resolve({...card,setId:'other'}),null);
 assert.equal(resolve({...card,language:'ja'}),null);
 assert.equal(resolve({...card,number:'99'}),null);
});
test('canonical aliases preserve collector number, suffix and punctuation',()=>{
 assert.equal(resolve({id:'old-1',number:'1/100',name:'Pikachu',setId:'old'}).artist,'A. Artist');
 assert.equal(resolve({id:'real-001a',number:'001a',name:'Pikachu'}).artist,'C Artist');
 assert.equal(resolve({id:'exu-?',number:'?',name:'Unown'}).artist,'E Artist');
 assert.equal(resolve({id:'exu-!',number:'!',name:'Unown'}).artist,'F Artist');
 assert.equal(resolve({id:'unknown-1',number:'1',name:'Pikachu'}),null);
});
test('artist browsing groups harmless spelling punctuation but not another credit',()=>{
 assert.equal(index.byArtist.get('aartist').length,2);
 assert.equal(index.byArtist.get('bartist').length,1);
 assert.equal(resolve({id:'other-001',number:'1',name:'Pikachu'}).artist,'D Artist');
 assert.equal(resolve({id:'amb-unmatched',setId:'amb',number:'1',name:'Mew'}),null);
});
test('card number opens an accessible fixed-size illustrator panel, not a navigation link',()=>{
 assert.match(source,/<button type="button" class="tcg-zoom-meta" id="tcgZoomMeta"[^>]*aria-controls="tcgIllustratorGuide"[^>]*onclick="toggleZoomIllustratorGuide/);
 assert.match(source,/id="tcgIllustratorGuide" class="tcg-rarity-guide"/);
 assert.match(source,/data-illustrator-open/);
 assert.match(source,/function openIllustratorResult\(entry\)/);
});

test('a legacy me6 provider alias identifies the same numbered Delta Reign artwork',()=>{
 const idx=sandbox.makePublishedIllustratorIndex({schemaVersion:1,aliases:{},cards:{'me06-001':row('Heracross','001','me06','Satoshi Ito')}});
 assert.equal(sandbox.resolvePublishedCardIllustrator({id:'me6-1',setId:'me6',number:'1',name:'Heracross'},idx).artist,'Satoshi Ito');
 assert.equal(sandbox.illustratorIdentity('me6','1','Heracross',idx),sandbox.illustratorIdentity('me06','001','Heracross',idx));
});

function extractPreviewHelper(name){
 const start=source.indexOf('function '+name+'(');assert.ok(start>=0,name);
 return source.slice(start,source.indexOf('\n}',start)+2);
}
test('artist search recognizes source and destination set names without merging cards',()=>{
 vm.runInContext(extractPreviewHelper('filterIllustratorBrowserRows'),sandbox);
 const entry={row:{name:'Shaymin EX',number:'77a',setName:'Roaring Skies'},set:{name:'Yellow A Alternate'},card:{id:'xy6-77a'}};
 const other={row:{name:'Zoroark GX',number:'77a',setName:'Shining Legends'},set:{name:'Yellow A Alternate'},card:{id:'sm35-77a'}};
 assert.equal(sandbox.filterIllustratorBrowserRows([entry,other],'Roaring Skies')[0],entry);
 assert.equal(sandbox.filterIllustratorBrowserRows([entry,other],'Roaring Skies').length,1);
 assert.equal(sandbox.filterIllustratorBrowserRows([entry,other],'Yellow A').length,2);
 assert.equal(sandbox.filterIllustratorBrowserRows([entry,other],'#77a').length,2);
});
test('full size artist preview prioritises large artwork, with exact small fallback',()=>{
 const c={getCardArtworkSources:()=>({large:['large','shared'],small:['small','shared']}),TCG_CARD_ARTWORK_UNAVAILABLE:'unavailable',isTcgCardBackImage:()=>false};
 vm.createContext(c);vm.runInContext(extractPreviewHelper('setIllustratorTileArtwork'),c);
 const img={isConnected:true,naturalWidth:200,naturalHeight:300}, states=[];
 c.setIllustratorTileArtwork(img,{setId:'base1'},'large',s=>states.push(s));
 assert.equal(img.src,'large');img.onerror();assert.equal(img.src,'shared');img.onerror();assert.equal(img.src,'small');img.onload();assert.deepEqual(states,['loaded']);
 img.onerror();assert.equal(img.src,'unavailable');assert.deepEqual(states,['loaded','unavailable']);
 const thumb={isConnected:true};c.setIllustratorTileArtwork(thumb,{setId:'base1'});
 assert.equal(thumb.src,'small');
});
test('artist result tiles open preview and only the Go to set action navigates',()=>{
 assert.match(source,/tile\.addEventListener\('click',\(\)=>openIllustratorPreview\(entry,tile\)\)/);
 assert.match(source,/id="illustratorPreviewGoToSet" onclick="goToIllustratorPreviewSet\(\)">Go to set/);
 assert.match(source,/id="illustratorPreviewBack" onclick="closeIllustratorPreview\(\)"/);
 assert.match(extractPreviewHelper('goToIllustratorPreviewSet'),/openIllustratorResult\(entry\)/);
 assert.doesNotMatch(extractPreviewHelper('openIllustratorPreview'),/fetchCardsForSet|openTcgSet/);
 assert.match(extractPreviewHelper('closeIllustratorPreview'),/scroller.scrollTop=scroll/);
});

test('illustrator sorting maintains numbered order within a set and sends unknown dates last',()=>{
 const c={};vm.createContext(c);vm.runInContext(extractPreviewHelper('sortIllustratorBrowserRows'),c);
 const make=(name,number,date)=>({row:{id:name+number,number},set:{name,releaseDate:date}});
 const a=make('Old','10','1999/01/09'),b=make('Old','2','1999/01/09'),d=make('New','1','2025/04/01'),u=make('Unknown','1','');
 const original=[a,u,d,b];
 assert.deepEqual(Array.from(c.sortIllustratorBrowserRows(original,'oldest')),[b,a,d,u]);
 assert.deepEqual(Array.from(c.sortIllustratorBrowserRows(original,'newest')),[d,b,a,u]);
 assert.deepEqual(original,[a,u,d,b]);
});
test('illustrator rarity sort shares the Dex art-first comparator, including promos',()=>{
 const c={resolvePublishedCardRarity:card=>card.published?{rarity:card.published}:null};vm.createContext(c);
 const start=source.indexOf('const RARITY_TIERS =');vm.runInContext(source.slice(start,source.indexOf('let dir =',start)),c);
 for(const fn of ['getPokemonCardArtPriority','getPokemonCardArtHint','cardRaritySortKey','compareCardRaritySortKeys','sortIllustratorBrowserRows'])vm.runInContext(extractPreviewHelper(fn),c);
 const make=(n,rarity)=>({card:{name:n,published:rarity},set:{name:'Test',releaseDate:'2024/01/01'},row:{id:n,number:n}});
 const common=make('1','Common'),ir=make('2','Illustration Rare'),sir=make('3','Special Illustration Rare'),hyper=make('4','Hyper Rare'),unknown=make('5'),promo=make('6','Promo'),ultra=make('7','Ultra Rare');
 assert.deepEqual(Array.from(c.sortIllustratorBrowserRows([common,unknown,ir,sir,hyper,promo,ultra],'rarity')),[sir,ir,hyper,ultra,promo,common,unknown]);
});
test('gallery sort control drives the same filtered rows used by the preview',()=>{
 assert.match(source,/id="illustratorBrowserSort"[^>]*onchange="changeIllustratorBrowserSort\(\)"/);
 assert.match(extractPreviewHelper('renderIllustratorBrowser'),/sortIllustratorBrowserRows\(filterIllustratorBrowserRows\(state.rows,search.value\),state.sortMode\)/);
 assert.match(extractPreviewHelper('openIllustratorPreview'),/state.previewRows=rows.slice\(\)/);
});

test('illustrator pull-down handle shares close/back behavior without capturing card swipes',()=>{
 assert.match(source,/id="illustratorPullHandle" aria-hidden="true"/);
 const start=source.indexOf('(function installIllustratorPullDismissal(){'),end=source.indexOf('\n})();',start)+6;
 assert.ok(start>=0&&end>start);
 const events={},style=new Map(),classes=new Set();let closes=0,capture;
 const dialog={open:true,style:{setProperty:(k,v)=>style.set(k,v),removeProperty:k=>style.delete(k)},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)},addEventListener:(k,v)=>events['dialog:'+k]=v};
 const handle={addEventListener:(k,v)=>events[k]=v,setPointerCapture:id=>capture=id};
 const c={document:{getElementById:id=>id==='illustratorBrowser'?dialog:handle},closeIllustratorBrowser:()=>closes++};vm.createContext(c);vm.runInContext(source.slice(start,end),c);
 const ev=(x,y)=>({pointerId:1,clientX:x,clientY:y,button:0,isPrimary:true});
 events.pointerdown(ev(50,100));assert.equal(capture,1);
 events.pointermove(ev(50,132));assert.equal(style.get('--illustrator-pull-y'),'32px');
 events.pointerup(ev(50,132));assert.equal(closes,0);assert.equal(style.size,0);
 events.pointerdown(ev(50,100));events.pointermove(ev(155,130));events.pointerup(ev(155,130));assert.equal(closes,0);
 events.pointerdown(ev(50,100));events.pointermove(ev(51,200));events.pointercancel();events.pointerup(ev(51,200));assert.equal(closes,0);
 events.pointerdown(ev(50,100));events.pointermove(ev(51,200));events.pointerup(ev(51,200));assert.equal(closes,1);assert.equal(style.size,0);assert.equal(classes.size,0);
 assert.match(extractPreviewHelper('closeIllustratorBrowser'),/closeIllustratorPreview\(\);return/);
});

test('gallery pulls at scroll top and preview pulls return back; taps and horizontal swipes stay independent',()=>{
 const start=source.indexOf('(function installIllustratorGalleryPullDismissal(){'),end=source.indexOf('\n})();',start)+6;
 const events={},style=new Map(),classes=new Set(),scroller={scrollTop:0},pane={hidden:false,querySelector:()=>scroller};
 let closes=0,timer=null;
 const dialog={open:true,style:{setProperty:(k,v)=>style.set(k,v),removeProperty:k=>style.delete(k)},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)},addEventListener:(k,v)=>events[k]=v};
 const c={document:{getElementById:id=>id==='illustratorBrowser'?dialog:pane},window:{matchMedia:()=>({matches:false})},setTimeout:fn=>{timer=fn;return 1;},clearTimeout:()=>{timer=null;},closeIllustratorBrowser:()=>{closes++;dialog.open=false;}};
 vm.createContext(c);vm.runInContext(source.slice(start,end),c);
 let prevented=0;
 const ev=(x,y,excluded=false)=>({target:{closest:()=>excluded},touches:[{identifier:1,clientX:x,clientY:y}],changedTouches:[{identifier:1,clientX:x,clientY:y}],cancelable:true,preventDefault:()=>prevented++,stopImmediatePropagation(){}});
 events.touchstart(ev(50,100));events.touchmove(ev(50,65));events.touchend(ev(50,65));assert.equal(prevented,0);
 scroller.scrollTop=20;events.touchstart(ev(50,100));events.touchmove(ev(50,210));events.touchend(ev(50,210));assert.equal(closes,0);assert.equal(prevented,0);
 scroller.scrollTop=0;
 pane.hidden=true;events.touchstart(ev(50,100));events.touchmove(ev(155,120));events.touchend(ev(155,120));assert.equal(prevented,0);pane.hidden=false;
 events.touchstart(ev(50,100,true));events.touchmove(ev(50,210));events.touchend(ev(50,210));assert.equal(prevented,0);
 events.touchstart(ev(50,100));events.touchmove(ev(155,140));events.touchend(ev(155,140));assert.equal(prevented,0);
 events.touchstart(ev(50,100));events.touchmove(ev(50,128));assert.equal(style.get('--illustrator-pull-y'),'28px');events.touchend(ev(50,128));assert.equal(style.size,0);assert.equal(closes,0);
 const pre=prevented;events.click(ev(50,128));assert.equal(prevented,pre+1);
 events.touchstart(ev(50,100));events.touchend(ev(50,100));const tap=prevented;events.click(ev(50,100));assert.equal(prevented,tap);
 events.touchstart(ev(50,100));events.touchmove(ev(50,210));events.touchcancel();assert.equal(style.size,0);assert.equal(closes,0);
 events.touchstart(ev(50,100));events.touchmove(ev(50,210));events.touchend(ev(50,210));assert.equal(style.get('--illustrator-pull-y'),'calc(100dvh + 20px)');assert.equal(closes,0);timer();assert.equal(closes,1);assert.equal(style.size,0);
 dialog.open=true;pane.hidden=true;events.touchstart(ev(50,100));events.touchmove(ev(50,210));assert.equal(style.get('--illustrator-preview-pull-y'),'110px');assert.equal(style.has('--illustrator-pull-y'),false);events.touchend(ev(50,210));assert.equal(closes,2); // Preview close owns the offset until its return animation finishes.
});

test('preview retains actual gallery underneath, marks it inert and returns to its saved scroll',()=>{
 assert.match(source,/id="illustratorBrowserBody"[\s\S]*?id="illustratorGridPane"[\s\S]*?id="illustratorPreview"/);
 assert.match(source,/#illustratorGridPane\[hidden\]\{display:flex!important;pointer-events:none;\}/);
 assert.match(extractPreviewHelper('openIllustratorPreview'),/pane.hidden=true;pane.inert=true/);
 const close=extractPreviewHelper('closeIllustratorPreview');
 assert.match(close,/scroller.scrollTop=scroll/);
 assert.match(close,/--illustrator-preview-pull-y','calc\(100% \+ 20px\)'/);
 assert.match(close,/pane.hidden=false;pane.inert=false/);
});
test('artist preview rarity uses exact shared mark, discards late results and resolves verified source aliases',()=>{
 const entry={card:{id:'alias-95',name:'Oricorio GX',number:'95',artworkTcgDexSetId:'sm12'}};
 const state={previewRows:[entry],previewIndex:0},mark={className:'tcg-rarity-guide-symbol silver'};
 const number={isConnected:true,children:[],querySelector:()=>null,append(m){this.children.push(m);}};
 const ctx={artistBrowserState:state,resolvePublishedCardRarity:c=>c._tcgDexDetailId==='sm12-95'?{rarity:'Ultra Rare'}:null,renderZoomRarityMark:c=>c._tcgDexDetailId==='sm12-95'?mark:null};
 vm.createContext(ctx);vm.runInContext(extractPreviewHelper('paintIllustratorPreviewRarity'),ctx);
 ctx.paintIllustratorPreviewRarity(state,entry,number);assert.deepEqual(number.children,[mark]);
 state.previewIndex=1;ctx.paintIllustratorPreviewRarity(state,entry,number);assert.equal(number.children.length,1);
});
