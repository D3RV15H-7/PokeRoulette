import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync('index.html','utf8');
function extract(name){const i=html.indexOf('function '+name+'(');assert.ok(i>=0,name);return html.slice(i,html.indexOf('\n}',i)+2);}
function harness(){
 const values=new Map(),calls=[],select={};
 const ctx={tabFilter:'all',activeDexSortOrder:'dex',DEX_SORT_ORDER_KEY:'pokeroulette_dex_sort_order_v1',
  document:{getElementById:()=>select},localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)},
  renderDex:()=>calls.push('render'),resetDexScrollToTop:()=>calls.push('top'),updateDexScrollArrows:()=>calls.push('arrows')};
 vm.createContext(ctx);
 vm.runInContext(['normalizeDexSortOrder','readDexSortOrder','syncDexSortControl','setDexSortOrder','sortDexCollection'].map(extract).join('\n'),ctx);
 return {ctx,values,calls,select};
}
test('Dex sort uses existing persisted insertion order and does not mutate the catalogue/ownership',()=>{
 const {ctx}=harness(),list=[6,1,7,2,9].map(id=>({id})),owned=new Set([7,1,6]);
 const ids=(order,rows=list)=>Array.from(ctx.sortDexCollection(rows,order,owned),x=>x.id);
 assert.deepEqual(ids('dex'),[1,2,6,7,9]);
 assert.deepEqual(ids('newest'),[6,1,7,2,9]);
 assert.deepEqual(ids('oldest'),[7,1,6,2,9]);
 assert.deepEqual(ids('newest',list.filter(x=>owned.has(x.id))),[6,1,7]);
 owned.add(7);assert.deepEqual(ids('newest'),[6,1,7,2,9]);
 owned.delete(7);owned.add(7);assert.deepEqual(ids('newest'),[7,6,1,2,9]);
 assert.deepEqual(list.map(x=>x.id),[6,1,7,2,9]);
 assert.deepEqual([...owned],[1,6,7]);
 // Serialization round trip (the existing local and cloud collection arrays).
 assert.deepEqual(Array.from(ctx.sortDexCollection(list,'newest',new Set(JSON.parse(JSON.stringify([...owned])))),x=>x.id),[7,6,1,2,9]);
 assert.match(extract('saveLocalState'),/JSON.stringify\(Array.from\(memCol\)\)/);
 assert.match(extract('writeFullCollectionToCloud'),/collection: Array.from\(memCol\)/);
 assert.match(extract('setupAuthListener'),/memCol = new Set\(Array.isArray\(data.collection\)/);
});
test('sort preference persists independently; missing Pokémon remain in Dex order',()=>{
 const {ctx,values,calls,select}=harness();
 assert.equal(ctx.readDexSortOrder(),'dex');
 ctx.setDexSortOrder('newest');assert.equal(ctx.readDexSortOrder(),'newest');
 assert.deepEqual(calls,['render','top','arrows']);
 ctx.syncDexSortControl();assert.equal(select.value,'newest');
 ctx.tabFilter='missing';ctx.syncDexSortControl();assert.equal(select.disabled,true);assert.equal(select.value,'dex');
 ctx.setDexSortOrder('oldest');assert.equal(ctx.readDexSortOrder(),'newest');
 ctx.tabFilter='owned';ctx.syncDexSortControl();assert.equal(select.disabled,false);assert.equal(select.value,'newest');
 assert.deepEqual([...values.keys()],['pokeroulette_dex_sort_order_v1']);
 assert.match(extract('renderDex'),/list = sortDexCollection\(list,tabFilter === 'missing' \? 'dex' : activeDexSortOrder,memCol\)/);
 assert.match(html,/id="dexSortOrder" aria-label="Sort Dex collection" aria-controls="dexGrid"/);
});
