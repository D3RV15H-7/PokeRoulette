import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';
import {applyEmergingPowersPrices} from '../scripts/emerging-powers-prices.mjs';

const src=readFileSync(new URL('../scripts/emerging-powers-prices.mjs',import.meta.url),'utf8');
const roster=JSON.parse('['+src.split('const cards = [\n')[1].split('];')[0].trim()+']');
const extras=JSON.parse(src.match(/^const extras=(.+);$/m)[1]);
const now='2026-12-18T17:00:00Z';
const make=()=>{
 const cards=Object.fromEntries(roster.map(([number,name])=>['bw2-'+number,{setId:'bw2',number:String(number),name}]));
 const catalogue=new Map(),guide=new Map(),feeds={};
 const cm=(id,name)=>{
  catalogue.set(id,{idProduct:id,idExpansion:1572,name});
  guide.set(id,{idProduct:id,trend:5,avg1:5,avg7:6,avg30:7,'trend-holo':8,'avg7-holo':9,'avg30-holo':10});
 };
 const tcg=(group,productId,name,value,buckets)=>{
  const f=feeds[group]??={updated:now,products:[],prices:[]};
  f.products.push({productId,categoryId:3,groupId:group,name,extendedData:[{name:'Number',value}]});
  for(const subTypeName of buckets)f.prices.push({productId,subTypeName,marketPrice:20});
 };
 for(const [,,cid,ct,tid,tt,num] of roster){cm(cid,ct);tcg(1424,tid,tt,num,['Normal','Holofoil','Reverse Holofoil']);}
 for(const [,,,group,id,title,num,bucket,,cid,ct] of Object.values(extras).flat()){
  if(cid)cm(cid,ct);
  if(id)tcg(group,id,title,num,[bucket]);
 }
 return [{generatedAt:now,cards},feeds,{updated:now,catalogue,guide}];
};

const at=(snapshot,n)=>snapshot.cards['bw2-'+n];
const products=(snapshot,n)=>at(snapshot,n).printingQuotes.map(r=>r.quote?.productId??null);
test('98 numbered cards, 96 booster Reverses and five UK alternatives use exact independent quotes',()=>{
 const [s,f,d]=make();
 Object.assign(d.guide.get(280018),{trend:5.21,avg1:0.50,avg7:1.72,avg30:4.22});
 assert.deepEqual(applyEmergingPowersPrices(s,null,f,d),{emergingPowersPrices:98,emergingPowersReverses:96,emergingPowersExtras:5});
 assert.deepEqual(products(s,40),[280005,280005,750082]);
 assert.deepEqual(products(s,53),[85705,280018,173095]);
 assert.deepEqual(products(s,56),[280021,280021,173097]);
 assert.deepEqual(products(s,62),[280027,280027,173098]);
 assert.deepEqual(products(s,82),[280047,280047,371587]);
 assert.deepEqual(products(s,95),[280060,280060]);
 assert.deepEqual(products(s,35),[280000,280000]);
 assert.deepEqual(products(s,89),[280054,280054]);
 assert.deepEqual(products(s,97),[280062]);
 assert.deepEqual(products(s,98),[280063]);
 for(const n of [97,98])assert.equal(at(s,n).baseFinish,'holo');
 for(const n of [30,49,51])assert.equal(at(s,n).printingQuotes.length,2);
 Object.assign(d.guide.get(280018),{trend:0.79,avg1:0.71,avg7:0.90,avg30:0.88});
 applyEmergingPowersPrices(s,null,f,d);
 assert.equal(at(s,53).quote.productId,280018);
});
test('legacy generic prices and different collector numbers cannot backfill this audit',()=>{
 const [s,f,d]=make();
 d.guide.delete(280063);
 const wrong=f[1424].products.find(p=>p.productId===89977);
 wrong.extendedData[0].value='89/98';
 const prev=structuredClone(s);
 at(prev,98).printingQuotesVersion=252;
 at(prev,98).printingQuotes=[{printing:{type:'holo',foil:'',subtype:'',size:'standard',stamp:[]},
  quote:{amount:9,currency:'EUR',source:'Cardmarket trend',productId:280063,fieldSuffix:'',updated:now,via:'Cardmarket daily extract'}}];
 applyEmergingPowersPrices(s,prev,f,d);
 assert.equal(at(s,98).quote,null);
 assert.equal(at(s,98).printingQuotes.length,1);
});
test('audited viewer rows match price signatures, exact artwork and conservative ownership aliases',()=>{
 const html=readFileSync('index.html','utf8');
 const from=html.indexOf('const EMERGING_POWERS_NAMES='),end=html.indexOf('const BLACK_WHITE_BASE_NAMES=',from);
 const norm=p=>({type:p.type,foil:p.foil||'',subtype:p.subtype||'',size:'standard',stamp:p.stamp||[]});
 const key=p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp]));
 const ctx=vm.createContext({normaliseNamedPrinting:norm,namedVariantKey:key,sortSetCardVariantDefinitions:(_,rows)=>rows,decodeNamedVariantKey:s=>{
  if(!s.startsWith('v141:'))return null;
  const [type,foil,subtype,size,stamp]=JSON.parse(decodeURIComponent(s.slice(5))); return {type,foil,subtype,size,stamp};
 }});
 vm.runInContext(html.slice(from,end),ctx);
 const [s,f,d]=make();applyEmergingPowersPrices(s,null,f,d);
 const manifest=JSON.parse(readFileSync('../assets/variant-artwork/manifest.json','utf8')).byVariant;
 let count=0,base=0,extra=0;const seen=new Set();
 for(const [id,c] of Object.entries(s.cards)){
  const opts=ctx.getReviewedEmergingPowersOptions({id,...c});assert.ok(opts,id);count+=opts.length;
  assert.equal(opts.map(v=>key(v.printing)).join(';'),c.printingQuotes.map(r=>key(r.printing)).join(';'),id);
  for(const v of opts){
   const art=manifest[id+':'+v.key]?.image;
   if(art){assert(!seen.has(art));seen.add(art);if(v.key==='standard')base++;else extra++;}
   if(v.key==='reverseHolo')assert.equal(art,undefined);
  }
 }
 assert.deepEqual([count,base,extra],[199,98,5]);
 const promo={id:'bw2-53',...at(s,53)};
 assert.equal(ctx.getEmergingPowersOwnershipAlias(promo,key(norm({type:'holo',stamp:['set-logo']}))), key(norm({type:'holo',stamp:['pre-release']})));
 const league={id:'bw2-82',...at(s,82)};
 assert.equal(ctx.getEmergingPowersOwnershipAlias(league,key(norm({type:'holo',stamp:['play-pokemon']}))), key(norm({type:'holo',foil:'league',stamp:['play-pokemon']})));
 const staff=key(norm({type:'holo',stamp:['staff','pre-release']}));
 assert.equal(ctx.getEmergingPowersOwnershipAlias(promo,staff),staff);
 assert.equal(ctx.getReviewedEmergingPowersOptions({...promo,language:'ja'}),null);
 assert.equal(ctx.getReviewedEmergingPowersOptions({...promo,number:'54/98'}),null);
});
