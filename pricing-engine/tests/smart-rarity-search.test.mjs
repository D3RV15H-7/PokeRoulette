import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(name){const start=html.indexOf('function '+name+'(');assert.ok(start>=0,name);return html.slice(start,html.indexOf('\n}',start)+2);}
function fixture(){
 const c={resolveZoomRarityGuideRow:card=>card.reviewed?[card.reviewed,'★','ink','verified']:null,
  smartKnownTypes:card=>card.types||[],smartSearchTypeIndex:null,smartTypeKey:c=>c.id,smartWheelType:()=>null,
  getAvailableSetCardVariants:card=>card.variants||[],smartCardCategoryMatches:()=>false};
 vm.createContext(c);
 vm.runInContext(html.slice(html.indexOf('const ZOOM_RARITY_ORDER='),html.indexOf('function zoomRarityOrder(')),c);
 vm.runInContext(html.match(/const SMART_SEARCH_TERMS = [^\n]+/)[0],c);
 vm.runInContext('let smartRarityLabelCache=null,smartRarityKeyCache=null;let smartRarityMatchCache={query:null,keys:null};',c);
 for(const fn of ['smartCardNameKey','smartCardNameMatches','smartCardCategoryQuery','smartRarityKey','smartRarityLabels','smartRarityQuery','smartPartialRarityKeys','smartRarityMatchKeys','smartSearchSuggestions','smartSearchRarityMatches','smartSearchTerm','smartSearchText','smartSearchCardMatches'])vm.runInContext(extract(fn),c);
 return c;
}
test('rarity autocomplete and exact queries include modern, legacy and special checklist labels',()=>{
 const c=fixture(),labels=c.smartRarityLabels();
 for(const term of ['Common','Uncommon','Rare','Double Rare','Ultra Rare','Illustration Rare','Special Illustration Rare','Hyper Rare','Mega Hyper Rare','Rare Holo GX','Holo Rare V','BREAK Rare','Classic Collection','ACE SPEC Rare','Promo','RGB Rare','Futuristic Rare','Shiny Rare','LEGEND'])assert.ok(c.smartSearchTerm(term),term);
 for(const [input,expected] of [['ir','Illustration Rare'],['SIR','Special Illustration Rare'],['rare','Rare'],['ill','ill'],['ultra','ultra'],['black star promo','Promo']]){
  assert.equal(c.smartSearchSuggestions(labels,input)[0],expected,input);
 }
 assert.ok(c.smartSearchTerm('Fire'));assert.ok(c.smartSearchTerm('VMAX'));assert.equal(c.smartSearchTerm('Bulbasaur'),false);
 assert.equal(c.smartRarityQuery('Gold Star Rare'),null);
 assert.match(html,/placeholder="Pokémon, Dex #, Card Name, Type or Rarity"/);
});
test('exact visible rarity is authoritative; no generic name or unknown guesses',()=>{
 const c=fixture();
 const cards=[{reviewed:'Rare'},{reviewed:'Holo Rare'},{reviewed:'Ultra Rare'},{reviewed:'Illustration Rare (IR)'},{reviewed:'Special Illustration Rare (SIR)'},{reviewed:'Mega Hyper Rare'},{reviewed:'Hyper Rare'},{reviewed:'Promo',rarity:'Rare'},{name:'Rare Candy',rarity:'Rare'},{reviewed:'Uncommon'}];
 for(const [query,ix] of [['rare',0],['rare holo',1],['ur',2],['IR',3],['illustration rare',3],['SIR',4],['mega hyper rare',5],['hyper rare',6],['black star promo',7],['uncommon',9]]){
  assert.deepEqual(cards.map((v,i)=>c.smartSearchCardMatches(v,query)?i:-1).filter(i=>i>=0),[ix],query);
 }
 assert.equal(c.smartSearchCardMatches({reviewed:'Common',types:['fire']},'Fire'),true);
 assert.equal(c.smartSearchCardMatches({name:'Pikachu VMAX'},'VMAX'),true);
 assert.equal(c.smartSearchCardMatches({variants:[{label:'Reverse Holo'}]},'reverse'),true);
 assert.equal(c.smartSearchTerm('Full Art'),false);
 assert.equal(c.smartSearchCardMatches({rarity:'Ultra Rare Full Art'},'full art'),false);
});
test('rarity searches load the verified index before scanning and retain the main search entry point',()=>{
 const source=html.slice(html.indexOf('async function openSmartSearch('),html.indexOf('function submitSearch()'));
 assert.ok(source.indexOf('await loadPublishedCardRarities();')<source.lastIndexOf('const sets='));
 assert.match(html,/if \(smartSearchTerm\(query\)\) \{ input\.blur\(\); openSmartSearch\(query\); return; \}/);
});

test('partial rarity searches match every exact visible label containing the fragment',()=>{
 const c=fixture(),labels=c.smartRarityLabels();
 assert.deepEqual(Array.from(c.smartRarityMatchKeys('illustration')),['illustration rare','special illustration rare']);
 assert.deepEqual(Array.from(c.smartRarityMatchKeys('  illUSTraTion  ')),['illustration rare','special illustration rare']);
 assert.deepEqual(Array.from(c.smartRarityMatchKeys('hyper')),['hyper rare','mega hyper rare']);
 assert.deepEqual(Array.from(c.smartSearchSuggestions(labels,'illustration')),['illustration','Illustration Rare','Special Illustration Rare']);
 for(const label of ['Illustration Rare (IR)','Special Illustration Rare (SIR)'])assert.equal(c.smartSearchCardMatches({reviewed:label},'illustration'),true);
 assert.equal(c.smartSearchCardMatches({reviewed:'Rare',name:'Illustration example'},'illustration'),false);
 assert.equal(c.smartSearchCardMatches({reviewed:'Special Illustration Rare'},'Illustration Rare'),false);
 assert.equal(c.smartSearchCardMatches({reviewed:'Uncommon'},'common'),false);
 assert.equal(c.smartRarityMatchKeys('holo'),null);assert.equal(c.smartRarityMatchKeys('gold'),null);
 assert.equal(c.smartSearchCardMatches({variants:[{label:'Holo'}]},'holo'),true);
 assert.equal(c.smartSearchCardMatches({reviewed:'Pikachu Rare'},'pikachu'),true);
 // Main form selects a real Pokémon name before evaluating partial rarity.
 const submit=extract('submitSearch');assert.ok(submit.indexOf('const exact = dir.find')<submit.indexOf('if (smartSearchTerm(query))'));
});

test('Full Art is not offered as a standalone SmartSearch category',()=>{
 const c=fixture();
 assert.equal(c.smartSearchTerm('full art'),false);
 const terms=html.slice(html.indexOf('const smartTerms='),html.indexOf('const smartSuggestions='));
 assert.doesNotMatch(terms,/'Full Art'/);
 assert.match(html,/Rarity\/Full Art/);
});
