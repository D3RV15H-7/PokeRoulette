import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const data=JSON.parse(readFileSync(new URL('../scripts/smart-card-categories-v1.json',import.meta.url),'utf8'));
function extract(name){const start=html.indexOf('function '+name+'(');assert.ok(start>=0,name);return html.slice(start,html.indexOf('\n}',start)+2);}
const c={smartRarityMatchKeys:()=>null,smartWheelType:()=>null,smartKnownTypes:()=>[],smartSearchTypeIndex:new Map(),
  smartCardCategoryIndex:null,smartCardCategoryRequest:null,smartCardNumber:card=>String(card.number??card.localId??''),getAvailableSetCardVariants:()=>[]};
vm.createContext(c);
vm.runInContext(html.match(/const AUDITED_ARTWORK_SET_ALIASES = Object.freeze\([^\n]+/)[0],c);
for(const fn of ['verifiedCatalogueSetIdentity','smartCardNameKey','smartCanSearchCardName','smartCardNameMatches','smartCardCategoryQuery','smartCardCategoryIdentity','makeSmartCardCategoryIndex','smartCardCategoryRecord','smartCardCategoryMatches','smartSearchText','smartSearchCardMatches'])vm.runInContext(extract(fn),c);
c.smartCardCategoryIndex=c.makeSmartCardCategoryIndex(data);
function card(id,name,number){return {id,name,number};}
test('exact archived trainer types include card numbers, provider aliases and older labels',()=>{
 const supporter=card('me01-183',"Acerola’s Mischief",'0183');
 assert.equal(c.smartSearchCardMatches(supporter,'Trainer'),true);
 assert.equal(c.smartSearchCardMatches(supporter,'Supporter'),true);
 assert.equal(c.smartSearchCardMatches(supporter,'Item'),false);
 assert.equal(c.smartCardCategoryMatches(card('mep-120','Celebratory Fanfare','120'),'Stadium'),true);
 assert.equal(c.smartCardCategoryMatches(card('me01-175','Rare Candy','175'),'Item'),true);
 assert.equal(c.smartCardCategoryMatches({id:'new1-1',name:'Example Tool',number:'1',category:'Trainer',trainerType:'Pokémon Tool'},'tool'),true);
 assert.equal(c.smartCardCategoryMatches({id:'new1-2',name:'Example Energy',number:'2',supertype:'Energy'},'Energy'),true);
 assert.equal(c.smartCardCategoryMatches(card('me01-183','False same number','183'),'Supporter'),false);
 assert.equal(c.smartCardCategoryMatches(card('me01-182',"Acerola’s Mischief",'182'),'Supporter'),false);
 assert.equal(c.smartCardCategoryMatches(card('xy1-183',"Acerola’s Mischief",'183'),'Supporter'),false);
 assert.equal(c.smartCardCategoryMatches(card('unknown-1','Trainer card in title','1'),'trainer'),false);
});
test('partial exact title search handles accents, punctuation, single-letter trainer and literal regex characters',()=>{
 for(const [name,q] of [["Acerola's Mischief",'acerola'],["Acerola’s Premonition",'ACEROLA'],["Pokémon Catcher",'pokemon catcher'],["Rare Candy",'rare candy'],["N",'n'],["Mega Gardevoir ex",'gardevoir ex'],['Nest Ball','nest']]){
  assert.equal(c.smartCardNameMatches({name},q),true,q);
  assert.equal(c.smartSearchCardMatches({name},q,true),true,q);
 }
 assert.equal(c.smartCardNameMatches({name:'Nest Ball'},'n'),false);
 assert.equal(c.smartCardNameMatches({name:'Trainer Pokémon Tool'},'acerola'),false);
 assert.equal(c.smartCardNameMatches({name:'Acerola'},'['),false);
 assert.equal(c.smartSearchCardMatches({name:'Acerola'},'acerola'),true);
 assert.equal(c.smartCanSearchCardName('183'),false);
});
test('verified snapshot covers archived English Trainers and all Acerola printings without altering IDs',()=>{
 const rows=Object.entries(data.cards);assert.ok(rows.length>=3231);
 const counts=rows.reduce((m,[,r])=>{m[r[3]]=(m[r[3]]||0)+1;return m;},{});
 assert.ok(counts.Supporter>=1178&&counts.Item>=749&&counts.Stadium>=247);
 const acerola=rows.filter(([,r])=>r[0].startsWith('Acerola'));
 assert.equal(acerola.length,9);assert.ok(acerola.every(([,r])=>r[2]==='Trainer'&&r[3]==='Supporter'));
 assert.ok(rows.every(([id,r])=>id&&r.length===5&&r[0]&&r[1]));
});
test('main search exposes card-title selection, category loading and preserves exact Dex lookup',()=>{
 const submit=extract('submitSearch'),open=extract('openSmartSearch');
 assert.ok(submit.indexOf('const exact = dir.find')<submit.lastIndexOf('openSmartSearch(query)'));
 assert.match(submit,/smartCardCategoryQuery\(query\)/);
 assert.match(html,/Card names: '\+query/);
 assert.match(open,/await smartLoadCardCategories\(\)/);
 assert.match(open,/smartSearchEntriesForCard\(card,set,query,cardNameOnly,variantOnly\)/);
 assert.match(html,/function smartResultIdentity\(card,set,variantKey=null\)/);
});
