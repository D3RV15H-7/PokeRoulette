// English Jungle checklists and PSA's Wizards Black Star Promo Holofoils registry:
// https://www.psacard.com/psasetregistry/tcg/english-promo-card-sets/pokemon-wizards-black-star-promo-holofoils-2000-2001/composition/25522
const specs = [
 ['base2','9','Pinsir'], ['base2','45','Rhydon'], ['base2','60','Pikachu'], ['base2','61','Rhyhorn'],
 ['basep','34','Entei',275453], ['basep','35','Pichu',275454]
];
const plainReverse = {type:'reverse',foil:'',subtype:'',size:'standard',stamp:[]};
const reverseExact = p => p?.type==='reverse' && !p.foil && !p.subtype && !p.stamp?.length && p.size==='standard';
export function applyClassicPrintingReview(snapshot) {
 for (const [set,number,name,productId] of specs) {
  const id=set+'-'+number, card=snapshot.cards[id];
  if (card?.setId!==set || card.name!==name ||
      !new RegExp('^0*'+number+'(?:/'+(set==='base2'?64:53)+')?$').test(String(card.number))) continue;
  const rows=card.printingQuotes||[];
  if(productId) {
   // The Cardmarket listing is for the sole printing even when its
   // normal product column or upstream finish metadata is used.
   const exact=rows.find(r=>reverseExact(r.printing)&&r.quote)?.quote;
   const pinned=Number(card.quote?.productId)===productId && card.quote.source?.startsWith('Cardmarket') ? card.quote : null;
   const quote=pinned||exact||null;
   snapshot.cards[id]={...card,baseFinish:'reverse',quote,printingQuotes:[
    {printing:{...plainReverse},quote,reason:quote?null:'verified_printing_quote_unavailable'}
   ]};
  } else {
   let reviewed=rows;
   if(number==='45'||number==='61') {
    const first=r=>r.printing?.type==='normal' && r.printing.size==='standard' &&
      !r.printing.foil && !r.printing.subtype && r.printing.stamp?.join()==='1st-edition';
    const sku=number==='45'?45148:45164;
    const quotes=rows.filter(first).map(r=>r.quote).filter(q=>q?.source==='TCGplayer market' &&
      Number(q.productId)===sku && q.finishBucket==='1st Edition' && q.currency==='USD' && q.amount>0);
    // Cardmarket's general Jungle listing is not an edition-specific price.
    // Keep a verified quote; otherwise expose a slot for the precise market bucket.
    const quote=quotes.length===1?quotes[0]:null;
    reviewed=rows.filter(r=>r.printing?.type!=='reverse'&&!first(r));
    reviewed.push({printing:{...plainReverse,type:'normal',stamp:['1st-edition']},quote,
      reason:quote?null:'verified_printing_quote_unavailable'});
   }
   if(number==='60') reviewed=rows.filter(({printing:p})=>![p?.subtype,...(p?.stamp||[])]
    .some(t=>/^(?:(?:gold|pikachu)-)?tail(?:-stamp)?$/.test(t)));
   if(number==='9') {
    const scratch=r=>r.printing?.type==='holo' && !r.printing.foil && r.printing.size==='standard' &&
     [...(r.printing.stamp||[]),r.printing.subtype].some(t=>/^(?:1st-edition-)?scratch-error$/.test(t||'')) &&
     [...(r.printing.stamp||[]),r.printing.subtype].filter(Boolean).every(t=>/^(?:1st-edition|(?:1st-edition-)?scratch-error)$/.test(t));
    const matches=rows.filter(scratch), quoted=matches.filter(r=>r.quote);
    reviewed=rows.filter(r=>!scratch(r));
    const quote=quoted.length===1?quoted[0].quote:null;
    reviewed.push({printing:{...plainReverse,type:'holo',stamp:['scratch-error']},quote,
     reason:quote?null:'verified_printing_quote_unavailable'});
   }
   snapshot.cards[id]={...card,printingQuotes:reviewed};
  }
 }
}
