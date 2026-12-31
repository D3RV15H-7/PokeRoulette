import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {reviewedGapPriceRows} from '../pricing-engine/scripts/reviewed-gap-price-rows.mjs';
import {applyCatalogueGapPrices} from '../pricing-engine/scripts/thirtieth-variant-prices.mjs';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const manifest=JSON.parse(readFileSync(new URL('../assets/variant-artwork/manifest.json',import.meta.url),'utf8'));
const specs=reviewedGapPriceRows.filter(r=>r.id==='sm5-153a');
const cx=vm.createContext({isRegularExpansionReverse:()=>false,normaliseNamedPrinting:p=>({type:p.type,foil:'',subtype:'',size:'standard',stamp:p.stamp}),
  namedVariantKey:p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp])),
  getNamedCardVariantDefinitions:()=>{throw Error('Reviewed Lusamine must bypass generic variants');}
});
for(const name of ['reviewedLusaminePlacementOptions','getAvailableSetCardVariants','getSetVariantCategory']){
  const a=html.indexOf('function '+name+'(');assert.ok(a>=0,name);
  vm.runInContext(html.slice(a,html.indexOf('\n}',a)+2),cx);
}
const card={id:'sm5-153a',name:'Lusamine',number:'153a',printedNumber:'153a',artworkPokemonSetId:'sm5',
  setName:'Yellow A Alternate',_bundledYellowA:true,variants:{standard:true,reverseHolo:true,other:true}};
test('four visually distinct placement stamps with base first and no fabricated plain reverse',()=>{
 const rows=cx.getAvailableSetCardVariants(card);
 assert.equal(rows.length,4);assert.equal(rows[0].key,'standard');
 const images=new Set();
 for(const [i,row] of rows.entries()){
   assert.match(row.label, new RegExp(['1st','2nd','3rd','4th'][i]+' Place'));
   assert.equal(cx.getSetVariantCategory(card,row.key,row.label,rows),i===0?'base':'alternative');
   assert.equal(JSON.stringify(row.printing),JSON.stringify(specs[i].printing));
   const art=manifest.byVariant[card.id+':'+row.key];assert.ok(art?.image);images.add(art.image);
 }
 assert.equal(images.size,4);
 assert.equal(cx.reviewedLusaminePlacementOptions({...card,id:'sm5-153',number:'153'}),null);
});
test('daily pricing keeps all four exact ranked TCGplayer products',()=>{
 const now='2026-12-31T01:20:00Z', amounts=[35.87,11.39,6.84,5.47];
 const feed={1539:{updated:now,products:specs.map(s=>({productId:s.productId,groupId:s.group,categoryId:3,name:s.title,extendedData:[{name:'Number',value:s.printed}]})),prices:specs.map((s,i)=>({productId:s.productId,subTypeName:s.bucket,marketPrice:amounts[i]}))}};
 const snapshot={cards:{},sets:{sm5:{}}};
 applyCatalogueGapPrices(snapshot,null,feed,null,now);
 const r=snapshot.cards[card.id];assert.equal(r?.quote?.productId,198228);
 assert.equal(r.printingQuotes.length,4);
 assert.deepEqual(r.printingQuotes.map(r=>r.quote.productId),[198228,198229,198230,198231]);
 assert.deepEqual(r.printingQuotes.map(r=>r.quote.amount),amounts);
});
