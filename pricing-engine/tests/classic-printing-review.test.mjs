import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {applyNumberedReversePrices} from '../scripts/numbered-reverse-prices.mjs';
import {applyClassicPrintingReview} from '../scripts/classic-printing-review.mjs';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const normal={type:'normal',size:'standard',foil:'',subtype:'',stamp:[]};
const reverse={...normal,type:'reverse'};
const row=(printing,quote=null)=>({printing,quote});
const card=(set,n,name,printingQuotes=[],quote=null)=>({id:set+'-'+n,setId:set,number:String(n),name,printingQuotes,quote});

test('exact corrections remove only phantom rows and carry the exact CM price to sole Reverse promos',()=>{
 const pinned={productId:275454,source:'Cardmarket trend',amount:76.21};
 const list=[card('base2',9,'Pinsir',[row({...normal,type:'holo',stamp:['1st-edition']}),row({...normal,type:'holo',stamp:['1st-edition-scratch-error']})]),
  card('base2',45,'Rhydon',[row(normal),row(reverse)]),card('base2',60,'Pikachu',[row({...normal,stamp:['pikachu-tail']}),row({...normal,stamp:['wotc']})]),
  card('base2',61,'Rhyhorn',[row(reverse)]),card('basep',35,'Pichu',[row(normal,pinned),row(reverse)],pinned),
  card('basep',34,'Entei',[row(normal)],{...pinned,productId:1234}),card('base6',35,'Rhydon',[row(reverse)])];
 const snapshot={cards:Object.fromEntries(list.map(c=>[c.id,c]))};
 applyClassicPrintingReview(snapshot);
 const out=snapshot.cards;
 assert.deepEqual(out['base2-9'].printingQuotes.map(r=>r.printing.stamp),[['1st-edition'],['scratch-error']]);
 assert.deepEqual(out['base2-45'].printingQuotes.map(r=>r.printing),[normal,{...normal,stamp:['1st-edition']}]);
 assert.deepEqual(out['base2-61'].printingQuotes.map(r=>r.printing),[{...normal,stamp:['1st-edition']}]);
 assert.deepEqual(out['base2-60'].printingQuotes.map(r=>r.printing.stamp),[['wotc']]);
 assert.equal(out['basep-35'].baseFinish,'reverse');
 assert.equal(out['basep-35'].printingQuotes.length,1);
 assert.deepEqual(out['basep-35'].printingQuotes[0].quote,pinned);
 assert.equal(out['basep-34'].quote,null);
 assert.deepEqual(out['base6-35'].printingQuotes,[row(reverse)]);
 const first=structuredClone(snapshot);
 applyClassicPrintingReview(snapshot); assert.deepEqual(snapshot,first);
});

test('UI normalises the imported scratch alias without touching the ordinary First Edition key',()=>{
 const range=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b));
 const ctx=vm.createContext({isExcludedCardPrinting:()=>false,normaliseVariantToken:x=>String(x||'')});
 vm.runInContext(range('function normaliseNamedPrinting(','function variantDisplayName(')+range('function exactReviewedClassicNumber(','function getNamedCardVariantDefinitions('),ctx);
 const pinsir=card('base2',9,'Pinsir');
 for(const token of ['1st-edition','1st-edition-scratch-error']) {
  const input={...normal,type:'holo',stamp:[token]};
  assert.equal(ctx.canonicalJungleScratchPrinting(ctx.reviewedJungleVariantNumber(pinsir),input).stamp[0],
   token==='1st-edition'?token:'scratch-error');
 }
 assert.equal(ctx.isExcludedReviewedVariantKey(card('base2',45,'Rhydon'),'reverseHolo'),true);
 assert.equal(ctx.isExcludedReviewedVariantKey(card('base6',35,'Rhydon'),'reverseHolo'),false);
 assert.equal(ctx.isReviewedWizardsReverseOnly(card('basep',35,'Pichu')),true);
 assert.equal(ctx.isReviewedWizardsReverseOnly(card('basep',33,'Scizor')),false);
});

test('Jungle First Edition uses the exact numbered bucket, not the base Cardmarket quote',()=>{
 const base={amount:1.09,currency:'EUR',source:'Cardmarket trend',productId:273842};
 const normalFirst={...normal,stamp:['1st-edition']};
 const rhydon=card('base2',45,'Rhydon',[row(normalFirst,base),row(reverse)],base);
 const snapshot={cards:{'base2-45':rhydon}}, now='2026-12-13T21:00:00Z';
 applyClassicPrintingReview(snapshot);
 const t=snapshot.cards['base2-45'];
 assert.equal(t.quote,base);
 assert.equal(t.printingQuotes[0].quote,null);
 applyNumberedReversePrices(snapshot,null,{base2:{updated:now,
  products:[{productId:45148,name:'Rhydon',groupId:635,categoryId:3,extendedData:[{name:'Number',value:'45/64'}]}],
  prices:[{productId:45148,subTypeName:'Unlimited',marketPrice:1.25},
    {productId:45148,subTypeName:'1st Edition',marketPrice:9.66}]}},now);
 applyClassicPrintingReview(snapshot);
 assert.equal(snapshot.cards['base2-45'].quote,base);
 assert.equal(snapshot.cards['base2-45'].printingQuotes[0].quote.amount,9.66);
});

test('Wizards uses upright stamp for the numbered quote; foreign tails and ambiguous prerelease prices are not borrowed',()=>{
 const market={productId:275421,source:'Cardmarket trend',amount:6};
 const snapshot={cards:{'basep-1':card('basep',1,'Pikachu',[row({...normal,stamp:['pikachu-tail']})]),
  'basep-2':card('basep',2,'Electabuzz',[row(normal,market)],market),
  'base3-1':card('base3',1,'Aerodactyl',[row({...normal,type:'holo',stamp:['pre-release']},market)])}};
 applyClassicPrintingReview(snapshot);
 assert.deepEqual(snapshot.cards['basep-1'].printingQuotes,[]);
 assert.deepEqual(snapshot.cards['basep-2'].printingQuotes.map(r=>r.printing.stamp),[
  ['1st-movie'],['1st-movie-inverted']]);
 assert.deepEqual(snapshot.cards['basep-2'].printingQuotes.map(r=>r.quote),[market,null]);
 assert.deepEqual(snapshot.cards['base3-1'].printingQuotes.map(r=>r.printing.foil),['cosmos','cosmos','starlight']);
 assert.ok(snapshot.cards['base3-1'].printingQuotes.every(r=>!r.quote));
});

test('English Gold Tail #24 and Japanese-market English Ivy prints retain exact identities',()=>{
 const tail=row({...normal,stamp:['pikachu-tail']});
 const first=row({...normal,stamp:['1st-edition-error']});
 const grey=row({...normal,stamp:['grey-star']});
 const genuine=row({...normal,stamp:['wotc']});
 const missing=row({...normal,stamp:['missing-stamp-error']});
 const doc={cards:{'basep-1':card('basep',1,'Pikachu',[row(normal),tail,first,grey]),'basep-2':card('basep',2,'Electabuzz',[missing]),
   'basep-24':card('basep',24,"Birthday Pikachu",[row(normal),tail]),'base2-60':card('base2',60,'Pikachu',[tail,genuine])}};
 applyClassicPrintingReview(doc);
 assert.deepEqual(doc.cards['basep-1'].printingQuotes,[row(normal),first,grey]);
 assert.deepEqual(doc.cards['basep-24'].printingQuotes,[row(normal),tail]);
 assert.deepEqual(doc.cards['base2-60'].printingQuotes,[genuine]);
 assert.equal(doc.cards['basep-2'].printingQuotes.length,2);
 assert.match(html,/label:'Standard',printing:normal/);
 const region=html.slice(html.indexOf('function isExcludedReviewedVariantPrinting('),html.indexOf('function isExcludedReviewedVariantKey('));
 const c=vm.createContext({reviewedJungleVariantNumber:()=>'',isReviewedFossilAerodactyl:()=>false,isReviewedIvyPikachu:()=>false,getReviewedWizardsMovieNumber:()=>''});
 vm.runInContext(region,c);
 assert.equal(c.isExcludedReviewedVariantPrinting({id:'basep-24'},tail.printing),true);
 assert.equal(c.isExcludedReviewedVariantPrinting({id:'base2-60'},genuine.printing),false);
});

test('Global promo review preserves English Japan-market variants and exact League quotes',()=>{
 const normal={type:'normal',foil:'',subtype:'',size:'standard',stamp:[]};
 const cosmos={...normal,type:'holo',foil:'cosmos'};
 const exact={productId:85074,source:'TCGplayer market',finishBucket:'Holofoil',amount:62,currency:'USD'};
 const doc={cards:{
  'basep-8':card('basep',8,'Mew',[row(normal),row({...normal,subtype:'glossy'})]),
  'basep-11':card('basep',11,'Eevee',[row({...normal,stamp:['jr-stamp-rally']}),row(cosmos)],exact),
  'basep-12':card('basep',12,'Mewtwo',[row(normal),row({...normal,subtype:'japanese-card-stock'})]),
  'other-11':card('other',11,'Eevee',[row({...normal,stamp:['jr-stamp-rally']})])
 }};
 applyClassicPrintingReview(doc);
 assert.deepEqual(doc.cards['basep-8'].printingQuotes,[row(normal),row({...normal,subtype:'glossy'})]);
 assert.deepEqual(doc.cards['basep-11'].printingQuotes,[{printing:cosmos,quote:exact,reason:null},row({...normal,stamp:['jr-stamp-rally']})]);
 assert.deepEqual(doc.cards['basep-12'].printingQuotes,[row(normal)]);
 assert.equal(doc.cards['other-11'].printingQuotes.length,1);
});

test('Fossil Zapdos prices only the UK first edition and the exact Tempest printing',()=>{
 const holo={type:'holo',foil:'',subtype:'',size:'standard',stamp:[]};
 const generic={amount:30,source:'Cardmarket trend'};
 const first={amount:239,currency:'USD',source:'TCGplayer market',productId:44424,finishBucket:'1st Edition Holofoil'};
 const doc={cards:{'base3-15':card('base3',15,'Zapdos',[
  row(holo,generic),row({...holo,foil:'cosmos',subtype:'1999-copyright'}),
  row({...holo,foil:'galaxy',stamp:['1st-edition']},first)
 ],generic)}};
 const now='2026-12-14T00:12:00.000Z';
 applyClassicPrintingReview(doc,{now});
 const z=doc.cards['base3-15'];
 assert.equal(z.quote,null);
 assert.deepEqual(z.printingQuotes.map(r=>r.printing.subtype),['','evolution-box-error','tempest-gift-box','']);
 assert.deepEqual(z.printingQuotes.map(r=>r.quote?.amount??null),[null,null,46.99,67.26]);
 assert.equal(z.printingQuotes[3].printing.stamp[0],'1st-edition');
 assert.equal(z.printingQuotes[3].quote.source,'UK sold estimate');
 assert.equal(z.printingQuotes[2].quote.productId,254761);
 const expected=structuredClone(doc);
 applyClassicPrintingReview(doc,{now});
 assert.deepEqual(doc,expected);
 const valid={updated:now,products:[{productId:254761,categoryId:3,groupId:2374,
  name:'Zapdos - 15/62 (Cosmos Holo)',extendedData:[{name:'Number',value:'015/062'}]}],
  prices:[{productId:254761,subTypeName:'Holofoil',marketPrice:49.01}]};
 applyClassicPrintingReview(doc,{now,tempestFeed:valid});
 assert.equal(doc.cards['base3-15'].printingQuotes[2].quote.amount,49.01);
 applyClassicPrintingReview(doc,{now,tempestFeed:{...valid,prices:[...valid.prices,...valid.prices]}});
 assert.equal(doc.cards['base3-15'].printingQuotes[2].quote,null);
 applyClassicPrintingReview(doc,{now:'2027-03-08T00:00:00Z'});
 assert.deepEqual(doc.cards['base3-15'].printingQuotes.map(r=>r.quote),[null,null,null,null]);
});

test('MEP Pikachu keeps Worlds and Winner; English Game On stamps are restored',()=>{
 const holo={...normal,type:'holo'};
 const worlds=row({...holo,stamp:['world-championships']},{amount:9.77});
 const winner=row({...holo,stamp:['winner']},{amount:78.94});
 const game=row({...holo,stamp:['game-on']},{amount:132.57});
 const pika=card('mep','093','Pikachu',[worlds,game,winner],worlds.quote);
 const fanfare=card('mep','120','Celebratory Fanfare',[game]);
 const doc={cards:{[pika.id]:pika,[fanfare.id]:fanfare}};
 applyClassicPrintingReview(doc);
 assert.deepEqual(doc.cards[pika.id].printingQuotes,[worlds,game,winner]);
 assert.equal(doc.cards[pika.id].quote,worlds.quote);
 assert.deepEqual(doc.cards[fanfare.id].printingQuotes,[game]);
 const range=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b));
 const ctx=vm.createContext({isExcludedCardPrinting:()=>false,normaliseVariantToken:x=>String(x||''),isMepCelebratoryFanfare120:c=>c?.id==='mep-120'&&c?.name==='Celebratory Fanfare'});
 vm.runInContext(range('function normaliseNamedPrinting(','function variantDisplayName(')+
  range('function exactReviewedClassicNumber(','  const reviewedPromo =')+'\n}',ctx);
 const key=ctx.namedVariantKey(game.printing);
 const saved=new Set([key]);
 assert.equal(ctx.isExcludedReviewedVariantKey(pika,key),false);
 assert.equal(ctx.isExcludedReviewedVariantKey(fanfare,key),false);
 assert.deepEqual(Array.from(ctx.getNamedCardVariantDefinitions(fanfare),v=>v.label),['Stamp (Ace Trainer)']);
 assert.deepEqual(Array.from(ctx.getNamedCardVariantDefinitions(pika),v=>v.label),
  ['Stamp (World Championships)','Stamp (Winner)']);
 assert.equal(saved.has(key),true);
});

test('Destined Rivals global catalogue retains exact overseas retailer promo quotes',()=>{
 const holo={...normal,type:'holo'};
 const expansion=row({...holo,stamp:['set-logo']},{productId:827836});
 const eb=row({...holo,foil:'cosmos',stamp:['eb-games']},{productId:848308});
 const cosmos=row({...holo,foil:'cosmos'},{productId:862171});
 const base=row(holo,{productId:825944});
 const deck=row(normal,{productId:871155});
 const zap=card('sv10','070',"Team Rocket's Zapdos",[row(reverse),base,expansion,eb,cosmos],base.quote);
 const art=card('sv10','051',"Team Rocket's Articuno",[row(reverse),base,expansion,cosmos,deck],base.quote);
 const controls=['031','208','229'].map(n=>card('sv10',n,"Team Rocket's Moltres ex",[base,expansion],base.quote));
 const near=card('sv9','070',"Team Rocket's Zapdos",[eb]);
 const list=[zap,art,...controls,near];
 const doc={cards:Object.fromEntries(list.map(c=>[c.id,c]))};
 applyClassicPrintingReview(doc);
 assert.deepEqual(doc.cards[zap.id].printingQuotes,[row(reverse),base,expansion,eb,cosmos]);
 assert.deepEqual(doc.cards[art.id].printingQuotes,[row(reverse),base,expansion,cosmos,deck]);
 for(const c of controls.concat(near))assert.deepEqual(doc.cards[c.id],c);
 assert.equal(doc.cards[zap.id].quote,base.quote);
 assert.equal(doc.cards[art.id].quote,base.quote);
 const range=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b));
 const ctx=vm.createContext({isExcludedCardPrinting:()=>false,normaliseVariantToken:x=>String(x||'')});
 vm.runInContext(range('function normaliseNamedPrinting(','function variantDisplayName(')+
  range('function exactReviewedClassicNumber(','function getNamedCardVariantDefinitions('),ctx);
 const key=r=>ctx.namedVariantKey(r.printing);
 const saved=new Set([key(eb),key(expansion)]);
 for(const c of [zap,art]){
  assert.equal(ctx.isExcludedReviewedVariantKey(c,key(expansion)),false);
  assert.equal(ctx.isExcludedReviewedVariantKey(c,key(cosmos)),false);
  assert.equal(ctx.isExcludedReviewedVariantKey(c,'reverseHolo'),false);
 }
 assert.equal(ctx.isExcludedReviewedVariantKey(zap,key(eb)),false);
 assert.equal(ctx.isExcludedReviewedVariantKey(art,key(deck)),false);
 assert.ok(saved.has(key(eb))&&saved.has(key(expansion)));
 for(const c of controls)assert.equal(ctx.isExcludedReviewedVariantKey(c,key(expansion)),false);
 assert.equal(ctx.isExcludedReviewedVariantKey(near,key(eb)),false);
 assert.ok(html.includes(`["051","Team Rocket's Articuno",[15,41,7,14],3]`));
 assert.ok(html.includes(`["070","Team Rocket's Zapdos",[15,41,7],3]`));
});
