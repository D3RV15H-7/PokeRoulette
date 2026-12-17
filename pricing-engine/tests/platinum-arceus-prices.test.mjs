import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';
import {applyPlatinumArceusPrices} from '../scripts/platinum-arceus-prices.mjs';

const source=readFileSync(new URL('../scripts/platinum-arceus-prices.mjs',import.meta.url),'utf8');
const roster=JSON.parse('['+source.split('const cards = [\n')[1].split('];')[0].trim().replace(/,\s*$/,'')+']');
const now='2026-12-17T18:30:00Z';
const parent=readFileSync('index.html','utf8');
const cases=Object.fromEntries(roster.map(([n,name])=>['pl4-'+n,{setId:'pl4',number:n,name}]));

function evidence(){
  const catalogue=new Map(),guide=new Map(), products=[],prices=[];
  for (const [n,,cm,mt,t,tt,printed] of roster) {
    catalogue.set(cm,{idProduct:cm,idExpansion:1565,name:mt});
    guide.set(cm,{idProduct:cm,trend:5,avg7:6,avg30:7,'trend-holo':8,'avg7-holo':9,'avg30-holo':10});
    products.push({productId:t,categoryId:3,groupId:1391,name:tt,extendedData:[{name:'Number',value:printed}]});
    for (const subTypeName of ['Normal','Holofoil','Reverse Holofoil']) prices.push({productId:t,subTypeName,marketPrice:20});
  }
  const feeds={1391:{updated:now,products,prices}};
  const extras=JSON.parse(source.match(/^const extras=(.+);$/m)[1]);
  for (const [, , ,group,productId,name,value,subTypeName] of Object.values(extras).flat()){
    feeds[group]??={updated:now,products:[],prices:[]};
    feeds[group].products.push({productId,categoryId:3,groupId:group,name,extendedData:[{name:'Number',value}]});
    feeds[group].prices.push({productId,subTypeName,marketPrice:37});
  }
  return [feeds,{updated:now,catalogue,guide}];
}


test('Platinum Arceus resolves all 111 bases, 93 ordinary Reverses and seven UK extras',()=>{
  const snapshot={generatedAt:now,cards:structuredClone(cases)};
  const [feeds,cm]=evidence();
  Object.assign(cm.guide.get(278966),{trend:16.69,avg7:34.33,avg30:54.21,avg1:39.99,low:5});
  assert.deepEqual(applyPlatinumArceusPrices(snapshot,null,feeds,cm),{platinumArceusBasePrices:111,platinumArceusReverses:93,platinumArceusExtras:7});
  const card=n=>snapshot.cards['pl4-'+n];
  assert.equal(card(94).quote.source,'Cardmarket 7-day avg');
  assert.equal(card(94).quote.amount,34.33);
  assert.equal(card(27).printingQuotes[2].quote.productId,221178);
  assert.equal(card(1).printingQuotes[2].quote.productId,153234);
  assert.equal(card('SH10').quote.fieldSuffix,'');
  for(const n of [...Array.from({length:9},(_,i)=>'AR'+(i+1)),94,95,96,'SH10','SH11','SH12'])
    assert.equal(card(n).printingQuotes.length,1);
  assert.deepEqual(Array.from({length:9},(_,i)=>card('AR'+(i+1)).quote.productId),
    [278865,278864,278863,278861,278867,278862,278866,278868,278871]);
});
test('strict numbered keys reject an unrelated printing or Staff substitute',()=>{
  const snapshot={generatedAt:now,cards:structuredClone(cases)};
  const [feeds,cm]=evidence();
  feeds[1423].products[0].name+=' [Staff]';
  snapshot.cards['pl4-AR1'].number='AR8';
  applyPlatinumArceusPrices(snapshot,null,feeds,cm);
  assert.equal(snapshot.cards['pl4-AR1'].printingQuotes,undefined);
  assert.equal(snapshot.cards['pl4-27'].printingQuotes[2].quote,null);
  assert.ok(snapshot.cards['pl4-27'].printingQuotes[1].quote);
});
test('UI matches the exact Platinum: Arceus checklist and does not claim a reused scan',()=>{
  const begin=parent.indexOf('const PLATINUM_ARCEUS_NAMES=');
  const end=parent.indexOf('function reviewedLegendsAwakenedNumber',begin);
  const ctx=vm.createContext({
    normaliseNamedPrinting:p=>({type:p.type,foil:p.foil||'',subtype:'',size:'standard',stamp:p.stamp||[]}),
    namedVariantKey:p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp])),
    decodeNamedVariantKey:s=>{if(!s.startsWith('v141:'))return null;const [type,foil,subtype,size,stamp]=JSON.parse(decodeURIComponent(s.slice(5)));return {type,foil,subtype,size,stamp};}
  });
  vm.runInContext(parent.slice(begin,end),ctx);
  let count=0;
  for(const [id,card] of Object.entries(cases)){
    const options=ctx.getReviewedPlatinumArceusOptions({id,...card});
    assert.ok(options,id);
    count+=options.length;
  }

  assert.equal(count,211);
  const options=(id,extra)=>ctx.getReviewedPlatinumArceusOptions({id,...cases[id],...extra});
  assert.equal(options('pl4-AR1',{printedNumber:'AR8'}),null);
  assert.equal(options('pl4-27',{language:'ja'}),null);
  assert.equal(options('pl4-SH10')[0].label,'Shiny Reverse Holo');
  assert.equal(options('pl4-1')[2].label,'Cracked Ice Holo');
  const oldCracked='v141:'+encodeURIComponent(JSON.stringify(['reverse','cracked-ice','','standard',[]]));
  assert.equal(ctx.getPlatinumArceusOwnershipAlias({id:'pl4-1',...cases['pl4-1']},oldCracked),options('pl4-1')[2].key);
  const manifest=JSON.parse(readFileSync('../assets/variant-artwork/manifest.json','utf8')).byVariant;
  const arts=Array.from({length:9},(_,i)=>manifest['pl4-ar'+(i+1)+':standard'].image);
  assert.equal(new Set(arts).size,9);
  assert.ok(manifest['pl4-27:'+options('pl4-27')[2].key]);
  assert.equal(manifest['pl4-27:reverseHolo'],undefined);
});
