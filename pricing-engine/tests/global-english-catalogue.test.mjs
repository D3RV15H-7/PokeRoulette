import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {applyCatalogueGapPrices} from '../scripts/thirtieth-variant-prices.mjs';
import {reviewedGapPriceRows} from '../scripts/reviewed-gap-price-rows.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(n){const i=html.indexOf('function '+n+'(');assert.ok(i>=0,n);return html.slice(i,html.indexOf('\n}',i)+2);}
const c=vm.createContext({reviewedJungleVariantNumber:()=>'',isReviewedFossilAerodactyl:()=>false,isReviewedIvyPikachu:()=>false,getReviewedWizardsMovieNumber:()=>'',isExcludedReviewedVariantPrinting:()=>false,isWStampPrinting:()=>false});
vm.runInContext(html.match(/^const GLOBAL_ENGLISH_PRINTINGS = .*;$/m)[0]+'\n'+html.match(/^const GLOBAL_ENGLISH_PRINTING_INDEX = .*;$/m)[0],c);
for(const n of ['normaliseVariantToken','isMissingExpansionSymbolPrinting','isExcludedCardPrinting','normaliseNamedPrinting','namedVariantKey','decodeNamedVariantKey','variantDisplayName','namedPrintingLabel','globalEnglishPrintingRows','isGlobalEnglishPrinting','mergeGlobalEnglishPrintings'])vm.runInContext(extract(n),c);
const rows=vm.runInContext('GLOBAL_ENGLISH_PRINTINGS',c);
const base={key:'standard',label:'Standard',printing:{type:'normal',foil:'',subtype:'',size:'standard',stamp:[]}};
test('worldwide reviewed English cards have stable unique printing keys, preserve base, reject other numbered identities',()=>{
 assert.ok(rows.length>=90);
 for(const [setId,number,name,prints] of rows){
  const card={id:setId+'-'+number,setId,number,name};
  const variants=c.mergeGlobalEnglishPrintings(card,[base]);
  assert.equal(variants.length,1+prints.length,card.id);
  assert.equal(variants[0],base);
  assert.equal(new Set(variants.map(o=>o.key)).size,variants.length);
  assert.equal(c.globalEnglishPrintingRows({...card,language:'ja'}).length,0);
  assert.equal(c.globalEnglishPrintingRows({...card,name:'Not the same card'}).length,0);
  assert.equal(c.globalEnglishPrintingRows({...card,setId:'wrong'}).length,0);
 }
});
test('only the English Sydney Gold Tail, not the Chinese Jungle or other translated tail cards',()=>{
 for(const [n,name] of [[1,'Pikachu'],[4,'Pikachu'],[25,'Flying Pikachu'],[26,'Pikachu'],[27,'Pikachu'],[28,'Surfing Pikachu']])
   assert.ok(!c.globalEnglishPrintingRows({id:'basep-'+n,number:String(n),name}).some(([p])=>p.stamp.includes('pikachu-tail')));
 assert.ok(c.globalEnglishPrintingRows({id:'basep-24',number:'24',name:"___________'s Pikachu"}).some(([p])=>p.type==='normal'&&p.stamp.includes('pikachu-tail')));
 assert.equal(c.globalEnglishPrintingRows({id:'base2-60',number:'60',name:'Pikachu'}).length,0);
});
test('new English source-backed overseas stamps supplement a reviewed set without duplicate or non-English keys',()=>{
 const card={id:'test-1',number:'1',name:'Test',baseFinish:'normal',_namedVariantDetails:[
   {type:'holo',stamp:['eb-games']},{type:'holo',stamp:['eb-games']},
   {type:'holo',stamp:['great-ball-league'],languages:['de']},
   {type:'holo',stamp:['gamestop','staff']}]};
 const v=c.mergeGlobalEnglishPrintings(card,[base]);assert.equal(v.length,2);assert.equal(v[1].printing.stamp[0],'eb-games');
});
test('MEP131 virtual price uses its exact English Normal market listing, not another Pikachu',()=>{
 const s={sets:{mep:{name:'MEP Black Star Promos'}},cards:{}};
 const now='2026-12-29T21:00:00Z',spec=reviewedGapPriceRows.find(r=>r.id==='mep-131');
 assert.equal(spec.printing.type,'normal');assert.equal(spec.bucket,'Normal');
 const f={updated:now,catalogue:new Map([[917602,{idProduct:917602,idExpansion:6232,name:spec.cm[2]}]]),guide:new Map([[917602,{idProduct:917602,trend:196.09,avg7:203.45,avg30:225.23,low:180}]])};
 applyCatalogueGapPrices(s,null,{},f,now);
 assert.equal(s.cards['mep-131'].quote.productId,917602);assert.equal(s.cards['mep-131'].baseFinish,'normal');
 const wrong={sets:s.sets,cards:{}};f.catalogue.get(917602).name='Pikachu';applyCatalogueGapPrices(wrong,null,{},f,now);assert.equal(wrong.cards['mep-131'],undefined);
});
