import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';
import {applyCallOfLegendsPrices} from '../scripts/call-of-legends-prices.mjs';

const source=readFileSync(new URL('../scripts/call-of-legends-prices.mjs',import.meta.url),'utf8');
const roster=JSON.parse('['+source.split('const cards = [\n')[1].split('];')[0].trim()+']');
const extras=JSON.parse(source.match(/^const extras=(.+);$/m)[1]);
const now='2026-12-18T15:00:00Z';
const cases=Object.fromEntries(roster.map(([number,name])=>['col1-'+number,{setId:'col1',number,name}]));
function evidence(){
 const catalogue=new Map(),guide=new Map(),feeds={};
 const cm=(id,name)=>{
  catalogue.set(id,{idProduct:id,idExpansion:1570,name});
  guide.set(id,{idProduct:id,trend:5,avg7:6,avg30:7,'trend-holo':8,'avg7-holo':9,'avg30-holo':10});
 };
 const tcg=(group,productId,name,value,buckets)=>{
  const f=feeds[group]??={updated:now,products:[],prices:[]};
  f.products.push({productId,categoryId:3,groupId:group,name,extendedData:[{name:'Number',value}]});
  for(const subTypeName of buckets)f.prices.push({productId,subTypeName,marketPrice:20});
 };
 for(const [,,cmId,cmName,tId,tName,number] of roster){
  cm(cmId,cmName);tcg(1415,tId,tName,number,['Normal','Holofoil','Reverse Holofoil']);
 }
 for(const [,,,group,id,title,number,bucket,,cmId,cmName] of Object.values(extras).flat()){
  if(cmId)cm(cmId,cmName);
  if(id)tcg(group,id,title,number,[bucket]);
 }
 return [feeds,{updated:now,catalogue,guide}];
}
const fixture=()=>({generatedAt:now,cards:structuredClone(cases)});
test('prices every main card, ordinary Reverse and in-scope additional printing',()=>{
 const snap=fixture(),[feeds,direct]=evidence();
 assert.deepEqual(applyCallOfLegendsPrices(snap,null,feeds,direct),{
   callOfLegendsBasePrices:106,callOfLegendsReverses:87,callOfLegendsExtras:8
 });
 const card=n=>snap.cards['col1-'+n];
 const pairs={'2':'SL1','3':'SL2','6':'SL4','9':'SL5','12':'SL6','15':'SL7','19':'SL8','20':'SL10'};
 const cmShiny=[279639,279640,279641,279643,279642,279638,279637,279633,279634,279635,279636];
 assert.deepEqual(cmShiny.map((_,i)=>card('SL'+(i+1)).quote.productId),cmShiny);
 for(const [n,shiny] of Object.entries(pairs)){
  assert.notEqual(card(n).quote.productId,card(shiny).quote.productId);
  assert.equal(card(shiny).printingQuotes.length,1);
  assert.equal(card(shiny).quote.fieldSuffix,'');
  assert.equal(card(n).printingQuotes[1].quote.productId,279643+Number(n));
 }
 assert.deepEqual(card(14).printingQuotes.map(r=>r.quote.productId),[86881,279657,125059,91655]);
 assert.deepEqual(card(33).printingQuotes.map(r=>r.quote.productId),[279676,279676,882916]);
 assert.deepEqual(card(33).printingQuotes[2].printing.stamp,['pre-release']);
 assert.equal(card(33).printingQuotes[2].printing.type,'holo');
 for(let n=88;n<=95;n++){
  assert.equal(card(n).quote.productId,n+279643);
  assert.equal(card(n).quote.fieldSuffix,'-holo');
  assert.equal(card(n).printingQuotes.length,1);
 }
});
test('conflicting identities and cached swapped prices cannot leak to shiny cards',()=>{
 const snap=fixture(),[feeds,direct]=evidence();
 snap.cards['col1-2'].number='SL1';
 direct.catalogue.delete(279637);
 feeds[1415].products.find(p=>p.productId===86911).extendedData[0].value='15/95';
 const wrong={amount:55,currency:'EUR',updated:now,source:'Cardmarket trend',via:'Cardmarket daily extract',productId:279658,fieldSuffix:''};
 const prior=fixture(), row={printing:{type:'holo',foil:'',subtype:'',size:'standard',stamp:[]},quote:wrong};
 prior.cards['col1-SL7'].printingQuotes=[row];
 snap.cards['col1-SL7'].printingQuotes=[row];
 applyCallOfLegendsPrices(snap,prior,feeds,direct);
 assert.equal(snap.cards['col1-2'].printingQuotes,undefined);
 assert.equal(snap.cards['col1-SL7'].quote,null);
 assert.equal(snap.cards['col1-15'].quote.productId,279658);
});
test('display versions match exact quotes and scan keys; legacy stamps never become base ownership',()=>{
 const html=readFileSync('index.html','utf8');
 const begin=html.indexOf('const CALL_OF_LEGENDS_NAMES='),end=html.indexOf('const UNDAUNTED_NAMES=',begin);
 const norm=p=>({type:p.type,foil:p.foil||'',subtype:p.subtype||'',size:'standard',stamp:p.stamp||[]});
 const key=p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp]));
 const ctx=vm.createContext({normaliseNamedPrinting:norm,namedVariantKey:key,decodeNamedVariantKey:s=>{
  if(!s.startsWith('v141:'))return null;
  const [type,foil,subtype,size,stamp]=JSON.parse(decodeURIComponent(s.slice(5)));return {type,foil,subtype,size,stamp};
 }});
 vm.runInContext(html.slice(begin,end),ctx);
 const manifest=JSON.parse(readFileSync('../assets/variant-artwork/manifest.json','utf8')).byVariant;
 const snap=fixture();
 applyCallOfLegendsPrices(snap,null,...evidence());
 let total=0,baseArts=0,altArts=0;const scans=new Set();
 for(const [id,card] of Object.entries(snap.cards)){
  const opts=ctx.getReviewedCallOfLegendsOptions({id,...card});
  assert.ok(opts,id);total+=opts.length;
  assert.equal(opts.map(o=>key(o.printing)).join(';'),card.printingQuotes.map(r=>key(r.printing)).join(';'),id);
  if(manifest[id.toLowerCase()+':standard']){
   baseArts++;scans.add(manifest[id.toLowerCase()+':standard'].image);
  }
  for(const v of opts.slice(1)){
   if(manifest[id+':'+v.key]){altArts++;scans.add(manifest[id+':'+v.key].image);}
  }
  assert.equal(manifest[id+':reverseHolo'],undefined);
 }
 assert.equal(total,201);assert.equal(baseArts,106);assert.equal(altArts,8);assert.equal(scans.size,114);
 const snorlax={id:'col1-33',...cases['col1-33']};
 const old=key(norm({type:'normal',stamp:['set-logo']}));
 assert.equal(ctx.getCallOfLegendsOwnershipAlias(snorlax,old),ctx.getReviewedCallOfLegendsOptions(snorlax)[2].key);
 const reward=key(norm({type:'holo',stamp:['player-rewards-program']}));
 assert.equal(ctx.getCallOfLegendsOwnershipAlias({id:'col1-88',...cases['col1-88']},reward),reward);
 assert.equal(ctx.getReviewedCallOfLegendsOptions({...snorlax,language:'ja'}),null);
 assert.equal(ctx.getReviewedCallOfLegendsOptions({...snorlax,number:'34'}),null);
});
