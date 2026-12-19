import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';
import {applyDarkExplorersPrices} from '../scripts/dark-explorers-prices.mjs';

const src=readFileSync(new URL('../scripts/dark-explorers-prices.mjs',import.meta.url),'utf8');
const roster=JSON.parse('['+src.split('const cards = [\n')[1].split('];')[0].trim()+']');
const extras=JSON.parse(src.match(/^const extras=(.+);$/m)[1]);
const now='2026-12-18T17:00:00Z';
const make=()=>{
 const cards=Object.fromEntries(roster.map(([number,name])=>['bw5-'+number,{setId:'bw5',number:String(number),name}]));
 const catalogue=new Map(),guide=new Map(),feeds={};
 const cm=(id,name)=>{
  catalogue.set(id,{idProduct:id,idExpansion:1575,name});
  guide.set(id,{idProduct:id,trend:5,avg1:5,avg7:6,avg30:7,'trend-holo':8,'avg7-holo':9,'avg30-holo':10});
 };
 const tcg=(group,productId,name,value,buckets)=>{
  const f=feeds[group]??={updated:now,products:[],prices:[]};
  f.products.push({productId,categoryId:3,groupId:group,name,extendedData:[{name:'Number',value}]});
  for(const subTypeName of buckets)f.prices.push({productId,subTypeName,marketPrice:20});
 };
 for(const [,,cid,ct,tid,tt,num] of roster){cm(cid,ct);tcg(1386,tid,tt,num,['Normal','Holofoil','Reverse Holofoil']);}
 for(const [,,,group,id,title,num,bucket,,cid,ct] of Object.values(extras).flat()){
  if(cid)cm(cid,ct);
  if(id)tcg(group,id,title,num,[bucket]);
 }
 return [{generatedAt:now,cards},feeds,{updated:now,catalogue,guide}];
};

const at=(snapshot,n)=>snapshot.cards['bw5-'+n];
const products=(snapshot,n)=>at(snapshot,n).printingQuotes.map(r=>r.quote?.productId??null);
test('Dark Explorers verifies all numbered printings and keeps source buckets distinct',()=>{
 const [s,f,d]=make();
 Object.assign(d.guide.get(280340),{'trend-holo':0.02,'low-holo':4,'avg7-holo':34.56,'avg30-holo':31,'avg1-holo':32});
 assert.deepEqual(applyDarkExplorersPrices(s,null,f,d),{darkExplorersPrices:111,darkExplorersReverses:96,darkExplorersExtras:17,darkExplorersExtrasUnpriced:2});
 assert.deepEqual(products(s,63),[280391,null]);
 assert.deepEqual(products(s,107),[280435]);
 assert.deepEqual(products(s,96),[280424,280424]);
 assert.deepEqual(products(s,60),[280388,280388]);
 assert.deepEqual(products(s,61),[280389,280389]);
 assert.deepEqual(products(s,4),[280332,280332,450328,450333,450338,450343]);
 assert.deepEqual(products(s,25),[280353,280353,449318]);
 assert.deepEqual(products(s,66),[280394,280394,217632,220179]);
 assert.equal(at(s,12).printingQuotes[1].quote.field,'avg7');
});
test('price resolution rejects variant cross-matches and stale or invalid booster quotes',()=>{
 const [s,f,d]=make();
 const base=f[1386].products.find(p=>p.productId===84709);
 base.extendedData[0].value='63/108';
 d.guide.delete(280435);
 const vaporeon=d.catalogue.get(449318);vaporeon.idExpansion=123;
 const altered=f[1539].products.find(p=>p.productId===212988);altered.name+=' [Staff]';
 d.guide.delete(450328);
 applyDarkExplorersPrices(s,null,f,d);
 assert.deepEqual(products(s,63),[280391,null]);
 assert.deepEqual(products(s,107),[null]);
 assert.deepEqual(products(s,25),[280353,280353,null]);
 assert.equal(products(s,4)[2],null);
});
test('viewer rows match price signatures without borrowed artwork or unsupported UK variants',()=>{
 const html=readFileSync('index.html','utf8');
 const from=html.indexOf('const DARK_EXPLORERS_NAMES='),end=html.indexOf('const NEXT_DESTINIES_NAMES=',from);
 const norm=p=>({type:p.type,foil:p.foil||'',subtype:p.subtype||'',size:'standard',stamp:p.stamp||[]});
 const key=p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp]));
 const ctx=vm.createContext({normaliseNamedPrinting:norm,namedVariantKey:key,sortSetCardVariantDefinitions:(_,rows)=>rows,decodeNamedVariantKey:s=>{
  if(!s.startsWith('v141:'))return null;
  const [type,foil,subtype,size,stamp]=JSON.parse(decodeURIComponent(s.slice(5)));return {type,foil,subtype,size,stamp};
 }});
 vm.runInContext(html.slice(from,end),ctx);
 const [s,f,d]=make();applyDarkExplorersPrices(s,null,f,d);
 const manifest=JSON.parse(readFileSync('../assets/variant-artwork/manifest.json','utf8')).byVariant;
 let count=0,base=0,extra=0;const seen=new Set();
 for(const [id,c] of Object.entries(s.cards)){
  const opts=ctx.getReviewedDarkExplorersOptions({id,...c});assert.ok(opts,id);count+=opts.length;
  assert.equal(opts.map(v=>key(v.printing)).join(';'),c.printingQuotes.map(r=>key(r.printing)).join(';'),id);
  for(const v of opts){
   const art=manifest[id+':'+v.key]?.image;
   if(art){assert(!seen.has(art));seen.add(art);if(v.key==='standard')base++;else extra++;}
   if(v.key==='reverseHolo')assert.equal(art,undefined);
   assert.equal(v.printing.stamp.includes('staff'),false);
  }
 }
 assert.deepEqual([count,base,extra],[226,111,17]);
 const regular={id:'bw5-63',...at(s,63)};
 const full={id:'bw5-107',...at(s,107)};
 assert.equal(ctx.getReviewedDarkExplorersOptions(regular)[1].label,'Sheen Holo (Battle Arena Deck)');
 assert.equal(ctx.getReviewedDarkExplorersOptions(full)[0].label,'Full Art Holo');
 assert.equal(ctx.getReviewedDarkExplorersOptions({...full,language:'ja'}),null);
 assert.equal(ctx.getReviewedDarkExplorersOptions({id:'bw5-67',...at(s,67)}).length,2);
 assert.equal(ctx.getReviewedDarkExplorersOptions({id:'bw5-4',...at(s,4)}).length,6);
});
