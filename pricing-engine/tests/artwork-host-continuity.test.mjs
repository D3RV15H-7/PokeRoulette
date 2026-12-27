import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
const require=createRequire(import.meta.url);
const path='../assets/variant-artwork/cardcorpus-artwork.js';
const art=require(existsSync(new URL(path,import.meta.url))?path:'../'+path);
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const section=html.slice(html.indexOf('const REVIEWED_INDEPENDENT_BASE_ARTWORK ='),html.indexOf('function getCardArtworkSources(card)'));
const normalizeName=html.slice(html.indexOf('function normalizePokemonCardName(name)'),html.indexOf('function escapeRegex(str)'));
let active=[];
const ctx=vm.createContext({URL,window:{cardCorpusArtwork:art},getNamedCardVariantDefinitions:()=>active,decodeNamedVariantKey:()=>null});
const retired=html.slice(html.indexOf('function isRetiredCardArtworkSource('),html.indexOf('function canonicalTcgArtworkUrl('));
vm.runInContext(retired+normalizeName+section+';this.rows=REVIEWED_INDEPENDENT_BASE_ARTWORK;',ctx);
const lookup=ctx.reviewedIndependentBaseArtwork;
const url=row=>'https://img.cardcorpus.com/s1/480/'+row[5]+'.avif';
const option=([type,foil,subtype,stamp])=>({key:'standard',printing:{type,foil,subtype,stamp,size:'standard'}});
function fixture(row,prefix=row[0][0]){return {id:prefix+'-'+row[2],setId:prefix,name:row[3],number:row[2]};}
test('all 403 reviewed fallback records match exact source identities and base printing signatures',()=>{
 assert.equal(ctx.rows.length,403);
 for(const row of ctx.rows){
  for(const prefix of row[0]){
   const card=fixture(row,prefix);
   for(const signature of row[4])assert.equal(lookup(card,[option(signature)]),url(row),card.id);
   assert.equal(lookup({...card,name:'Wrong card'},[option(row[4][0])]),'');
   assert.equal(lookup({...card,setId:'wrong-set'},[option(row[4][0])]),'');
   assert.equal(lookup({...card,number:'99999'},[option(row[4][0])]),'');
   assert.equal(lookup({...card,language:'ja'},[option(row[4][0])]),'');
   assert.equal(lookup(card,[option(['holo','','',['staff']])]),'');
   assert.equal(lookup(card,[{...option(row[4][0]),printing:{...option(row[4][0]).printing,size:'jumbo'}}]),'');
  }
 }
});
test('exact independent base path works while finish evidence is loading, but not when it contradicts known printing',()=>{
 const row=ctx.rows.find(r=>r[0].includes('ecard2')&&r[2]==='H1');
 const card={...fixture(row,'ecard2'),id:'ecard2-H01',number:'H01',images:{small:row[7]}};
 const unknown=[{key:'standard',label:'Standard',printing:null}];
 assert.equal(lookup(card,unknown),url(row));
 assert.equal(lookup({...card,images:{small:'https://images.pokemontcg.io/ecard2/H2.png'}},unknown),'');
 assert.equal(lookup({...card,baseFinish:'normal'},unknown),'');
 assert.equal(lookup({...card,variants_detailed:[{type:'normal'}]},unknown),'');
 assert.equal(lookup(card,[option(['normal','','',[]])]),'');
 assert.equal(lookup(card,[...unknown,{key:'alt',label:'Holo'}]),'');
});
test('merged gallery parent and Yellow A virtual set do not permit unrelated source identities',()=>{
 const gallery=ctx.rows.find(r=>r[0].includes('swsh12pt5gg')&&r[2]==='GG1');
 assert.ok(gallery);
 assert.equal(lookup({...fixture(gallery,'swsh12pt5gg'),id:'swsh12pt5gg-GG01',number:'GG01',setId:'swsh12.5'},[option(gallery[4][0])]),url(gallery));
 assert.equal(lookup({...fixture(gallery,'swsh12pt5gg'),id:'swsh12pt5-GG01',number:'GG01',setId:'swsh12.5'},[option(gallery[4][0])]),'');
 const yellow=ctx.rows.find(r=>r[0].includes('xy4')&&r[2]==='24A'&&r[0].includes('xya'));
 assert.ok(yellow);
 assert.equal(lookup({...fixture(yellow,'xy4'),setId:'yellow-a-alternate'},[option(yellow[4][0])]),url(yellow));
 assert.equal(lookup({...fixture(yellow,'xy4'),id:'xy3-24a',setId:'yellow-a-alternate'},[option(yellow[4][0])]),'');
});
test('a reviewed non-Staff prerelease never resolves a different number, staff stamp or wrong printed denominator',()=>{
 const row=ctx.rows.find(r=>r[0].includes('xyp')&&r[2]==='XY39');
 assert.equal(lookup(fixture(row,'xyp'),[option(['holo','','',['pre-release']])]),url(row));
 assert.equal(lookup(fixture(row,'xyp'),[option(['holo','','',['staff-pre-release']])]),'');
 const league=ctx.rows.find(r=>r[0].includes('sm10')&&r[2]==='182A');
 assert.equal(lookup({...fixture(league,'sm10'),number:'182a/214'},[option(league[4][0])]),url(league));
 assert.equal(lookup({...fixture(league,'sm10'),number:'182a/145'},[option(league[4][0])]),'');
});
test('independent routes lead when only retired cached images remain; established independent artwork stays first',()=>{
 const row=ctx.rows.find(r=>r[0].includes('ecard2')&&r[2]==='H1');
 active=[option(row[4][0])];const card=fixture(row,'ecard2');
 const legacy={small:['https://images.pokemontcg.io/ecard2/H1.png'],large:['https://images.pokemontcg.io/ecard2/H1_hires.png']};
 const independent={small:['assets/exact-front.png',...legacy.small],large:['assets/exact-front.png',...legacy.large]};
 assert.equal(ctx.appendReviewedIndependentBaseArtwork(card,legacy).small[0],url(row));
 assert.equal(ctx.appendReviewedIndependentBaseArtwork(card,independent).small[0],'assets/exact-front.png');
 assert.ok(ctx.appendReviewedIndependentBaseArtwork(card,independent).large.includes(url(row)));
 assert.ok(!ctx.appendReviewedIndependentBaseArtwork(card,independent).large.some(ctx.isRetiredCardArtworkSource));
 assert.deepEqual(Object.keys(card),['id','setId','name','number']);
});
test('primary chooser does not substitute the reviewed base for a named different printing and both logo fallbacks are local',()=>{
 const row=ctx.rows.find(r=>r[0].includes('bwp')&&r[2]==='BW4');
 assert.ok(row);
 const base=option(row[4][0]), different={...option(['holo','','',['staff']]),primary:true,key:'another'};
 assert.equal(lookup(fixture(row,'bwp'),[base,different]),'');
 assert.match(html,/appendReviewedIndependentBaseArtwork\(card,getUnalignedCardArtworkSources\(card\)\)/);
 for(const y of ['2022','2023'])assert.ok(html.includes('assets/set-symbols/mcdonald-s-collection-'+y+'.png'));
});

test('the numbered registry uses independent catalogue faces, with no retired runtime URLs',()=>{
 const catalogue=JSON.parse(readFileSync(new URL('../data/independent-catalogue-v1.json',import.meta.url),'utf8'));
 const rows=JSON.parse(html.match(/const REGISTERED_CARD_FRONTS = (\{.*?\});/)[1]);
 const known=new Set(Object.values(catalogue.cardsBySet).flatMap(cards=>cards.flatMap(c=>Object.values(c.images||{}))).map(url=>url.match(/\/([a-f0-9]{32})\.avif$/)?.[1]).filter(Boolean));
 let compact=0;
 for(const [key,value] of Object.entries(rows)){
  if(typeof value==='string'){assert.ok(known.has(value),key);compact++;}
  else assert.ok(value.every(url=>url&&!ctx.isRetiredCardArtworkSource(url)),key);
 }
 assert.equal(Object.keys(rows).length,20631);
 assert.equal(compact,19777);
 assert.doesNotMatch(html,/https?:\x2f\x2f(?:images|api)\.pokemontcg\.io/i);
 assert.ok(ctx.isRetiredCardArtworkSource('https://images.pokemontcg.io/base1/4_hires.png'));
 assert.ok(ctx.isRetiredCardArtworkSource('https://api.pokemontcg.io/v2/cards'));
 assert.equal(ctx.isRetiredCardArtworkSource('https://img.cardcorpus.com/s1/480/front.avif'),false);
 const staff=catalogue.cardsBySet.sm9.find(c=>c.id==='sm9-152a');
 assert.deepEqual(staff.images,{});
 assert.equal(staff.artworkUnavailable,true);
 assert.ok(!Object.hasOwn(rows,'sm9:152a:pokmoncommunication'));
});
