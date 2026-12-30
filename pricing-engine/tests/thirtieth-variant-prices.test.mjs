import test from 'node:test';
import assert from 'node:assert/strict';
import {printings,applyThirtiethVariantPrices,fetchThirtiethVariantPrices} from '../scripts/thirtieth-variant-prices.mjs';
const now='2026-12-11T22:00:00Z',updated='2026-12-11T20:00:00Z';
const baseQuote={amount:0.05,currency:'EUR',source:'Cardmarket trend'};
const records=()=>({cards:Object.fromEntries(printings.map(s=>['30th-'+s.number,{
 setId:'30th',number:s.number,name:s.name,quote:baseQuote,printingQuotes:[{printing:{type:'normal',stamp:['30th-anniversary']},quote:baseQuote}]
}]))});
function feeds(){
 const groups={};
 for(const s of printings){
  const g=groups[s.group]??=( {updated,products:[],prices:[]} );
  g.products.push({productId:s.productId,categoryId:3,groupId:s.group,name:s.title,
   extendedData:[{name:'Number',value:s.number+'/128'}]});
  g.prices.push({productId:s.productId,subTypeName:s.bucket,marketPrice:s.number==='063'?7.66:0.32});
 }
 return groups;
}
test('fills all nine exact variants without touching the base or adding a second key',()=>{
 const snapshot=records(),feed=feeds();
 for(let i=0;i<2;i++) assert.equal(applyThirtiethVariantPrices(snapshot,null,feed,now).thirtiethVariantPrices,9);
 for(const s of printings){
  const card=snapshot.cards['30th-'+s.number];
  assert.equal(card.quote,baseQuote);
  assert.equal(card.printingQuotes.length,2);
  const last=card.printingQuotes[1];
  assert.deepEqual(last.printing,s.printing);
  assert.equal(last.quote.productId,s.productId);
  assert.equal(last.quote.finishBucket,s.bucket);
 }
});
test('rejects wrong marketplace group, printed number, finish, stale feeds and crossed set cards',()=>{
 const snapshot=records(),feed=feeds();
 feed[1840].products[0].extendedData[0].value='057/103';
 feed[1840].products[1].groupId=2374;
 feed[1840].prices[2].subTypeName='Holofoil';
 feed[2289].updated='2026-11-01T00:00:00Z';
 snapshot.cards['30th-063'].setId='me06';
 const result=applyThirtiethVariantPrices(snapshot,null,feed,now);
 assert.equal(result.thirtiethVariantPrices,4);
 for(const n of ['057','114','117','116','063'])assert.equal(snapshot.cards['30th-'+n].printingQuotes.length,1);
});
test('keeps exact CM when available; retains an exact dated TCGplayer quote only on outage',()=>{
 const feed=feeds(),previous=records(),snapshot=records();
 applyThirtiethVariantPrices(previous,null,feed,now);
 const s=printings[0];
 snapshot.cards['30th-057'].printingQuotes.push({printing:s.printing,quote:baseQuote});
 const report=applyThirtiethVariantPrices(snapshot,previous,{},now);
 assert.equal(report.thirtiethVariantPricesRetained,8);
 assert.equal(snapshot.cards['30th-057'].printingQuotes.at(-1).quote,baseQuote);
 assert.equal(snapshot.cards['30th-063'].printingQuotes.at(-1).quote.updated,updated);
 const empty=records();
 assert.equal(applyThirtiethVariantPrices(empty,previous,{},'2027-01-01T00:00:00Z').thirtiethVariantPrices,0);
});
test('independent group outage leaves other source groups intact',async()=>{
 const feed=feeds();
 const extracted=await fetchThirtiethVariantPrices(async (url,opts)=>{
  assert.equal(opts.headers['User-Agent'],'PokeRoulette-daily-price-snapshot/1');
  if(url.endsWith('/last-updated.txt'))return new Response(updated);
  const [,group,kind]=url.match(/\/(\d+)\/(products|prices)$/);
  if(group==='2374'||!feed[group])return new Response('',{status:503});
  return Response.json({success:true,results:feed[group][kind]});
 },now);
 assert.deepEqual(Object.keys(extracted).sort(),['1840','2289']);
});

test('adds Delta Reign promos and decks without modifying the numbered Holo or Reverse',async()=>{
 const {deltaReignPrintings,applyDeltaReignVariantPrices}=await import('../scripts/thirtieth-variant-prices.mjs');
 const snapshot=records(), feed=feeds();
 for(const s of deltaReignPrintings){
  snapshot.cards['me06-'+s.number]={setId:'me06',number:s.number,name:s.name,quote:baseQuote,
   printingQuotes:[{printing:{type:'holo'},quote:baseQuote},{printing:{type:'reverse'},quote:baseQuote}]};
  feed[s.group].products.push({productId:s.productId,categoryId:3,groupId:s.group,name:s.title,
   extendedData:[{name:'Number',value:s.number+'/103'}]});
  feed[s.group].prices.push({productId:s.productId,subTypeName:s.bucket,marketPrice:0.8});
 }
 const original=structuredClone(snapshot);
 assert.equal(applyDeltaReignVariantPrices(snapshot,null,feed,now).deltaReignVariantPrices,5);
 for(const s of deltaReignPrintings){
  const id='me06-'+s.number, r=snapshot.cards[id], q=r.printingQuotes.at(-1);
  assert.deepEqual(r.printingQuotes.slice(0,2),original.cards[id].printingQuotes);
  assert.equal(r.quote,baseQuote);
  assert.equal(q.quote.productId,s.productId);
  assert.deepEqual(q.printing,s.printing);
 }
 assert.equal(applyThirtiethVariantPrices(snapshot,null,feed,now).thirtiethVariantPrices,9);
 original.cards['me06-021'].setId='me6';
 original.cards['me06-026'].name='Groudon';
 feed[2374].products.find(x=>x.productId===728590).extendedData[0].value='045/128';
 assert.equal(applyDeltaReignVariantPrices(original,null,feed,now).deltaReignVariantPrices,2);
});

test('six reviewed prices preserve existing card quotes and match exact stamped finishes',async()=>{
 const {perfectOrderStamps,raichuDeckStamps,applyPrizePackAndBattleAcademyPrices}=await import('../scripts/thirtieth-variant-prices.mjs');
 const snapshot={cards:{}},feed={},direct={updated,catalogue:new Map(),guide:new Map()};
 for(const [set,denom,specs] of [['me03','/088',perfectOrderStamps],['smp','',raichuDeckStamps]])for(const s of specs){
  snapshot.cards[set+'-'+s.number]??={setId:set,number:s.number,name:s.name,quote:baseQuote,printingQuotes:[]};
  const g=feed[s.group]??={updated,products:[],prices:[]};
  g.products.push({productId:s.productId,categoryId:3,groupId:s.group,name:s.title,extendedData:[{name:'Number',value:s.number+denom}]});
  g.prices.push({productId:s.productId,subTypeName:s.bucket,marketPrice:s.productId/1000000});
  if(s.cm){const [idProduct,idExpansion,name]=s.cm;direct.catalogue.set(idProduct,{idProduct,idExpansion,name});
   direct.guide.set(idProduct,{idProduct,trend:0.33,avg7:0.32,avg30:0.31,avg1:0.33,low:0.05});}
 }
 const fresh=structuredClone(snapshot);
 assert.equal(applyPrizePackAndBattleAcademyPrices(snapshot,null,feed,direct,now).reviewedStampVariantPrices,6);
 assert.equal(snapshot.cards['me03-070'].quote,baseQuote);
 assert.equal(snapshot.cards['me03-070'].printingQuotes[0].quote.productId,894204);
 assert.equal(snapshot.cards['me03-070'].printingQuotes[0].quote.source,'Cardmarket trend');
 assert.deepEqual(snapshot.cards['me03-088'].printingQuotes.map(v=>v.quote.productId),[704460,704461]);
 assert.deepEqual(snapshot.cards['smp-SM65'].printingQuotes.map(v=>v.quote.productId),[219106,219107]);
 direct.guide.get(894204).trend=0;
 feed[2686].prices.find(v=>v.productId===219107).subTypeName='Holofoil';
 assert.equal(applyPrizePackAndBattleAcademyPrices(fresh,null,feed,direct,now).reviewedStampVariantPrices,5);
 assert.equal(fresh.cards['me03-070'].printingQuotes[0].quote.source,'Cardmarket 7-day avg');
 assert.deepEqual(fresh.cards['smp-SM65'].printingQuotes.map(v=>v.quote.productId),[219106]);
});

test('catalogue Prize Pack review validates mappings and preserves the legacy Rosa ownership key',async()=>{
 const {applyAuditedPrizePackPrices}=await import('../scripts/thirtieth-variant-prices.mjs');
 const {prizePackReviewedRows}=await import('../scripts/prize-pack-reviewed-rows.mjs');
 const spec=prizePackReviewedRows.find(s=>s.id==='me03-084');
 const base={setId:'me03',name:"Rosa's Encouragement",number:'084',quote:baseQuote,printingQuotes:[
  {printing:{type:'normal',foil:'',subtype:'',size:'standard',stamp:[]},quote:baseQuote},
  {printing:spec.printing,quote:null}]};
 const snapshot={cards:{'me03-084':structuredClone(base)}};
 const data={updated,products:[{productId:spec.productId,categoryId:3,groupId:22880,name:spec.title,
   extendedData:[{name:'Number',value:'084/088'}]}],
   prices:[{productId:spec.productId,subTypeName:'Holofoil',marketPrice:0.42}]};
 const feed={22880:data};
 assert.equal(applyAuditedPrizePackPrices(snapshot,null,feed,null,now).auditedPrizePackPrices,1);
 assert.equal(snapshot.cards['me03-084'].printingQuotes.length,2);
 assert.deepEqual(snapshot.cards['me03-084'].printingQuotes[0],base.printingQuotes[0]);
 assert.deepEqual(snapshot.cards['me03-084'].printingQuotes[1].printing,base.printingQuotes[1].printing);
 assert.equal(snapshot.cards['me03-084'].printingQuotes[1].quote.amount,0.42);
 data.products[0].extendedData[0].value='084/198';
 assert.equal(applyAuditedPrizePackPrices({cards:{'me03-084':base}},null,feed,null,now).auditedPrizePackPrices,0);
 assert.equal(base.printingQuotes[1].quote,null);
});

test('all 30 anniversary deck printings have separate and exact CM/TCG identities',async()=>{
 const {anniversaryDeckSpecs,applyAnniversaryDeckPrices}=await import('../scripts/thirtieth-variant-prices.mjs');
 assert.equal(anniversaryDeckSpecs.length,30);
 assert.equal(new Set(anniversaryDeckSpecs.map(s=>s.set+'-'+s.number)).size,30);
 assert.equal(new Set(anniversaryDeckSpecs.map(s=>s.cm[0])).size,30);
 assert.equal(new Set(anniversaryDeckSpecs.map(s=>s.productId)).size,30);
 const snapshot={cards:{}}, direct={updated,catalogue:new Map(),guide:new Map()};
 const feed={1840:{updated,products:[],prices:[]}};
 for(const s of anniversaryDeckSpecs){
  snapshot.cards[s.set+'-'+s.number]={setId:s.set,number:s.number,name:s.name,quote:baseQuote,printingQuotes:[
   {printing:{type:'reverse',stamp:[]},quote:baseQuote}]};
  const [idProduct,idExpansion,name]=s.cm;
  direct.catalogue.set(idProduct,{idProduct,idExpansion,name});
  direct.guide.set(idProduct,{idProduct,trend:99,'trend-holo':0.24,'avg7-holo':0.22,'avg30-holo':0.23,'avg1-holo':0.25,'low-holo':0.1});
  feed[1840].products.push({productId:s.productId,groupId:1840,categoryId:3,name:s.title,extendedData:[{name:'Number',value:s.printed}]});
  feed[1840].prices.push({productId:s.productId,subTypeName:s.bucket,marketPrice:0.16});
 }
 const original=structuredClone(snapshot);
 for(let i=0;i<2;i++)assert.equal(applyAnniversaryDeckPrices(snapshot,null,feed,direct,now).anniversaryDeckPrices,30);
 for(const s of anniversaryDeckSpecs){
  const id=s.set+'-'+s.number,c=snapshot.cards[id];
  assert.equal(c.quote,baseQuote);
  assert.deepEqual(c.printingQuotes.slice(0,1),original.cards[id].printingQuotes);
  assert.equal(c.printingQuotes.length,2);
  assert.equal(c.printingQuotes[1].quote.productId,s.cm[0]);
  assert.equal(c.printingQuotes[1].quote.amount,0.24);
  assert.equal(c.printingQuotes[1].quote.fieldSuffix,'-holo');
  assert.deepEqual(c.printingQuotes[1].printing,s.printing);
 }
 const changed=structuredClone(original);
 direct.guide.get(922086)['trend-holo']=0;
 direct.catalogue.get(922089).idExpansion=999;
 feed[1840].products.find(p=>p.productId===729910).extendedData[0].value='013/084';
 direct.guide.get(922090)['trend-holo']=0;
 direct.guide.get(922090)['avg7-holo']=0;
 changed.cards['me05-059'].name='Chi-Yu ex';
 const report=applyAnniversaryDeckPrices(changed,null,feed,direct,now);
 assert.equal(report.anniversaryDeckPrices,29);
 assert.equal(changed.cards['me04-011'].printingQuotes.at(-1).quote.source,'Cardmarket 7-day avg');
 assert.equal(changed.cards['me04-012'].printingQuotes.at(-1).quote.source,'TCGplayer market');
 assert.equal(changed.cards['me04-013'].printingQuotes.at(-1).quote.source,'Cardmarket 30-day avg');
 assert.equal(changed.cards['me04-013'].printingQuotes.at(-1).quote.amount,0.23);
 assert.equal(changed.cards['me05-059'].printingQuotes.length,1);
 const outage=structuredClone(original);
 assert.equal(applyAnniversaryDeckPrices(outage,snapshot,{},null,now).anniversaryDeckPricesRetained,30);
 assert.equal(applyAnniversaryDeckPrices(structuredClone(original),snapshot,{},null,'2027-01-01T00:00:00Z').anniversaryDeckPrices,0);
});

test('each priced deck printing has an exact matching alternate option and no borrowed booster price',async()=>{
 const {readFileSync}=await import('node:fs');
 const {runInNewContext}=await import('node:vm');
 const {anniversaryDeckSpecs}=await import('../scripts/thirtieth-variant-prices.mjs');
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const extract=name=>{const start=html.indexOf('function '+name+'(');assert.ok(start>=0,name);return html.slice(start,html.indexOf('\n}',start)+2);};
 const table=html.slice(html.indexOf('const THIRTIETH_REVERSE_STAMP_PRINTINGS'),html.indexOf('// Evolutions theme-deck exclusives'));
 const api=runInNewContext([extract('normaliseVariantToken'),table,extract('namedVariantKey'),extract('normaliseNamedPrinting'),extract('selectedPrintingQuote'),
  ';({getVerifiedThirtiethReversePrintings,namedVariantKey,selectedPrintingQuote})'].join('\n'),
  {isExcludedReviewedVariantKey:()=>false});
 const sets={'30th':'30th Celebration','me01':'Mega Evolution','me02':'Phantasmal Flames','me02.5':'Ascended Heroes','me03':'Perfect Order','me04':'Chaos Rising','me05':'Pitch Black','sv09':'Journey Together','sv10.5b':'Black Bolt','sv10.5w':'White Flare'};
 for(const s of anniversaryDeckSpecs){
  const quote={amount:0.25,source:'Cardmarket trend',currency:'EUR',productId:s.cm[0]};
  const card={name:s.name,number:s.number,setName:sets[s.set],_printingQuotes:[
   {printing:{type:'reverse',foil:'',subtype:'',size:'standard',stamp:[]},quote:baseQuote},{printing:s.printing,quote}]};
  const options=api.getVerifiedThirtiethReversePrintings(card);
  assert.equal(options.length,1,s.set+'-'+s.number);
  assert.equal(api.getVerifiedThirtiethReversePrintings({...card,name:'Wrong card'}).length,0);
  assert.equal(api.getVerifiedThirtiethReversePrintings({...card,setName:'Wrong set'}).length,0);
  // Canonical source set identity is independent of the provider's display title.
  const aliases={me01:'me1',me02:'me2',me03:'me3',me04:'me4',me05:'me5','me02.5':'me2pt5',sv09:'sv9','30th':'me55'};
  const aliased={...card,setId:aliases[s.set]||s.set,setName:s.set==='me01'?'Mega Evolution Base Set':'Other provider display title'};
  assert.equal(api.getVerifiedThirtiethReversePrintings(aliased).length,1,'alias '+s.set+'-'+s.number);
  assert.equal(api.getVerifiedThirtiethReversePrintings({...aliased,setId:'wrong-set',setName:sets[s.set]}).length,0);
  assert.equal(api.getVerifiedThirtiethReversePrintings({...aliased,number:'999'}).length,0);
  const key=api.namedVariantKey(s.printing);
  assert.equal(api.selectedPrintingQuote(card,key),quote);
  assert.equal(api.selectedPrintingQuote(card,'reverseHolo'),baseQuote);
 }
});
