import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';
import {applyHeartGoldSoulSilverPrices} from '../scripts/heartgold-soulsilver-prices.mjs';

const source=readFileSync(new URL('../scripts/heartgold-soulsilver-prices.mjs',import.meta.url),'utf8');
const roster=JSON.parse('['+source.split('const cards = [\n')[1].split('];')[0].trim().replace(/,\s*$/,'')+']');
const now='2026-12-17T18:30:00Z';
const parent=readFileSync('index.html','utf8');
const cases=Object.fromEntries(roster.map(([n,name])=>['hgss1-'+n,{setId:'hgss1',number:n,name}]));

function evidence(){
  const catalogue=new Map(),guide=new Map(), products=[],prices=[];
  for (const [n,,cm,mt,t,tt,printed] of roster) {
    catalogue.set(cm,{idProduct:cm,idExpansion:1566,name:mt});
    guide.set(cm,{idProduct:cm,trend:5,avg7:6,avg30:7,'trend-holo':8,'avg7-holo':9,'avg30-holo':10});
    products.push({productId:t,categoryId:3,groupId:1402,name:tt,extendedData:[{name:'Number',value:printed}]});
    for (const subTypeName of ['Normal','Holofoil','Reverse Holofoil']) prices.push({productId:t,subTypeName,marketPrice:20});
  }
  const feeds={1402:{updated:now,products,prices}};
  const extras=JSON.parse(source.match(/^const extras=(.+);$/m)[1]);
  for (const [, , ,group,productId,name,value,subTypeName] of Object.values(extras).flat()){
    feeds[group]??={updated:now,products:[],prices:[]};
    feeds[group].products.push({productId,categoryId:3,groupId:group,name,extendedData:[{name:'Number',value}]});
    feeds[group].prices.push({productId,subTypeName,marketPrice:37});
  }
  return [feeds,{updated:now,catalogue,guide}];
}



test('HGSS has 124 individual main printings and exactly 105 regular Reverses',()=>{
  const snapshot={generatedAt:now,cards:structuredClone(cases)};
  const [feeds,cm]=evidence();
  assert.deepEqual(applyHeartGoldSoulSilverPrices(snapshot,null,feeds,cm),{heartGoldSoulSilverBasePrices:124,heartGoldSoulSilverReverses:105,heartGoldSoulSilverExtras:21});
  const card=n=>snapshot.cards['hgss1-'+n];
  for(const n of [105,109,110,111,112,113,114,115,120,122,'ONE'])assert.equal(card(n).printingQuotes.length,1);
  assert.deepEqual([111,112,113,114].map(n=>card(n).quote.productId),[279083,279084,279085,279086]);
  assert.equal(card('ONE').baseFinish,'normal');
  assert.equal(card(123).printingQuotes[1].quote.fieldSuffix,'-holo');
  assert.equal(card(28).printingQuotes[2].quote.productId,213013);
  assert.equal(card(28).printingQuotes[2].printing.type,'normal');
  assert.equal(card(7).printingQuotes[2].printing.subtype,'undaunted-expansion-symbol-error');
  assert.equal(card(100).printingQuotes[2].printing.foil,'professor-program');
});

test('wrong LEGEND number, Staff or wrong set never supplies an exact quote',()=>{
  const snapshot={generatedAt:now,cards:structuredClone(cases)};
  const [feeds,cm]=evidence();
  feeds[1423].products[0].name+=' [Staff]';
  snapshot.cards['hgss1-113'].number='114';
  cm.catalogue.get(279086).idExpansion=4272;
  applyHeartGoldSoulSilverPrices(snapshot,null,feeds,cm);
  assert.equal(snapshot.cards['hgss1-113'].printingQuotes,undefined);
  assert.equal(snapshot.cards['hgss1-114'].quote.productId,86917);
  assert.equal(snapshot.cards['hgss1-28'].printingQuotes[2].quote,null);
  assert.ok(snapshot.cards['hgss1-28'].printingQuotes[1].quote);
});
test('UI matches the exact HGSS checklist and does not claim a reused scan',()=>{
  const begin=parent.indexOf('const HEARTGOLD_SOULSILVER_NAMES=');
  const end=parent.indexOf('function reviewedLegendsAwakenedNumber',begin);
  const ctx=vm.createContext({
    normaliseNamedPrinting:p=>({type:p.type,foil:p.foil||'',subtype:p.subtype||'',size:'standard',stamp:p.stamp||[]}),
    namedVariantKey:p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp])),
    decodeNamedVariantKey:s=>{if(!s.startsWith('v141:'))return null;const [type,foil,subtype,size,stamp]=JSON.parse(decodeURIComponent(s.slice(5)));return {type,foil,subtype,size,stamp};}
  });
  vm.runInContext(parent.slice(begin,end),ctx);
  let count=0;
  for(const [id,card] of Object.entries(cases)){
    const options=ctx.getReviewedHeartGoldSoulSilverOptions({id,...card});
    assert.ok(options,id);
    count+=options.length;
  }


  assert.equal(count,250);
  const options=(id,extra)=>ctx.getReviewedHeartGoldSoulSilverOptions({id,...cases[id],...extra});
  assert.equal(options('hgss1-113',{printedNumber:'114/123'}),null);
  assert.equal(options('hgss1-28',{language:'ja'}),null);
  assert.equal(options('hgss1-ONE')[0].label,'Glossy');
  assert.match(options('hgss1-113')[0].label,/Top Half/);
  assert.match(options('hgss1-114')[0].label,/Bottom Half/);
  const oldPichu='v141:'+encodeURIComponent(JSON.stringify(['holo','','','standard',['pre-release']]));
  assert.equal(ctx.getHeartGoldSoulSilverOwnershipAlias({id:'hgss1-28',...cases['hgss1-28']},oldPichu),options('hgss1-28')[2].key);
  const manifest=JSON.parse(readFileSync('../assets/variant-artwork/manifest.json','utf8')).byVariant;
  const arts=[111,112,113,114].map(n=>manifest['hgss1-'+n+':standard'].image);
  assert.equal(new Set(arts).size,4);
  assert.ok(manifest['hgss1-28:'+options('hgss1-28')[2].key]);
  assert.equal(manifest['hgss1-28:reverseHolo'],undefined);
});
