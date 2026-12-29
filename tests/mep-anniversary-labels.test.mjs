import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(name){const i=html.indexOf('function '+name+'(');assert.ok(i>=0);return html.slice(i,html.indexOf('\n}',i)+2);}
const c={getSetVariantCategory:(_card,key)=>key==='standard'?'base':'alternative',
 isUnreleasedEnglishPromo:()=>false};
vm.createContext(c);
vm.runInContext(html.match(/const MEP_ANNIVERSARY_PROMO_NAMES = Object.freeze\(\{[\s\S]*?\}\);/)[0],c);
for(const f of ['mepAnniversaryPromoNumber','getSetVariantDisplayLabel','smartCardNameKey','smartVariantText','smartVariantLabelMatches','smartVariantCandidates','smartMatchingVariants'])vm.runInContext(extract(f),c);
const base={key:'standard',label:'Holo',printing:{type:'holo',stamp:[]}};
const center={key:'pokemon-center',label:'Stamp (Pokémon Center)',printing:{type:'holo',stamp:['pokemon-center']}};
const nums=Array.from({length:27},(_,i)=>i+37).concat(Array.from({length:17},(_,i)=>i+94));
const names=vm.runInContext('MEP_ANNIVERSARY_PROMO_NAMES',c);
test('only the 44 verified numbered MEP promos gain an intrinsic anniversary label',()=>{
 assert.deepEqual(Object.keys(names).map(Number),nums);
 for(const n of nums){
   const card={setId:'mep',id:'mep-'+n,number:String(n).padStart(3,'0'),name:names[n]};
   const options=n===101?[base,center]:[base];
   assert.equal(c.mepAnniversaryPromoNumber(card),n);
   assert.equal(c.getSetVariantDisplayLabel(card,base,options),'Holo · Stamp (30th Anniversary)');
   const matches=c.smartMatchingVariants(card,'30th anniversary',c.smartVariantCandidates(card,options));
   assert.deepEqual(Array.from(matches, v=>v.variantKey),n===101?['standard','pokemon-center']:['standard']);
   assert.equal(matches[0].variantKind,'base');
   assert.equal(c.smartMatchingVariants(card,'reverse 30th',c.smartVariantCandidates(card,options)).length,0);
   assert.equal(c.mepAnniversaryPromoNumber({...card,setId:'me01'}),0);
   assert.equal(c.mepAnniversaryPromoNumber({...card,name:'Not the correct card'}),0);
 }
 assert.equal(c.getSetVariantDisplayLabel({setId:'mep',number:'069',name:'Chikorita'},base,[base]),'Holo');
 assert.deepEqual(base,{key:'standard',label:'Holo',printing:{type:'holo',stamp:[]}});
});
test('Nidorina retains its separate Pokémon Center printing and both search labels',()=>{
 const card={id:'mep-101',number:'101',name:'Nidorina'};
 const choices=[base,center],candidates=c.smartVariantCandidates(card,choices);
 assert.equal(candidates[1].variantLabel,'Holo · Stamp (30th Anniversary) · Stamp (Pokémon Center)');
 assert.equal(candidates[1].variantKind,'alternative');
 assert.equal(candidates[1].variantOption,center);
 assert.deepEqual(Array.from(c.smartMatchingVariants(card,'pokemon center',candidates),v=>v.variantKey),['pokemon-center']);
 assert.equal(center.label,'Stamp (Pokémon Center)');
});
