import {fetchRisingRivalsPrices as fetchGroup} from './rising-rivals-prices.mjs';

export const NUMBERED_REVERSE_GROUPS = Object.freeze({
 dp1:[1430,130],dp2:[1368,123],dp3:[1380,132],dp4:[1405,106],dp5:[1390,100],dp6:[1417,146],dp7:[1369,100],
 sv01:[22873,198],bw1:[1400,114],bw2:[1424,98],bw3:[1385,101],bw6:[1394,124],bw7:[1408,149],bw8:[1413,135],bw9:[1382,116],bw11:[1409,113],
 gym1:[1441,132,true],gym2:[1440,132,true],neo1:[1396,111,true],neo3:[1389,64,true],neo4:[1444,105,true],
 base2:[635,64,true],base3:[630,62,true],base5:[1373,82,true]
});
const VIA='verified exact numbered Reverse Holofoil via TCGCSV';
const FIRST_VIA='verified exact numbered First Edition via TCGCSV';
const hasFirst=p=>p?.stamp?.includes('1st-edition');
const plainFirst=p=>['normal','holo'].includes(p?.type)&&p.size==='standard'&&!p.foil&&!p.subtype&&p.stamp?.length===1&&hasFirst(p);
const positive=n=>typeof n==='number'&&Number.isFinite(n)&&n>0;
const fresh=(updated,now)=>{const age=Date.parse(now)-Date.parse(updated);return age>=-3600000&&age<=7*86400000;};
const clean=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g,'');
const plain=p=>p?.type==='reverse'&&p.size==='standard'&&!p.foil&&!p.subtype&&p.stamp?.length===0;
const index=(rows,field)=>{const m=new Map();for(const row of rows){const k=row[field];const entries=m.get(k)||[];entries.push(row);m.set(k,entries);}return m;};

export async function fetchNumberedReversePrices(previous,fetchImpl=fetch,now=new Date().toISOString()){
 const sets=new Set(Object.values(previous?.cards||{}).filter(c=>c.quote&&
  c.printingQuotes?.some(row=>(plain(row.printing)||plainFirst(row.printing))&&(!row.quote||[VIA,FIRST_VIA].includes(row.quote.via)))).map(c=>c.setId));
 return Object.fromEntries(await Promise.all(Object.entries(NUMBERED_REVERSE_GROUPS).filter(([sid])=>sets.has(sid))
  .map(async ([sid,[group]])=>[sid,await fetchGroup(fetchImpl,now,group)])));
}

export function applyNumberedReversePrices(snapshot,previous,feeds,now){
 let numberedReverseRepaired=0,numberedReverseRetained=0,numberedFirstEditionRepaired=0,numberedFirstEditionRetained=0;
 for(const [sid,[group,total,first=false]] of Object.entries(NUMBERED_REVERSE_GROUPS)){
  const via=first?FIRST_VIA:VIA, slot=first?plainFirst:plain;
  const feed=feeds?.[sid],ready=fresh(feed?.updated,now)&&Array.isArray(feed.products)&&Array.isArray(feed.prices);
  const indexed=new Map(),prices=index(ready?feed.prices:[],'productId'),ids=index(ready?feed.products:[],'productId');
  for(const p of ready?feed.products:[]){
   if(p.categoryId!==3||p.groupId!==group)continue;
   const numberFields=(p.extendedData||[]).filter(d=>d.name==='Number');
   const n=numberFields.length===1?/^(\d+)\s*\/\s*(\d+)$/.exec(String(numberFields[0].value).trim()):null;
   if(!n||+n[2]!==total)continue;
   const number=+n[1],rows=indexed.get(number)||[];rows.push(p);indexed.set(number,rows);
  }
  for(const [id,c] of Object.entries(snapshot.cards)){
   if(c.setId!==sid||!/^[0-9]+$/.test(c.number)||!c.quote||c.identityStatus==='conflict'||c.baseFinish==='reverse')continue;
   const reverse=(c.printingQuotes||[]).filter(r=>first?hasFirst(r.printing):r.printing?.type==='reverse');
   if(reverse.length!==1||!slot(reverse[0].printing)||reverse[0].quote)continue;
   const old=previous?.cards?.[id];
   const before=old?.setId===sid&&old.number===c.number&&old.name===c.name&&(old.printingQuotes||[]).filter(r=>slot(r.printing));
   const oldQuote=before?.length===1?before[0].quote:null;
   const number=+c.number,ps=indexed.get(number)||[],p=ps[0];
   const pattern=new RegExp('\\s+(?:\\(0*'+number+'\\)|[-–]\\s*0*'+number+'/0*'+total+')$');
   const match=Number.isInteger(p?.productId)&&ps.length===1&&ids.get(p.productId)?.length===1&&
    typeof p.name==='string'&&clean(p.name.replace(pattern,''))===clean(c.name);
   const holo=reverse[0].printing.type==='holo';
   const bucket=first?(holo?'1st Edition Holofoil':'1st Edition'):'Reverse Holofoil';
   const marketRows=match?(prices.get(p.productId)||[]):[];
   const markets=marketRows.filter(q=>q.subTypeName===bucket);
   const unlim=marketRows.filter(q=>q.subTypeName===('Unlimited'+(holo?' Holofoil':'')));
   const f=markets.length===1?markets[0]:null,u=unlim.length===1?unlim[0]:null;
   const contradiction=first&&positive(f?.marketPrice)&&positive(f?.lowPrice)&&positive(u?.marketPrice)&&
     f.marketPrice*4<f.lowPrice&&f.marketPrice<.85*u.marketPrice;
   const amount=contradiction?null:f?.marketPrice;
   const quote=positive(amount)?{amount,currency:'USD',source:'TCGplayer market',productId:p.productId,
    finishBucket:bucket,updated:feed.updated,priority:1,via}:
    !ready&&oldQuote?.via===via&&oldQuote.currency==='USD'&&oldQuote.source==='TCGplayer market'&&
    oldQuote.finishBucket===bucket&&Number.isInteger(oldQuote.productId)&&
    fresh(oldQuote.updated,now)&&positive(oldQuote.amount)?oldQuote:null;
   if(!quote)continue;
   const retained=quote===oldQuote;
   snapshot.cards[id]={...c,printingQuotesVersion:Math.max(252,Number(c.printingQuotesVersion)||0),
    printingQuotes:c.printingQuotes.map(r=>r===reverse[0]?{...r,quote,reason:null,retained}:r)};
   if(first){if(retained)numberedFirstEditionRetained++;else numberedFirstEditionRepaired++;}
   else if(retained)numberedReverseRetained++;else numberedReverseRepaired++;
  }
 }
 return {numberedReverseRepaired,numberedReverseRetained,numberedFirstEditionRepaired,numberedFirstEditionRetained};
}
