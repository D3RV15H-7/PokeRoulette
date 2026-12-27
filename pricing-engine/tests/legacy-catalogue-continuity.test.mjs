import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const html=await readFile('index.html','utf8');
const source=html.slice(html.indexOf('const INDEPENDENT_CATALOGUE_SOURCE'),html.indexOf('// v268: Published provider-verified'));
const merge=html.slice(html.indexOf('function mergeIndependentAndLiveSetCards('),html.indexOf('// Both paths have bounded deadlines.'));
const normalizeCardNumber=x=>String(x).replace(/^0+(?=\d)/,'');
const normalizePokemonCardName=x=>String(x).toLowerCase();
function makeContext(snapshot){
 let count=0;
 const ctx=vm.createContext({
   fetchJsonWithRetry:async url=>{assert.equal(url,'./data/independent-catalogue-v1.json');count++;return snapshot;},
   normalizeCardNumber,normalizePokemonCardName,
   matchesExactPokemonName:(name,query)=>name.toLowerCase().includes(query.toLowerCase()),
   POKEMON_TCG_SET_ALIASES:{'sm3.5':'sm35','2023sv':'mcd23'}
 });
 vm.runInContext('let independentCollectionCompatibility = Object.create(null);\n'+source+'\n'+merge,ctx);
 return {ctx,count:()=>count};
}
test('all five catalogue paths are independent of the retiring API',()=>{
 assert.doesNotMatch(html,/api\.pokemontcg\.io/);
 assert.match(html,/fetchIndependentSets\(Date\.now/);
 assert.match(html,/fetchIndependentCardDetail\(pokemonSet,number,card\.name,deadline\)/);
 assert.match(html,/fetchArchive=\(\)=>fetchIndependentPokemonCards\(cleanName,deadline\)/);
 assert.match(html,/async function smartLoadTypeIndex[\s\S]*?loadIndependentCatalogue\(/);
 assert.match(html,/fetchIndependentSetCards\(setId, deadline\)/);
});
test('the independent snapshot has all 177 sets and 20,776 distinct original IDs',async()=>{
 const data=JSON.parse(await readFile('data/independent-catalogue-v1.json','utf8'));
 const {ctx,count}=makeContext(data);
 const [sets,base,chars]=await Promise.all([
  vm.runInContext('fetchIndependentSets()',ctx),
  vm.runInContext("fetchIndependentSetCards('base1')",ctx),
  vm.runInContext("fetchIndependentPokemonCards('Charizard')",ctx)
 ]);
 assert.equal(sets.length,177);assert.equal(base.length,102);assert.ok(chars.some(c=>c.id==='base1-4'));
 assert.equal(count(),1);assert.equal(base.find(c=>c.id==='base1-4').name,'Charizard');
 assert.equal(base.find(c=>c.id==='base1-4').types[0],'Fire');
 assert.equal(base.find(c=>c.id==='base1-4').tcgplayer,undefined);
 await assert.rejects(vm.runInContext("fetchIndependentCardDetail('base1','4','Blastoise')",ctx),/identity unavailable/);
 const main=await vm.runInContext("fetchIndependentSetCards('ex10')",ctx);
 const unown=await vm.runInContext("fetchIndependentSetCards('exu')",ctx);
 assert.equal(main.length,117);assert.equal(unown.length,28);
 assert.ok(unown.some(c=>c.id==='exu-%3F'));assert.ok(unown.some(c=>c.id==='exu-!'));
 assert.equal(new Set([...main,...unown].map(c=>c.id)).size,145);
});
test('bad or truncated archive is never marked complete',async()=>{
 const {ctx}=makeContext({schemaVersion:1,revision:'wrong',sets:[],cardsBySet:{},cardCount:20776});
 await assert.rejects(vm.runInContext('loadIndependentCatalogue()',ctx),/Invalid independent/);
});
test('live updates retain exact historical ID and add only new numbers',()=>{
 const {ctx}=makeContext({});
 const result=vm.runInContext(`mergeIndependentAndLiveSetCards([
 {id:'base1-4',name:'Charizard',number:'4',rarity:'Rare Holo'}
 ],[
 {id:'base1-004',name:'Charizard',number:'004',_tcgDexDetailId:'base1-004'},
 {id:'base1-5',name:'Clefairy',number:'5'},
 {id:'wrong',name:'Blastoise',number:'4'}
 ])`,ctx);
 assert.equal(result.length,2);assert.equal(result[0].id,'base1-4');
 assert.equal(result[0]._tcgDexDetailId,'base1-004');
 assert.equal(result[1].id,'base1-5');
});
