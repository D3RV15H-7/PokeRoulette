import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(name){const i=html.indexOf('function '+name+'(');assert.ok(i>=0);return html.slice(i,html.indexOf('\n}',i)+2);}
const c={isUnreleasedEnglishPromo:()=>false,getSetVariantCategory:(_card,key)=>key==='standard'?'base':'alternative'};
vm.createContext(c);
for(const f of ['getSetVariantDisplayLabel','smartCardNameKey','smartVariantText','smartVariantLabelMatches','smartVariantCandidates','smartMatchingVariants'])vm.runInContext(extract(f),c);
test('all seven existing Favourite retailer Holo rows share one display label and exact search key',()=>{
 const printing={type:'holo',stamp:['whats-your-favourite']};
 const key='existing-printing-key';
 for(const [setId,n,name] of [['30th','063','Mewtwo'],['me05','012','Armarouge'],['me05','020','Primarina'],['me05','056','Zarude'],['me06','026','Kyogre'],['me06','045','Giratina'],['me06','053','Groudon']]){
  const card={setId,number:n,name};
  const label=setId==='me06'?'Holo · Stamp (What’s Your Favourite?)':'Stamp (What’s Your Favourite?)';
  const option={key,label,printing};
  const options=[{key:'standard',label:'Holo'},option];
  assert.equal(c.getSetVariantDisplayLabel(card,option,options),'Holo - Stamp (What’s Your Favourite?)');
  assert.deepEqual(Array.from(c.smartMatchingVariants(card,"what's your favourite",c.smartVariantCandidates(card,options)),v=>v.variantKey),[key]);
  assert.equal(option.label,label);
 }
 const nonHolo={key,label:'Stamp (What’s Your Favourite?)',printing:{type:'normal',stamp:['whats-your-favourite']}};
 assert.equal(c.getSetVariantDisplayLabel({},nonHolo,[nonHolo]),nonHolo.label);
});
