import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';
import {applyNobleVictoriesPrices} from '../scripts/noble-victories-prices.mjs';

const src=readFileSync(new URL('../scripts/noble-victories-prices.mjs',import.meta.url),'utf8');
const roster=JSON.parse('['+src.split('const cards = [\n')[1].split('];')[0].trim()+']');
const extras=JSON.parse(src.match(/^const extras=(.+);$/m)[1]);
const now='2026-12-18T17:00:00Z';
const make=()=>{
 const cards=Object.fromEntries(roster.map(([number,name])=>['bw3-'+number,{setId:'bw3',number:String(number),name}]));
 const catalogue=new Map(),guide=new Map(),feeds={};
 const cm=(id,name)=>{
  catalogue.set(id,{idProduct:id,idExpansion:1573,name});
  guide.set(id,{idProduct:id,trend:5,avg1:5,avg7:6,avg30:7,'trend-holo':8,'avg7-holo':9,'avg30-holo':10});
 };
 const tcg=(group,productId,name,value,buckets)=>{
  const f=feeds[group]??={updated:now,products:[],prices:[]};
  f.products.push({productId,categoryId:3,groupId:group,name,extendedData:[{name:'Number',value}]});
  for(const subTypeName of buckets)f.prices.push({productId,subTypeName,marketPrice:20});
 };
 for(const [,,cid,ct,tid,tt,num] of roster){cm(cid,ct);tcg(1385,tid,tt,num,['Normal','Holofoil','Reverse Holofoil']);}
 for(const [,,,group,id,title,num,bucket,,cid,ct] of Object.values(extras).flat()){
  if(cid)cm(cid,ct);
  if(id)tcg(group,id,title,num,[bucket]);
 }
 return [{generatedAt:now,cards},feeds,{updated:now,catalogue,guide}];
};

const at=(snapshot,n)=>snapshot.cards['bw3-'+n];
const products=(snapshot,n)=>at(snapshot,n).printingQuotes.map(r=>r.quote?.productId??null);
test('Noble Victories gets 102 numbered prices, 96 regular Reverses, and 13 alternate quotes',()=>{
 const [s,f,d]=make();
 // Inconsistent historical Cardmarket Reverse estimates should not cannibalise
 // the separate #43 Prerelease number/bucket.
 Object.assign(d.guide.get(280166),{'trend-holo':172.7,'avg1-holo':820,'avg7-holo':322.13,'avg30-holo':101.67});
 const anniversary={setId:'30th-c',name:'N',number:'021',quote:{productId:907956,amount:9.97,currency:'EUR'}};
 s.cards['30th-c-021']=anniversary;
 assert.deepEqual(applyNobleVictoriesPrices(s,null,f,d),{nobleVictoriesPrices:102,nobleVictoriesReverses:96,nobleVictoriesExtras:13});
 assert.deepEqual(products(s,92),[280215,280215]);
 assert.deepEqual(products(s,101),[280224]);
 assert.equal(s.cards['30th-c-021'],anniversary);
 assert.deepEqual(products(s,43),[280166,90345,228499]);
 assert.deepEqual(products(s,80),[280203,280203,213002,449488]);
 for(const n of [97,98,99,100,101,102])assert.equal(at(s,n).baseFinish,'holo');
 assert.equal(at(s,12).printingQuotes.length,3,'unverified States stamp is not a UK row');
 assert.equal(at(s,91).printingQuotes.length,2,'mail-out Eviolite kept out of the UK pass');
});
test('legacy generic prices and different collector numbers cannot backfill this audit',()=>{
 const [s,f,d]=make();
 d.guide.delete(280224);
 const wrong=f[1385].products.find(p=>p.productId===87678);
 wrong.extendedData[0].value='92/101';
 const prev=structuredClone(s);
 at(prev,101).printingQuotesVersion=252;
 at(prev,101).printingQuotes=[{printing:{type:'holo',foil:'',subtype:'',size:'standard',stamp:[]},
  quote:{amount:9,currency:'EUR',source:'Cardmarket trend',productId:280224,fieldSuffix:'',updated:now,via:'Cardmarket daily extract'}}];
 applyNobleVictoriesPrices(s,prev,f,d);
 assert.equal(at(s,101).quote,null);
 assert.equal(at(s,101).printingQuotes.length,1);
});
test('audited viewer rows match price signatures, exact artwork and conservative ownership aliases',()=>{
 const html=readFileSync('index.html','utf8');
 const from=html.indexOf('const NOBLE_VICTORIES_NAMES='),end=html.indexOf('const EMERGING_POWERS_NAMES=',from);
 const norm=p=>({type:p.type,foil:p.foil||'',subtype:p.subtype||'',size:'standard',stamp:p.stamp||[]});
 const key=p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp]));
 const ctx=vm.createContext({normaliseNamedPrinting:norm,namedVariantKey:key,sortSetCardVariantDefinitions:(_,rows)=>rows,decodeNamedVariantKey:s=>{
  if(!s.startsWith('v141:'))return null;
  const [type,foil,subtype,size,stamp]=JSON.parse(decodeURIComponent(s.slice(5))); return {type,foil,subtype,size,stamp};
 }});
 vm.runInContext(html.slice(from,end),ctx);
 const [s,f,d]=make();applyNobleVictoriesPrices(s,null,f,d);
 const manifest=JSON.parse(readFileSync('../assets/variant-artwork/manifest.json','utf8')).byVariant;
 let count=0,base=0,extra=0;const seen=new Set();
 assert.notEqual(manifest['30th-c-021:standard'].image,manifest['bw3-101:standard'].image);
 for(const [id,c] of Object.entries(s.cards)){
  const opts=ctx.getReviewedNobleVictoriesOptions({id,...c});assert.ok(opts,id);count+=opts.length;
  assert.equal(opts.map(v=>key(v.printing)).join(';'),c.printingQuotes.map(r=>key(r.printing)).join(';'),id);
  for(const v of opts){
   const art=manifest[id+':'+v.key]?.image;
   if(art){assert(!seen.has(art));seen.add(art);if(v.key==='standard')base++;else extra++;}
   if(v.key==='reverseHolo')assert.equal(art,undefined);
  }
 }
 assert.deepEqual([count,base,extra],[211,102,12]);
 const promo={id:'bw3-43',...at(s,43)};
 assert.equal(ctx.getNobleVictoriesOwnershipAlias(promo,key(norm({type:'holo',stamp:['set-logo']}))), key(norm({type:'normal',stamp:['pre-release']})));
 const league={id:'bw3-87',...at(s,87)};
 assert.equal(ctx.getNobleVictoriesOwnershipAlias(league,key(norm({type:'holo',stamp:['play-pokemon']}))), key(norm({type:'holo',foil:'league',stamp:['play-pokemon']})));
 const staff=key(norm({type:'holo',stamp:['staff','pre-release']}));
 assert.equal(ctx.getNobleVictoriesOwnershipAlias(promo,staff),staff);
 assert.equal(ctx.getReviewedNobleVictoriesOptions({...promo,language:'ja'}),null);
 assert.equal(ctx.getReviewedNobleVictoriesOptions({...promo,number:'42/101'}),null);
});
