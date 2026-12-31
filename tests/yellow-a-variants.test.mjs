import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {reviewedGapPriceRows} from '../pricing-engine/scripts/reviewed-gap-price-rows.mjs';
import {applyCatalogueGapPrices} from '../pricing-engine/scripts/thirtieth-variant-prices.mjs';
const h=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const manifest=JSON.parse(readFileSync(new URL('../assets/variant-artwork/manifest.json',import.meta.url),'utf8')).byVariant;
const cx=vm.createContext({isRegularExpansionReverse:()=>false,normaliseNamedPrinting:p=>({type:p.type,foil:p.foil||'',subtype:'',size:'standard',stamp:p.stamp||[]}),namedVariantKey:p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp])),getNamedCardVariantDefinitions:()=>{throw Error('Reviewed variants must bypass generic rows')}});
for(const name of ['reviewedLusaminePlacementOptions','reviewedYellowAAdditionalOptions','getAvailableSetCardVariants','getSetVariantCategory']){
 const start=h.indexOf('function '+name+'(');assert.ok(start>=0,name);
 vm.runInContext(h.slice(start,h.indexOf('\n}',start)+2),cx);
}
const checks={
 'sm3-112a':['Acerola',4,4], 'sm5-135a':['Volkner',4,1], 'sm8-188a':["Professor Elm's Lecture",4,4], 'sm5-153a':['Lusamine',4,4],
 'xy6-92a':["Trainers' Mail",2,0], 'xy8-146a':["Professor's Letter",2,0], 'xy9-98a':['Delinquent',2,0], 'xy9-107a':['Professor Sycamore',2,0],
 'sm3-18a':['Charmander',2,2], 'sm2-121a':['Choice Band',2,2], 'sm9-152a':['Pokémon Communication',1,1]
};
const card=(id,name)=>({id,name,number:id.split('-')[1],artworkPokemonSetId:id.split('-')[0],setName:'Yellow A Alternate',_bundledYellowA:true});
test('all reviewed Yellow A rows retain one green base and only exact alternate rows',()=>{
 let extra=0;
 for(const [id,[name,n,imgCount]] of Object.entries(checks)){
  const c=card(id,name),rows=cx.getAvailableSetCardVariants(c);assert.equal(rows.length,n,id);
  assert.equal(rows[0].key,'standard');extra+=n-1;
  const images=new Set();
  for(const [i,row] of rows.entries()){
    assert.equal(cx.getSetVariantCategory(c,row.key,row.label,rows),i===0?'base':'alternative',id);
    const scan=manifest[id+':'+row.key];if(scan?.image)images.add(scan.image);
  }
  assert.equal(images.size,imgCount,id);
 }
 assert.equal(extra,18);
 assert.equal(cx.reviewedYellowAAdditionalOptions({...card('sm3-112a','Acerola'),language:'ja'}),null);
 assert.equal(cx.reviewedYellowAAdditionalOptions({...card('sm3-112a','Acerola'),number:'112'}),null);
});
test('market rows quote identified placement, foil and participation products without borrowing missing ones',()=>{
 const specs=reviewedGapPriceRows.filter(r=>Object.hasOwn(checks,r.id)&&r.id!=='sm9-152a');
 const now='2026-12-31T01:28:00Z',feed={},sets={},cards={};
 for(const s of specs){
   sets[s.set]={};if(!s.virtual&&!cards[s.id]&&!specs.some(r=>r.id===s.id&&r.virtual))
      cards[s.id]={name:s.name,number:s.number,setId:s.set,printingQuotes:[],quote:{amount:2,currency:'EUR'}};
   const g=feed[s.group]??={updated:now,products:[],prices:[]};
   if(!g.products.some(p=>p.productId===s.productId))g.products.push({productId:s.productId,groupId:s.group,categoryId:3,name:s.title,extendedData:[{name:'Number',value:s.printed}]});
   if(s.productId!==247302)g.prices.push({productId:s.productId,subTypeName:s.bucket,marketPrice:5});
 }
 const snapshot={cards,sets};
 applyCatalogueGapPrices(snapshot,null,feed,null,now);
 for(const s of specs){
   const r=snapshot.cards[s.id],row=r?.printingQuotes?.find(q=>JSON.stringify(q.printing)===JSON.stringify(s.printing));
   if(s.productId===247302){assert.equal(row,undefined);continue;}
   assert.equal(row?.quote?.productId,s.productId,s.id+' '+s.productId);
 }
});
