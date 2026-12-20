import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {applyPlasmaStormPrices as apply} from '../scripts/plasma-storm-prices.mjs';

const src=readFileSync(new URL('../scripts/plasma-storm-prices.mjs',import.meta.url),'utf8');
const roster=JSON.parse('['+src.split('const cards = [\n')[1].split('];')[0].trim()+']');
const extras=JSON.parse(src.match(/^const extras=(.+);$/m)[1]);
const now='2026-12-20T13:42:00Z';
const make=()=>{
 const cards=Object.fromEntries(roster.map(([n,name])=>['bw8-'+n,{setId:'bw8',number:String(n),name}]));
 const catalogue=new Map(),guide=new Map(),feeds={};
 const cm=(id,name)=>{
  catalogue.set(id,{idProduct:id,idExpansion:1578,name});
  guide.set(id,{idProduct:id,trend:5,avg1:5,avg7:6,avg30:7,'trend-holo':8,'avg7-holo':9,'avg30-holo':10});
 };
 const tcg=(group,productId,name,value,buckets)=>{
  const f=feeds[group]??={updated:now,products:[],prices:[]};
  f.products.push({productId,categoryId:3,groupId:group,name,extendedData:[{name:'Number',value}]});
  for(const subTypeName of buckets)f.prices.push({productId,subTypeName,marketPrice:20});
 };
 for(const [,,cid,ct,tid,tt,num] of roster){cm(cid,ct);tcg(1413,tid,tt,num,['Normal','Holofoil','Reverse Holofoil']);}
 for(const [,,,group,id,title,num,bucket,,cid,ct] of Object.values(extras).flat()){
  if(cid)cm(cid,ct);
  if(id)tcg(group,id,title,num,[bucket]);
 }
 return [{generatedAt:now,cards},feeds,{updated:now,catalogue,guide}];
};
const at=(s,n)=>s.cards['bw8-'+n];
const prod=(s,n)=>at(s,n).printingQuotes.map(r=>r.quote?.productId??null);
test('Plasma Storm exact printings keep promos, parallel EX and secret rare identities separate',()=>{
 const [s,f,d]=make();
 assert.deepEqual(apply(s,null,f,d),{plasmaStormPrices:138,plasmaStormReverses:119,plasmaStormExtras:7,plasmaStormExtrasUnpriced:6});
 assert.deepEqual(prod(s,14),[280754,null]);
 assert.deepEqual(prod(s,17),[280757,280757,131333]);
 assert.deepEqual(prod(s,61),[280801,280801,144668]);
 assert.deepEqual(prod(s,95),[280835,null]);
 assert.deepEqual(prod(s,96),[280836,null]);
 assert.deepEqual(prod(s,120),[280860,280860,371595]);
 assert.deepEqual(at(s,120).printingQuotes[2].printing.stamp,['play-pokemon']);
 assert.equal(at(s,120).printingQuotes[2].printing.foil,'mirror');
 assert.deepEqual(prod(s,128),[280868]);
 assert.deepEqual(prod(s,135),[280875,null]);
 assert.deepEqual(prod(s,136),[280876]);
 assert.deepEqual(prod(s,137),[280877]);
 assert.deepEqual(prod(s,138),[280878]);
});
test('Plasma Storm will not use wrong collector number, wrong TCGplayer finish, or stale market data',()=>{
 const [s,f,d]=make();
 const rp=f[1413].products.find(p=>p.productId===roster[134][4]);
 rp.extendedData[0].value='136/135';
 d.guide.delete(280875);
 f[2289].prices.find(q=>q.productId===144668).subTypeName='Normal';
 f[1840].updated='2026-12-01T00:00:00Z';
 apply(s,null,f,d);
 assert.deepEqual(prod(s,135),[null,null]);
 assert.deepEqual(prod(s,61),[280801,280801,null]);
 assert.deepEqual(prod(s,94),[280834,280834,null]);
});
