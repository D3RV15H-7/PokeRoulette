import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {applyCrystalGuardiansPrices, CRYSTAL_GUARDIANS} from '../scripts/crystal-guardians-prices.mjs';
const now='2026-12-15T11:28:00Z';
const p=(type,stamp=[],foil='')=>({type,foil,subtype:'',size:'standard',stamp});
const row=(printing,quote=null)=>({printing,quote});
const old={amount:4,currency:'EUR',source:'Cardmarket trend'};
const card=(n,name,printingQuotes=[])=>({id:'ex14-'+n,setId:'ex14',name,number:String(n),baseFinish:'normal',quote:old,printingQuotes});
const snap=(...cards)=>({cards:Object.fromEntries(cards.map(c=>[c.id,c]))});
const product=(productId,name,groupId,value)=>({productId,name,groupId,categoryId:3,extendedData:[{name:'Number',value}]});
const price=(productId,subTypeName,marketPrice)=>({productId,subTypeName,marketPrice});

test('Crystal Guardians resolves all 88 exact stamped booster reverses, leaving other editions in place',()=>{
 assert.deepEqual(Object.keys(CRYSTAL_GUARDIANS).map(Number),Array.from({length:88},(_,i)=>i+1));
 assert.equal(new Set(Object.values(CRYSTAL_GUARDIANS).map(r=>r[1])).size,88);
 assert.equal(new Set(Object.values(CRYSTAL_GUARDIANS).map(r=>r[3])).size,88);
 const [name,id,title,sku,tcgName,number]=CRYSTAL_GUARDIANS[43];
 const c=card(43,name,[row(p('normal',['set-logo'])),row(p('reverse')),row(p('normal',['state-championships']))]);
 const no=card(89,'Aggron ex');
 const s=snap(c,no);
 const d={updated:now,catalogue:new Map([[id,{idProduct:id,idExpansion:1552,name:title}]]),
   guide:new Map([[id,{idProduct:id,trend:190,'trend-holo':0,'avg7-holo':5,'avg30-holo':7}]])};
 const feeds={1395:{products:[product(sku,tcgName,1395,number)],prices:[price(sku,'Normal',3),price(sku,'Reverse Holofoil',8)],updated:now}};
 assert.equal(applyCrystalGuardiansPrices(s,null,feeds,d,now).crystalGuardiansStampedReverses,1);
 assert.equal(s.cards[c.id].quote,old);
 assert.equal(s.cards[no.id],no);
 assert.deepEqual(s.cards[c.id].printingQuotes.map(r=>r.printing),[p('normal',['state-championships']),p('reverse',['set-logo'])]);
 assert.equal(s.cards[c.id].printingQuotes[1].quote.source,'Cardmarket 7-day avg');
 d.catalogue.get(id).name='Other Wartortle';
 const fallback=snap(c);
 applyCrystalGuardiansPrices(fallback,null,feeds,d,now);
 assert.equal(fallback.cards[c.id].printingQuotes[1].quote.amount,8);
 feeds[1395].products[0].extendedData[0].value='42/100';
 const refused=snap(c);
 applyCrystalGuardiansPrices(refused,null,feeds,d,now);
 assert.equal(refused.cards[c.id].printingQuotes[1].quote,null);
});

test('Crystal Guardians keeps exact Dugtrio, deck Cosmos and Ivysaur prerelease prices separate',()=>{
 const dug=card(5,'Dugtrio'), blast=card(14,'Blastoise'), ivy=card(35,'Ivysaur'); const s=snap(dug,blast,ivy);
 const f={
  1395:{products:[product(85001,'Dugtrio',1395,'5/100')],prices:[price(85001,'Holofoil',11),price(85001,'Reverse Holofoil',21)],updated:now},
  1840:{products:[product(177126,'Dugtrio - 5/100 (EX Crystal Guardians)',1840,'005/100'),product(174489,'Blastoise - 14/100 (EX Crystal Guardians)',1840,'014/100')],prices:[price(177126,'Normal',16),price(174489,'Holofoil',45)],updated:now}
 };
 const d={updated:now,catalogue:new Map([[882878,{idProduct:882878,idExpansion:1552,name:CRYSTAL_GUARDIANS[35][2]}]]),
   guide:new Map([[882878,{idProduct:882878,trend:120}]])};
 applyCrystalGuardiansPrices(s,null,f,d,now);
 assert.equal(s.cards[dug.id].quote.productId,177126);
 assert.equal(s.cards[dug.id].printingQuotes.find(x=>x.printing.type==='holo').quote.amount,11);
 assert.equal(s.cards[dug.id].printingQuotes.find(x=>x.printing.type==='reverse').quote.amount,21);
 assert.equal(s.cards[blast.id].printingQuotes.find(x=>x.printing.foil==='cosmos').quote.productId,174489);
 assert.equal(s.cards[ivy.id].printingQuotes.find(x=>x.printing.stamp?.join()==='pre-release').quote.productId,882878);
});

test('only checklist #1–88 and exact matched Crystal Guardians app identities get the stamped reverse alias',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'); const pick=n=>{let i=html.indexOf('function '+n+'(');return html.slice(i,html.indexOf('\n}',i)+2)};
 const ctx=vm.createContext({getHolonPhantomsNumber:()=>0,getExpansionCardPrintingEvidence:c=>c.name==='Dugtrio'?{setId:'ex14'}:null});
 vm.runInContext(['getCrystalGuardiansReviewedNumber','hasExSetLogoBoosterReverse'].map(pick).join('\n'),ctx);
 assert.equal(ctx.hasExSetLogoBoosterReverse(card(5,'Dugtrio')),true);
 assert.equal(ctx.hasExSetLogoBoosterReverse(card(89,'Dugtrio')),false);
 assert.equal(ctx.hasExSetLogoBoosterReverse(card(5,'Wrong Card')),false);
});

test('audited Charizard low Holo trend uses 7-day Holo, not the stamped reverse',()=>{
 const [name,id,title]=CRYSTAL_GUARDIANS[4];
 const c=card(4,name); const s=snap(c);
 const d={updated:now,catalogue:new Map([[id,{idProduct:id,idExpansion:1552,name:title}]]),
  guide:new Map([[id,{idProduct:id,trend:27.92,low:37,avg1:129.95,avg7:174.28,avg30:306.81,'trend-holo':248.42}]])};
 applyCrystalGuardiansPrices(s,null,null,d,now);
 assert.equal(s.cards[c.id].quote.amount,174.28);
 assert.equal(s.cards[c.id].quote.source,'Cardmarket 7-day avg');
 assert.equal(s.cards[c.id].printingQuotes.find(x=>x.printing.type==='reverse').quote.amount,248.42);
});
