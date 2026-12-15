import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {applyDragonFrontiersPrices} from '../scripts/dragon-frontiers-prices.mjs';

const now='2026-12-15T12:00:00Z', stamp=(type,...stamp)=>({type,foil:'',subtype:'',size:'standard',stamp});
const row=(printing,quote=null)=>({printing,quote});
const card=(number,name,printingQuotes=[])=>({id:'ex15-'+number,setId:'ex15',name,number:String(number),printingQuotes});
const snap=(...cards)=>({cards:Object.fromEntries(cards.map(c=>[c.id,c]))});
const cm = (idProduct,name,values,idExpansion=1553)=>[{idProduct,idExpansion,name},{idProduct,...values}];
const direct=(...entries)=>({updated:now,catalogue:new Map(entries.map(([a])=>[a.idProduct,a])),
 guide:new Map(entries.map(([,b])=>[b.idProduct,b]))});
const pickQuote=(c,type,mark='')=>c.printingQuotes.find(x=>x.printing.type===type&&x.printing.stamp.join()===mark)?.quote;
const dragonair='Dragonair δ Delta Species [Wrap | Horn Attack]';
const elm="Professor Elm's Training Method";

test('Dragon Frontiers keeps Dragonair Standard, Stamped Reverse, and Prerelease separate',()=>{
 const s=snap(card(28,'Dragonair δ',[row(stamp('reverse')),row(stamp('normal','set-logo')),row(stamp('normal','staff'))]));
 const d=direct(cm(277233,dragonair,{trend:4,'trend-holo':41.08}),cm(882888,dragonair,{trend:657.01,avg7:233.13,avg30:176.69}));
 assert.equal(applyDragonFrontiersPrices(s,null,null,d,now).dragonFrontiersStampedReverses,1);
 const c=s.cards['ex15-28'];
 assert.equal(pickQuote(c,'reverse','set-logo').amount,41.08);
 assert.equal(pickQuote(c,'normal','pre-release').amount,233.13);
 assert.equal(pickQuote(c,'normal','pre-release').field,'avg7');
 assert.deepEqual(c.printingQuotes.map(x=>x.printing.stamp.join()),['staff','set-logo','pre-release']);
});

test('Dragon Frontiers exact Reverse Holofoil fallback rejects a different print number or normal bucket',()=>{
 const c=card(28,'Dragonair δ'); const product={productId:84907,name:'Dragonair (Delta Species)',
  categoryId:3,groupId:1411,extendedData:[{name:'Number',value:'28/101'}]};
 const f={1411:{products:[product],prices:[{productId:84907,subTypeName:'Normal',marketPrice:5},
  {productId:84907,subTypeName:'Reverse Holofoil',marketPrice:50}],updated:now}};
 let s=snap(c);
 applyDragonFrontiersPrices(s,null,f,null,now);
 assert.equal(pickQuote(s.cards[c.id],'reverse','set-logo').amount,50);
 product.extendedData[0].value='29/101';s=snap(c);
 applyDragonFrontiersPrices(s,null,f,null,now);
 assert.equal(pickQuote(s.cards[c.id],'reverse','set-logo'),null);
});

test('Dragon Frontiers gold stars are Holo-only and Professor Elm uses the Professor Program product',()=>{
 const e=card(79,elm), z=card(100,'Charizard ☆ δ'), m=card(101,'Mew ☆ δ'), s=snap(e,z,m);
 const d=direct(cm(566099,elm,{trend:255},4274),cm(277305,'Charizard Gold Star δ Delta Species [Rotating Claws | Dark Swirl]',{trend:2513.14,'trend-holo':200}),
  cm(277306,'Mew Gold Star δ Delta Species [Mimicry | Rainbow Wave]',{trend:1337.64}));
 applyDragonFrontiersPrices(s,null,null,d,now);
 assert.equal(pickQuote(s.cards[e.id],'normal','professor-program').amount,255);
 assert.deepEqual(s.cards[z.id].printingQuotes.map(x=>x.printing.type),['holo']);
 assert.equal(s.cards[z.id].quote.amount,2513.14);
 assert.equal(s.cards[m.id].quote.amount,1337.64);
});

test('app ranks Expansion Card before Prerelease and preserves the base and first-edition ranks',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const fn=n=>{const i=html.indexOf('function '+n+'(');return html.slice(i,html.indexOf('\n}',i)+2)};
 const cx=vm.createContext({decodeNamedVariantKey:()=>null,getHolonPhantomsNumber:()=>0,
  getExpansionCardPrintingEvidence:c=>c.name==='Dragonair δ'?{setId:'ex15'}:null});
 vm.runInContext(['sortSetCardVariantDefinitions','isDragonFrontiersStampedReverseCard','hasExSetLogoBoosterReverse'].map(fn).join('\n'),cx);
 const options=[
  {key:'pre',label:'Stamp (Prerelease)',printing:stamp('holo','pre-release')},
  {key:'ex',label:'Stamp (Expansion Card)',printing:stamp('normal','set-logo')},
  {key:'1st',label:'Stamp (1st Edition)',printing:stamp('holo','1st-edition')},
  {key:'standard',label:'Standard'}
 ];
 assert.deepEqual(cx.sortSetCardVariantDefinitions(undefined,options).map(x=>x.key),['standard','1st','ex','pre']);
 for(const o of options)delete o.printing;
 assert.deepEqual(cx.sortSetCardVariantDefinitions(undefined,options.reverse()).map(x=>x.key),['standard','1st','ex','pre']);
 assert.equal(cx.hasExSetLogoBoosterReverse(card(28,'Dragonair δ')),true);
 assert.equal(cx.hasExSetLogoBoosterReverse(card(90,'Dragonair δ')),false);
 assert.equal(cx.hasExSetLogoBoosterReverse(card(28,'Wrong card')),false);
});
