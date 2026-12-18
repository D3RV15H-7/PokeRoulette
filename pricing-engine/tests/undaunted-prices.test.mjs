import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';
import {applyUndauntedPrices} from '../scripts/undaunted-prices.mjs';

const source=readFileSync(new URL('../scripts/undaunted-prices.mjs',import.meta.url),'utf8');
const roster=JSON.parse('['+source.split('const cards = [\n')[1].split('];')[0].trim().replace(/,\s*$/,'')+']');
const extras=JSON.parse(source.match(/^const extras=(.+);$/m)[1]);
const now='2026-12-18T14:00:00Z';
const cases=Object.fromEntries(roster.map(([number,name])=>['hgss3-'+number,{setId:'hgss3',number,name}]));
function evidence(){
 const catalogue=new Map(),guide=new Map(),feeds={1403:{updated:now,products:[],prices:[]}};
 const cm=(id,name)=>{
  catalogue.set(id,{idProduct:id,idExpansion:1568,name});
  guide.set(id,{idProduct:id,trend:5,avg7:6,avg30:7,'trend-holo':8,'avg7-holo':9,'avg30-holo':10});
 };
 const tcg=(group,productId,name,value,buckets)=>{
  const f=feeds[group]??={updated:now,products:[],prices:[]};
  f.products.push({productId,categoryId:3,groupId:group,name,extendedData:[{name:'Number',value}]});
  for(const subTypeName of buckets)f.prices.push({productId,subTypeName,marketPrice:20});
 };
 for(const [,,cmId,cmName,tId,tName,number] of roster){
  cm(cmId,cmName);tcg(1403,tId,tName,number,['Normal','Holofoil','Reverse Holofoil']);
 }
 for(const [,,,group,id,title,number,bucket,,cmId,cmName] of Object.values(extras).flat()){
  if(cmId)cm(cmId,cmName);
  if(id)tcg(group,id,title,number,[bucket]);
 }
 return [feeds,{updated:now,catalogue,guide}];
}
test('all 91 base, 80 Reverse and ten confirmed UK extras are priced independently',()=>{
 const snapshot={generatedAt:now,cards:structuredClone(cases)},[feeds,cm]=evidence();
 cm.guide.set(279258,{idProduct:279258,trend:0.02,avg7:4.48,avg30:7.58,avg1:4,low:1,
  'trend-holo':9.16,'avg7-holo':8.68,'avg30-holo':8.49,'low-holo':2});
 assert.deepEqual(applyUndauntedPrices(snapshot,null,feeds,cm),{undauntedBasePrices:91,undauntedReverses:80,undauntedExtras:10});
 const card=n=>snapshot.cards['hgss3-'+n];
 assert.deepEqual([87,88,89,90].map(n=>card(n).quote.productId),[279340,279341,279342,279343]);
 for(const n of [81,82,83,84,85,86,87,88,89,90,'THREE'])assert.equal(card(n).printingQuotes.length,1);
 assert.equal(card(17).quote.productId,279270);
 assert.equal(card(17).printingQuotes[1].quote.fieldSuffix,'-holo');
 assert.equal(card(17).printingQuotes[2].quote.productId,882914);
 assert.equal(card(76).printingQuotes[1].quote.productId,279329);
 assert.equal(card(5).quote.productId,279258);
 assert.equal(card(5).quote.amount,4.48);
 assert.equal(card(5).quote.source,'Cardmarket 7-day avg');
 assert.deepEqual(card(10).printingQuotes.map(r=>r.quote.productId),[90145,279263,125044,125045]);
 assert.equal(card(86).quote.productId,279339);
});
test('wrong card number and marketplace half cannot leak prices',()=>{
 const snapshot={generatedAt:now,cards:structuredClone(cases)},[feeds,cm]=evidence();
 snapshot.cards['hgss3-89'].number='90';
 cm.catalogue.get(279343).idExpansion=1;
 applyUndauntedPrices(snapshot,null,feeds,cm);
 assert.equal(snapshot.cards['hgss3-89'].printingQuotes,undefined);
 assert.equal(snapshot.cards['hgss3-90'].quote.productId,88637);
});
test('UI, artwork and exact quotes agree; ownership follows exact printings only',()=>{
 const html=readFileSync('index.html','utf8');
 const begin=html.indexOf('const UNDAUNTED_NAMES='),end=html.indexOf('function reviewedLegendsAwakenedNumber',begin);
 const norm=p=>({type:p.type,foil:p.foil||'',subtype:p.subtype||'',size:'standard',stamp:p.stamp||[]});
 const key=p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp]));
 const ctx=vm.createContext({normaliseNamedPrinting:norm,namedVariantKey:key,decodeNamedVariantKey:s=>{
  if(!s.startsWith('v141:'))return null;
  const [type,foil,subtype,size,stamp]=JSON.parse(decodeURIComponent(s.slice(5)));return {type,foil,subtype,size,stamp};
 }});
 vm.runInContext(html.slice(begin,end),ctx);
 const manifest=JSON.parse(readFileSync('../assets/variant-artwork/manifest.json','utf8')).byVariant;
 const snapshot={generatedAt:now,cards:structuredClone(cases)};
 applyUndauntedPrices(snapshot,null,...evidence());
 let total=0,altArts=0;
 for(const [id,card] of Object.entries(snapshot.cards)){
  const opts=ctx.getReviewedUndauntedOptions({id,...card});
  assert.ok(opts,id);total+=opts.length;
  assert.deepEqual(opts.map(o=>key(o.printing)).join(';'),card.printingQuotes.map(r=>key(r.printing)).join(';'),id);
  for(const v of opts.slice(1))if(manifest[id+':'+v.key])altArts++;
  assert.equal(manifest[id+':reverseHolo'],undefined);
 }
 assert.equal(total,181);assert.equal(altArts,10);
 assert.equal(new Set([87,88,89,90].map(n=>manifest['hgss3-'+n+':standard'].image)).size,4);
 const card={id:'hgss3-17',...cases['hgss3-17']};
 const old=key(norm({type:'holo',stamp:['pre-release']}));
 assert.equal(ctx.getUndauntedOwnershipAlias(card,old),ctx.getReviewedUndauntedOptions(card)[2].key);
 assert.equal(ctx.getReviewedUndauntedOptions({...card,language:'ja'}),null);
 assert.equal(ctx.getReviewedUndauntedOptions({...card,number:'18'}),null);
});
