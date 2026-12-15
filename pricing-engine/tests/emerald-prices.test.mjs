import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {applyEmeraldPrices} from '../scripts/emerald-prices.mjs';

const now='2026-12-15T18:12:00Z', p=(type,...stamp)=>({type,stamp,size:'standard',foil:'',subtype:''});
const row=(printing,quote=null)=>({printing,quote});
const card=(n,name,printingQuotes=[])=>({id:'ex9-'+n,number:String(n),setId:'ex9',name,printingQuotes});
const snap=(...cards)=>({cards:Object.fromEntries(cards.map(x=>[x.id,x]))});
const entry=(idProduct,name,quote,idExpansion=1547)=>[{idProduct,name,idExpansion},{idProduct,...quote}];
const cm=(...xs)=>({updated:now,catalogue:new Map(xs.map(([p])=>[p.idProduct,p])),guide:new Map(xs.map(([,q])=>[q.idProduct,q]))});
const q=(c,t,s='')=>c.printingQuotes.find(r=>r.printing.type===t&&r.printing.stamp.join()===s)?.quote;
const expl='Exploud [Collect | Body Slam | Hyper Voice | Mega Throw]';
const gro='Grumpig [Psyshock | Teleport Blast]';
const pika='Pikachu [Pika Ball | Thundershock]';
const quote=(productId,amount)=>({productId,amount,currency:'EUR',source:'Cardmarket trend',updated:now});
test('Emerald separates UK Nationals from both booster Holo and the stamped Reverse',()=>{
 const a=card(3,'Exploud',[row(p('holo','national-championships'),quote(449503,12)),row(p('reverse')),row(p('holo','set-logo'))]);
 const s=snap(a), d=cm(entry(276514,expl,{trend:8,'trend-holo':22.82}),entry(449503,expl,{trend:12.1}));
 applyEmeraldPrices(s,null,null,d,now);
 assert.deepEqual(s.cards[a.id].printingQuotes.map(x=>x.printing),[p('reverse','set-logo'),p('normal','em-uk-national')]);
 assert.equal(q(s.cards[a.id],'reverse','set-logo').amount,22.82);
 assert.equal(q(s.cards[a.id],'normal','em-uk-national').productId,449503);
});
test('Grumpig Prerelease must not borrow an ordinary quote, and Pikachu low trend uses weekly',()=>{
 const a=card(29,'Grumpig',[row(p('normal','pre-release'),quote(276540,.53))]), b=card(60,'Pikachu'), s=snap(a,b);
 const d=cm(entry(276540,gro,{trend:.53,'trend-holo':48.95}),entry(276571,pika,{trend:.02,avg7:14.25,avg30:21.41,low:.2,'trend-holo':531.16}));
 applyEmeraldPrices(s,null,null,d,now);
 assert.equal(q(s.cards[a.id],'normal','pre-release'),null);
 assert.equal(q(s.cards[b.id],'normal').amount,14.25);
 assert.equal(q(s.cards[b.id],'reverse','set-logo').amount,531.16);
});
test('TCG deck SKU must have exact number and Normal bucket and not add a post-#89 Reverse',()=>{
 const a=card(1,'Blaziken'),b=card(90,'Altaria ex'),s=snap(a,b);
 const tcg={1840:{updated:now,products:[{productId:97710,categoryId:3,groupId:1840,name:'Blaziken - 1/106 (Non-Holo)',extendedData:[{name:'Number',value:'001/106'}]}],
  prices:[{productId:97710,subTypeName:'Normal',marketPrice:5.79}]}};
 applyEmeraldPrices(s,null,tcg,null,now);
 assert.equal(q(s.cards[a.id],'normal').amount,5.79);assert.equal(s.cards[b.id],b);
 tcg[1840].products[0].extendedData[0].value='001/108';
 const wrong=snap(a);applyEmeraldPrices(wrong,null,tcg,null,now);
 assert.equal(q(wrong.cards[a.id],'normal'),null);
});
test('Emerald remaps only the old matching participation stamp and bounds booster numbers',()=>{
 const h=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const fn=n=>{const i=h.indexOf('function '+n+'(');return h.slice(i,h.indexOf('\n}',i)+2)};
 const i=h.indexOf('const EMERALD_VERIFIED_PRINTINGS =');
 const data=h.slice(i,h.indexOf('});',i)+3);
 const cx=vm.createContext({getExpansionCardPrintingEvidence:c=>c.setId==='ex9'?{setId:'ex9'}:null,
   getHolonPhantomsNumber:()=>0, namedVariantKey:p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,'','','standard',p.stamp])),normaliseNamedPrinting:p=>p});
 vm.runInContext(data+'\n'+['getEmeraldPrintingNumber','getReviewedEmeraldPrinting','getLegacyEmeraldEventKey','hasExSetLogoBoosterReverse'].map(fn).join('\n'),cx);
 const old=mark=>'v141:'+encodeURIComponent(JSON.stringify(['holo','','','standard',[mark]]));
 assert.ok(decodeURIComponent(cx.getLegacyEmeraldEventKey(card(3,'Exploud'),old('national-championships'))).includes('"normal","","","standard",["em-uk-national"]'));
 assert.equal(cx.getLegacyEmeraldEventKey(card(3,'Exploud'),old('staff-national-championships')),'');
 assert.equal(cx.getLegacyEmeraldEventKey(card(35,'Loudred'),old('state-championships')),'');
 assert.equal(cx.hasExSetLogoBoosterReverse(card(89,'Multi Energy')),true);
 assert.equal(cx.hasExSetLogoBoosterReverse(card(90,'Altaria ex')),false);
});
