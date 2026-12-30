import test from 'node:test';
import assert from 'node:assert/strict';
import {preferredCardmarketMetric} from '../scripts/cardmarket-metric.mjs';
import {applyRollingMarketPolicy} from '../scripts/rolling-market-policy.mjs';
import {weeklyMarketEvidence} from '../scripts/weekly-market-policy.mjs';
const now='2026-12-30T22:00:00Z',updated='2026-12-30T02:00:00Z';
const quote=(productId,fieldSuffix,amount=3)=>({currency:'EUR',source:'Cardmarket trend',productId,fieldSuffix,amount,updated,via:'Cardmarket daily extract'});
const data=(rows)=>({updated,catalogue:new Map(rows.map(r=>[r.idProduct,r])),guide:new Map(rows.map(r=>[r.idProduct,r]))});
test('sales order, no asking prices, corroborated extremes held',()=>{
 assert.equal(preferredCardmarketMetric({avg30:17.69,avg7:16.39,trend:15.73}).amount,17.69);
 assert.equal(preferredCardmarketMetric({avg30:0,avg7:4,trend:6}).field,'avg7');
 assert.equal(preferredCardmarketMetric({avg7:0,trend:2}).field,'trend');
 assert.equal(preferredCardmarketMetric({avg:12,low:10,avg1:8}),null);
 assert.equal(preferredCardmarketMetric({avg30:500,avg7:4,avg1:5,trend:4}).field,'avg7');
 assert.equal(preferredCardmarketMetric({avg30:.02,avg7:.03,trend:.02,low:.02}).amount,.02);
});
test('ordinary, reverse and stamped rows use their own exact product and bucket',()=>{
 const p={type:'normal',size:'standard'},r={type:'reverse',size:'standard'},stamp={type:'holo',size:'standard',stamp:['expansion']};
 const base=quote(10,'',2),reverse=quote(10,'-holo',9),alt=quote(23,'',12);
 const card={name:'Pikachu',number:'1',setId:'test',baseFinish:'normal',quote:base,printingQuotes:[{printing:p,quote:base},{printing:r,quote:reverse},{printing:stamp,quote:alt}]};
 const snapshot={generatedAt:now,cards:{'test-1':card}};
 applyRollingMarketPolicy(snapshot,null,data([{idProduct:10,avg30:3,'avg30-holo':11},{idProduct:23,avg30:18}]));
 assert.deepEqual([card.quote.amount,...card.printingQuotes.map(x=>x.quote.amount)],[3,3,11,18]);
 assert.deepEqual(card.printingQuotes.map(x=>x.quote.productId),[10,10,23]);
 assert.deepEqual(card.printingQuotes.map(x=>x.quote.fieldSuffix),['','-holo','']);
 assert.equal(card.quote.source,'Cardmarket 30-day avg');
 assert.equal(card.quote.updated,updated);
});
test('never infer an ambiguous suffix or restore blocked identity; exact TCG fallback stays',()=>{
 const q=quote(10,undefined,3);delete q.fieldSuffix;
 const unknown={quote:q,printingQuotes:[]};
 const blocked={identityStatus:'conflict',quote:quote(10,''),printingQuotes:[]};
 const tcg={quote:{source:'TCGplayer market',currency:'USD',productId:4,amount:6},printingQuotes:[]};
 const snapshot={generatedAt:now,cards:{unknown,blocked,tcg}};
 applyRollingMarketPolicy(snapshot,null,data([{idProduct:10,trend:3,'trend-holo':3,avg30:4,'avg30-holo':8}]));
 assert.equal(unknown.quote,q);assert.equal(blocked.quote.source,'Cardmarket trend');assert.equal(tcg.quote.amount,6);
});
test('a previously vetted exact Cardmarket binding can recover a quote absent from Trend',()=>{
 const card={quote:null,printingQuotes:[],noPriceReason:'weekly_or_exact_market_unavailable'};
 Object.defineProperty(card,weeklyMarketEvidence,{value:{quote:quote(10,''),market:{productId:10,fieldSuffix:''}}});
 applyRollingMarketPolicy({generatedAt:now,cards:{'a-1':card}},null,data([{idProduct:10,avg30:8}]));
 assert.equal(card.quote.amount,8);
});
test('the app uses the same four source names and priority for exact detail fallbacks',async()=>{
 const {readFile}=await import('node:fs/promises');
 const vm=await import('node:vm');
 const html=await readFile('index.html','utf8');
 const ctx=vm.createContext({getNumericPrice:v=>Number(v)>0?Number(v):null,convertTcgQuote:q=>q.amount});
 const start=html.indexOf('function preferredCardmarketMetricForViewer('),end=html.indexOf('function getTcgDexBasePriceGBP(',start);
 vm.runInContext(html.slice(start,end),ctx);
 const data={cardmarket:{trend:15.73,avg7:16.39,avg30:17.69},tcgplayer:{marketPrice:20}};
 assert.equal(ctx.getPriceFromTcgDexVariantPricing(data,true).amount,17.69);
 delete data.cardmarket.avg30;assert.equal(ctx.getPriceFromTcgDexVariantPricing(data,true).source,'Cardmarket 7-day avg');
 delete data.cardmarket.avg7;assert.equal(ctx.getPriceFromTcgDexVariantPricing(data,true).source,'Cardmarket trend');
 delete data.cardmarket.trend;assert.equal(ctx.getPriceFromTcgDexVariantPricing(data,true).source,'TCGplayer market');
 const fn=html.slice(html.indexOf('function getPrintingPriceSource('),html.indexOf('function calculateProfileValues('));
 assert.ok(fn.includes("label:'CM AVG30'")&&fn.includes("label:'CM AVG7'")&&fn.includes("label:'CM Trend'")&&fn.includes("label:'TCGPlayer Trend'"));
});
