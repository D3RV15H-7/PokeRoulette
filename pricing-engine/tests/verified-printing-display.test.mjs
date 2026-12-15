import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {auditPrintingPrices,readSupplementalSets} from '../scripts/audit-printing-prices.mjs';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const sets=readSupplementalSets(html);
function extract(name) {
  const start=html.indexOf('function '+name+'(');
  assert.ok(start>=0,name);
  return html.slice(start, html.indexOf('\n}',start)+2);
}
const names=['getReviewedWizardsMovieNumber','isReviewedIvyPikachu','getReviewedWizardsPrintingOptions','isReviewedFossilAerodactyl','getReviewedFossilAerodactylOptions','isReviewedFossilZapdos','getReviewedFossilZapdosOptions','classicUkPrintingAlias','isAerodactylGalaxyBaseAlias','exactReviewedClassicNumber','isReviewedWizardsReverseOnly','reviewedJungleVariantNumber','isExcludedReviewedVariantPrinting','isExcludedReviewedVariantKey','canonicalJungleScratchPrinting','getSupplementalPromoCard','normalizePokemonCardName','sharedPriceCanonicalNumber',
 'isExcludedCardPrinting','normaliseNamedPrinting','normaliseVariantToken','isExcludedJumboVariantOption','isMissingExpansionSymbolPrinting','isMissingSymbolSetVariant',
 'getVerifiedTrickOrTradeCosmosPrinting','getVerifiedHolidayCalendarPrinting','getNamedCardVariantDefinitions','getAvailableSetCardVariants',
 'getSetVariantCategory','getCardFingerprint','getSetCardVariantKey','exactBasePrintingQuote',
 'isSetCardVariantOwned','getSetVariantOptionsMarkup','escapeSetVariantHtml','getSetVariantLabelMarkup'];
const sandbox={SUPPLEMENTAL_PROMO_BY_CARD:new Map(sets.flatMap(set => set.cards.map(c=>[c.id,{...c,setId:set.id}]))),
 decodeNamedVariantKey:()=>null, memSetCardVariants:new Set(), printingPriceLabel:()=> '£0.30'};
const holidayFoils=/^const HOLIDAY_CALENDAR_FOILS = .*$/m.exec(html)[0];
const api=runInNewContext(holidayFoils+'\n'+names.map(extract).join('\n')+'\n;({'+names.join(',')+'})',sandbox);
test('exact 2024 Cosmos checklist displays one green option using the existing ownership key',()=>{
  const cos=sets.find(s=>s.id==='tot24').cards.filter(c=>c.finish==='holo');
  assert.equal(cos.length,10);
  for(const card of cos) {
    const v=api.getAvailableSetCardVariants(card);
    assert.equal(v.length,1,card.id); assert.equal(v[0].key,'standard');
    assert.equal(v[0].label,'Cosmos Holo'); assert.equal(v[0].requiresExactBaseQuote,true);
    assert.equal(api.getSetVariantCategory(card,'standard',v[0].label),'base');
    const savedKey=api.getSetCardVariantKey(card,'standard');
    assert.equal(savedKey,'fp_standalone_'+card.id+'__standard');
    sandbox.memSetCardVariants.add(savedKey);
    for (const zoom of [false,true]) {
      const markup=api.getSetVariantOptionsMarkup(card,zoom);
      assert.equal((markup.match(/<button /g)||[]).length,1);
      assert.match(markup,/data-variant="standard" data-variant-kind="base" aria-pressed="true" title="Cosmos Holo"/);
      assert.match(markup,/Cosmos Holo.*£0\.30/);
    }
    const quote={amount:1,currency:'EUR'};
    const printing={type:'holo',foil:'cosmos',subtype:'',size:'standard',stamp:['trick-or-trade']};
    assert.equal(api.exactBasePrintingQuote({_printingQuotes:[{printing,quote}]},v[0].printing),quote);
    assert.equal(api.exactBasePrintingQuote({_printingQuotes:[{printing:{...printing,foil:''},quote}]},v[0].printing),null);
    assert.equal(api.getVerifiedTrickOrTradeCosmosPrinting({...card,number:'999'}),null);
    assert.equal(api.getVerifiedTrickOrTradeCosmosPrinting({...card,name:'Wrong card'}),null);
  }
  for(const set of sets) for(const card of set.cards) {
    if(set.id!=='tot24'||card.finish!=='holo') assert.equal(api.getVerifiedTrickOrTradeCosmosPrinting(card),null,card.id);
  }
});
test('audit separates potential foil records from missing prices and missing data',()=>{
  const cosmos={type:'holo',foil:'cosmos',size:'standard',stamp:[]};
  const doc={schemaVersion:1,sets:{x:{name:'Example'}},cards:{
    a:{setId:'x',printingQuotes:[{printing:cosmos},{printing:cosmos}]},
    b:{setId:'x',quote:{amount:1}}}};
  const result=auditPrintingPrices(doc,[{id:'x',cards:[{id:'a'},{id:'c'}]}]);
  assert.deepEqual(result.totals,{cards:2,noPrice:1,noPrintingRows:1,detailedFinishCandidates:1,
    soleCosmosCandidates:1,outsideSnapshot:1});
});

test('classic UK options replace phantom and out-of-market printings without changing base keys',()=>{
 const ctx=runInNewContext(names.filter(n=>!['getAvailableSetCardVariants','getNamedCardVariantDefinitions'].includes(n))
   .concat(['sortSetCardVariantDefinitions','namedVariantKey']).map(extract).join('\n')+
   '\n;({getReviewedWizardsPrintingOptions,getReviewedFossilZapdosOptions,isExcludedReviewedVariantPrinting,classicUkPrintingAlias})',
   {decodeNamedVariantKey:()=>null});
 const eevee={id:'basep-11',name:'Eevee',number:'11',setId:'basep'};
 const mew={id:'basep-8',name:'Mew',number:'8',setId:'basep'};
 const zap={id:'base3-15',name:'Zapdos',number:'15/62',setId:'base3'};
 assert.equal(ctx.getReviewedWizardsPrintingOptions(eevee)[0].label,'Cosmos Holo');
 assert.equal(ctx.getReviewedWizardsPrintingOptions(eevee)[0].key,'standard');
 assert.equal(ctx.getReviewedWizardsPrintingOptions(mew)[0].label,'Standard');
 assert.equal(ctx.isExcludedReviewedVariantPrinting(mew,{type:'normal',subtype:'glossy'}),true);
 assert.equal(ctx.isExcludedReviewedVariantPrinting(eevee,{type:'normal',stamp:['jr-stamp-rally']}),true);
 const rows=ctx.getReviewedFossilZapdosOptions(zap);
 assert.equal(rows.map(r=>r.label).join('|'),
  'Holo (Evolution Box Error)|Holo (Corrected Foil)|Cosmos Holo (Tempest Gift Box)|Stamp (1st Edition) · Holo · Evolution Box Error');
 assert.equal(rows[0].primary,true);
 assert.equal(rows[0].printing.subtype,'evolution-box-error');
 assert.equal(rows[1].key,'standard');
 assert.equal(ctx.classicUkPrintingAlias(zap,'standard',null),rows[1].key);
 assert.equal(ctx.classicUkPrintingAlias(zap,rows[0].key,rows[0].printing),rows[0].key);
 const category=runInNewContext(extract('getSetVariantCategory')+';getSetVariantCategory',{isRegularExpansionReverse:()=>false});
 assert.deepEqual(rows.map(r=>category(zap,r.key,r.label,rows)).join('|'),'base|alternative|alternative|alternative');
 assert.equal(ctx.classicUkPrintingAlias(zap,'old',{...rows[3].printing,foil:'galaxy'}),rows[3].key);
 assert.equal(ctx.classicUkPrintingAlias(eevee,'old',ctx.getReviewedWizardsPrintingOptions(eevee)[0].printing),'standard');
 assert.equal(ctx.isExcludedReviewedVariantPrinting(zap,{type:'holo',foil:'cosmos',subtype:'1999-copyright'}),true);
 assert.equal(ctx.getReviewedFossilZapdosOptions({...zap,number:'30/62'}),null);
});
