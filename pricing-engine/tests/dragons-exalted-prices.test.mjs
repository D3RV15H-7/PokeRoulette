import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';
import {applyDragonsExaltedPrices} from '../scripts/dragons-exalted-prices.mjs';

const src=readFileSync(new URL('../scripts/dragons-exalted-prices.mjs',import.meta.url),'utf8');
const roster=JSON.parse('['+src.split('const cards = [\n')[1].split('];')[0].trim()+']');
const extras=JSON.parse(src.match(/^const extras=(.+);$/m)[1]);
const now='2026-12-18T17:00:00Z';
const make=()=>{
 const cards=Object.fromEntries(roster.map(([number,name])=>['bw6-'+number,{setId:'bw6',number:String(number),name}]));
 const catalogue=new Map(),guide=new Map(),feeds={};
 const cm=(id,name)=>{
  catalogue.set(id,{idProduct:id,idExpansion:1576,name});
  guide.set(id,{idProduct:id,trend:5,avg1:5,avg7:6,avg30:7,'trend-holo':8,'avg7-holo':9,'avg30-holo':10});
 };
 const tcg=(group,productId,name,value,buckets)=>{
  const f=feeds[group]??={updated:now,products:[],prices:[]};
  f.products.push({productId,categoryId:3,groupId:group,name,extendedData:[{name:'Number',value}]});
  for(const subTypeName of buckets)f.prices.push({productId,subTypeName,marketPrice:20});
 };
 for(const [,,cid,ct,tid,tt,num] of roster){cm(cid,ct);tcg(1394,tid,tt,num,['Normal','Holofoil','Reverse Holofoil']);}
 for(const [,,,group,id,title,num,bucket,,cid,ct] of Object.values(extras).flat()){
  if(cid)cm(cid,ct);
  if(id)tcg(group,id,title,num,[bucket]);
 }
 return [{generatedAt:now,cards},feeds,{updated:now,catalogue,guide}];
};

const at=(snapshot,n)=>snapshot.cards['bw6-'+n];
const products=(snapshot,n)=>at(snapshot,n).printingQuotes.map(r=>r.quote?.productId??null);
test('all Dragons Exalted numbered and reverse rows use exact SKUs',()=>{
 const [s,f,d]=make();
 Object.assign(d.guide.get(280524),{trend:.02,low:20,avg7:31,avg30:35,avg1:32});
 assert.deepEqual(applyDragonsExaltedPrices(s,null,f,d),{dragonsExaltedPrices:128,dragonsExaltedReverses:112,dragonsExaltedExtras:8,dragonsExaltedExtrasUnpriced:4});
 assert.deepEqual(products(s,1),[280440,280440,null,null]);
 assert.deepEqual(products(s,22),[280461,null]);
 assert.deepEqual(products(s,24),[280463,280463,180722]);
 assert.deepEqual(products(s,85),[280524,null]);
 assert.deepEqual(products(s,123),[280562]);
 assert.deepEqual(products(s,128),[280567]);
 assert.deepEqual(products(s,117),[280556,280556]);
 assert.deepEqual(products(s,118),[280557,280557]);
 assert.deepEqual(products(s,91),[280530,280530,91391]);
 assert.equal(at(s,85).quote.field,'avg7');
});
test('rejects stale quotes, wrong collector numbers and wrong foil buckets',()=>{
 const [s,f,d]=make();
 f[1394].products.find(p=>p.productId===88648).extendedData[0].value='85/124';
 d.guide.delete(280562);
 f[2289].prices.find(p=>p.productId===180722).subTypeName='Normal';
 f[1840].updated='2026-12-01T00:00:00Z';
 applyDragonsExaltedPrices(s,null,f,d);
 assert.deepEqual(products(s,85),[280524,null]);
 assert.deepEqual(products(s,123),[null]);
 assert.deepEqual(products(s,24),[280463,280463,null]);
 assert.deepEqual(products(s,91),[280530,280530,null]);
});
test('viewer rows match price signatures without borrowed artwork or unsupported UK variants',()=>{
 const html=readFileSync('index.html','utf8');
 const from=html.indexOf('const DRAGONS_EXALTED_NAMES='),end=html.indexOf('const DARK_EXPLORERS_NAMES=',from);
 const ctx=vm.createContext({sortSetCardVariantDefinitions:(_,rows)=>rows});
 vm.runInContext(html.slice(html.indexOf('function normaliseVariantToken('), html.indexOf('function variantDisplayName('))+'\n globalThis.printKey=namedVariantKey;',ctx);
 const key=ctx.printKey;
 vm.runInContext(html.slice(from,end),ctx);
 const [s,f,d]=make();applyDragonsExaltedPrices(s,null,f,d);
 const manifest=JSON.parse(readFileSync('../assets/variant-artwork/manifest.json','utf8')).byVariant;
 let count=0,base=0,extra=0;const seen=new Set();
 for(const [id,c] of Object.entries(s.cards)){
  const opts=ctx.getReviewedDragonsExaltedOptions({id,...c});assert.ok(opts,id);count+=opts.length;
  assert.equal(opts.map(v=>key(v.printing)).join(';'),c.printingQuotes.map(r=>key(r.printing)).join(';'),id);
  for(const v of opts){
   const art=manifest[id+':'+v.key]?.image;
   if(art){assert(!seen.has(art));seen.add(art);if(v.key==='standard')base++;else extra++;}
   if(v.key==='reverseHolo')assert.equal(art,undefined);
   assert.equal(v.printing.stamp.includes('staff'),false);
  }
 }
 assert.deepEqual([count,base,extra],[252,128,8]);
 const regular={id:'bw6-85',...at(s,85)};
 const full={id:'bw6-123',...at(s,123)};
 const shiny={id:'bw6-128',...at(s,128)};
 assert.equal(ctx.getReviewedDragonsExaltedOptions(regular)[1].label,'Sheen Holo (Battle Arena Deck)');
 assert.equal(ctx.getReviewedDragonsExaltedOptions(full)[0].label,'Full Art Holo');
 assert.equal(ctx.getReviewedDragonsExaltedOptions(shiny)[0].label,'Shiny Holo (Secret Rare)');
 assert.equal(ctx.getReviewedDragonsExaltedOptions({...full,language:'ja'}),null);
 assert.equal(ctx.getReviewedDragonsExaltedOptions({id:'bw6-117',...at(s,117),name:'Blend Energy GRPD'}).length,2);
 const hoppip={id:'bw6-1',...at(s,1)};
 const options=ctx.getReviewedDragonsExaltedOptions(hoppip);
 assert.equal(options.length,4);
 assert.equal(ctx.getDragonsExaltedOwnershipAlias(hoppip,options[3].key),options[3].key);
 assert.equal(ctx.getDragonsExaltedOwnershipAlias(regular,'holo'),'standard');
});
