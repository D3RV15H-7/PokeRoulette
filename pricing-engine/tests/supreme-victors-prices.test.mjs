import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';
import {applySupremeVictorsPrices} from '../scripts/supreme-victors-prices.mjs';

const source=readFileSync(new URL('../scripts/supreme-victors-prices.mjs',import.meta.url),'utf8');
const roster=JSON.parse('['+source.split('const cards = [\n')[1].split('];')[0].trim().replace(/,\s*$/,'')+']');
const now='2026-12-17T18:30:00Z';
const parent=readFileSync('index.html','utf8');
const cases=Object.fromEntries(roster.map(([n,name])=>['pl3-'+n,{setId:'pl3',number:n,name}]));

function evidence(){
  const catalogue=new Map(),guide=new Map(), products=[],prices=[];
  for (const [n,,cm,mt,t,tt,printed] of roster) {
    catalogue.set(cm,{idProduct:cm,idExpansion:1564,name:mt});
    guide.set(cm,{idProduct:cm,trend:5,avg7:6,avg30:7,'trend-holo':8,'avg7-holo':9,'avg30-holo':10});
    products.push({productId:t,categoryId:3,groupId:1384,name:tt,extendedData:[{name:'Number',value:printed}]});
    for (const subTypeName of ['Normal','Holofoil','Reverse Holofoil']) prices.push({productId:t,subTypeName,marketPrice:20});
  }
  const feeds={1384:{updated:now,products,prices}};
  const extras=JSON.parse(source.match(/^const extras=(.+);$/m)[1]);
  for (const [, , ,group,productId,name,value,subTypeName] of Object.values(extras).flat()){
    feeds[group]??={updated:now,products:[],prices:[]};
    feeds[group].products.push({productId,categoryId:3,groupId:group,name,extendedData:[{name:'Number',value}]});
    feeds[group].prices.push({productId,subTypeName,marketPrice:37});
  }
  return [feeds,{updated:now,catalogue,guide}];
}

test('Supreme Victors keeps the 153 numbered bases, 140 Reverses and 18 other printings separate',()=>{
  const snapshot={generatedAt:now,cards:structuredClone(cases)};
  const [feeds,cm]=evidence();
  Object.assign(cm.guide.get(278839),{trend:3.62,avg7:70.56,avg30:113.52,low:25,avg1:38.99});
  assert.deepEqual(applySupremeVictorsPrices(snapshot,null,feeds,cm),{supremeVictorsBasePrices:153,supremeVictorsReverses:140,supremeVictorsExtras:18});
  const card=n=>snapshot.cards['pl3-'+n];
  assert.equal(card(148).quote.source,'Cardmarket 7-day avg');
  assert.equal(card(148).quote.amount,70.56);
  assert.notEqual(card(16).quote.productId,card(148).quote.productId);
  assert.deepEqual(card(5).printingQuotes.slice(2).map(r=>[r.printing.foil,r.quote.productId]),[['cracked-ice',117601],['crosshatch',164206]]);
  assert.equal(card(70).printingQuotes[2].quote.productId,164213);
  assert.deepEqual(card(70).printingQuotes[2].printing.stamp,['pre-release']);
  for (const n of [141,147,148,149,150,'SH7','SH8','SH9']) assert.equal(card(n).printingQuotes.length,1);
  assert.equal(card('SH7').quote.fieldSuffix,'-holo');
  assert.equal(card(12).printingQuotes[2].quote.productId,125075);
  assert.notEqual(card(12).quote.productId,125075);
});

test('wrong or stale signatures never supply an exact price',()=>{
  const snapshot={generatedAt:now,cards:structuredClone(cases)};
  const [feeds,cm]=evidence();
  feeds[1423].products[0].name+=' [Staff]';
  feeds[1539].updated='2026-11-03T08:00:00Z';
  snapshot.cards['pl3-148'].number='16';
  applySupremeVictorsPrices(snapshot,null,feeds,cm);
  assert.equal(snapshot.cards['pl3-70'].printingQuotes[2].quote,null);
  assert.equal(snapshot.cards['pl3-15'].printingQuotes[3].quote,null);
  assert.ok(snapshot.cards['pl3-15'].printingQuotes[1].quote);
  assert.equal(snapshot.cards['pl3-148'].printingQuotes,undefined);
});
test('UI matches the exact Supreme Victors checklist and does not claim a reused scan',()=>{
  const begin=parent.indexOf('const SUPREME_VICTORS_NAMES=');
  const end=parent.indexOf('function reviewedLegendsAwakenedNumber',begin);
  const ctx=vm.createContext({
    normaliseNamedPrinting:p=>({type:p.type,foil:p.foil||'',subtype:'',size:'standard',stamp:p.stamp||[]}),
    namedVariantKey:p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp])),
    decodeNamedVariantKey:s=>{if(!s.startsWith('v141:'))return null;const [type,foil,subtype,size,stamp]=JSON.parse(decodeURIComponent(s.slice(5)));return {type,foil,subtype,size,stamp};}
  });
  vm.runInContext(parent.slice(begin,end),ctx);
  let count=0;
  for(const [id,card] of Object.entries(cases)){
    const options=ctx.getReviewedSupremeVictorsOptions({id,...card});
    assert.ok(options,id);
    count+=options.length;
  }
  assert.equal(count,311);
  const options=(id,extra)=>ctx.getReviewedSupremeVictorsOptions({id,...cases[id],...extra});
  assert.equal(options('pl3-148',{printedNumber:'16/147'}),null);
  assert.equal(options('pl3-70',{language:'ja'}),null);
  assert.equal(options('pl3-70')[1].key,'reverseHolo');
  assert.equal(options('pl3-SH7')[0].label,'Shiny Reverse Holo');
  assert.match(options('pl3-70')[2].label,/Prerelease/);
  assert.match(options('pl3-15')[2].label,/Ignition Deck/);
  const manifest=JSON.parse(readFileSync('../assets/variant-artwork/manifest.json','utf8')).byVariant;
  assert.equal(Object.keys(manifest).filter(k=>k.startsWith('pl3-')).length,24);
  assert.ok(manifest['pl3-70:'+options('pl3-70')[2].key]);
  assert.equal(manifest['pl3-15:'+options('pl3-15')[2].key],undefined);
  assert.equal(manifest['pl3-70:reverseHolo'],undefined);
});
