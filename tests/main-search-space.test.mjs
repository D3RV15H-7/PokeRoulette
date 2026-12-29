import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(name){const start=html.indexOf('function '+name+'(');assert.ok(start>=0,name);return html.slice(start,html.indexOf('\n}',start)+2);}
function element(){
 return {children:[],style:{},scrollTop:0,appendChild(node){this.children.push(...(node.fragment?node.children:[node]));},append(...nodes){for(const n of nodes)this.appendChild(n);},addEventListener(){},set innerHTML(value){this.children=[];this.markup=value;}};
}
test('main search lists every matching Pokémon and keeps SmartSearch options accessible at the top',()=>{
 const rows=element(),recents=element(),count={textContent:''};
 const ctx={document:{getElementById:id=>({sList:rows,searchRecents:recents,mainSearchCount:count})[id],createDocumentFragment:()=>({...element(),fragment:true}),createElement:element},
 dir:Array.from({length:27},(_,i)=>({id:i+1,cleanName:'Alpha '+i})),memCol:new Set(),
 SMART_VARIANT_SUGGESTIONS:[],smartExplicitVariantQuery:()=>false,smartRarityLabels:()=>[],smartSearchSuggestions:()=>['Alolan'],smartPartialRarityKeys:()=>[],smartCanSearchCardName:()=>true,smartCardCategoryQuery:()=>null,smartRarityQuery:()=>null,SMART_SEARCH_TERMS:/^$/,loadPoke(){},renderSearchRecents(){},getRec:()=>[]};
 vm.createContext(ctx);vm.runInContext(extract('handleSearch'),ctx);ctx.handleSearch('al');
 assert.equal(rows.children.length,30);
 assert.equal(rows.children[1].children.at(-1).textContent,'Card names: al');
 assert.equal(rows.children[2].children.at(-1).textContent,'Card variants: al');
 assert.equal(rows.children[0].className,'smart-autocomplete-option');
 assert.match(rows.children.at(-1).markup,/#0027/);
 assert.equal(count.textContent,'30 results');assert.equal(rows.style.display,'block');
 ctx.handleSearch('');assert.equal(rows.style.display,'none');assert.equal(count.textContent,'Type to search');
});
test('expanded search uses the visible height and keeps its list open when the keyboard is dismissed',()=>{
 const css=html.match(/<style id="main-search-expanded">([\s\S]*?)<\/style>/)[1];
 assert.match(css,/height:var\(--main-search-viewport-height,100dvh\)!important/);
 assert.match(css,/\.hub-outer-wrap\{visibility:hidden!important/);
 assert.match(css,/\.viewport > :not\(\.search-wrap\)\{display:none!important/);
 assert.match(css,/max-height:none; min-height:0;[\s\S]*overflow-y:auto/);
 const events=html.slice(html.indexOf('const mainSearchInput'),html.indexOf('function handleSearch('));
 const blur=events.slice(events.indexOf("addEventListener('blur'"),events.indexOf('function exitMainSearch'));
 assert.doesNotMatch(blur,/setMainSearchFocused\(false\)|closeMainSearchDropdowns\(/);
 assert.match(extract('exitMainSearch'),/closeMainSearchDropdowns\(\)/);
 assert.match(extract('closeMainSearchDropdowns'),/setMainSearchFocused\(false\)/);
});

test('search follows the visual viewport through keyboard opening, panning and dismissal',()=>{
 const css=html.match(/<style id="main-search-expanded">([\s\S]*?)<\/style>/)[1];
 assert.match(css,/position:fixed!important; top:var\(--main-search-viewport-top,0px\)!important/);
 assert.match(css,/main-search-keyboard-open \.viewport\{\s*padding-bottom:8px!important/);
 const values=new Map(),classes=new Set(['main-search-focused']);
 const toggle=(c,on)=>on?classes.add(c):classes.delete(c);
 const viewport={height:852,offsetTop:0};
 let pending;
 const root={clientHeight:852,style:{setProperty:(k,v)=>values.set(k,v),removeProperty:k=>values.delete(k)},classList:{toggle}};
 const ctx={window:{innerHeight:852,visualViewport:viewport,scrollTo(){}},document:{body:{classList:{contains:c=>classes.has(c),toggle,remove:c=>classes.delete(c)}},documentElement:root},requestAnimationFrame:fn=>{pending=fn;return 1},cancelAnimationFrame(){pending=undefined},syncAppViewportLayout(){}};
 vm.createContext(ctx);
 vm.runInContext(html.slice(html.indexOf('let mainSearchViewportBaseline'),html.indexOf('const mainSearchInput')),ctx);
 ctx.syncMainSearchViewportHeight();
 viewport.height=430;viewport.offsetTop=14;ctx.syncMainSearchViewportHeight();pending();
 assert.equal(values.get('--main-search-viewport-height'),'430px');
 assert.equal(values.get('--main-search-viewport-top'),'14px');
 assert.ok(classes.has('main-search-keyboard-open'));
 viewport.height=852;viewport.offsetTop=0;ctx.syncMainSearchViewportHeight();pending();
 assert.equal(values.get('--main-search-viewport-height'),'852px');
 assert.ok(!classes.has('main-search-keyboard-open'));
 ctx.setMainSearchFocused(false);
 assert.equal(values.size,0);
 assert.ok(!classes.has('main-search-focused'));
});
