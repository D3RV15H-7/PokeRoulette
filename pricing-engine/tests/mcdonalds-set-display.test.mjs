import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync('index.html','utf8');
// CI tests run from the extracted app before publishing repository assets.
const assetPath=path=>existsSync('../'+path)?'../'+path:path;
const fn=name=>{const start=html.indexOf('function '+name+'(');assert(start>=0);return html.slice(start,html.indexOf('\n}',start)+2)};
const extract=name=>html.match(new RegExp('const '+name+' = [^\\n]+;'))[0];
const ctx=vm.createContext({AUDITED_ARTWORK_SET_ALIASES:{},isBurgerKingCollection:()=>false,resolveSetName:set=>set.name,SET_PROMO_LOGO_V120:'promo.png',isBwPromoSetId:()=>false,isRemovedMcDonalds2013Set:s=>['mcd13','2013bw'].includes(s.id),ensureSupplementalPromoSets:sets=>sets});
for(const name of ['PRINTED_ENGLISH_SET_CODES','LOCAL_SET_SYMBOL_IDS','LOCAL_SET_SYMBOL_FILES','LOCAL_SET_SYMBOL_ALIASES','SAMPLE_EREADER_EXTRACTED_SYMBOL','MCDONALDS_CATALOGUE','MCDONALDS_FALLBACK_LOGO'])vm.runInContext(extract(name),ctx);
for(const name of ['unifiedLetterSetCode','printedEnglishSetSymbolSource','localSetSymbolSource','getSetSymbolSources','getMcDonaldsSetInfo','verifiedCatalogueSetIdentity','verifiedCatalogueDisplayName','dedupeVerifiedSetOverview','savedSetCardCount','ensureMcDonaldsSets'])vm.runInContext(fn(name),ctx);
const catalogue=vm.runInContext('MCDONALDS_CATALOGUE',ctx);
const years=[2011,2012,2014,2015,2016,2017,2018,2019,2021,2022,2023,2024,2026];
const counts=[12,12,12,12,12,12,12,12,25,15,15,15,15];
const older={2011:"McDonald's Black & White 2011",2014:"McDonald's XY 2014",2017:"McDonald's Sun & Moon 2017",2021:"McDonald's 25th Anniversary 2021",2022:"McDonald's Match Battle 2022",2023:"McDonald's Match Battle 2023",2024:"McDonald's Dragon Discovery 2024"};
test('all 13 English releases match collection-year names, counts, stable and provider aliases',()=>{
 assert.deepEqual(Array.from(catalogue,s=>Number(s.name.slice(-4))),years);
 assert.deepEqual(Array.from(catalogue,s=>s.cards.length),counts);
 assert.equal(counts.reduce((a,b)=>a+b,0),181);
 for(const set of catalogue){
  const year=Number(set.name.slice(-4));const old=older[year]||set.name;
  for(const id of [set.id,set.dexId])assert.equal(ctx.verifiedCatalogueDisplayName(id,old),set.name);
  assert.equal(ctx.verifiedCatalogueDisplayName('',old),set.name);
 }
 assert.equal(ctx.getMcDonaldsSetInfo('mcd13'),null);assert.equal(ctx.getMcDonaldsSetInfo('mcd25'),null);
 assert.equal(ctx.verifiedCatalogueDisplayName('unknown','Unrelated name'),'Unrelated name');
});
test('EX1 gets original verified set emblem for either spelling',()=>{
 for(const name of ['EX Ruby & Sapphire','EX Ruby and Sapphire','Ruby & Sapphire'])assert.equal(ctx.localSetSymbolSource({id:'ex1',name}),'assets/set-symbols/ruby-sapphire.png');
 assert.equal(ctx.localSetSymbolSource({id:'',name:'EX Ruby & Sapphire'}),'assets/set-symbols/ruby-sapphire.png');
});
test('all three English badges use one crisp vector template and work for both catalogue sources',()=>{
 const manifest=JSON.parse(readFileSync(assetPath('assets/set-symbols/mcdonalds-printed-symbol-sources.json'),'utf8'));
 let frameAndLetters;
 for(const record of manifest){
  const info=ctx.getMcDonaldsSetInfo(record.setId);
  for(const id of [record.setId,info.dexId]){
   const set={id,name:info.name};assert.equal(ctx.unifiedLetterSetCode(set),record.code);assert.equal(ctx.localSetSymbolSource(set),record.displayAsset);
  }
  assert.match(record.source,/tcgplayer-cdn|cardcorpus/);
  const svg=readFileSync(assetPath(record.displayAsset),'utf8');
  assert.match(svg,/width="220" height="128" viewBox="0 0 220 128"/);
  assert.match(svg,/<rect width="220" height="128" rx="18" fill="#000" mask="url\(#cut\)"\/>/);
  const comparable=svg.split('<path d=')[0]+svg.split('<path d=').slice(1,5).join('<path d=');
  if(frameAndLetters)assert.equal(comparable,frameAndLetters);else frameAndLetters=comparable;
  const png=readFileSync(assetPath(record.asset));assert.equal(png.readUInt32BE(16),220);assert.equal(png.readUInt32BE(20),128);
 }
 assert.equal(ctx.localSetSymbolSource({id:'mcd26',name:"McDonald's Collection 2026"}),'assets/set-symbols/mcdonalds-m26-en.svg');
 for(const set of catalogue.filter(s=>Number(s.name.slice(-4))<2023))assert.equal(ctx.unifiedLetterSetCode(set),'');
});
test('overview display retains original source name and ownership counts for old names',()=>{
 const raw={id:'mcd17',name:older[2017],total:12,releaseDate:'2017/11/07'};
 const before=JSON.stringify(raw);
 const [set]=ctx.dedupeVerifiedSetOverview([raw]);
 assert.equal(set.name,"McDonald's Collection 2017");assert.equal(set._sourceDisplayName,raw.name);assert.equal(set.id,raw.id);
 assert.equal(JSON.stringify(raw),before);
 const index={byName:new Map([['mcdonaldssunmoon2017',new Set(['1','2'])],['mcdonaldscollection2017',new Set(['2','3'])]]),byId:new Map()};
 assert.equal(ctx.savedSetCardCount(set,index),3);
 const result=ctx.ensureMcDonaldsSets([raw,{id:'2017sm',name:"McDonald's Collection 2017",total:12},{id:'mcd13',name:"McDonald's Collection 2013",total:12}]);
 assert.equal(result.length,13);assert.equal(result.find(s=>s.id==='mcd17').name,raw.name);
 assert(!result.some(s=>s.id==='mcd13'));
});
