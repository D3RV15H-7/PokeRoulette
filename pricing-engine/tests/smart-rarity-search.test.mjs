import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(name){const start=html.indexOf('function '+name+'(');assert.ok(start>=0,name);return html.slice(start,html.indexOf('\n}',start)+2);}
function fixture(){
 const c={resolveZoomRarityGuideRow:card=>card.reviewed?[card.reviewed,'★','ink','verified']:null,
  smartKnownTypes:card=>card.types||[],smartSearchTypeIndex:null,smartTypeKey:c=>c.id,smartWheelType:()=>null,
  getAvailableSetCardVariants:card=>card.variants||[]};
 vm.createContext(c);
 vm.runInContext(html.slice(html.indexOf('const ZOOM_RARITY_ORDER='),html.indexOf('function zoomRarityOrder(')),c);
 vm.runInContext(html.match(/const SMART_SEARCH_TERMS = [^\n]+/)[0],c);
 vm.runInContext('let smartRarityLabelCache=null,smartRarityKeyCache=null;',c);
 for(const fn of ['smartRarityKey','smartRarityLabels','smartRarityQuery','smartSearchSuggestions','smartSearchRarityMatches','smartSearchTerm','smartSearchText','smartSearchCardMatches'])vm.runInContext(extract(fn),c);
 return c;
}
test('rarity autocomplete and exact queries include modern, legacy and special checklist labels',()=>{
 const c=fixture(),labels=c.smartRarityLabels();
 for(const term of ['Common','Uncommon','Rare','Double Rare','Ultra Rare','Illustration Rare','Special Illustration Rare','Hyper Rare','Mega Hyper Rare','Rare Holo GX','Holo Rare V','BREAK Rare','Classic Collection','ACE SPEC Rare','Promo','RGB Rare','Futuristic Rare','Gold Star Rare','Shiny Rare','LEGEND'])assert.ok(c.smartSearchTerm(term),term);
 for(const [input,expected] of [['ir','Illustration Rare'],['SIR','Special Illustration Rare'],['rare','Rare'],['ill','Illustration Rare'],['ultra','Ultra Rare'],['black star promo','Promo']]){
  assert.equal(c.smartSearchSuggestions(labels,input)[0],expected,input);
 }
 assert.ok(c.smartSearchTerm('Fire'));assert.ok(c.smartSearchTerm('VMAX'));assert.equal(c.smartSearchTerm('Pikachu'),false);
 assert.match(html,/placeholder="Pokémon, Dex #, Type or Rarity"/);
});
test('exact visible rarity is authoritative; no partial, generic name or unknown guesses',()=>{
 const c=fixture();
 const cards=[{reviewed:'Rare'},{reviewed:'Holo Rare'},{reviewed:'Ultra Rare'},{reviewed:'Illustration Rare (IR)'},{reviewed:'Special Illustration Rare (SIR)'},{reviewed:'Mega Hyper Rare'},{reviewed:'Hyper Rare'},{reviewed:'Promo',rarity:'Rare'},{name:'Rare Candy',rarity:'Rare'},{reviewed:'Uncommon'}];
 for(const [query,ix] of [['rare',0],['rare holo',1],['ur',2],['IR',3],['illustration rare',3],['SIR',4],['mega hyper rare',5],['hyper rare',6],['black star promo',7],['uncommon',9]]){
  assert.deepEqual(cards.map((v,i)=>c.smartSearchCardMatches(v,query)?i:-1).filter(i=>i>=0),[ix],query);
 }
 assert.equal(c.smartSearchCardMatches({reviewed:'Common',types:['fire']},'Fire'),true);
 assert.equal(c.smartSearchCardMatches({name:'Pikachu VMAX'},'VMAX'),true);
 assert.equal(c.smartSearchCardMatches({variants:[{label:'Reverse Holo'}]},'reverse'),true);
 assert.equal(c.smartSearchCardMatches({rarity:'Ultra Rare Full Art'},'full art'),true);
});
test('rarity searches load the verified index before scanning and retain the main search entry point',()=>{
 const source=html.slice(html.indexOf('async function openSmartSearch('),html.indexOf('function submitSearch()'));
 assert.ok(source.indexOf('await loadPublishedCardRarities();')<source.lastIndexOf('const sets='));
 assert.match(html,/if \(smartSearchTerm\(query\)\) \{ input\.blur\(\); openSmartSearch\(query\); return; \}/);
});
