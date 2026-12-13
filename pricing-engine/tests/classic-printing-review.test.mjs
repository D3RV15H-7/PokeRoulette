import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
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
 assert.deepEqual(out['base2-45'].printingQuotes,[row(normal)]);
 assert.deepEqual(out['base2-61'].printingQuotes,[]);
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
