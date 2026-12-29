import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {applyAuditedPrizePackPrices} from '../scripts/thirtieth-variant-prices.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(name){const i=html.indexOf('function '+name+'(');assert.ok(i>=0,name);return html.slice(i,html.indexOf('\n}',i)+2);}
const ctx=vm.createContext({reviewedJungleVariantNumber:()=>'',isReviewedFossilAerodactyl:()=>false,isReviewedIvyPikachu:()=>false,getReviewedWizardsMovieNumber:()=>'',normaliseNamedPrinting:p=>({foil:'',subtype:'',size:'standard',stamp:[],...p}),namedVariantKey:p=>JSON.stringify(p)});
for(const fn of ['isReviewedBlackBoltZekrom34','reviewedBlackBoltZekromOptions','isExcludedReviewedVariantPrinting'])vm.runInContext(extract(fn),ctx);
const card={name:'Zekrom ex',number:'034',id:'sv10.5b-034',setId:'sv10.5b',baseFinish:'holo',quote:{amount:.58},printingQuotes:[]};
test('two physical stamp positions and the two original rows, no generic or foreign duplicate',()=>{
 for(const id of ['sv10.5b-034','zsv10pt5-34']){
  const c={...card,id};const rows=ctx.reviewedBlackBoltZekromOptions(c);assert.equal(rows.length,4);
  assert.deepEqual(Array.from(rows,r=>r.label),['Holo','Stamp (Expansion Card)','Stamp (Play! Pokémon) · Left','Stamp (Play! Pokémon) · Right']);
  assert.equal(ctx.isExcludedReviewedVariantPrinting(c,{type:'holo',stamp:['player-rewards-program']}),true);
  assert.equal(ctx.isExcludedReviewedVariantPrinting(c,{type:'holo',subtype:'right-stamp',stamp:['player-rewards-program']}),false);
 }
 assert.equal(ctx.reviewedBlackBoltZekromOptions({...card,name:'Reshiram ex'}),null);
 assert.equal(ctx.reviewedBlackBoltZekromOptions({...card,number:'158'}),null);
});
test('Reviewed overseas English stamps are restored without changing Play! Pokémon rows',()=>{
 vm.runInContext(html.match(/^const GLOBAL_ENGLISH_PRINTINGS = .*;$/m)[0]+'\n'+html.match(/^const GLOBAL_ENGLISH_PRINTING_INDEX = .*;$/m)[0],ctx);
 for(const f of ['globalEnglishPrintingRows','isGlobalEnglishPrinting'])vm.runInContext(extract(f),ctx);
 for(const [c,p] of [[{id:'mep-120',number:'120',name:'Celebratory Fanfare'},{type:'holo',stamp:['game-on']}],[{id:'zsv10pt5-31',number:'031',name:'Eelektrik'},{type:'normal',stamp:['gym-challenge']}],[{id:'sv10.5b-079',number:'079',name:'Air Balloon'},{type:'normal',stamp:['gym-challenge']}],[{id:'sv10.5b-079',number:'079',name:'Air Balloon'},{type:'holo',foil:'cosmos',stamp:['great-ball-league']}]]) {
   assert.equal(ctx.isGlobalEnglishPrinting(c,p),true);
   assert.equal(ctx.isExcludedReviewedVariantPrinting(c,p),false);
 }
 assert.equal(ctx.isExcludedReviewedVariantPrinting({id:'basep-25',number:'25',name:'Pikachu'},{type:'normal',stamp:['gym-challenge']}),false);
});
test('daily Cardmarket exact product identities produce separate quotes, reject a wrong series',()=>{
 const now='2026-12-28T21:00:00Z',updated='2026-12-28T02:41:38+01:00';
 const spec=[{idProduct:864406,idExpansion:6425,name:'Zekrom ex [Slash | Voltage Burst]'},{idProduct:894193,idExpansion:6616,name:'Zekrom ex [Slash | Voltage Burst]'}];
 const guide=[{idProduct:864406,trend:1.94,avg7:2.04,avg30:2.14,low:.5},{idProduct:894193,trend:2.07,avg7:2.2,avg30:1.93,low:.9}];
 const direct={updated,catalogue:new Map(spec.map(x=>[x.idProduct,x])),guide:new Map(guide.map(x=>[x.idProduct,x]))};
 const snapshot={cards:{[card.id]:structuredClone(card)}};
 const result=applyAuditedPrizePackPrices(snapshot,{}, {},direct,now);assert.equal(result.auditedPrizePackPrices,2);
 const rows=snapshot.cards[card.id].printingQuotes;
 assert.deepEqual(rows.map(r=>[r.printing.subtype,r.quote.amount,r.quote.productId]),[['left-stamp',1.94,864406],['right-stamp',2.07,894193]]);
 assert.equal(snapshot.cards[card.id].quote.amount,.58);
 direct.catalogue.get(894193).idExpansion=6425;
 const wrong={cards:{[card.id]:structuredClone(card)}};
 assert.equal(applyAuditedPrizePackPrices(wrong,{}, {},direct,now).auditedPrizePackPrices,1);
 assert.equal(wrong.cards[card.id].printingQuotes.length,1);
});
