import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';
import {applyNextDestiniesPrices} from '../scripts/next-destinies-prices.mjs';

const src=readFileSync(new URL('../scripts/next-destinies-prices.mjs',import.meta.url),'utf8');
const roster=JSON.parse('['+src.split('const cards = [\n')[1].split('];')[0].trim()+']');
const extras=JSON.parse(src.match(/^const extras=(.+);$/m)[1]);
const now='2026-12-18T17:00:00Z';
const make=()=>{
 const cards=Object.fromEntries(roster.map(([number,name])=>['bw4-'+number,{setId:'bw4',number:String(number),name}]));
 const catalogue=new Map(),guide=new Map(),feeds={};
 const cm=(id,name)=>{
  catalogue.set(id,{idProduct:id,idExpansion:1574,name});
  guide.set(id,{idProduct:id,trend:5,avg1:5,avg7:6,avg30:7,'trend-holo':8,'avg7-holo':9,'avg30-holo':10});
 };
 const tcg=(group,productId,name,value,buckets)=>{
  const f=feeds[group]??={updated:now,products:[],prices:[]};
  f.products.push({productId,categoryId:3,groupId:group,name,extendedData:[{name:'Number',value}]});
  for(const subTypeName of buckets)f.prices.push({productId,subTypeName,marketPrice:20});
 };
 for(const [,,cid,ct,tid,tt,num] of roster){cm(cid,ct);tcg(1412,tid,tt,num,['Normal','Holofoil','Reverse Holofoil']);}
 for(const [,,,group,id,title,num,bucket,,cid,ct] of Object.values(extras).flat()){
  if(cid)cm(cid,ct);
  if(id)tcg(group,id,title,num,[bucket]);
 }
 return [{generatedAt:now,cards},feeds,{updated:now,catalogue,guide}];
};

const at=(snapshot,n)=>snapshot.cards['bw4-'+n];
const products=(snapshot,n)=>at(snapshot,n).printingQuotes.map(r=>r.quote?.productId??null);
test('Next Destinies separates EX, booster parallels, and UK deck and stamped variants',()=>{
 const [s,f,d]=make();
 Object.assign(d.guide.get(280237),{trend:127.48,avg1:16,avg7:167.92,avg30:41.12});
 Object.assign(d.guide.get(280279),{trend:26.53,avg1:15.5,avg7:14.98,avg30:17.9});
 d.guide.delete(280315);
 f[1412].prices=f[1412].prices.filter(p=>p.productId!==88215||p.subTypeName==='Reverse Holofoil');
 f[2289].prices=[];
 assert.deepEqual(applyNextDestiniesPrices(s,null,f,d),{nextDestiniesPrices:102,nextDestiniesReverses:87,nextDestiniesExtras:6,nextDestiniesExtrasUnpriced:2});
 assert.deepEqual(products(s,12),[83588,280237,230421]);
 assert.deepEqual(products(s,54),[280279,null]);
 assert.equal(at(s,54).quote.source,'Cardmarket 7-day avg');
 assert.deepEqual(products(s,98),[280323]);
 assert.deepEqual(products(s,20),[280245,280245,null,84165]);
 assert.deepEqual(products(s,80),[280305,280305],'Mirror blister has no verified original UK distribution');
 assert.equal(at(s,90).printingQuotes[1].quote.productId,88215);
 for(const n of [94,95,96,97,98,99,100,101,102,103])assert.equal(at(s,n).baseFinish,'holo');
});
test('legacy generic prices and different collector numbers cannot backfill this audit',()=>{
 const [s,f,d]=make();
 d.guide.delete(280323);
 const wrong=f[1412].products.find(p=>p.productId===87432);
 wrong.extendedData[0].value='54/99';
 const prev=structuredClone(s);
 at(prev,98).printingQuotesVersion=252;
 at(prev,98).printingQuotes=[{printing:{type:'holo',foil:'',subtype:'',size:'standard',stamp:[]},
  quote:{amount:9,currency:'EUR',source:'Cardmarket trend',productId:280323,fieldSuffix:'',updated:now,via:'Cardmarket daily extract'}}];
 applyNextDestiniesPrices(s,prev,f,d);
 assert.equal(at(s,98).quote,null);
 assert.equal(at(s,98).printingQuotes.length,1);
});
test('audited viewer rows match price signatures, exact artwork and conservative ownership aliases',()=>{
 const html=readFileSync('index.html','utf8');
 const from=html.indexOf('const NEXT_DESTINIES_NAMES='),end=html.indexOf('const NOBLE_VICTORIES_NAMES=',from);
 const norm=p=>({type:p.type,foil:p.foil||'',subtype:p.subtype||'',size:'standard',stamp:p.stamp||[]});
 const key=p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp]));
 const ctx=vm.createContext({normaliseNamedPrinting:norm,namedVariantKey:key,sortSetCardVariantDefinitions:(_,rows)=>rows,decodeNamedVariantKey:s=>{
  if(!s.startsWith('v141:'))return null;
  const [type,foil,subtype,size,stamp]=JSON.parse(decodeURIComponent(s.slice(5))); return {type,foil,subtype,size,stamp};
 }});
 vm.runInContext(html.slice(from,end),ctx);
 const [s,f,d]=make();applyNextDestiniesPrices(s,null,f,d);
 const manifest=JSON.parse(readFileSync('../assets/variant-artwork/manifest.json','utf8')).byVariant;
 let count=0,base=0,extra=0;const seen=new Set();
 for(const [id,c] of Object.entries(s.cards)){
  const opts=ctx.getReviewedNextDestiniesOptions({id,...c});assert.ok(opts,id);count+=opts.length;
  assert.equal(opts.map(v=>key(v.printing)).join(';'),c.printingQuotes.map(r=>key(r.printing)).join(';'),id);
  for(const v of opts){
   const art=manifest[id+':'+v.key]?.image;
   if(art){assert(!seen.has(art));seen.add(art);if(v.key==='standard')base++;else extra++;}
   if(v.key==='reverseHolo')assert.equal(art,undefined);
  }
 }
 assert.deepEqual([count,base,extra],[198,103,8]);
 const promo={id:'bw4-12',...at(s,12)};
 assert.equal(ctx.getNextDestiniesOwnershipAlias(promo,key(norm({type:'holo',stamp:['set-logo']}))),key(norm({type:'normal',stamp:['pre-release']})));
 const staff=key(norm({type:'holo',stamp:['staff','pre-release']}));
 assert.equal(ctx.getNextDestiniesOwnershipAlias(promo,staff),staff);
 assert.equal(ctx.getReviewedNextDestiniesOptions({...promo,language:'ja'}),null);
 const full={id:'bw4-98',...at(s,98)};
 assert.equal(ctx.getReviewedNextDestiniesOptions(full)[0].label,'Full Art Holo');
 const regular={id:'bw4-54',...at(s,54)};
 const sheen=ctx.getReviewedNextDestiniesOptions({...regular,name:'Mewtwo-EX'})[1];
 assert.equal(sheen.label,'Sheen Holo (Battle Arena Deck)');
 assert.equal(manifest['bw4-54:'+sheen.key]?.image,'images/card-variants/IMG_2103.jpeg');
 assert.notEqual(manifest['bw4-54:standard']?.image,manifest['bw4-54:'+sheen.key]?.image);
 assert.equal(at(s,54).printingQuotes[1].quote,null);
});
