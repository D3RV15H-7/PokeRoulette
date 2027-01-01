import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync('index.html','utf8');
const fn=name=>{const start=source.indexOf('function '+name+'(');return source.slice(start,source.indexOf('\n}',start)+2)};
test('yellow parallel labels gain Holo, retaining exact print keys and special foil names',()=>{
 const ctx=vm.createContext({getSetVariantCategory:(c,k)=>k==='standard'?'base':c?.category||'reverse'});
 vm.runInContext(fn('getSetVariantDisplayLabel'),ctx);
 for(const [label,expected] of [
  ['Reverse','Reverse Holo'],['Reverse Holo','Reverse Holo'],['Poke Ball Reverse','Poke Ball Reverse Holo'],
  ['Energy Reverse','Energy Reverse Holo'],['Firework Reverse · Shifted Energy Cost','Firework Reverse Holo · Shifted Energy Cost'],
  ['Reverse · Peelable Ditto','Reverse Holo · Peelable Ditto'],['Cracked Ice Reverse','Cracked Ice Reverse Holo'],
  ['Master Ball Reverse','Master Ball Reverse Holo'],['Cosmos Reverse Holo','Cosmos Reverse Holo'],
  ['Reverse Holo (Mirror Foil)','Reverse Holo (Mirror Foil)']]){
   const row={label,key:'reverseHolo',printing:{type:'reverse',foil:'',stamp:[]}};
   assert.equal(ctx.getSetVariantDisplayLabel({},row,[{key:'standard'},row]),expected);
   assert.equal(row.label,label);
   assert.equal(row.key,'reverseHolo');
 }
 const base={key:'standard',label:'Standard',printing:{type:'normal',stamp:[]}};
 const alt={key:'alt',label:'Cosmos Holo',printing:{type:'holo',foil:'cosmos',stamp:[]}};
 const stamp={key:'stamp',label:'Reverse Holo · Stamp (Expansion Card)',printing:{type:'reverse',stamp:['set-logo']}};
 assert.equal(ctx.getSetVariantDisplayLabel({},base,[base]),'Standard');
 assert.equal(ctx.getSetVariantDisplayLabel({category:'alternative'},alt,[base,alt]),'Cosmos Holo');
 assert.equal(ctx.getSetVariantDisplayLabel({},stamp,[base,stamp]),stamp.label);
});
test('view all cards opens only the selected Pokémon, with name-search fallback for trainers and ambiguous cards',()=>{
 const directory=[{id:135,name:'jolteon',cleanName:'Jolteon'},{id:25,name:'pikachu',cleanName:'Pikachu'},{id:644,name:'zekrom',cleanName:'Zekrom'}];
 const button={setAttribute(){},focus(){}},tip={hidden:true},modal={style:{display:'flex'}},events=[];
 const card={id:'xy7-26',name:'Jolteon'};
 const ctx=vm.createContext({dir:directory,currentCardsList:[card],currentZoomIndex:0,openedFromDexModal:false,smartSearchReturn:false,activeDexModalPoke:null,
 document:{getElementById:k=>({zoomOpenSetBtn:button,zoomPokemonTooltip:tip,tcgZoomModal:modal})[k]},
 getCardDisplayTitle:c=>c.name, matchesExactPokemonName:(n,p)=>new RegExp('(?:^|[^a-z])'+p+'(?:$|[^a-z])','i').test(n),
 stopZoomAutoplay(){},closeTcgZoom:()=>events.push('close'),closeDexCardsModal:()=>events.push('closeDex'),openModal:(id,force)=>events.push([id,force]),openDexCardsModal:p=>events.push(p.id),openSmartSearch:(n,only)=>events.push([n,only])});
 const start=source.indexOf('const zoomSetNavigation ='),end=source.indexOf("document.addEventListener('pointerdown',event=>{",start);
 vm.runInContext(source.slice(start,end),ctx);
 assert.equal(ctx.getZoomPokemonTarget(card).name,'Jolteon');
 assert.equal(ctx.getZoomPokemonTarget({name:'Pikachu & Zekrom GX'}).pokemon,null);
 ctx.toggleZoomPokemonTooltip();assert.equal(tip.hidden,false);
 ctx.openZoomPokemonCards();assert.deepEqual(events,['close','closeDex',['dexModal',true],135]);
 events.length=0;
 ctx.currentCardsList=[{id:'xy7-69',name:'Ace Trainer',supertype:'Trainer'}];
 ctx.toggleZoomPokemonTooltip();ctx.openZoomPokemonCards();assert.deepEqual(events,['close','closeDex',['Ace Trainer',true]]);
 events.length=0;ctx.currentCardsList=[card];ctx.toggleZoomPokemonTooltip();ctx.currentCardsList=[{id:'different',name:'Pikachu'}];
 ctx.openZoomPokemonCards();assert.deepEqual(events,[]);
});

test('the set tab slides in a clipped rectangular lane and the two Pokémon faces flip in place',()=>{
 assert.match(source,/#zoomSetTooltip\{[^}]*overflow:hidden/);
 assert.match(source,/#zoomSetTooltip\[hidden\] #zoomGoToSetBtn\{transform:translateX\(110%\)/);
 assert.match(source,/#zoomPokemonTooltip\[hidden\]\{[^}]*rotateX\(180deg\)/);
 assert.match(source,/#zoomOpenSetBtn\[aria-expanded="true"\]\{transform:rotateX\(-180deg\)/);
 assert.doesNotMatch(source,/#zoomGoToSetBtn::before|#zoomViewAllCardsBtn::before/);
 const card={id:'me2pt5-002',name:"Erika's Gloom",setId:'me2pt5'},attrs={};
 const button={setAttribute(k,v){attrs[k]=v;}},back={setAttribute(k,v){attrs['back-'+k]=v;},focus(){attrs.focused=true;}},tip={hidden:true},setTip={hidden:true};
 const elements={zoomOpenSetBtn:button,zoomViewAllCardsBtn:back,zoomPokemonTooltip:tip,zoomSetTooltip:setTip,tcgZoomModal:{style:{display:'flex'}},zoomSetSymbol:{setAttribute(){},querySelector(){return null;}}};
 const ctx=vm.createContext({document:{getElementById:k=>elements[k]},currentCardsList:[card],currentZoomIndex:0,dir:[{id:44,name:'gloom',cleanName:'Gloom'}],tcgSetsCache:[],BUNDLED_TCG_CATALOGUE_V115:[],collectorDisplaySetName:()=> 'Ascended Heroes',findSetForPreviewCard:()=>({id:'me2pt5',name:'Ascended Heroes'}),verifiedCatalogueDisplayName:(_,n)=>n,parentCollectorSetId:s=>s,getCardDisplayTitle:c=>c.name,matchesExactPokemonName:(n,p)=>n.toLowerCase().endsWith(p.toLowerCase()),stopZoomAutoplay(){}});
 vm.runInContext(source.slice(source.indexOf('const zoomSetNavigation ='),source.indexOf("document.addEventListener('pointerdown',event=>{",source.indexOf('const zoomSetNavigation ='))),ctx);
 vm.runInContext(fn('renderZoomSetShortcut'),ctx);
 // No logo slot in the mock, but the same card identity / gallery label applies.
 ctx.renderZoomSetShortcut(button,card);
 assert.equal(button.textContent,'Gloom');
 assert.equal(back.textContent,'View all Gloom cards');
 ctx.showZoomSetTooltip(card);
 ctx.toggleZoomPokemonTooltip();
 assert.equal(tip.hidden,false);assert.equal(tip.inert,false);assert.equal(button.inert,true);assert.equal(setTip.hidden,false);
 ctx.closeZoomPokemonTooltip();
 assert.equal(tip.hidden,true);assert.equal(tip.inert,true);assert.equal(button.inert,false);
 assert.equal(setTip.hidden,false);
 ctx.closeZoomSetTooltip();assert.equal(setTip.hidden,true);assert.equal(setTip.inert,true);
});

test('illustrator examples are random distinct other cards and never draw the current artwork or an alias twice',()=>{
 const ctx=vm.createContext({illustratorIdentity:(set,n,name,index)=>[index.aliases[set]||set,String(n).replace(/^0+/,'').toLowerCase(),name.toLowerCase()].join('|')});
 vm.runInContext(fn('randomIllustratorExamples'),ctx);
 const index={aliases:{alias:'asc'}},record={setId:'asc',number:'002',name:"Erika's Gloom",artist:'MARINA Chikazawa'};
 const e=(setId,number,name)=>({row:{setId,number,name},card:{id:setId+'-'+number}});
 const rows=[e('asc','2',"Erika's Gloom"),e('alias','002',"Erika's Gloom"),e('asc','3','A'),e('alias','003','A'),e('me1','4','B'),e('me2','5','C')],original=JSON.stringify(rows);
 const one=ctx.randomIllustratorExamples(rows,record,index,()=>0),two=ctx.randomIllustratorExamples(rows,record,index,()=>.999);
 assert.equal(one.length,3);assert.equal(two.length,3);assert.notEqual(one[0].card.id,two[0].card.id);
 assert.equal(new Set(one.map(e=>e.row.name)).size,3);assert.ok(one.every(e=>e.row.name!==record.name));assert.equal(JSON.stringify(rows),original);
 assert.equal(ctx.randomIllustratorExamples(rows.slice(0,2),record,index).length,0);
 assert.match(source,/#tcgIllustratorExamples" aria-hidden="true"|id="tcgIllustratorExamples" aria-hidden="true"/);
 assert.match(source,/if\(!current\(\)\|\|!slot.contains\(img\)\)return/);
});

test('illustrator button stays in the central grid column instead of overlapping the previews',()=>{
 assert.match(source,/#zoomVariantArea>#tcgIllustratorGuide:not\(\[hidden\]\)\{display:grid;grid-template-columns:minmax\(0,min\(27%,110px\)\) minmax\(0,1fr\) minmax\(0,min\(27%,110px\)\)/);
 assert.match(source,/#tcgIllustratorExamples\{display:contents/);
 assert.match(source,/\.zoom-illustrator-fan--left\{grid-column:1/);
 assert.match(source,/\.zoom-illustrator-fan--right\{grid-column:3/);
 assert.match(source,/\.zoom-illustrator-fan\{[^}]*overflow:hidden/);
 assert.match(source,/for\(let slotIndex=0;slotIndex<4;slotIndex\+\+\)/);
 assert.match(source,/fans\[slotIndex%2\]\.append\(slot\)/);
 assert.match(source,/\.zoom-illustrator-copy\{grid-column:2;grid-row:1;[^}]*min-width:0;max-width:100%/);
 assert.match(source,/#tcgIllustratorBrowse\{max-inline-size:100%;box-sizing:border-box;white-space:normal/);
 assert.match(source,/id="tcgIllustratorBrowse" onclick="openIllustratorBrowser\(event\)" aria-label="View all cards by this illustrator" hidden>View all cards<\/button>/);
});

test('four illustrator previews are assigned across two fans with distinct artworks',()=>{
 const make=()=>({children:[],className:'',classList:{add(){}},append(el){this.children.push(el)},replaceChildren(...els){this.children=els},contains(el){return this.children.some(x=>x===el||x.contains(el))},remove(){}});
 const host=make(),current={id:'current'},record={artist:'Jerky'},pool=[1,2,3,4,5].map(id=>({card:{id}})),seen=[];
 const ctx=vm.createContext({document:{getElementById:()=>host,createElement:make},zoomIllustratorCard:current,zoomIllustratorRecord:record,currentCardsList:[current],currentZoomIndex:0,randomIllustratorExamples:()=>pool,illustratorResultRows:()=>[],illustratorBrowserCatalogueSets:()=>[],setIllustratorTileArtwork(img,card,size,cb){seen.push(card.id);cb('loaded')}});
 vm.runInContext(fn('renderZoomIllustratorExamples'),ctx);ctx.renderZoomIllustratorExamples(current,record,{});
 assert.equal(host.children.length,2);
 assert.deepEqual(host.children.map(f=>f.children.length),[2,2]);
 assert.deepEqual(seen,[1,2,3,4]);
 assert.ok(host.children.every(f=>f.children[0].className.endsWith('is-front')&&f.children[1].className.endsWith('is-back')));
});

test('smaller angled illustrator previews extend towards the centre and fade beneath the legible foreground',()=>{
 assert.match(source,/\.zoom-illustrator-fan\{[^}]*width:calc\(100% \+ 34px\)/);
 assert.match(source,/\.zoom-illustrator-example\{[^}]*width:calc\(100% - 26px\)/);
 for(const [side,direction] of [['left','right'],['right','left']]){
   const rule=source.match(new RegExp('\\.zoom-illustrator-fan--'+side+'\\{([^}]+)\\}'))[1];
   assert.ok(rule.includes('-webkit-mask-image:linear-gradient(to '+direction));
   assert.ok(rule.includes('mask-image:linear-gradient(to '+direction));
   assert.ok(rule.includes('transparent 100%'));
 }
 assert.match(source,/\.zoom-illustrator-copy\{[^}]*position:relative;z-index:1/);
});

test('rarity browser filters exact display label, not shared star colour; omits unreleased and duplicate entries',()=>{
 const set={id:'30th',name:'30th Celebration'};
 const ctx=vm.createContext({zoomRarityKeyIdentity:r=>String(r?.[0]||'').toLowerCase(),resolveZoomRarityGuideRow:c=>c.rarity?[c.rarity,'★','ink']:null,isExcludedCollectorCard:c=>c.excluded,isUnreleasedEnglishPromo:c=>c.unreleased});
 vm.runInContext(fn('rarityBrowserRows'),ctx);
 const cards=[
 {id:'30th-22',name:'Wishiwashi',number:'022',rarity:'Common'},
 {id:'30th-23',name:'Pikachu',number:'023',rarity:'Common'},
 {id:'30th-23',name:'Pikachu',number:'023',rarity:'Common'},
 {id:'30th-31',name:'Different',number:'031',rarity:'Rare'},
 {id:'30th-32',name:'Other',number:'032',rarity:'Double Rare'},
 {id:'30th-33',name:'Unannounced',number:'033',rarity:'Common',unreleased:true},
 {id:'30th-34',name:'Excluded',number:'034',rarity:'Common',excluded:true},
 {id:'30th-c-1',name:'Classic',number:'1',rarity:'Classic Collection'},
 {id:'30th-157',name:'Mewtwo ex',number:'157',rarity:'Futuristic Rare'},
 {id:'30th-158',name:'Mew ex',number:'158',rarity:'Futuristic Rare'}];
 assert.deepEqual(Array.from(ctx.rarityBrowserRows(cards,set,['Common']),x=>x.card.id),['30th-22','30th-23']);
 assert.deepEqual(Array.from(ctx.rarityBrowserRows(cards,set,['Rare']),x=>x.card.id),['30th-31']);
 assert.equal(ctx.rarityBrowserRows(cards,set,['Futuristic Rare']).length,2);
 assert.equal(ctx.rarityBrowserRows(cards,set,['Classic Collection']).length,1);
 assert.match(source,/item\.addEventListener\('click',event=>\{event\.stopPropagation\(\);toggleZoomRarityPopup\(card,row,item\);\}\)/);
 assert.match(source,/const cards=await fetchCardsForSet\(set\.id\);\s*if\(artistBrowserState!==state\|\|!modal\.open\)return;\s*if\(!cards\.length\)throw Error/);
});

test('rarity tap reveals an explicit view button; only confirmation opens the selected gallery',()=>{
 const events=[],listeners={};
 const make=()=>({attributes:{},style:{},listeners:{},offsetWidth:140,offsetHeight:30,hidden:false,clientWidth:280,clientHeight:120,scrollTop:0,
   setAttribute(k,v){this.attributes[k]=v},getBoundingClientRect(){return {left:0,top:10,bottom:30,width:140}},
   addEventListener(k,f){this.listeners[k]=f},removeEventListener(k){delete this.listeners[k]},
   append(x){this.button=x},contains(x){return x===this},remove(){this.removed=true},focus(){this.focused=true}});
 const guide=make(),item=make(),second=make(),card={id:'card'},row=['Futuristic Rare'];
 const document={getElementById:()=>guide,createElement:make,addEventListener(k,f){listeners[k]=f},removeEventListener(k){delete listeners[k]}};
 const ctx=vm.createContext({document,window:make(),zoomRarityKeyCard:card,zoomRarityPopup:null,openZoomRarityBrowser:(c,r)=>events.push([c,r])});
 for(const name of ['closeZoomRarityPopup','toggleZoomRarityPopup'])vm.runInContext(fn(name),ctx);
 ctx.toggleZoomRarityPopup(card,row,item);
 assert.equal(guide.button.textContent,'View all Futuristic Rare in this set');
 assert.equal(item.attributes['aria-expanded'],'true');
 assert.equal(events.length,0);
 const previous=guide.button;
 ctx.toggleZoomRarityPopup(card,['Common'],second);
 assert.equal(previous.removed,true);
 assert.equal(item.attributes['aria-expanded'],'false');
 assert.equal(guide.button.textContent,'View all Common in this set');
 listeners.pointerdown({target:{}});
 assert.equal(guide.button.removed,true);
 assert.equal(events.length,0);
 ctx.toggleZoomRarityPopup(card,row,item,true);
 assert.equal(guide.button.focused,true);
 guide.button.listeners.click({stopPropagation(){}});
 assert.equal(item.attributes['aria-expanded'],'false');
 assert.equal(guide.button.removed,true);
 assert.deepEqual(events,[[card,row]]);
 for(const [full,short] of [['Illustration Rare (IR)','IR'],['Special Illustration Rare (SIR)','SIR'],['Illustration Rare','IR'],['Special Illustration Rare','SIR'],['Ultra Rare','Ultra Rare']]){
  ctx.toggleZoomRarityPopup(card,[full],item);
  assert.equal(guide.button.textContent,'View all '+short+' in this set');
  assert.equal(guide.button.attributes['aria-label'],'View all '+full+' cards in this set');
  ctx.closeZoomRarityPopup();
 }
});

test('rarity tiles use the actual Sets picker, not Dex ownership or a nested button',()=>{
 const calls=[];
 const make=(tag='div')=>({tag,dataset:{},style:{},attributes:{},listeners:{},children:[],
   setAttribute(k,v){this.attributes[k]=v},append(...nodes){this.children.push(...nodes)},addEventListener(k,f){this.listeners[k]=f}});
 const img=make('img'),name=make('span'),label=make('small'),state={mode:'rarity'},card={id:'me06-008',name:'Shaymin'},set={id:'me06'};
 const ctx=vm.createContext({document:{createElement:make},getCardDisplayNumber:()=> '008',getCardDisplayTitle:c=>c.name,
   paintSetCardOwnershipIndicator:(tile,c)=>calls.push(['paint',tile,c]),
   bindSetCollectionPicker:(button,selector,getCard,after)=>calls.push(['bind',button,selector,getCard(),after]),
   openIllustratorPreview:(entry,trigger)=>calls.push(['preview',entry,trigger])});
 vm.runInContext(fn('createRarityGalleryTile'),ctx);
 const entry={card,set},tile=ctx.createRarityGalleryTile(state,entry,img,name,label);
 assert.equal(tile.tag,'div');assert.equal(tile.dataset.liveCardId,card.id);
 assert.match(tile.className,/tcg-set-card/);
 assert.equal(tile.children[0].children[0],img);assert.equal(tile.children[0].children[1].tag,'button');
 assert.equal(tile.children[0].children[2].className,'tcg-variant-selector rarity-set-variant-selector');
 assert.equal(calls[0][0],'paint');assert.equal(calls[0][2],card);
 assert.equal(calls[1][0],'bind');assert.equal(calls[1][3],card);
 tile.listeners.click();assert.deepEqual(calls[2],['preview',entry,img]);
 assert.match(source,/if\(state.mode==='rarity'\)tile=createRarityGalleryTile/);
});
test('gallery Sets picker independently toggles exact Base, Reverse and alternate keys, updating the visible selector',()=>{
 const owned=new Set(),dex=new Set(),card={id:'me06-008'},options=[{key:'standard'},{key:'reverseHolo'},{key:'named:stamp'}];
 const changes=[],button={setAttribute(){}},selector={style:{},querySelector:()=>null};
 const ctx=vm.createContext({isSetCardVariantOwned:(c,k)=>owned.has(c.id+'__'+k),toggleSetCardVariant:(c,k)=>{const key=c.id+'__'+k;owned.has(key)?owned.delete(key):owned.add(key)},
   paintVisibleCardDetails:c=>changes.push(['paint',c.id]),getAvailableSetCardVariants:()=>options,
   openSetCardVariantSelector:null,closeSetCardVariantSelector(){ctx.openSetCardVariantSelector=null;selector.style.display='none'},
   refreshSetCollectionPicker:()=>changes.push(['refresh']),updateCurrentSetProgress(){throw Error('unexpected parent update')},renderCurrentSetCards(){throw Error('unexpected parent redraw')}});
 vm.runInContext(fn('bindSetCollectionPicker'),ctx);
 ctx.bindSetCollectionPicker(button,selector,()=>card,c=>changes.push(['gallery',c.id]));
 const event={stopPropagation(){},detail:1};
 button.onclick(event);assert.equal(selector.style.display,'flex');
 assert.equal(owned.size,0);
 for(const {key} of options)selector.onclick({...event,target:{closest:()=>({dataset:{variant:key}})}});
 assert.deepEqual([...owned],options.map(o=>card.id+'__'+o.key));assert.equal(dex.size,0);
 assert.equal(selector.style.display,'flex');assert.equal(changes.filter(c=>c[0]==='gallery').length,3);
 selector.onclick({...event,target:{closest:()=>({dataset:{variant:'reverseHolo'}})}});
 assert.deepEqual([...owned],[card.id+'__standard',card.id+'__named:stamp']);
 button.onclick(event);assert.equal(selector.style.display,'none');
 options.splice(1);button.onclick(event);assert.equal(owned.has(card.id+'__standard'),false);
 assert.equal(ctx.openSetCardVariantSelector,null);
});

test('rarity cards use the existing full Sets carousel in a second native dialog and restore the gallery without repainting it',()=>{
 const first={id:'set-1'},third={id:'set-3'},cards=[first,{id:'set-2'},third,{id:'set-4'}],
   set={id:'set'},rows=[{card:first,set},{card:third,set}],gallery={mode:'rarity',cards,rows,filteredRows:rows,shown:2};
 const oldCards=[{id:'other-1'},{id:'other-2'}],oldScope={source:oldCards,indices:[1]};
 const parent={insertBefore(el,next){assert.equal(next,'next-sibling');el.parentNode=this;}},modal={parentNode:parent,nextSibling:'next-sibling',style:{display:'flex'},querySelector(){return closeButton}},
   host={open:false,append(el){el.parentNode=this},showModal(){this.open=true},close(){this.open=false}},
   scroller={scrollTop:410},closeButton={focus(){}},tile={focus(){this.focused=true}},calls=[];
 const dockParent={insertBefore(el,next){if(el===dock)assert.equal(next,'dock-next');el.parentNode=this;}},
  dock={parentNode:dockParent,nextSibling:'dock-next'},placeholder={setAttribute(){},remove(){this.removed=true;}};
 const document={getElementById:id=>({raritySetZoomHost:host,tcgZoomModal:modal})[id],querySelector:selector=>selector==='.hub-outer-wrap'?dock:scroller,createElement:()=>placeholder};
 const ctx=vm.createContext({artistBrowserState:gallery,raritySetZoomState:null,activeTcgSet:null,currentCardsList:oldCards,currentZoomIndex:1,
  zoomBrowseScope:oldScope,openedFromDexModal:true,smartSearchReturn:true,document,
  window:{zoomVariantArtwork:{selectedKeyFor:()=>null}},zoomRarityKeyCard:null,zoomCardMotion:{source:'original',rect:{left:1},cardId:'other-2'},
  dismissRarityGalleryPicker(){calls.push('picker closed')},stopZoomAutoplay(){},closeZoomRarityGuide(){},
  openTcgZoom(index,fromDex,origin,indices){ctx.currentZoomIndex=index;ctx.openedFromDexModal=fromDex;ctx.setZoomBrowseScope(indices,index);calls.push(['open',index,fromDex,origin,[...indices]])},
  updateZoomModalContent(){calls.push('restore original viewer')},requestAnimationFrame(cb){cb()},
  updateCurrentSetProgress(){throw Error('unrelated set progress updated')}});
 for(const name of ['setZoomBrowseScope','getZoomBrowsePosition','getZoomBrowseLength','getZoomBrowseIndex','getZoomBrowseOffsetIndex','isSetCardPreviewContext','openRaritySetZoom','returnFromRaritySetZoom','openIllustratorPreview'])
  vm.runInContext(fn(name),ctx);
 ctx.openIllustratorPreview(rows[1],tile);
 assert.equal(host.open,true);assert.equal(modal.parentNode,host);assert.equal(dock.parentNode,host);assert.equal(placeholder.id,'rarityDockPlaceholder');
 assert.equal(ctx.currentCardsList,cards);assert.equal(ctx.currentZoomIndex,2);
 assert.equal(ctx.smartSearchReturn,false);assert.equal(ctx.isSetCardPreviewContext(),true);
 assert.deepEqual(calls[1],['open',2,false,tile,[0,2]]);
 assert.equal(ctx.getZoomBrowsePosition(),1);assert.equal(ctx.getZoomBrowseLength(),2);
 assert.equal(ctx.getZoomBrowseOffsetIndex(-1),0);assert.equal(ctx.getZoomBrowseOffsetIndex(1),-1);
 // A real carousel swipe can land on a different rarity match; closing still
 // restores the original gallery position and original preview's context.
 ctx.currentZoomIndex=0;scroller.scrollTop=0;
 assert.equal(ctx.returnFromRaritySetZoom(),true);
 assert.equal(host.open,false);assert.equal(modal.parentNode,parent);assert.equal(modal.style.display,'flex');assert.equal(dock.parentNode,dockParent);assert.equal(placeholder.removed,true);
 assert.equal(ctx.currentCardsList,oldCards);assert.equal(ctx.currentZoomIndex,1);assert.equal(ctx.zoomBrowseScope,oldScope);
 assert.equal(ctx.smartSearchReturn,true);assert.equal(ctx.openedFromDexModal,true);assert.equal(scroller.scrollTop,410);assert.equal(tile.focused,true);
 assert.equal(ctx.artistBrowserState,gallery);assert.equal(gallery.shown,2);assert.equal(ctx.raritySetZoomState,null);
 assert.equal(calls.at(-1),'restore original viewer');
 assert.match(source,/<dialog id="raritySetZoomHost"[^>]*oncancel="event.preventDefault\(\);closeTcgZoom\(\)"/);
 assert.match(source,/#raritySetZoomHost::backdrop\{background:transparent;\}/);
 assert.match(fn('finishCloseTcgZoom'),/returnFromRaritySetZoom\(\)\)return;[\s\S]*if\(smartSearchReturn\)\{smartRestoreResults/);
 assert.match(fn('getZoomReturnThumbnailRect'),/return zoomMotionRect\(raritySetZoomState.tile\)\|\|zoomCardMotion.rect;/);
});

test('nested rarity preview retains real variant controls, defers filtered parent redraws and restores original rarity key',()=>{
 const set={id:'set'},original={id:'set-1'},other={id:'set-2'},cards=[original,other],
   gallery={cards,filteredRows:[{card:other,set}]},tile={focus(){}},scroller={scrollTop:20};
 const parent={insertBefore(el){el.parentNode=this}},modal={parentNode:parent,nextSibling:null,style:{},querySelector:()=>null},
  host={open:false,append(el){el.parentNode=this},showModal(){this.open=true},close(){this.open=false}},
  variants={},row=['Rare','★','ink'],trigger={},calls=[];
 const document={getElementById:id=>({raritySetZoomHost:host,tcgZoomModal:modal,tcgZoomVariants:variants,zoomRarityAction:{querySelector:()=>trigger}})[id],querySelector:selector=>selector==='.hub-outer-wrap'?null:scroller};
 const ctx=vm.createContext({artistBrowserState:gallery,raritySetZoomState:null,activeTcgSet:set,activeTcgSetFilter:'not-owned',
  currentCardsList:cards,currentZoomIndex:0,zoomBrowseScope:null,openedFromDexModal:false,smartSearchReturn:false,
  document,window:{zoomVariantArtwork:{selectedKeyFor:()=> 'reverseHolo'}},globalThis:null,
  zoomRarityKeyCard:original,zoomCardMotion:{},requestAnimationFrame(cb){cb()},dismissRarityGalleryPicker(){},stopZoomAutoplay(){},
  closeZoomRarityGuide(){ctx.zoomRarityKeyCard=null},resolveZoomRarityGuideRow:()=>row,
  toggleZoomRarityGuide(r,c,t){calls.push(['key restored',r,c,t]);ctx.zoomRarityKeyCard=c},
  updateZoomModalContent(){},updateCurrentSetProgress(){calls.push('full set progress')},
  openTcgZoom(i){ctx.currentZoomIndex=i},getAvailableSetCardVariants:()=>[{key:'standard'},{key:'reverseHolo'}],
  renderZoomSetVariants(el,c,opts,readOnly,key){calls.push(['variants',el,c,opts,readOnly,key])},paintZoomInDexStamp(){}});
 for(const name of ['isSetCardPreviewContext','openRaritySetZoom','returnFromRaritySetZoom','renderZoomVariantLinks'])
  vm.runInContext(fn(name),ctx);
 ctx.openRaritySetZoom(gallery,gallery.filteredRows[0],tile);
 assert.equal(ctx.activeTcgSet,set);assert.equal(ctx.currentCardsList,cards);
 ctx.renderZoomVariantLinks(other);
 assert.equal(calls[0][0],'variants');assert.equal(calls[0][2],other);assert.equal(calls[0][4],false);
 assert.equal(ctx.returnFromRaritySetZoom(),true);
 assert.equal(ctx.currentZoomIndex,0);assert.equal(ctx.activeTcgSet,set);
 assert.equal(calls[1][0],'variants');assert.equal(calls[1][2],original);assert.equal(calls[1][5],'reverseHolo');
 assert.deepEqual(calls[2],['key restored',row,original,trigger]);
 assert.equal(gallery.refreshParentSet,set);
 assert.equal(calls[3],'full set progress');
 assert.match(fn('renderZoomSetVariants'),/toggleSetCardVariant\(card,option.dataset.variant\);[\s\S]*raritySetZoomState.gallery.refreshParentSet=activeTcgSet/);
 assert.match(fn('openZoomCardSet'),/closeRaritySetZoomForNavigation\(\)/);
 assert.match(fn('openZoomPokemonCards'),/closeRaritySetZoomForNavigation\(\)/);
});

test('rarity dock lives in the modal top layer, with fixed portrait and right rail landscape layout',()=>{
 assert.match(source,/#raritySetZoomHost > \.hub-outer-wrap\{[\s\S]*?position:fixed!important;[\s\S]*?translateY\(-100%\)!important/);
 assert.match(source,/@media \(orientation:landscape\) and \(min-width:600px\)\{[\s\S]*?#raritySetZoomHost > \.hub-outer-wrap\{[\s\S]*?width:var\(--landscape-dock-width\)!important/);
 assert.match(fn('navigateHub'),/raritySetZoomHost'\)\?\.open\)closeRaritySetZoomForNavigation\(\)/);
 assert.match(fn('closeRaritySetZoomForNavigation'),/if\(zoomCardMotion.closing\)\{cancelZoomSharedMotion\(\);finishCloseTcgZoom\(\);\}/);
 assert.match(fn('updateHubActiveTab'),/raritySetZoomHost'\)\?\.open[\s\S]*?\? 'setsModal'/);
});

test('gallery keeps the single actual dock across nested viewing, then restores it on exit',()=>{
 const body={insertBefore(el,next){el.parentNode=this}},dock={parentNode:body,nextSibling:'sibling'},placeholder={setAttribute(){},remove(){this.removed=true}},
 gallery={open:true,append(el){el.parentNode=this},id:'illustratorBrowser'},calls=[];
 const document={querySelector:s=>s==='.hub-outer-wrap'?dock:null,createElement:()=>placeholder};
 const ctx=vm.createContext({illustratorBrowserDockState:null,document,syncAppViewportLayout(){calls.push('layout')},updateHubActiveTab(){calls.push('tab')}});
 for(const n of ['mountIllustratorBrowserDock','restoreIllustratorBrowserDock'])vm.runInContext(fn(n),ctx);
 ctx.mountIllustratorBrowserDock(gallery);
 assert.equal(dock.parentNode,gallery);assert.equal(placeholder.id,'rarityDockPlaceholder');assert.equal(ctx.illustratorBrowserDockState.dock,dock);
 ctx.mountIllustratorBrowserDock(gallery);assert.equal(calls.length,2);
 assert.match(fn('openRaritySetZoom'),/state.dockParent.id!=='illustratorBrowser'/);
 assert.match(fn('returnFromRaritySetZoom'),/state.dockParent.insertBefore\(state.dock,state.dockNext\)/);
 ctx.restoreIllustratorBrowserDock();assert.equal(dock.parentNode,body);assert.equal(placeholder.removed,true);assert.equal(ctx.illustratorBrowserDockState,null);
 for(const n of ['openIllustratorBrowser','openZoomRarityBrowser'])assert.match(fn(n),/mountIllustratorBrowserDock\(modal\)/);
 assert.match(fn('finishIllustratorBrowserClose'),/restoreIllustratorBrowserDock\(\)/);
 assert.match(source,/#illustratorBrowserPanel\{[\s\S]*?max-height:100%/);
 assert.match(fn('navigateHub'),/illustratorBrowser'\)\?\.open\)closeIllustratorBrowser\(true\)/);
});

test('portrait galleries scroll behind the floating dock with reachable final cards and clear preview actions',()=>{
 const layout=source.slice(source.indexOf('/* Like the Dex results sheet'),source.indexOf('#illustratorPullHandle{position:absolute'));
 assert.match(layout,/@media not all and \(orientation:landscape\) and \(min-width:600px\)/);
 assert.match(layout,/#illustratorBrowser\[open\]\{\s*inset:var\(--app-viewport-top,0px\) 0 auto;\s*height:var\(--app-visible-height,100dvh\);[\s\S]*?padding:16px 0 0;/);
 assert.match(layout,/#illustratorBrowserPanel\{\s*width:100%;max-width:none;height:100%;max-height:100%;\s*border-radius:24px 24px 0 0;border-bottom:0;padding-bottom:0;/);
 assert.match(layout,/#illustratorBrowser \.illustrator-browser-scroll\{[\s\S]*?padding-bottom:var\(--illustrator-dock-clearance\);\s*scroll-padding-bottom:var\(--illustrator-dock-clearance\);/);
 assert.match(layout,/#illustratorBrowser #illustratorPreview\{box-sizing:border-box;padding-bottom:var\(--illustrator-dock-clearance\);\}/);
 assert.match(layout,/--illustrator-dock-clearance:max\(calc\(var\(--measured-dock-height,78px\) \+ 12px\),calc\(108px \+ env\(safe-area-inset-bottom,0px\)\)\);/);
 assert.match(source,/#illustratorBrowser > \.hub-outer-wrap,html body #raritySetZoomHost > \.hub-outer-wrap\{\s*visibility:visible!important;position:fixed!important;z-index:1000!important;/);
 assert.match(source,/@media\(orientation:landscape\) and \(min-width:600px\)\{\s*#illustratorBrowser\[open\]\{padding:calc\(var\(--app-viewport-top,0px\) \+ 12px\) calc\(var\(--landscape-dock-width\) \+ 10px\) 12px 10px;\}/);
});

test('set info is discoverable directly beneath the list symbol without changing tile size or expanded layout',()=>{
 const ctx=vm.createContext({escapeSetVariantHtml:x=>x});
 vm.runInContext(fn('getSetSymbolMarkup'),ctx);
 const interactive=ctx.getSetSymbolMarkup({name:'Delta Reign'},true),plain=ctx.getSetSymbolMarkup({name:'Delta Reign'},false);
 assert.match(interactive,/<button[^>]*aria-expanded="false"[^>]*aria-label="Delta Reign set details"[\s\S]*?<span class="tcg-set-info-hint" aria-hidden="true">Set info<\/span>[\s\S]*?<\/button>/);
 assert.doesNotMatch(plain,/tcg-set-info-hint/);
 assert.match(source,/#setsGrid \.tcg-set-info-hint\{\s*position:absolute;top:100%;left:50%;transform:translateX\(-50%\);[\s\S]*?pointer-events:auto;/);
 assert.match(source,/#setsGrid \.tcg-set-overview-symbol\[aria-expanded="true"\] \.tcg-set-info-hint\{display:none;\}/);
 assert.match(source,/symbol.addEventListener\('click',event=>toggleSetOverviewDetails\(event,item,set\)\)/);
 assert.match(fn('toggleSetOverviewDetails'),/event.stopPropagation\(\);[\s\S]*?if\(setOverviewDetailsState\?\.item===item\)\{closeSetOverviewDetails\(\);return;\}/);
});
