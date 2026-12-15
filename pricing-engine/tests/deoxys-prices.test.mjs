import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {applyDeoxysPrices} from '../scripts/deoxys-prices.mjs';
import {applyNumberedBaseRepairs} from '../scripts/numbered-base-repairs.mjs';
const now='2026-12-15T20:12:00Z', p=(type,stamp=[],foil='')=>({type,stamp,foil,subtype:'',size:'standard'});
const row=(printing)=>({printing,quote:null});
const card=(n,name,printingQuotes=[])=>({id:'ex8-'+n,number:String(n),setId:'ex8',name,printingQuotes});
const snap=(...cards)=>({cards:Object.fromEntries(cards.map(c=>[c.id,c]))});
const entry=(idProduct,name,values,idExpansion=1546)=>[{idProduct,name,idExpansion},{idProduct,...values}];
const cm=(...a)=>({updated:now,catalogue:new Map(a.map(([p])=>[p.idProduct,p])),guide:new Map(a.map(([,q])=>[q.idProduct,q]))});
const qStamp=(c,stamp)=>c.printingQuotes.find(r=>r.printing.stamp.join()===stamp)?.quote;
test('EX Deoxys keeps the stamped Reverse separate from the deck Holo',()=>{
 const n=16,c=card(n,'Deoxys',[row(p('normal',['set-logo'])),row(p('reverse')),row(p('holo',[],'pixel-cosmos'))]),s=snap(c);
 const f={1840:{updated:now,products:[{productId:174493,groupId:1840,categoryId:3,name:'Deoxys - 16/107 (EX Deoxys)',extendedData:[{name:'Number',value:'016/107'}]}],
  prices:[{productId:174493,subTypeName:'Holofoil',marketPrice:97.45}]}};
 const d=cm(entry(276419,'Deoxys [Form Change | Link Blast]',{trend:5.13,'trend-holo':200.66}));
 applyDeoxysPrices(s,null,f,d,now);
 assert.equal(qStamp(s.cards[c.id],'set-logo').amount,200.66);
 assert.deepEqual(s.cards[c.id].printingQuotes.map(r=>[r.printing.type,r.printing.foil,r.quote.productId]),[
  ['reverse','',276419],['holo','cosmos',174493]]);
 f[1840].prices[0].subTypeName='Normal'; const bad=snap(c);applyDeoxysPrices(bad,null,f,d,now);
 assert.equal(bad.cards[c.id].printingQuotes[1].quote,null);
});
test('Manectric Prerelease uses a distinct recent quote',()=>{
 const c=card(38,'Manectric'),s=snap(c);
 const a='Manectric [Thunder Spear | Magnetic Tackle]';
 applyDeoxysPrices(s,null,null,cm(entry(276441,a,{trend:2.28,'trend-holo':45.42}),entry(882854,a,{trend:344.59,avg7:143.09,avg30:143.09})),now);
 assert.equal(qStamp(s.cards[c.id],'pre-release').productId,882854);
 assert.equal(qStamp(s.cards[c.id],'pre-release').amount,143.09);
 assert.equal(qStamp(s.cards[c.id],'set-logo').amount,45.42);
});
test('reviewed conflicts clear only for exact numbered Holo products, with no invented Gold Star Reverse',()=>{
 const gs=card(107,'Rayquaza ☆'),df=card(98,'Deoxys ex');
 for(const c of [gs,df]){c.identityStatus='conflict';c.noPriceReason='identity_conflict'}
 const s=snap(gs,df); const d=cm(entry(276510,'Rayquaza Gold Star [Spiral Rush | Holy Star]',{trend:7019.09,'trend-holo':100}),
  entry(276501,'Deoxys ex [Form Change | Psyburst]',{trend:199.92}));
 assert.equal(applyNumberedBaseRepairs(s,null,null,d,now).numberedBaseRepaired,2);
 assert.equal(applyDeoxysPrices(s,null,null,d,now).deoxysHoloBases,2);
 assert.deepEqual(s.cards[gs.id].printingQuotes.map(r=>[r.printing.type,r.printing.stamp]),[['holo',[]]]);
 assert.equal(s.cards[gs.id].quote.productId,276510);
 const wrong=snap({...gs,name:'Rayquaza'},df);
 assert.equal(applyNumberedBaseRepairs(wrong,null,null,d,now).numberedBaseRepaired,1);
});
test('EX Deoxys named stamped Reverse alias stops at #95',()=>{
 const h=readFileSync(new URL('../index.html',import.meta.url),'utf8'), fn=n=>{let i=h.indexOf('function '+n+'(');return h.slice(i,h.indexOf('\n}',i)+2)};
 const cx=vm.createContext({getExpansionCardPrintingEvidence:c=>c.name==='Scramble Energy'?{setId:'ex8'}:null,getHolonPhantomsNumber:()=>0});
 vm.runInContext(['getDeoxysPrintingNumber','hasExSetLogoBoosterReverse'].map(fn).join('\n'),cx);
 assert.equal(cx.hasExSetLogoBoosterReverse(card(95,'Scramble Energy')),true);
 assert.equal(cx.hasExSetLogoBoosterReverse(card(96,'Scramble Energy')),false);
 assert.equal(cx.hasExSetLogoBoosterReverse(card(95,'Wrong identity')),false);
});
