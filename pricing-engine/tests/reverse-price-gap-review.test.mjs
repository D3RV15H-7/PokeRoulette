import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {reviewedGapPriceRows} from '../scripts/reviewed-gap-price-rows.mjs';
import {applyCatalogueGapPrices} from '../scripts/thirtieth-variant-prices.mjs';
const now='2026-12-29T12:00:00Z';
const ids=['sv04.5-018','sv04.5-038','sv04.5-042','sv04.5-062','sv03.5-001','sv03.5-004','sv03.5-007','sv03.5-025'];
const specs=ids.map(id=>reviewedGapPriceRows.find(s=>s.id===id&&s.printing.foil==='cosmos'&&s.printing.type==='reverse'));
const printing=(type,foil='',subtype='',stamp=[])=>({type,foil,subtype,size:'standard',stamp});
const base={amount:1,currency:'EUR',source:'Cardmarket trend'};
const reverse={amount:2,currency:'EUR',source:'Cardmarket trend'};
const mk=s=>({setId:s.set,name:s.name,number:s.number,baseFinish:'normal',quote:base,printingQuotes:[{printing:printing('normal'),quote:base},{printing:printing('reverse'),quote:reverse},{printing:s.printing,quote:null}]});
const direct={updated:now,catalogue:new Map(specs.map(s=>[s.cm[0],{idProduct:s.cm[0],idExpansion:s.cm[1],name:s.cm[2]}])),
 guide:new Map(specs.map(s=>[s.cm[0],{idProduct:s.cm[0],trend:100,'trend-holo':5}]))};
test('all eight Costco Cosmos Reverses use the separate product and reverse price column; the base and regular reverse stay untouched',()=>{
 const cards=Object.fromEntries(specs.map(s=>[s.id,mk(s)]));
 const char=cards['sv03.5-004'];
 char.printingQuotes[2].quote={amount:100,source:'Cardmarket trend',productId:794909,fieldSuffix:''};
 const snapshot={cards,sets:{}};
 assert.equal(applyCatalogueGapPrices(snapshot,null,{},direct,now).catalogueGapPrices,8);
 for(const s of specs){
  assert.equal(s.cm[3],'-holo');
  const r=cards[s.id];assert.deepEqual(r.quote,base);assert.deepEqual(r.printingQuotes[1].quote,reverse);
  assert.equal(r.printingQuotes[2].quote.productId,s.cm[0]);assert.equal(r.printingQuotes[2].quote.amount,5);assert.equal(r.printingQuotes[2].quote.fieldSuffix,'-holo');
  assert.equal(r.printingQuotes.length,3);
  const wrong={cards:{[s.id]:{...mk(s),number:'999'}},sets:{}};
  assert.equal(applyCatalogueGapPrices(wrong,null,{},direct,now).catalogueGapPrices,0);
 }
 const bad={...direct,catalogue:new Map(direct.catalogue)};
 bad.catalogue.set(794904,{...bad.catalogue.get(794904),idExpansion:999});
 const wrong={cards:{'sv04.5-018':mk(specs[0])},sets:{}};
 assert.equal(applyCatalogueGapPrices(wrong,null,{},bad,now).catalogueGapPrices,0);
});
test('the exact League Poffin quote cannot borrow a base, Prize Pack or championship price',()=>{
 const s=reviewedGapPriceRows.find(s=>s.id==='sv05-144'&&s.printing.foil==='player-reward');
 assert.equal(s.productId,554531);
 const card=()=>({...mk(s),printingQuotes:[...mk(s).printingQuotes,{printing:printing('holo','cosmos','',['player-rewards-program']),quote:{amount:7}}]});
 const feed={1539:{updated:now,products:[{productId:s.productId,groupId:1539,categoryId:3,name:s.title,extendedData:[{name:'Number',value:'144/162'}]}],prices:[{productId:s.productId,subTypeName:'Reverse Holofoil',marketPrice:1.49}]}};
 const snapshot={cards:{[s.id]:card()},sets:{}};
 assert.equal(applyCatalogueGapPrices(snapshot,null,feed,null,now).catalogueGapPrices,1);
 const r=snapshot.cards[s.id];assert.deepEqual(r.quote,base);assert.deepEqual(r.printingQuotes[1].quote,reverse);
 assert.equal(r.printingQuotes[2].quote.amount,1.49);assert.equal(r.printingQuotes[3].quote.amount,7);
 const wrong=structuredClone(feed);wrong[1539].products[0].name+=' (NAIC Promo)';
 const n={cards:{[s.id]:card()},sets:{}};assert.equal(applyCatalogueGapPrices(n,null,wrong,null,now).catalogueGapPrices,0);
 wrong[1539].products[0].name=s.title;wrong[1539].prices[0].subTypeName='Holofoil';
 assert.equal(applyCatalogueGapPrices(n,null,wrong,null,now).catalogueGapPrices,0);
});
test('TG24/TG26 only lose the false plain reverse rows, not their Holo prices, regular-number reverses or other variants',()=>{
 const holo={printing:printing('holo'),quote:base},fake={printing:printing('reverse'),quote:null},other={printing:printing('reverse','cosmos'),quote:null};
 const a={setId:'swsh9tg',number:'TG24',name:"Acerola's Premonition",quote:base,printingQuotes:[holo,fake,other]};
 const g={...a,number:'TG26',name:'Gloria',printingQuotes:[holo,fake]};
 const regular={...a,setId:'swsh9',number:'129',printingQuotes:[holo,fake]};
 const snapshot={cards:{'swsh9tg-TG24':a,'swsh9tg-TG26':g,'swsh9-129':regular,'swsh9tg-TG25':a},sets:{}};
 assert.equal(applyCatalogueGapPrices(snapshot,null,{},null,now).trainerGalleryPhantomReverseRows,2);
 assert.deepEqual(snapshot.cards['swsh9tg-TG24'].printingQuotes,[holo,other]);
 assert.deepEqual(snapshot.cards['swsh9tg-TG26'].printingQuotes,[holo]);
 assert.deepEqual(snapshot.cards['swsh9-129'],regular);
 assert.deepEqual(snapshot.cards['swsh9tg-TG25'],a);
});
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const extract=name=>{const start=html.indexOf('function '+name+'(');assert(start>=0);return html.slice(start,html.indexOf('\n}',start)+2);};
const api=runInNewContext(['isReviewedTrainerGalleryPhantomReverse','isReviewedPoffinLeagueReverse','getSetVariantCategory','getSetVariantDisplayLabel'].map(extract).join('\n')+'\n;({isReviewedTrainerGalleryPhantomReverse,isReviewedPoffinLeagueReverse,getSetVariantCategory,getSetVariantDisplayLabel})',{
 decodeNamedVariantKey:()=>null,isRegularExpansionReverse:()=>false
});
test('exact viewer identities suppress TG false reverses and retain the existing League key as a blue version',()=>{
 const tg={id:'swsh9tg-TG24',name:'Acerola’s Premonition',number:'TG24/TG30'};
 assert.equal(api.isReviewedTrainerGalleryPhantomReverse(tg,printing('reverse')),true);
 assert.equal(api.isReviewedTrainerGalleryPhantomReverse({...tg,id:'swsh9-129',number:'129'},printing('reverse')),false);
 assert.equal(api.isReviewedTrainerGalleryPhantomReverse(tg,printing('holo')),false);
 assert.equal(api.isReviewedTrainerGalleryPhantomReverse(tg,printing('reverse','cosmos')),false);
 const card={id:'sv5-144',name:'Buddy-Buddy Poffin',number:'144'};
 const options=[{key:'standard',label:'Standard',printing:printing('normal')},{key:'reverseHolo',label:'Reverse',printing:printing('reverse')},{key:'existing',label:'Reverse Holo · Stamp (Pokémon League)',printing:printing('reverse','player-reward')}];
 assert.equal(api.getSetVariantCategory(card,'existing',options[2].label,options),'alternative');
 assert.equal(api.getSetVariantCategory(card,'reverseHolo','Reverse',options),'reverse');
 assert.equal(api.isReviewedPoffinLeagueReverse({...card,number:'143'},options[2].printing),false);
 assert.equal(api.isReviewedPoffinLeagueReverse(card,printing('holo','cosmos','',['player-rewards-program'])),false);
 assert.match(html,/isReviewedTrainerGalleryPhantomReverse\(card,decoded\|\|\(key==='reverseHolo'/);
});
