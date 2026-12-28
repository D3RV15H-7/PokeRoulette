import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync('index.html','utf8');
const extract=name=>{const i=html.indexOf('function '+name+'(');assert.ok(i>=0,name);return html.slice(i,html.indexOf('\n}',i)+2);};
const c=vm.createContext({isDigitalOnlyCard:()=>false,isExcludedDeckProductSet:()=>false,isJumboOnlyCard:()=>false,isRetiredWStampSet:()=>false});
for(const n of ['isAsiaOnlyRunPikachu','isAsiaOnlyRunPikachuOwnershipKey','isExcludedCollectorCard','filterCollectorCards'])vm.runInContext(extract(n),c);
test('Asia-only MEP131 excluded from live and cached checklists, but other Pikachu and promos retained',()=>{
 const run={id:'mep-131',localId:'131',name:'Pokémon RUN Pikachu'};
 assert.equal(c.isExcludedCollectorCard(run),true);
 assert.equal(c.isExcludedCollectorCard({id:'old',_tcgDexDetailId:'MEP-131'}),true);
 assert.equal(c.isExcludedCollectorCard({set:{id:'mep'},number:'131',name:'Pokémon RUN Pikachu'}),true);
 const others=[{id:'mep-093',name:'Pikachu'},{id:'mep-120',name:'Celebratory Fanfare'},{id:'svp-131',name:'Pikachu'}];
 assert.deepEqual(Array.from(c.filterCollectorCards([...others,run])),others);
 const brief=html.match(/const MEP_PROMO_CARDS = Object.freeze\(\[([\s\S]*?)\]\.(filter[^\n]+)\);/);
 assert.ok(brief);assert.match(brief[2],/!isAsiaOnlyRunPikachu/);
 assert.match(extract('fetchPhysicalPromoSets'),/filterCollectorCards\(detail.cards\)/);
});
test('saved keys are ignored for UK totals without erasing them',()=>{
 for(const k of ['mep-131','fp_mepblackstarpromos_131','fp_megaevolutionpromos_131__standard'])assert.equal(c.isAsiaOnlyRunPikachuOwnershipKey(k),true);
 for(const k of ['mep-120','fp_mepblackstarpromos_93','fp_svpblackstarpromos_131'])assert.equal(c.isAsiaOnlyRunPikachuOwnershipKey(k),false);
 assert.match(extract('calculateProfileStats'),/isAsiaOnlyRunPikachuOwnershipKey\(fp\)/);
 assert.match(extract('savedSetCardCount'),/==='mep' && \/\^0\*131\$/);
});
