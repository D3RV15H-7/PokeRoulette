import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';
import {applyBlackWhiteBasePrices} from '../scripts/black-white-base-prices.mjs';

const src=readFileSync(new URL('../scripts/black-white-base-prices.mjs',import.meta.url),'utf8');
const roster=JSON.parse('['+src.split('const cards = [\n')[1].split('];')[0].trim()+']');
const extras=JSON.parse(src.match(/^const extras=(.+);$/m)[1]);
const now='2026-12-18T17:00:00Z';
const make=()=>{
 const cards=Object.fromEntries(roster.map(([number,name])=>['bw1-'+number,{setId:'bw1',number:String(number),name}]));
 const catalogue=new Map(),guide=new Map(),feeds={};
 const cm=(id,name)=>{
  catalogue.set(id,{idProduct:id,idExpansion:1571,name});
  guide.set(id,{idProduct:id,trend:5,avg1:5,avg7:6,avg30:7,'trend-holo':8,'avg7-holo':9,'avg30-holo':10});
 };
 const tcg=(group,productId,name,value,buckets)=>{
  const f=feeds[group]??={updated:now,products:[],prices:[]};
  f.products.push({productId,categoryId:3,groupId:group,name,extendedData:[{name:'Number',value}]});
  for(const subTypeName of buckets)f.prices.push({productId,subTypeName,marketPrice:20});
 };
 for(const [,,cid,ct,tid,tt,num] of roster){cm(cid,ct);tcg(1400,tid,tt,num,['Normal','Holofoil','Reverse Holofoil']);}
 for(const [,,,group,id,title,num,bucket,,cid,ct] of Object.values(extras).flat()){
  if(cid)cm(cid,ct);
  if(id)tcg(group,id,title,num,[bucket]);
 }
 return [{generatedAt:now,cards},feeds,{updated:now,catalogue,guide}];
};
test('matches all 115 numbered cards, 104 booster parallels and 31 priced alternates',()=>{
 const [s,f,d]=make();
 assert.deepEqual(applyBlackWhiteBasePrices(s,null,f,d),{blackWhiteBasePrices:115,blackWhiteBaseReverses:104,blackWhiteBaseExtras:31});
 const card=n=>s.cards['bw1-'+n];
 const products=n=>card(n).printingQuotes.map(r=>r.quote?.productId||null);
 assert.deepEqual(products(5),[89069,89069,213003,234975]);
 assert.deepEqual(card(5).printingQuotes.map(p=>p.quote.finishBucket),['Holofoil','Reverse Holofoil','Holofoil','Normal']);
 assert.deepEqual(products(25),[279763,279763,576682]);
 assert.deepEqual(card(25).printingQuotes[2].printing.stamp,['pre-release']);
 assert.deepEqual(products(26),[279764,279764]);
 assert.deepEqual(products(113),[279851]);
 assert.deepEqual(products(47),[279785,279785]);
 assert.deepEqual(products(114),[279852]);
 assert.deepEqual(products(115),[279853]);
 assert.equal(card(115).baseFinish,'holo');
 for(let n=105;n<=112;n++){
  assert.deepEqual(card(n).printingQuotes.map(r=>r.printing.type),['normal','holo']);
  assert.deepEqual(card(n).printingQuotes[1].printing.stamp,['play-pokemon']);
 }
});
test('ignores a distorted Zekrom #47 trend without borrowing the full art, reverse or old number-only price',()=>{
 const [s,f,d]=make();const id='bw1-47';
 Object.assign(d.guide.get(279785),{trend:60.92,avg1:300,avg7:46.57,avg30:17.48});
 const row={printing:{type:'holo',foil:'',subtype:'',stamp:[],size:'standard'},quote:{
  amount:60.92,updated:now,source:'Cardmarket trend',currency:'EUR',productId:279785,via:'Cardmarket daily extract'}};
 const previous=structuredClone(s); previous.cards[id].printingQuotes=[row];
 s.cards[id].printingQuotes=[row];
 applyBlackWhiteBasePrices(s,previous,f,d);
 assert.equal(s.cards[id].quote.productId,90732);
 assert.equal(s.cards[id].quote.finishBucket,'Holofoil');
 assert.equal(s.cards[id].printingQuotes[1].quote.fieldSuffix,'-holo');
 f[1400].products.find(p=>p.productId===90732).extendedData[0].value='114/114';
 const [fresh]=make();
 applyBlackWhiteBasePrices(fresh,previous,f,d);
 assert.equal(fresh.cards[id].quote,null);
});
test('reviewed UI exposes only documented versions with matching scan keys and keeps unrelated legacy ownership intact',()=>{
 const html=readFileSync('index.html','utf8');
 const from=html.indexOf('const BLACK_WHITE_BASE_NAMES='),end=html.indexOf('const CALL_OF_LEGENDS_NAMES=',from);
 const norm=p=>({type:p.type,foil:p.foil||'',subtype:p.subtype||'',size:'standard',stamp:p.stamp||[]});
 const key=p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp]));
 const ctx=vm.createContext({normaliseNamedPrinting:norm,namedVariantKey:key,sortSetCardVariantDefinitions:(_,rows)=>rows,decodeNamedVariantKey:s=>{
  if(!s.startsWith('v141:'))return null;
  const [type,foil,subtype,size,stamp]=JSON.parse(decodeURIComponent(s.slice(5))); return {type,foil,subtype,size,stamp};
 }});
 vm.runInContext(html.slice(from,end),ctx);
 const [s,f,d]=make();applyBlackWhiteBasePrices(s,null,f,d);
 const manifest=JSON.parse(readFileSync('../assets/variant-artwork/manifest.json','utf8')).byVariant;
 let count=0,base=0,extra=0;const seen=new Set();
 for(const [id,c] of Object.entries(s.cards)){
  const opts=ctx.getReviewedBlackWhiteBaseOptions({id,...c}); assert.ok(opts,id); count+=opts.length;
  assert.equal(opts.map(v=>key(v.printing)).join(';'),c.printingQuotes.map(r=>key(r.printing)).join(';'),id);
  for(const v of opts){
   const art=manifest[id+':'+v.key]?.image;
   if(art){assert(!seen.has(art));seen.add(art);if(v.key==='standard')base++;else extra++;}
   if(v.key==='reverseHolo')assert.equal(art,undefined);
  }
 }
 assert.deepEqual([count,base,extra],[250,115,29]);
 const aliases=[
  [25,{type:'holo',stamp:['set-logo']},{type:'normal',stamp:['pre-release']}],
  [15,{type:'reverse',foil:'player-reward'},{type:'holo',foil:'league'}],
  [42,{type:'holo',stamp:['player-rewards-program']},{type:'holo',foil:'league',stamp:['play-pokemon']}],
 ];
 for(const [n,a,b] of aliases)assert.equal(ctx.getBlackWhiteBaseOwnershipAlias({id:'bw1-'+n,...s.cards['bw1-'+n]},key(norm(a))),key(norm(b)));
 const zekrom={id:'bw1-114',...s.cards['bw1-114']};
 assert.deepEqual(Array.from(ctx.getReviewedBlackWhiteBaseOptions(zekrom),v=>[v.key,v.label]),[['standard','Full Art Holo']]);
 const legacyGrey=key(norm({type:'holo',subtype:'gray-background'}));
 assert.equal(ctx.getBlackWhiteBaseOwnershipAlias(zekrom,legacyGrey),legacyGrey);
 const fighting={id:'bw1-110',...s.cards['bw1-110']};
 assert.equal(ctx.getBlackWhiteBaseOwnershipAlias(fighting,'reverseHolo'),'reverseHolo');
 const other=key(norm({type:'holo',stamp:['poke-ball-league']}));
 assert.equal(ctx.getBlackWhiteBaseOwnershipAlias(fighting,other),other);
 assert.equal(ctx.getReviewedBlackWhiteBaseOptions({...fighting,language:'ja'}),null);
 assert.equal(ctx.getReviewedBlackWhiteBaseOptions({...fighting,number:'101/114'}),null);
});
