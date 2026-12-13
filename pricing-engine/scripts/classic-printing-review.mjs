// English Jungle checklists and PSA's Wizards Black Star Promo Holofoils registry:
// https://www.psacard.com/psasetregistry/tcg/english-promo-card-sets/pokemon-wizards-black-star-promo-holofoils-2000-2001/composition/25522
const specs = [
 ['base2','9','Pinsir'], ['base2','45','Rhydon'], ['base2','60','Pikachu'], ['base2','61','Rhyhorn'],
 ['basep','34','Entei',275453], ['basep','35','Pichu',275454]
];
const plainReverse = {type:'reverse',foil:'',subtype:'',size:'standard',stamp:[]};
const reverseExact = p => p?.type==='reverse' && !p.foil && !p.subtype && !p.stamp?.length && p.size==='standard';
const stamp=(foil,tokens,type='normal')=>({type,foil,subtype:'',size:'standard',stamp:tokens});
const stampMatches=(p,foil,token,type='normal')=>p?.type===type && p.foil===foil && !p.subtype &&
 p.size==='standard' && p.stamp?.join()===token;
const tokens=p=>[p?.subtype,...(p?.stamp||[])];
const tail=p=>tokens(p).some(t=>/^(?:gold-(?:pikachu-)?tail|pikachu-tail)(?:-stamp)?$/.test(t));
function applyReviewedPromoPrintings(snapshot) {
 for(const [n,name] of [[1,'Pikachu'],[2,'Electabuzz'],[3,'Mewtwo'],[4,'Pikachu'],[5,'Dragonite']]) {
  const id='basep-'+n, card=snapshot.cards[id];
  if(card?.name!==name || card.setId!=='basep' || Number(card.number)!==n) continue;
  const rows=card.printingQuotes||[];
  if(n===1) {
   snapshot.cards[id]={...card,printingQuotes:rows.filter(r=>!tokens(r.printing).some(t=>/^(?:gr[ae]y-star|(?:1st|first)-edition(?:-error)?)$/.test(t)))};
   continue;
  }
  const count=(foil,token)=>rows.filter(r=>stampMatches(r.printing,foil,token));
  const first=count('','1st-movie');
  const base=Number(card.quote?.productId)===275419+n && card.quote.source?.startsWith('Cardmarket')
   ? card.quote : first.length===1?first[0].quote:null;
  const row=(token,known)=> {
   const exact=count('',token);
   const quote=known===undefined?(exact.length===1?exact[0].quote:null):known;
   return {printing:stamp('',[token]),quote,reason:quote?null:'verified_printing_quote_unavailable'};
  };
  snapshot.cards[id]={...card,quote:base,printingQuotes:[row('1st-movie',base),
    row('1st-movie-inverted')]};
 }
 // English text is not evidence of a UK release: these variants came from
 // Japanese magazine and railway promotions, not the UK Pokémon League.
 for (const [n,name] of [[8,'Mew'],[10,'Meowth'],[11,'Eevee'],[12,'Mewtwo']]) {
  const id='basep-'+n, c=snapshot.cards[id];
  if(c?.setId!=='basep'||c.name!==name||!new RegExp('^0*'+n+'(?:/53)?$').test(String(c.number))) continue;
  const rows=(c.printingQuotes||[]).filter(({printing:p})=>n===8?!tokens(p).includes('glossy'):
   !tokens(p).some(t=>/^(?:jr-(?:east-|west-)?stamp-rally|japanese-card-?stock)$/.test(t)));
  if(n!==11){ snapshot.cards[id]={...c,printingQuotes:rows}; continue; }
  const exactQ=q=>q?.source==='TCGplayer market'&&Number(q.productId)===85074&&
   q.finishBucket==='Holofoil'&&q.currency==='USD'&&q.amount>0;
  const matches=rows.filter(r=>stampMatches(r.printing,'cosmos','','holo')&&exactQ(r.quote));
  const quote=exactQ(c.quote)?c.quote:matches.length===1?matches[0].quote:null;
  snapshot.cards[id]={...c,baseFinish:'holo',quote,printingQuotes:[
   {printing:stamp('cosmos',[],'holo'),quote,reason:quote?null:'verified_printing_quote_unavailable'}
  ],printingQuotesVersion:252,rejectCachedQuote:!quote};
 }
 const z=snapshot.cards['base3-15'];
 if(z?.setId==='base3'&&z.name==='Zapdos'&&/^0*15(?:\/62)?$/.test(String(z.number))) {
  const printing=(foil='',subtype='',stamps=[])=>({...stamp(foil,stamps,'holo'),subtype});
  const rows=z.printingQuotes||[];
  const first=rows.filter(({printing:p,quote:q})=>p?.type==='holo'&&p.size==='standard'&&
   ['', 'galaxy','starlight'].includes(p.foil)&&(!p.subtype||p.subtype==='evolution-box-error')&&
   p.stamp?.join()==='1st-edition'&&q?.source==='TCGplayer market'&&Number(q.productId)===44424&&
   q.finishBucket==='1st Edition Holofoil'&&q.currency==='USD'&&q.amount>0);
  const row=(printing,quote=null)=>({printing,quote,reason:quote?null:'verified_printing_quote_unavailable'});
  // Neither the generic Unlimited market nor the employee test print is an
  // exact UK checklist quote for the corrected foil or Tempest deck.
  snapshot.cards['base3-15']={...z,baseFinish:'holo',quote:null,rejectCachedQuote:true,
   noPriceReason:'verified_printing_quote_unavailable',printingQuotesVersion:252,
   printingQuotes:[row(printing()),row(printing('','evolution-box-error')),
    row(printing('cosmos','tempest-gift-box')),
    row(printing('','',['1st-edition']),first.length===1?first[0].quote:null)]};
 }
 const a=snapshot.cards['base3-1'];
 if(a?.setId==='base3'&&Number(a.number)===1&&a.name==='Aerodactyl') {
  const rows=a.printingQuotes||[];
  const reviewed=rows.filter(({printing:p})=>!stampMatches(p,'','pre-release','holo') &&
   !stampMatches(p,'galaxy','','holo'));
  for(const [foil,token] of [['cosmos',''],['cosmos','pre-release'],['starlight','pre-release']]) {
   if(!reviewed.some(r=>stampMatches(r.printing,foil,token,'holo')))
    reviewed.push({printing:stamp(foil,token?[token]:[],'holo'),quote:null,reason:'verified_printing_quote_unavailable'});
  }
  snapshot.cards['base3-1']={...a,printingQuotes:reviewed};
 }
}
export function applyClassicPrintingReview(snapshot) {
 for(const [id,card] of Object.entries(snapshot.cards)) {
  const rows=card.printingQuotes;
  if (rows?.some(r=>tail(r.printing)))
   snapshot.cards[id]={...card,printingQuotes:rows.filter(r=>!tail(r.printing))};
 }
 applyReviewedPromoPrintings(snapshot);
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
