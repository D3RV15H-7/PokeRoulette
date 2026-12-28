import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(name){const i=html.indexOf('function '+name+'(');assert(i>=0);return html.slice(i,html.indexOf('\n}',i)+2);}
const context=vm.createContext({AUDITED_ARTWORK_SET_ALIASES:{}});
vm.runInContext(extract('unifiedLetterSetCode'),context);
const assignment=html.match(/item\.dataset\.searchText = (`[^`]*`\.trim\(\)\.toLowerCase\(\));/);
assert(assignment,'Set search index must include the printed-code lookup');
vm.runInContext('function searchText(set,group){return '+assignment[1]+';}',context);
test('printed set codes use the same canonical lookup as set symbols',()=>{
 for(const [id,name,code,series] of [ ['me05','Pitch Black','PBL','Mega Evolution'],['me06','Delta Reign','DLR','Mega Evolution'],['30th','30th Celebration','30C','Mega Evolution'],['sv09','Journey Together','JTG','Scarlet & Violet'],['sv10pt5','Black Bolt','BLK','Scarlet & Violet'],['sv10pt5','White Flare','WHT','Scarlet & Violet'],['mep','MEP Black Star Promos','MEP','Mega Evolution'] ]){
  const set={id,name}; const text=context.searchText(set,{name:series});
  assert.equal(context.unifiedLetterSetCode(set),code);
  assert(text.includes(code.toLowerCase()));
  assert(text.includes(name.toLowerCase()));assert(text.includes(series.toLowerCase()));assert(text.includes(id.toLowerCase()));
  if(name==='White Flare')assert(!text.includes('blk'));
 }
 assert.equal(context.unifiedLetterSetCode({id:'base1',name:'Base Set'}),'');
 assert(context.searchText({id:'base1',name:'Base Set'},{name:'Base'}).includes('base set'));
});
