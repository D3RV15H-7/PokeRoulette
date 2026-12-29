import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync('index.html','utf8');
const extract=name=>{const i=html.indexOf('function '+name+'(');assert.ok(i>=0,name);return html.slice(i,html.indexOf('\n}',i)+2);};
const c=vm.createContext({isDigitalOnlyCard:()=>false,isExcludedDeckProductSet:()=>false,isJumboOnlyCard:()=>false,isRetiredWStampSet:()=>false});
for(const n of ['isExcludedCollectorCard','filterCollectorCards'])vm.runInContext(extract(n),c);
test('English MEP131 included in live and cached checklists, non-English excluded',()=>{
 const run={id:'mep-131',localId:'131',name:'Pokémon RUN Pikachu'};
 assert.equal(c.isExcludedCollectorCard(run),false);
 assert.equal(c.isExcludedCollectorCard({...run,language:'zh'}),true);
 assert.equal(c.isExcludedCollectorCard({id:'old',_tcgDexDetailId:'MEP-131'}),false);
 assert.equal(c.isExcludedCollectorCard({set:{id:'mep'},number:'131',name:'Pokémon RUN Pikachu'}),false);
 const others=[{id:'mep-093',name:'Pikachu'},{id:'mep-120',name:'Celebratory Fanfare'},{id:'svp-131',name:'Pikachu'}];
 assert.deepEqual(Array.from(c.filterCollectorCards([...others,run])),[...others,run]);
 const brief=html.match(/const MEP_PROMO_CARDS = Object.freeze\(\[([\s\S]*?)\]\.(filter[^\n]+)\);/);
 assert.ok(brief);assert.doesNotMatch(brief[2],/!isAsiaOnlyRunPikachu/);assert.match(brief[1],/mep-131[^\n]*baseFinish":"normal/);
 assert.match(extract('fetchPhysicalPromoSets'),/filterCollectorCards\(detail.cards\)/);
});
test('saved keys are included in totals without erasing them',()=>{
 assert.doesNotMatch(extract('calculateProfileStats'),/isAsiaOnlyRunPikachuOwnershipKey\(fp\)/);
 assert.doesNotMatch(extract('savedSetCardCount'),/==='mep' && \/\^0\*131\$/);
});
