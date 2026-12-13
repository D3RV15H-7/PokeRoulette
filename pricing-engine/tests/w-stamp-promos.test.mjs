import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {applyWStampPrices,wStampSpecs} from '../scripts/thirtieth-variant-prices.mjs';

const now='2026-12-13T18:00:00Z';
const fresh=()=>({cards:Object.fromEntries(wStampSpecs.map(s=>[s.set+'-'+s.number,{
  setId:s.set,name:s.name,number:s.number,quote:{amount:2,currency:'EUR'},printingQuotes:[]
}]))});
const feed={1418:{updated:now,
  products:wStampSpecs.map(s=>({productId:s.productId,groupId:s.group,categoryId:3,name:s.title,
    extendedData:[{name:'Number',value:s.printed}]})),
  prices:wStampSpecs.map(s=>({productId:s.productId,subTypeName:'Normal',marketPrice:50,lowPrice:40}))}};
const direct={updated:now,
  catalogue:new Map(wStampSpecs.map(s=>[s.cm[0],{idProduct:s.cm[0],idExpansion:s.cm[1],name:s.cm[2]}])),
  guide:new Map(wStampSpecs.map(s=>[s.cm[0],{idProduct:s.cm[0],trend:58,avg7:54,avg30:53,low:30}]))};

test('all W Stamp quotes attach to the original numbered cards without replacing base prices',()=>{
  const snap=fresh();
  assert.equal(applyWStampPrices(snap,null,feed,direct,now).wStampPrices,7);
  for(const s of wStampSpecs){
    const card=snap.cards[s.set+'-'+s.number];
    assert.equal(card.quote.amount,2);
    assert.deepEqual(card.printingQuotes[0].printing,s.printing);
    assert.equal(card.printingQuotes[0].quote.productId,s.cm[0]);
    assert.equal(card.printingQuotes[0].quote.source,'Cardmarket trend');
  }
  assert.ok(!Object.keys(snap.cards).some(id=>id.startsWith('wp-')));
});
test('W Stamp fallback requires exact SKU/number, and suppresses an implausibly low market price',()=>{
  const snap=fresh(), corrupted=structuredClone(feed);
  corrupted[1418].products[0].extendedData[0].value='19/83';
  corrupted[1418].prices[1].lowPrice=746;
  assert.equal(applyWStampPrices(snap,null,corrupted,null,now).wStampPrices,5);
  assert.equal(snap.cards['base5-19'].printingQuotes.length,0);
  assert.equal(snap.cards['base5-32'].printingQuotes.length,0);
  assert.equal(snap.cards['base2-60'].printingQuotes[0].quote.productId,126209);
});
test('old standalone and alternate W ticks merge without ticking the unstamped base',()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const helpers=html.slice(html.indexOf('const W_STAMP_PROMOS = '),html.indexOf('function getNamedCardVariantDefinitions('));
  const variants=html.slice(html.indexOf('function normaliseNamedPrinting('),html.indexOf('function variantDisplayName('));
  const ctx={memCardCol:new Set(['wp-60','base1-58']),memSetCardCol:new Set(['fp_wstamppromos_19','base2-1']),
    memSetCardVariants:new Set(['fp_wstamppromos_60__standard','fp_jungle_60__holo','fp_teamrocket_19__standard']),
    normaliseVariantToken:v=>String(v||''),isExcludedCardPrinting:()=>false,invalidateSetVariantOwnershipIndex:()=>{}};
  vm.createContext(ctx);
  vm.runInContext(variants+helpers+`
    memSetCardVariants.add('fp_jungle_60__'+namedVariantKey(normaliseNamedPrinting({type:'normal',stamp:['w-promo']})));
    migrateWStampOwnership(); migrateWStampOwnership();
  `,ctx);
  const stamp='__v141:'+encodeURIComponent('["normal","","","standard",["wotc"]]');
  assert.deepEqual([...ctx.memSetCardCol],['base2-1']);
  assert.deepEqual([...ctx.memCardCol],['base1-58','base2-60']);
  assert.deepEqual([...ctx.memSetCardVariants].sort(),[
    'fp_jungle_60__holo','fp_jungle_60'+stamp,'fp_teamrocket_19__standard','fp_teamrocket_19'+stamp
  ].sort());
  assert.equal(vm.runInContext("getReviewedWStampPromo({id:'base2-060',name:'Pikachu',number:'60/64'})[0]",ctx),'base2');
  assert.equal(vm.runInContext("getReviewedWStampPromo({id:'base2-060',name:'Pikachu',number:'60/65'})",ctx),null);
});
