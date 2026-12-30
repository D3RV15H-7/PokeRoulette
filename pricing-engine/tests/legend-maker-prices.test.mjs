import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {applyLegendMakerPrices} from '../scripts/legend-maker-prices.mjs';
const now='2026-12-15T17:44:00Z';
const p=(type,...stamp)=>({type,stamp,foil:'',subtype:'',size:'standard'});
const card=(n,name,ps=[])=>({id:'ex12-'+n,setId:'ex12',number:String(n),name,printingQuotes:ps.map(printing=>({printing,quote:null}))});
const snap=(...c)=>({cards:Object.fromEntries(c.map(x=>[x.id,x]))});
const entry=(idProduct,name,guide,idExpansion=1550)=>[{idProduct,idExpansion,name},{idProduct,...guide}];
const cm=(...e)=>({updated:now,catalogue:new Map(e.map(([p])=>[p.idProduct,p])),guide:new Map(e.map(([,q])=>[q.idProduct,q]))});
const price=(card,t,s='')=>card.printingQuotes.find(r=>r.printing.type===t&&r.printing.stamp.join()===s)?.quote;
const pika='Pikachu δ Delta Species [Thunder Wave | Iron Tail]';
const aero='Aerodactyl [Power Blow | Speed Stroke]';
const tenta='Tentacruel [Reactive Shield | Water Arrow | Fury Strikes]';
const skit='Skitty [Important Errands | Jump On]';
test('Legend Maker does not merge its regular, stamped reverse, and standalone promo prices',()=>{
 const a=card(45,'Tentacruel',[p('normal','set-logo'),p('reverse'),p('normal','staff')]), b=card(64,'Skitty');
 const s=snap(a,b), d=cm(entry(276922,tenta,{trend:3.58,'trend-holo':21.32}),entry(882858,tenta,{trend:93.82,'trend-holo':65}),
  entry(276941,skit,{trend:1.19,'trend-holo':19.57}),entry(679290,skit,{trend:75.02}));
 assert.equal(applyLegendMakerPrices(s,null,null,d,now).legendMakerPromoStamps,2);
 assert.equal(price(s.cards[a.id],'reverse','set-logo').amount,21.32);
 assert.equal(price(s.cards[a.id],'normal','pre-release').amount,93.82);
 assert.equal(price(s.cards[b.id],'normal','kraze-club').amount,75.02);
 assert.deepEqual(s.cards[a.id].printingQuotes.map(r=>r.printing.stamp.join()),['staff','set-logo','pre-release']);
});
test('Legend Maker #1 picks the weekly Holo value but does not borrow it for a stamped Reverse',()=>{
 const a=card(1,'Aerodactyl'),s=snap(a);
 applyLegendMakerPrices(s,null,null,cm(entry(276878,aero,{trend:5.1,low:6.45,avg7:19.64,avg30:28.41,'trend-holo':50.06})),now);
 assert.equal(s.cards[a.id].quote.field,'avg7');
 assert.equal(price(s.cards[a.id],'reverse','set-logo').amount,50.06);
});
test('the Pikachu box topper uses its exact 30-day sale average after unreliable Trend',()=>{
 const a=card(93,'Pikachu δ'),s=snap(a);
 const tcg={1378:{updated:now,products:[{productId:88107,groupId:1378,categoryId:3,name:'Pikachu (Delta Species)',extendedData:[{name:'Number',value:'93/92'}]}],
   prices:[{productId:88107,subTypeName:'Holofoil',marketPrice:252.01},{productId:88107,subTypeName:'Normal',marketPrice:2}]}};
 const d=cm(entry(276970,pika,{trend:3.46,low:28,avg7:74.14,avg30:246.59,'trend-holo':53.63}));
 applyLegendMakerPrices(s,null,tcg,d,now);
 assert.deepEqual(s.cards[a.id].printingQuotes.map(r=>r.printing.type),['holo']);
 assert.equal(s.cards[a.id].quote.amount,246.59);
 assert.equal(s.cards[a.id].quote.source,'Cardmarket 30-day avg');
 assert.equal(s.cards[a.id].quote.productId,276970);
 tcg[1378].products[0].extendedData[0].value='93/100';
 d.catalogue.get(276970).idExpansion=999;
 const wrong=snap(a);applyLegendMakerPrices(wrong,null,tcg,d,now);
 assert.equal(wrong.cards[a.id].quote,null);
});
test('Legend Maker stamped booster ownership alias is limited to checked #1–82',()=>{
 const h=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const fn=n=>{const i=h.indexOf('function '+n+'(');return h.slice(i,h.indexOf('\n}',i)+2)};
 const cx=vm.createContext({getHolonPhantomsNumber:()=>0,getExpansionCardPrintingEvidence:c=>c.name==='Tentacruel'?{setId:'ex12'}:null});
 vm.runInContext(['isLegendMakerStampedReverseCard','hasExSetLogoBoosterReverse'].map(fn).join('\n'),cx);
 assert.equal(cx.hasExSetLogoBoosterReverse(card(45,'Tentacruel')),true);
 assert.equal(cx.hasExSetLogoBoosterReverse(card(83,'Tentacruel')),false);
 assert.equal(cx.hasExSetLogoBoosterReverse(card(45,'Other printing')),false);
});
