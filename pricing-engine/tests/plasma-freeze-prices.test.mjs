import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {applyPlasmaFreezePrices} from '../scripts/plasma-freeze-prices.mjs';

const src=readFileSync(new URL('../scripts/plasma-freeze-prices.mjs',import.meta.url),'utf8');
const roster=JSON.parse('['+src.split('const cards = [\n')[1].split('];')[0].trim()+']');
const extras=JSON.parse(src.match(/^const extras=(.+);$/m)[1]);
const now='2026-12-20T13:00:00Z';
function fixture(){
 const cards=Object.fromEntries(roster.map(([number,name])=>['bw9-'+number,{setId:'bw9',number:String(number),name}]));
 const catalogue=new Map(),guide=new Map(),feeds={};
 const cm=(id,name)=>{
  catalogue.set(id,{idProduct:id,idExpansion:1579,name});
  guide.set(id,{idProduct:id,trend:5,avg1:5,avg7:6,avg30:7,'trend-holo':8,'avg7-holo':9,'avg30-holo':10});
 };
 const tcg=(group,productId,name,value,buckets)=>{
  const f=feeds[group]??={updated:now,products:[],prices:[]};
  f.products.push({productId,categoryId:3,groupId:group,name,extendedData:[{name:'Number',value}]});
  for(const subTypeName of buckets)f.prices.push({productId,subTypeName,marketPrice:20});
 };
 for(const [,,cid,ct,tid,tt,num] of roster){cm(cid,ct);tcg(1382,tid,tt,num,['Normal','Holofoil','Reverse Holofoil']);}
 for(const [,,,group,id,title,num,bucket,,cid,ct] of Object.values(extras).flat()){
  if(cid)cm(cid,ct);
  if(id)tcg(group,id,title,num,[bucket]);
 }
 return [{generatedAt:now,cards},feeds,{updated:now,catalogue,guide}];
}
const records=(s,n)=>s.cards['bw9-'+n].printingQuotes;
const prices=(s,n)=>records(s,n).map(r=>r.quote?.productId??null);
test('Plasma Freeze prices keep exact deck, regional, city, Reverse, ACE SPEC and secret buckets separate',()=>{
 const [s,f,d]=fixture();
 assert.deepEqual(applyPlasmaFreezePrices(s,null,f,d),{plasmaFreezePrices:122,plasmaFreezeReverses:100,plasmaFreezeExtras:11,plasmaFreezeExtrasUnpriced:2});
 assert.deepEqual(prices(s,11),[280889,280889,91386,449153]);
 assert.deepEqual(prices(s,23),[280901,280901,91385,449148]);
 assert.deepEqual(prices(s,17),[280895,280895,null]);
 assert.deepEqual(prices(s,39),[280917,280917,null]);
 assert.deepEqual(prices(s,83),[280961,280961,153312]);
 assert.deepEqual(prices(s,107),[280985]);
 assert.deepEqual(prices(s,108),[280986]);
 assert.deepEqual(prices(s,115),[280993]);
 assert.deepEqual(prices(s,116),[280994]);
 assert.deepEqual(prices(s,122),[281000]);
});
test('Plasma Freeze rejects mismatched finish and collector number and does not borrow a booster quote for an alternate',()=>{
 const [s,f,d]=fixture();
 f[2289].prices.find(p=>p.productId===153312).subTypeName='Normal';
 f[1840].products.find(p=>p.productId===91386).extendedData[0].value='023/116';
 d.catalogue.get(449153).idExpansion=99999;f[1539].updated='2026-11-20T13:00:00Z';
 s.cards['bw9-40'].name='Nidoran♂';
 applyPlasmaFreezePrices(s,null,f,d);
 assert.deepEqual(prices(s,11),[280889,280889,null,null]);
 assert.deepEqual(prices(s,83),[280961,280961,null]);
 assert.equal(s.cards['bw9-40'].printingQuotes,undefined);
});

test('Glaceon City isolated trend spike uses the corroborating 7-day price',()=>{
 const [s,f,d]=fixture();
 Object.assign(d.guide.get(449148),{trend:225.94,avg7:65.5,avg1:50,avg30:152.31,low:39});
 applyPlasmaFreezePrices(s,null,f,d);
 assert.equal(records(s,23)[3].quote.field,'avg7');
 assert.equal(records(s,23)[3].quote.amount,65.5);
});
