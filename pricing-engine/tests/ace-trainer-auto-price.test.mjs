import test from 'node:test';
import assert from 'node:assert/strict';
import {applyCatalogueGapPrices} from '../scripts/thirtieth-variant-prices.mjs';
import {reviewedGapPriceRows} from '../scripts/reviewed-gap-price-rows.mjs';
const now='2026-12-28T22:30:00Z';
const printing={type:'holo',foil:'',subtype:'',size:'standard',stamp:['ace-trainer']};
const row=(stamp,quote=null)=>({printing:{...printing,stamp},quote});
const base=()=>({cards:{'mep-120':{name:'Celebratory Fanfare',setId:'mep',number:'120',baseFinish:'holo',quote:null,printingQuotes:[row([]),row(['game-on']),row(['ace-trainer'])]}}});
const feed=(price,expansion=6232)=>({updated:'2026-12-28T01:41:38Z',catalogue:new Map([[903004,{idProduct:903004,idExpansion:expansion,name:'Celebratory Fanfare'}],[914431,{idProduct:914431,idExpansion:6232,name:'Celebratory Fanfare'}]]),guide:new Map([[903004,{idProduct:903004,trend:price,avg7:price,avg30:price,low:price}],[914431,{idProduct:914431,trend:999,avg7:999,avg30:999,low:999}]])});
test('MEP120 Ace Trainer remains N/A until the exact Cardmarket V1 product has a usable price, never borrows Asia V2',()=>{
 const spec=reviewedGapPriceRows.find(r=>r.id==='mep-120');assert.deepEqual(spec.printing,printing);
 let s=base();applyCatalogueGapPrices(s,null,{},feed(null),now);assert.equal(s.cards['mep-120'].quote,null);
 applyCatalogueGapPrices(s,null,{},feed(123.45,9999),now);assert.equal(s.cards['mep-120'].quote,null);
 applyCatalogueGapPrices(s,null,{},feed(123.45),now);
 const c=s.cards['mep-120'];assert.equal(c.quote.amount,123.45);assert.equal(c.quote.productId,903004);
 const ace=c.printingQuotes.find(r=>r.printing.stamp.includes('ace-trainer'));
 assert.equal(ace.quote.amount,123.45);assert.equal(ace.quote.productId,903004);
 assert.equal(c.printingQuotes.find(r=>r.printing.stamp.includes('game-on')).quote,null);
});
