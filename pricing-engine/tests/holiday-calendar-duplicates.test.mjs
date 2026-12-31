import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const h=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const get=name=>{const i=h.indexOf('function '+name+'(');assert.ok(i>=0,name);return h.slice(i,h.indexOf('\n}',i)+2)};
const start=h.indexOf('const HOLIDAY_CALENDAR_ORIGINALS = Object.freeze(');
const end=h.indexOf('function getVerifiedHolidayCalendarPrinting',start);
const memory=new Set();
const snow=(type='holo',foil='cosmos')=>({type,foil,subtype:'',size:'standard',stamp:['snowflake']});
const key=p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp]));
const cx=vm.createContext({memSetCardVariants:memory,getCardFingerprint:c=>'fp_'+c.setName.toLowerCase().replace(/[^a-z0-9]/g,'')+'_'+String(c.number).toLowerCase(),normalizePokemonCardName:n=>String(n).toLowerCase().replace(/[^a-z0-9]/g,''),sharedPriceCanonicalNumber:n=>String(n).split('/')[0].replace(/^0+(?=\d)/,'').toLowerCase(),decodeNamedVariantKey:k=>{try{const [type,foil,subtype,size,stamp]=JSON.parse(decodeURIComponent(k.slice(5)));return{type,foil,subtype,size,stamp}}catch{return null}},getSetCardVariantKey:()=>true});
vm.runInContext(h.slice(start,end)+'\n'+get('getCompatibleSetCardVariantKeys')+'\n'+get('isSetCardVariantOwned'),cx);
const records=vm.runInContext('HOLIDAY_CALENDAR_ORIGINALS',cx);
test('all 31 expansion originals match exactly; only the snowflake printing is suppressed',()=>{
 assert.equal(Object.keys(records).length,31);
 for(const [dedicated,[id,name,number,setName]] of Object.entries(records)){
  const c={id,name,number,setName};
  for(const p of [snow(),snow('normal',''),snow('holo','')]){
   assert.equal(cx.isDuplicateHolidayCalendarPrinting(c,p),true,id);
   assert.equal(cx.isDuplicateHolidayCalendarPrinting({...c,id:dedicated,_tcgDexDetailId:id},p),false);
   assert.equal(cx.isDuplicateHolidayCalendarPrinting({...c,id:'other-000'},p),false);
   assert.equal(cx.isDuplicateHolidayCalendarPrinting({...c,name:'Wrong name'},p),false);
   assert.equal(cx.isDuplicateHolidayCalendarPrinting({...c,number:'999'},p),false);
   assert.equal(cx.isDuplicateHolidayCalendarPrinting(c,{...p,stamp:['pokemon-center']}),false);
   assert.equal(cx.isDuplicateHolidayCalendarPrinting(c,{...p,stamp:[]}),false);
  }
 }
 assert.equal(cx.isDuplicateHolidayCalendarPrinting({id:'swshp-SWSH153',name:'Pikachu',number:'SWSH153'},snow()),false);
});
test('existing original-set ownership ticks resolve to dedicated calendar base, never original base or reverse ticks',()=>{
 for(const [id,[original,name,number,setName]] of Object.entries(records)){
  memory.clear();
  const card={id,name,number,setName:'Holiday Calendar '+id.slice(2,4)};
  const fp=cx.getCardFingerprint({id:original,name,number,setName});
  const legacy=fp+'__'+key(snow('normal',''));
  memory.add(fp+'__standard');memory.add(fp+'__reverseHolo');
  assert.equal(cx.isSetCardVariantOwned(card,'standard'),false);
  memory.add(legacy);
  assert.equal(cx.isSetCardVariantOwned(card,'standard'),true);
  const compatible=Array.from(cx.getCompatibleSetCardVariantKeys(card,'standard'));
  assert.ok(compatible.includes(legacy));assert.ok(!compatible.includes(fp+'__standard'));assert.ok(!compatible.includes(fp+'__reverseHolo'));
  for(const k of compatible)memory.delete(k);
  assert.equal(cx.isSetCardVariantOwned(card,'standard'),false);
  assert.ok(memory.has(fp+'__standard'));
 }
});
test('app filters seasonal original rows before base selection and in final option filtering',()=>{
 assert.ok(get('isExcludedReviewedVariantPrinting').includes('isDuplicateHolidayCalendarPrinting(card,printing)'));
 assert.ok(get('getNamedCardVariantDefinitions').includes('halloween|snowflake|holiday-calendar'));
 assert.ok(get('getAvailableSetCardVariants').includes('isExcludedReviewedVariantPrinting(card, option.printing || decodeNamedVariantKey(option.key))'));
});
