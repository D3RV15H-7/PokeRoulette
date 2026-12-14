import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {applyPowerKeepersPrices,POWER_KEEPERS} from '../scripts/power-keepers-prices.mjs';

const now='2026-12-14T09:28:00Z';
const p=(type,stamp=[])=>({type,foil:'',subtype:'',size:'standard',stamp});
const row=(printing,quote=null)=>({printing,quote});
const base={amount:3.55,currency:'EUR',source:'Cardmarket trend'};
const product=(productId,name,groupId,value)=>({productId,name,groupId,categoryId:3,extendedData:[{name:'Number',value}]});
const market=(productId,subTypeName,marketPrice)=>({productId,subTypeName,marketPrice});
function card(n,name,printingQuotes=[]){
 return {id:'ex16-'+n,setId:'ex16',number:String(n),name,baseFinish:'normal',quote:base,printingQuotes};
}
function snap(...cards){return {cards:Object.fromEntries(cards.map(c=>[c.id,c]))};}

test('all 91 numbered booster parallels are reviewed; stamped and plain aliases produce one separately priced row',()=>{
 assert.deepEqual(Object.keys(POWER_KEEPERS).map(Number),Array.from({length:91},(_,i)=>i+1));
 assert.equal(new Set(Object.values(POWER_KEEPERS).map(r=>r[1])).size,91);
 assert.equal(new Set(Object.values(POWER_KEEPERS).map(r=>r[3])).size,91);
 const [name,cm,cmName]=POWER_KEEPERS[6];
 const c=card(6,name,[row(p('reverse')),row(p('holo',['set-logo'])),row(p('holo',['eb-games']))]);
 const outside=card(92,'Absol ex');
 const s=snap(c,outside);
 const d={updated:now,catalogue:new Map([[cm,{idProduct:cm,idExpansion:1554,name:cmName}]]),
  guide:new Map([[cm,{idProduct:cm,trend:400,'trend-holo':0,'avg7-holo':21,'avg30-holo':21,'low-holo':12}]])};
 assert.equal(applyPowerKeepersPrices(s,null,null,d,now).powerKeepersStampedReverses,1);
 const out=s.cards[c.id];
 assert.equal(out.quote,base);
 assert.equal(s.cards[outside.id],outside);
 assert.deepEqual(out.printingQuotes.map(r=>r.printing),[p('holo',['eb-games']),p('reverse',['set-logo'])]);
 const q=out.printingQuotes[1].quote;
 assert.equal(q.amount,21);
 assert.equal(q.source,'Cardmarket 7-day avg');
 assert.equal(q.fieldSuffix,'-holo');
});

test('fallback requires the exact TCGplayer collector number, group and reverse finish',()=>{
 const [name,, ,tcg,title,num]=POWER_KEEPERS[57];
 const c=card(57,name),s=snap(c);
 const feed={1383:{updated:now,products:[product(tcg,title,1383,num)],prices:[market(tcg,'Normal',1),market(tcg,'Reverse Holofoil',26)]}};
 applyPowerKeepersPrices(s,null,feed,null,now);
 assert.equal(s.cards[c.id].printingQuotes[0].quote.amount,26);
 const accepted=structuredClone(s);
 feed[1383].products[0].extendedData[0].value='57/110';
 applyPowerKeepersPrices(s,null,feed,null,now);
 // A recently verified exact quote can survive a feed outage, but an
 // unrelated or ambiguous listing does not produce a replacement quote.
 assert.equal(s.cards[c.id].printingQuotes[0].quote.amount,26);
 const newCard=snap(c);
 applyPowerKeepersPrices(newCard,null,feed,null,now);
 assert.equal(newCard.cards[c.id].printingQuotes[0].quote,null);
 applyPowerKeepersPrices(newCard,accepted,null,null,now);
 assert.equal(newCard.cards[c.id].printingQuotes[0].quote.productId,tcg);
});

test('deck Non Holo, booster Holo, Cosmos and Prerelease keep distinct price buckets',()=>{
 const c=card(8,'Delcatty'), d=card(14,'Dusclops'), e=card(27,'Cacturne');
 const s=snap(c,d,e);
 const feeds={
  1383:{updated:now,products:[product(84739,'Delcatty',1383,'8/108')],prices:[market(84739,'Holofoil',10),market(84739,'Reverse Holofoil',25)]},
  1840:{updated:now,products:[product(177121,'Delcatty - 8/108 (EX Power Keepers)',1840,'008/108'),product(177120,'Dusclops - 14/108 (EX Power Keepers)',1840,'014/108')],prices:[market(177121,'Normal',1),market(177120,'Holofoil',4)]},
  2374:{updated:now,products:[product(270475,'Cacturne - 27/108 (Prerelease)',2374,'027/108')],prices:[market(270475,'Normal',40)]}
 };
 applyPowerKeepersPrices(s,null,feeds,null,now);
 assert.equal(s.cards[c.id].quote.amount,1);
 assert.equal(s.cards[c.id].printingQuotes.find(r=>r.printing.type==='holo').quote.amount,10);
 assert.equal(s.cards[d.id].printingQuotes.find(r=>r.printing.foil==='cosmos').quote.amount,4);
 assert.equal(s.cards[e.id].printingQuotes.find(r=>r.printing.stamp.join()==='pre-release').quote.productId,270475);
});

test('app routes only exact numbered Power Keepers parallels through the owned Reverse alias',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const pick=name=>{
  const a=html.indexOf('function '+name+'(');
  return html.slice(a,html.indexOf('\n}',a)+2);
 };
 const ctx=vm.createContext({getHolonPhantomsNumber:()=>0,getExpansionCardPrintingEvidence:c=>
  c.setId==='ex16'&&c.name==='Delcatty'?{setId:'ex16'}:null});
 vm.runInContext(['isPowerKeepersStampedReverseCard','hasExSetLogoBoosterReverse','isExDeltaSpeciesReverseAlias'].map(pick).join('\n'),ctx);
 assert.equal(ctx.hasExSetLogoBoosterReverse(card(8,'Delcatty')),true);
 assert.equal(ctx.hasExSetLogoBoosterReverse(card(8,'Wrong Card')),false);
 assert.equal(ctx.hasExSetLogoBoosterReverse(card(92,'Delcatty')),false);
 assert.equal(ctx.isExDeltaSpeciesReverseAlias(p('holo',['set-logo'])),true);
 assert.equal(ctx.isExDeltaSpeciesReverseAlias(p('holo',['pre-release'])),false);
 assert.match(html,/key:'reverseHolo', label:'Stamped Reverse'/);
});
