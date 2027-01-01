import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import vm from 'node:vm';
const folder=existsSync('assets/variant-artwork/bulk-reverse-artwork.json')?'assets/variant-artwork/':'../assets/variant-artwork/';
const json=f=>JSON.parse(readFileSync(folder+f,'utf8'));
const bulk=json('bulk-reverse-artwork.json').byVariant, existing=json('manifest.json').byVariant;
const source=readFileSync(folder+'zoom-variant-artwork.js','utf8');
const corpus=createRequire(import.meta.url)(resolve(folder,'cardcorpus-artwork.js'));
const begin=source.indexOf('function bulkReviewedReverseArtwork('),end=source.indexOf('\n  }',begin)+4;
function context(category='reverse'){
 const ctx=vm.createContext({cardCorpus:corpus,approvedImageUrl:v=>v,getSetVariantCategory:()=>category,getSetVariantDisplayLabel:(_c,o)=>o.label});
 vm.runInContext(source.slice(begin,end),ctx);return ctx;
}
test('bulk reverse index has one dedicated documented CardCorpus image per exact numbered printing',()=>{
 const entries=Object.entries(bulk);
 assert.ok(entries.length>=1835);
 const seen=new Set();
 const ctx=context();
 for(const [key,row] of entries){
  assert.equal(key,row.cardId+':'+row.variantKey);
  assert.ok(row.reviewedReverseBatch&&!row.manualUpload);
  assert.match(row.image,/^https:\/\/img\.cardcorpus\.com\/s1\/480\/[a-f0-9]{32}\.avif$/);
  assert.match(row.reference,/^https:\/\/pennysleeve\.app\/sets\/english\//);
  assert.ok(row.sourceCard&&row.sourceVariant&&row.sourceSet&&row.number&&row.name,key);
  assert.notEqual(row.variantKey,'standard');
  assert.ok(!seen.has(row.image),key);seen.add(row.image);
  const card={id:row.cardId,name:row.name,number:row.number,language:'en'};
  const option={key:row.variantKey,label:'Reverse'};
  assert.equal(ctx.bulkReviewedReverseArtwork(bulk,card,option,[{key:'standard'},option]),row.image,key);
  assert.equal(ctx.bulkReviewedReverseArtwork(bulk,{...card,name:'Wrong card'},option,[option]),'',key);
  assert.equal(ctx.bulkReviewedReverseArtwork(bulk,{...card,number:'9999'},option,[option]),'',key);
  assert.equal(ctx.bulkReviewedReverseArtwork(bulk,{...card,language:'ja'},option,[option]),'',key);
 }
 assert.ok(!Object.values(bulk).some(r=>r.image.includes('d85e8a5d9648fc5ab97ec4ec9f058183')));
});
test('base and alternate rows, or mismatched exact keys, never inherit bulk reverse images',()=>{
 const row=Object.values(bulk)[0],card={id:row.cardId,name:row.name,number:row.number};
 const option={key:row.variantKey,label:'Reverse'};
 for(const cat of ['base','alternative'])assert.equal(context(cat).bulkReviewedReverseArtwork(bulk,card,option,[option]),'');
 assert.equal(context().bulkReviewedReverseArtwork(bulk,card,{key:'standard',label:'Standard'},[option]),'');
 assert.equal(context().bulkReviewedReverseArtwork(bulk,{...card,id:'wrong-'+row.number},option,[option]),'');
 const altId='alias-'+row.number;
 const conflict={[row.cardId+':'+row.variantKey]:row,[altId+':'+row.variantKey]:{...row,cardId:altId,image:'https://img.cardcorpus.com/s1/480/'+ '1'.repeat(32)+'.avif'}};
 assert.equal(context().bulkReviewedReverseArtwork(conflict,{...card,_tcgDexDetailId:altId},option,[option]),'');
});
test('owner and existing curated artwork always win over bulk routes',()=>{
 assert.ok(source.includes('Object.assign(Object.create(null),bulk,existing)'));
 assert.ok(source.indexOf('const uploaded = ownerUploadedArtwork(manifest,card,key)')<source.indexOf('const bulkReverse=bulkReviewedReverseArtwork'));
 assert.ok(source.indexOf('if (verified) return verified;')<source.indexOf('const bulkReverse=bulkReviewedReverseArtwork'));
 // The isolated index never modifies the existing curated collection.
 for(const [k,v] of Object.entries(existing)){
  const merged=Object.assign(Object.create(null),bulk,existing);
  // Check representative single mapping without repeatedly creating merged map in loop.
  assert.equal(merged[k],v);break;
 }
});

test('every reviewed reverse resolves against the actual independent catalogue, including historical ID/name aliases',()=>{
 const data=JSON.parse(readFileSync('data/independent-catalogue-v1.json','utf8'));
 const actual=Object.values(data.cardsBySet).flat().map(c=>({...c,_tcgDexDetailId:c.tcgdexId}));
 const byId=new Map(actual.map(c=>[c.id,c]));
 const bySource=new Map(actual.flatMap(c=>[[c.id,c],...(c.tcgdexId?[[c.tcgdexId,c]]:[])]));
 const ctx=context();
 ctx.independentCatalogue={cardsById:byId};
 for(const row of Object.values(bulk)){
  const card=bySource.get(row.cardId);
  assert.ok(card,row.cardId);
  const option={key:row.variantKey,label:'Reverse'};
  assert.equal(ctx.bulkReviewedReverseArtwork(bulk,card,option,[option]),row.image,row.cardId);
  // The older collection ID still resolves even when the flattened card omits the provider field.
  assert.equal(ctx.bulkReviewedReverseArtwork(bulk,{...card,_tcgDexDetailId:undefined},option,[option]),row.image,row.cardId);
  assert.equal(ctx.bulkReviewedReverseArtwork(bulk,{...card,name:'Wrong card'},option,[option]),'',row.cardId);
 }
});

test('XY uses the original graphical expansion symbol and display title regardless of provider title',()=>{
 const html=readFileSync('index.html','utf8');
 const ctx=vm.createContext({AUDITED_ARTWORK_SET_ALIASES:{},isBurgerKingCollection:()=>false,resolveSetName:set=>set.name,getMcDonaldsSetInfo:()=>null});
 for(const name of ['LOCAL_SET_SYMBOL_FILES','LOCAL_SET_SYMBOL_ALIASES','LOCAL_SET_SYMBOL_IDS','PRINTED_ENGLISH_SET_CODES']){
  const start=html.indexOf('const '+name+' = ');
  vm.runInContext(html.slice(start,html.indexOf(';',start)+1),ctx);
 }
 for(const name of ['verifiedCatalogueSetIdentity','verifiedCatalogueDisplayName','unifiedLetterSetCode','printedEnglishSetSymbolSource','localSetSymbolSource']){
  const start=html.indexOf('function '+name+'('); 
  vm.runInContext(html.slice(start,html.indexOf('\n}',start)+2),ctx);
 }
 for(const title of ['XY','XY Base','XY Base Set']){
  assert.equal(ctx.verifiedCatalogueDisplayName('xy1',title),'XY');
  assert.equal(ctx.localSetSymbolSource({id:'xy1',name:title}),'assets/set-symbols/xy.png');
 }
 assert.equal(ctx.verifiedCatalogueDisplayName('xy2','Flashfire'),'Flashfire');
 assert.notEqual(ctx.localSetSymbolSource({id:'xy2',name:'Flashfire'}),'assets/set-symbols/xy.png');
 assert.ok(html.includes("sourceSet.id==='xy1'?{...sourceSet,name:'XY'}:sourceSet"));
});
