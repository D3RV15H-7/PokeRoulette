import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';
import {applyUnleashedPrices} from '../scripts/unleashed-prices.mjs';

const source=readFileSync(new URL('../scripts/unleashed-prices.mjs',import.meta.url),'utf8');
const roster=JSON.parse('['+source.split('const cards = [\n')[1].split('];')[0].trim().replace(/,\s*$/,'')+']');
const extras=JSON.parse(source.match(/^const extras=(.+);$/m)[1]);
const now='2026-12-18T14:00:00Z';
const cases=Object.fromEntries(roster.map(([number,name])=>['hgss2-'+number,{setId:'hgss2',number,name}]));
function evidence(){
 const catalogue=new Map(),guide=new Map(),feeds={1399:{updated:now,products:[],prices:[]}};
 const cm=(id,name)=>{
  catalogue.set(id,{idProduct:id,idExpansion:1567,name});
  guide.set(id,{idProduct:id,trend:5,avg7:6,avg30:7,'trend-holo':8,'avg7-holo':9,'avg30-holo':10});
 };
 const tcg=(group,productId,name,value,buckets)=>{
  const f=feeds[group]??={updated:now,products:[],prices:[]};
  f.products.push({productId,categoryId:3,groupId:group,name,extendedData:[{name:'Number',value}]});
  for(const subTypeName of buckets)f.prices.push({productId,subTypeName,marketPrice:20});
 };
 for(const [,,cmId,cmName,tId,tName,number] of roster){
  cm(cmId,cmName);tcg(1399,tId,tName,number,['Normal','Holofoil','Reverse Holofoil']);
 }
 for(const [,,,group,id,title,number,bucket,,cmId,cmName] of Object.values(extras).flat()){
  if(cmId)cm(cmId,cmName);
  if(id)tcg(group,id,title,number,[bucket]);
 }
 return [feeds,{updated:now,catalogue,guide}];
}
test('all 96 base, 83 Reverse and nine confirmed UK extras are priced independently',()=>{
 const snapshot={generatedAt:now,cards:structuredClone(cases)},[feeds,cm]=evidence();
 cm.guide.set(371565,{idProduct:371565,trend:50.91,avg7:5.59,avg30:10.48,avg1:2,low:1});
 assert.deepEqual(applyUnleashedPrices(snapshot,null,feeds,cm),{unleashedBasePrices:96,unleashedReverses:83,unleashedExtras:9});
 const card=n=>snapshot.cards['hgss2-'+n];
 assert.deepEqual([90,91,92,93,94,95].map(n=>card(n).quote.productId),[279246,279247,279248,279249,279250,279251]);
 for(const n of [84,85,86,87,88,89,90,91,92,93,94,95,'TWO'])assert.equal(card(n).printingQuotes.length,1);
 assert.equal(card(5).quote.productId,87517);
 assert.equal(card(5).printingQuotes[2].quote.productId,125048);
 assert.equal(card(13).printingQuotes[2].quote.productId,882913);
 assert.equal(card(24).printingQuotes[3].quote.source,'Cardmarket 7-day avg');
 assert.equal(card(24).printingQuotes[3].quote.amount,5.59);
});
test('wrong card number and marketplace half cannot leak prices',()=>{
 const snapshot={generatedAt:now,cards:structuredClone(cases)},[feeds,cm]=evidence();
 snapshot.cards['hgss2-90'].number='91';
 cm.catalogue.get(279247).idExpansion=1;
 applyUnleashedPrices(snapshot,null,feeds,cm);
 assert.equal(snapshot.cards['hgss2-90'].printingQuotes,undefined);
 assert.equal(snapshot.cards['hgss2-91'].quote.productId,85276);
});
test('UI, artwork and exact quotes agree; ownership follows exact printings only',()=>{
 const html=readFileSync('index.html','utf8');
 const begin=html.indexOf('const UNLEASHED_NAMES='),end=html.indexOf('function reviewedLegendsAwakenedNumber',begin);
 const norm=p=>({type:p.type,foil:p.foil||'',subtype:p.subtype||'',size:'standard',stamp:p.stamp||[]});
 const key=p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp]));
 const ctx=vm.createContext({normaliseNamedPrinting:norm,namedVariantKey:key,decodeNamedVariantKey:s=>{
  if(!s.startsWith('v141:'))return null;
  const [type,foil,subtype,size,stamp]=JSON.parse(decodeURIComponent(s.slice(5)));return {type,foil,subtype,size,stamp};
 }});
 vm.runInContext(html.slice(begin,end),ctx);
 const manifest=JSON.parse(readFileSync('../assets/variant-artwork/manifest.json','utf8')).byVariant;
 const snapshot={generatedAt:now,cards:structuredClone(cases)};
 applyUnleashedPrices(snapshot,null,...evidence());
 let total=0,altArts=0;
 for(const [id,card] of Object.entries(snapshot.cards)){
  const opts=ctx.getReviewedUnleashedOptions({id,...card});
  assert.ok(opts,id);total+=opts.length;
  assert.deepEqual(opts.map(o=>key(o.printing)).join(';'),card.printingQuotes.map(r=>key(r.printing)).join(';'),id);
  for(const v of opts.slice(1))if(manifest[id+':'+v.key])altArts++;
  assert.equal(manifest[id+':reverseHolo'],undefined);
 }
 assert.equal(total,188);assert.equal(altArts,8);
 assert.equal(new Set([90,91,92,93,94,95].map(n=>manifest['hgss2-'+n+':standard'].image)).size,6);
 const card={id:'hgss2-13',...cases['hgss2-13']};
 const old=key(norm({type:'holo',stamp:['pre-release']}));
 assert.equal(ctx.getUnleashedOwnershipAlias(card,old),ctx.getReviewedUnleashedOptions(card)[2].key);
 assert.equal(ctx.getReviewedUnleashedOptions({...card,language:'ja'}),null);
 assert.equal(ctx.getReviewedUnleashedOptions({...card,number:'14'}),null);
});
