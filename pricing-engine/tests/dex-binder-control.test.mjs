import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(name) {
  const i=html.indexOf('function '+name+'(');
  assert.ok(i>=0,name);
  return html.slice(i,html.indexOf('\n}',i)+2);
}
function element() {
  return {
    className:'', dataset:{}, children:[], attributes:{},
    classList:{toggle(key,value){this[key]=value;}},
    setAttribute(key,value){this.attributes[key]=value;},
    append(...nodes){this.children.push(...nodes);},
    replaceChildren(fragment){this.children=fragment.children.slice();},
    querySelectorAll(selector){
      const name=selector.slice(1);
      function walk(node) {
        return node.children.flatMap(child=>[
          ...(child.className.split(' ').includes(name)?[child]:[]),
          ...walk(child)
        ]);
      }
      return walk(this);
    },
    querySelector(selector){return this.querySelectorAll(selector)[0]||null;},
  };
}
function harness() {
  const values=new Map([['pokeroulette_set_card_layout_v2:xy12','9']]);
  const grid=element();
  const ctx={
    activeDexBinderLayout:'default', grid,
    DEX_BINDER_LAYOUT_KEY:'pokeroulette_dex_binder_layout_v1',
    DEX_BINDER_LAYOUTS:{default:0,9:9,12:12,16:16},
    document:{createElement:element,createDocumentFragment:element,getElementById:id=>id==='dexGrid'?grid:null},
    localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)},
    syncDexBinderControls(){},resetDexScrollToTop(){},updateDexScrollArrows(){}
  };
  vm.createContext(ctx);
  vm.runInContext(['normalizeDexBinderLayout','readDexBinderLayout','saveDexBinderLayout','applyCurrentDexBinderLayout','setCurrentDexBinderLayout'].map(extract).join('\n'),ctx);
  return {ctx,grid,values};
}
test('Dex header exposes independent closed binder control',()=>{
  assert.match(html,/id="dexBinderToggle"[^>]+aria-expanded="false" aria-controls="dexBinderOptions"/);
  assert.match(html,/id="dexBinderOptions" role="group" aria-label="Dex collection layout" hidden/);
  assert.match(extract('bindDexBinderControls'),/\['default','9','12','16'\]/);
  assert.match(html,/#dexModal #dexGrid\.is-binder\s*\{[^}]+grid-template-columns:minmax\(0,1fr\)!important/);
});
test('default layout and independent local preference never overwrite Set layout',()=>{
  const {ctx,values}=harness();
  assert.equal(ctx.readDexBinderLayout(),'default');
  ctx.setCurrentDexBinderLayout('16');
  assert.equal(ctx.readDexBinderLayout(),'16');
  assert.equal(values.get('pokeroulette_set_card_layout_v2:xy12'),'9');
  ctx.setCurrentDexBinderLayout('invalid');
  assert.equal(ctx.readDexBinderLayout(),'default');
  assert.equal(values.has('pokeroulette_dex_binder_layout_v1'),false);
});
test('pocket layouts preserve order, handlers and fixed partial last page',()=>{
  const {ctx,grid}=harness();
  const cells=Array.from({length:34},(_,i)=>Object.assign(element(),{className:'dex-item',id:i+1,onclick:()=>i+1}));
  grid.append(...cells);
  for(const size of [9,12,16]){
    ctx.setCurrentDexBinderLayout(String(size));
    assert.equal(grid.classList['is-binder'],true);
    assert.equal(grid.children.length,Math.ceil(cells.length/size));
    assert.equal(grid.children[0].children[0].textContent,'Page 1');
    assert.equal(grid.children[grid.children.length-1].children.length-1,cells.length%size);
    assert.deepEqual(grid.querySelectorAll('.dex-item'),cells);
    assert.equal(grid.querySelectorAll('.dex-item')[5].onclick(),6);
  }
  ctx.setCurrentDexBinderLayout('default');
  assert.equal(grid.classList['is-binder'],false);
  assert.deepEqual(grid.children,cells);
});
test('empty filter results do not leave binder wrappers or alter stored selection',()=>{
  const {ctx,grid,values}=harness();
  ctx.setCurrentDexBinderLayout('9');
  const empty=Object.assign(element(),{className:'dex-grid-empty'});
  grid.children=[empty];
  ctx.applyCurrentDexBinderLayout(grid);
  assert.equal(grid.classList['is-binder'],false);
  assert.equal(grid.children[0],empty);
  assert.equal(values.get('pokeroulette_dex_binder_layout_v1'),'9');
});

test('the 16-pocket icon has four rows of four and Sets retains 4 pockets',()=>{
  const ctx={};vm.createContext(ctx);vm.runInContext(extract('getSetBinderLayoutIcon'),ctx);
  const icon=ctx.getSetBinderLayoutIcon('16');
  assert.equal((icon.match(/class="tcg-binder-pocket"/g)||[]).length,16);
  assert.equal(new Set([...icon.matchAll(/class="tcg-binder-pocket" x="([^"]+)" y="([^"]+)"/g)].map(m=>m[1])).size,4);
  assert.equal(new Set([...icon.matchAll(/class="tcg-binder-pocket" x="([^"]+)" y="([^"]+)"/g)].map(m=>m[2])).size,4);
  assert.match(html,/#dexGrid\[data-layout="12"\],#dexGrid\[data-layout="16"\] \{ --tcg-pocket-columns:4;/);
  assert.match(extract('getSetBinderControlsMarkup'),/\['default','4','9','12'\]/);
  const {ctx:layout,values}=harness();values.set('pokeroulette_dex_binder_layout_v1','4');
  assert.equal(layout.readDexBinderLayout(),'default');
});
