import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';
import {applyPlatinumPrices} from '../scripts/platinum-prices.mjs';

const source=readFileSync(new URL('../scripts/platinum-prices.mjs',import.meta.url),'utf8');
const roster=JSON.parse('['+source.split('const cards = [\n')[1].split('];')[0].trim().replace(/,\s*$/,'')+']');
const now='2026-12-17T18:30:00Z';
const parent=readFileSync('index.html','utf8');
const cases=Object.fromEntries(roster.map(([n,name])=>['pl1-'+n,{setId:'pl1',number:n,name}]));

function evidence(){
  const catalogue=new Map(),guide=new Map(), products=[],prices=[];
  for (const [n,,cm,mt,t,tt,printed] of roster) {
    catalogue.set(cm,{idProduct:cm,idExpansion:1562,name:mt});
    guide.set(cm,{idProduct:cm,trend:5,avg7:6,avg30:7,'trend-holo':8,'avg7-holo':9,'avg30-holo':10});
    products.push({productId:t,categoryId:3,groupId:1406,name:tt,extendedData:[{name:'Number',value:printed}]});
    for (const subTypeName of ['Normal','Holofoil','Reverse Holofoil']) prices.push({productId:t,subTypeName,marketPrice:20});
  }
  const feeds={1406:{updated:now,products,prices}};
  const extras=JSON.parse(source.match(/^const extras=(.+);$/m)[1]);
  for (const [, , ,group,productId,name,value,subTypeName] of Object.values(extras)){
    feeds[group]??={updated:now,products:[],prices:[]};
    feeds[group].products.push({productId,categoryId:3,groupId:group,name,extendedData:[{name:'Number',value}]});
    feeds[group].prices.push({productId,subTypeName,marketPrice:37});
  }
  return [feeds,{updated:now,catalogue,guide}];
}

test('Platinum prices 133 base, 121 ordinary Reverse and six independent UK extras',()=>{
  const snapshot={generatedAt:now,cards:structuredClone(cases)};
  const [feeds,cm]=evidence();
  assert.deepEqual(applyPlatinumPrices(snapshot,null,feeds,cm),{platinumBasePrices:133,platinumReverses:121,platinumExtras:6});
  const card=n=>snapshot.cards['pl1-'+n];
  assert.deepEqual(card(8).printingQuotes.map(r=>[r.printing.type,r.quote.productId]),[['holo',85636],['reverse',278429],['normal',125076]]);
  assert.strictEqual(card(23).printingQuotes[1].quote.productId,278444);
  assert.deepEqual(card(53).printingQuotes[2].printing.stamp,['pre-release']);
  assert.strictEqual(card(53).printingQuotes[2].quote.productId,187215);
  assert.equal(card(104).printingQuotes[2].quote.productId,123188);
  for(const n of [122,128,129,130,'SH4','SH5','SH6']) assert.equal(card(n).printingQuotes.length,1);
  assert.equal(card('SH4').baseFinish,'reverse');
  assert.equal(card('SH4').quote.fieldSuffix,'-holo');
  assert.deepEqual(card(112).printingQuotes.map(r=>r.printing.foil),['','']);
});

test('reject wrong printing buckets and stale market feeds',()=>{
  const snapshot={generatedAt:now,cards:structuredClone(cases)};
  const [feeds,cm]=evidence();
  feeds[1421].products[0].name+=' [Staff]';
  feeds[1539].updated='2026-12-02T08:00:00Z';
  applyPlatinumPrices(snapshot,null,feeds,cm);
  assert.equal(snapshot.cards['pl1-53'].printingQuotes[2].quote,null);
  assert.equal(snapshot.cards['pl1-7'].printingQuotes[2].quote,null);
  assert.equal(snapshot.cards['pl1-104'].printingQuotes[2].quote,null);
  assert.ok(snapshot.cards['pl1-7'].printingQuotes[1].quote);
});

test('UI matches the exact Platinum checklist and does not invent a Dialga #23 scan',()=>{
  const begin=parent.indexOf('const PLATINUM_NAMES=');
  const end=parent.indexOf('function reviewedLegendsAwakenedNumber',begin);
  const ctx=vm.createContext({
    normaliseNamedPrinting:p=>({type:p.type,foil:p.foil||'',subtype:'',size:'standard',stamp:p.stamp||[]}),
    namedVariantKey:p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp])),
    decodeNamedVariantKey:s=>{if(!s.startsWith('v141:'))return null;const [type,foil,subtype,size,stamp]=JSON.parse(decodeURIComponent(s.slice(5)));return {type,foil,subtype,size,stamp};}
  });
  vm.runInContext(parent.slice(begin,end),ctx);
  let count=0;
  for(const [id,card] of Object.entries(cases)){
    const options=ctx.getReviewedPlatinumOptions({id,...card});
    assert.ok(options,id);
    count+=options.length;
  }
  assert.equal(count,260);
  const options=(id,extra)=>ctx.getReviewedPlatinumOptions({id,...cases[id],...extra});
  assert.equal(options('pl1-23',{name:'Dialga G'}),null);
  assert.equal(options('pl1-23',{language:'ja'}),null);
  assert.equal(options('pl1-23')[1].key,'reverseHolo');
  assert.equal(options('pl1-SH4')[0].label,'Shiny Reverse Holo');
  assert.match(options('pl1-38')[2].label,/Flourish Deck/);
  const manifest=JSON.parse(readFileSync('../assets/variant-artwork/manifest.json','utf8')).byVariant;
  const entries=Object.keys(manifest).filter(k=>k.startsWith('pl1-'));
  assert.equal(entries.length,14);
  assert.ok(manifest['pl1-23:standard']);
  assert.equal(manifest['pl1-23:reverseHolo'],undefined);
});
