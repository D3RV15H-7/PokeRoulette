import {preferredCardmarketMetric} from './cardmarket-metric.mjs';
import {weeklyMarketEvidence} from './weekly-market-policy.mjs';
// Operate only on the exact product and finish already proven by the existing
// pricing engine, after all reviewed set/printing overrides have run.
const sources=new Set(['Cardmarket 30-day avg','Cardmarket 7-day avg','Cardmarket trend']);
const fields={'Cardmarket 30-day avg':'avg30','Cardmarket 7-day avg':'avg7','Cardmarket trend':'trend'};
const validSuffix=s=>s===''||s==='-holo';
const positive=v=>typeof v==='number'&&Number.isFinite(v)&&v>0;
const fresh=(date,now)=>{const age=Date.parse(now)-Date.parse(date);return age>=-86400000&&age<=7*86400000};
const sameDate=(a,b)=>Number.isFinite(Date.parse(a))&&Date.parse(a)===Date.parse(b);
const sameQuote=(a,b)=>a===b||!!a&&!!b&&['amount','currency','source','productId','updated','fieldSuffix','finishBucket'].every(k=>a[k]===b[k]);
const key=p=>JSON.stringify([p?.type,p?.foil||'',p?.subtype||'',p?.size||'standard',[...(p?.stamp||[])].sort()]);
const blocked=(card,row)=>card.identityStatus==='conflict'||card.identityStatus==='unreleased_english_promo'||
 ['identity_conflict','unreleased_english_promo','french_only_printing'].includes(card.noPriceReason)||
 row&&['card_identity_blocked','printing_identity_not_verified','ambiguous_printing_product'].includes(row.reason)||
 row?.printing?.size&&row.printing.size!=='standard';

function binding(q,target,guide,card,row){
 if(q?.currency==='EUR'&&sources.has(q.source)&&Number.isInteger(q.productId)&&
     q.via?.startsWith('Cardmarket daily extract')){
  let suffix=q.fieldSuffix;
  if(!validSuffix(suffix)){
   // Older records omitted the bucket. Only infer from a unique match to the
   // very same day's amount, not the card name, foil label or today's drift.
   const fieldsMatched=sameDate(q.updated,guide.updated)?['','-holo'].filter(s=>guide.guide.get(q.productId)?.[fields[q.source]+s]===q.amount):[];
   if(fieldsMatched.length!==1)return null;
   suffix=fieldsMatched[0];
  }
  return {productId:q.productId,fieldSuffix:suffix};
 }
 if(q?.source==='TCGplayer market'&&q.currency==='USD'&&Number.isInteger(q.pricingPolicy?.cardmarketProductId)&&validSuffix(q.pricingPolicy.fieldSuffix))
  return {productId:q.pricingPolicy.cardmarketProductId,fieldSuffix:q.pricingPolicy.fieldSuffix,fromBinding:true};
 const e=target[weeklyMarketEvidence];
 const reason=row?row.reason:card.noPriceReason;
 if(e?.market&&validSuffix(e.market.fieldSuffix)&&Number.isInteger(e.market.productId)&&
    (sameQuote(e.quote,q)||!q&&reason==='weekly_or_exact_market_unavailable'))
  return {...e.market,fromBinding:true};
 return null;
}
export function applyRollingMarketPolicy(snapshot,previous,direct,now=snapshot.generatedAt){
 const stats={avg30Selected:0,avg7Selected:0,trendSelected:0,tcgFallbackRetained:0,rollingRecovered:0,rollingUnchanged:0,rollingAmbiguous:0,rollingPricesLost:0};
 if(!direct?.guide||!direct?.catalogue||!fresh(direct.updated,now))return stats;
 const claims=new Map(),targets=[];
 const add=(id,card,row)=>{
  if(blocked(card,row))return;
  const target=row||card,q=target.quote;
  // The independently reviewed all-language Champions Festival is intentionally
  // pinned to AVG30 and has its own exact product, retention and date checks.
  if(id.toLowerCase()==='xyp-xy176'||q?.via?.includes('all languages'))return;
  const m=binding(q,target,direct,card,row);
  if(m&&direct.catalogue.has(m.productId)&&direct.guide.has(m.productId)){
   const idKey=m.productId+'|'+m.fieldSuffix;
   const mirrored=(card.printingQuotes||[]).filter(r=>r.printing?.type===card.baseFinish&&!r.printing?.foil&&!r.printing?.subtype&&!r.printing?.stamp?.length&&sameQuote(r.quote,card.quote));
   const claimant=id+'|'+(row?key(row.printing):mirrored.length===1?key(mirrored[0].printing):'base');
   if(!claims.has(idKey))claims.set(idKey,new Set());
   const claim=claims.get(idKey);claim.add(claimant);
   targets.push({id,card,row,target,q,m,idKey,claimant});
  }else if(q?.source==='TCGplayer market')stats.tcgFallbackRetained++;
  else if(q)stats.rollingUnchanged++;
 };
 for(const [id,card] of Object.entries(snapshot.cards||{})){
  add(id,card,null);
  for(const row of card.printingQuotes||[])add(id,card,row);
 }
 for(const {id,card,row,target,q,m,idKey} of targets){
  // Do not create a new market association when several card identities claim
  // that market listing. Updating a previously verified exact quote is safe:
  // it never changes the product, bucket or printing identity.
  if(m.fromBinding&&(!q||q.currency!=='EUR'||q.productId!==m.productId)&&claims.get(idKey).size>1){stats.rollingAmbiguous++;continue;}
  const metric=preferredCardmarketMetric(direct.guide.get(m.productId),m.fieldSuffix);
  if(!metric){if(q?.source==='TCGplayer market')stats.tcgFallbackRetained++;else if(q)stats.rollingUnchanged++;continue;}
  // A raw provider refresh date is not a sale observation. The direct extract
  // has its own authoritative date, and no new source is selected if it is stale.
  const quote={amount:metric.amount,currency:'EUR',source:metric.source,
    updated:direct.updated,priority:0,via:'Cardmarket daily extract',productId:m.productId,
    field:metric.field,fieldSuffix:m.fieldSuffix,pricingPolicy:{cardmarketProductId:m.productId,
      fieldSuffix:m.fieldSuffix,reason:'rolling_sales_average_priority'}};
  const stat=metric.field==='avg30'?'avg30Selected':metric.field==='avg7'?'avg7Selected':'trendSelected';
  stats[stat]++;
  if(!q)stats.rollingRecovered++;
  target.quote=quote;
  if(row){row.reason=null;}
  else{card.noPriceReason=null;card.marketMatchReason=null;card.rejectCachedQuote=true;card.checkedAt=now;card.retained=false;card.noFreshQuote=false;}
 }
 snapshot.priceSelectionPolicy='cardmarket-avg30-avg7-trend-tcgplayer-market-v1';
 return stats;
}
