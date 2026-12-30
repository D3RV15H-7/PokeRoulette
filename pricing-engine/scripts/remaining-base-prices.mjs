import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// The review pins separate product numbers even when their market names are
// identical. 30th-c-003 is the app's retained identity for Metagross δ;
// its official checklist position is 11, not the number of another product.
export const reviewedGapPrices=Object.freeze({
 "miscp-001":["Ancient Mew","001",["holo","cosmos",[]],[2374,108589,"Ancient Mew","1","Holofoil"],null],
 "30th-c-003":["Metagross","003",["holo","",["30th-anniversary"]],[24837,716157,"Metagross (Delta Species)","11/113","Holofoil"],[6601,907949,"Metagross δ Delta Species [Delta Control | Crush and Burn]"]],
 "g1-28a":["Jolteon-EX","28a",["holo","",[]],[1938,131697,"Jolteon EX - 28a/83","028a/083","Holofoil"],[1693,297892,"Jolteon EX [Swift | Flash Ray]"]],
 "xy10-43a":["Regirock EX","43a",["holo","",[]],[1938,148348,"Regirock EX - 43a/124","043a/124","Holofoil"],[1706,311406,"Regirock EX [Regi Power | Bedrock Press]"]],
 "sm9-51":["Tapu Koko ◇","51",["holo","",[]],[2377,183826,"Tapu Koko Prism Star","51/181","Holofoil"],[2407,368982,"Tapu Koko ◇ [Dance of the Ancients | Mach Bolt | Prism]"]],
 "sm7.5-61":["Lance ◇","61",["holo","",[]],[2295,175491,"Lance Prism Star","61/70","Holofoil"],[2351,363532,"Lance ◇ [Prism]"]],
 "sm4-63a":["Guzzlord-GX","63a",["holo","",[]],[1938,155599,"Guzzlord GX - 63a/111","063a/111","Holofoil"],null],
 "sv10.5b-085":["Professor's Research","085",["normal","",[]],[24325,642533,"Professor's Research [Professor Juniper]","085/086","Normal"],[6134,836076,"Professor's Research - Professor Juniper"]],
 "xy9-98b":["Delinquent","98b",["holo","",[]],[1938,148341,"Delinquent - 98b/122 (Full Art)","098b/122","Holofoil"],[1687,311410,"Delinquent"]],
 "xy9-98a":["Delinquent","98a",["normal","",[]],[1938,177167,"Delinquent - 98a/122","098a/122","Normal"],[1687,782672,"Delinquent"]],
 "sm6-110":["Lysandre ◇","110",["holo","",[]],[2209,165773,"Lysandre Prism Star","110/131","Holofoil"],[2075,355623,"Lysandre ◇ [Prism]"]],
 "sm6-118":["Unit Energy FightingDarknessFairy","118",["normal","",[]],[2209,165790,"Unit Energy FDY","118/131","Normal"],[2075,355629,"Unit Energy [FDY]"]],
 "sv08.5-123":["Professor's Research","123",["normal","",[]],[23821,610478,"Professor's Research [Professor Elm]","123/131","Normal"],[5944,805517,"Professor's Research - Professor Elm"]],
 "sv08.5-125":["Professor's Research","125",["normal","",[]],[23821,610480,"Professor's Research [Professor Sycamore]","125/131","Normal"],[5944,805519,"Professor's Research - Professor Sycamore"]],
 "xy1-143":["Emolga EX","143",["holo","",[]],[1387,85196,"Emolga EX (143 Full Art)","143/146","Holofoil"],[1582,281480,"Emolga EX [Energy Glide | Electron Crush]"]],
 "sm6-146":["Unit Energy FightingDarknessFairy","146",["holo","",[]],[2209,165791,"Unit Energy FDY (Secret)","146/131","Holofoil"],[2075,355657,"Unit Energy [FDY]"]],
 "xy8-146a":["Professor's Letter","146a",["normal","",[]],[1938,177166,"Professor's Letter - 146a/162","146a/162","Normal"],[1678,782671,"Professor's Letter"]],
 "sm10-172":["Fairy Charm Lightning","172",["normal","",[]],[2420,189273,"Fairy Charm L","172/214","Normal"],[2437,372457,"Fairy Charm [L]"]],
 "sm8-174":["Fairy Charm Grass","174",["normal","",[]],[2328,179003,"Fairy Charm G","174/214","Normal"],[2370,365810,"Fairy Charm [G]"]],
 "sm8-175":["Fairy Charm Psychic","175",["normal","",[]],[2328,179004,"Fairy Charm P","175/214","Normal"],[2370,365811,"Fairy Charm [P]"]],
 "sm8-177":["Fairy Charm Dragon","177",["normal","",[]],[2328,179006,"Fairy Charm O","177/214","Normal"],[2370,365813,"Fairy Charm [N]"]],
 "sm10-199":["Marshadow & Machamp GX","199",["holo","",[]],[2420,189308,"Marshadow & Machamp GX (199) (Full Art)","199/214","Holofoil"],[2437,372481,"Marshadow & Machamp GX [Revenge | Hundred-Blows Impact | Acme of Heroism GX]"]],
 "svp-221":["Professor's Research","221",["normal","",[]],[22872,664829,"Professor's Research [Professor Birch] - 221","221","Normal"],[5241,855674,"Professor's Research - Professor Birch"]],
 "svp-222":["Professor's Research","222",["normal","",[]],[22872,664827,"Professor's Research [Professor Kukui] - 222","222","Normal"],[5241,855675,"Professor's Research - Professor Kukui"]],
 "svp-223":["Professor's Research","223",["normal","",[]],[22872,664828,"Professor's Research [Professor Magnolia] - 223","223","Normal"],[5241,855676,"Professor's Research - Professor Magnolia"]],
 "dpp-DP26":["Dialga","DP26",["holo","cosmos",[]],[1421,84801,"Dialga - DP26","DP26","Holofoil"],null],
 "dpp-DP27":["Palkia","DP27",["holo","cosmos",[]],[1421,87909,"Palkia - DP27","DP27","Holofoil"],null],
 "xyp-XY106":["Gyarados EX","XY106",["holo","",[]],[1451,117701,"Gyarados EX","XY106","Holofoil"],[1612,289556,"Gyarados EX [Stormy Seas | Splash Burn]"]],
 "xyp-XY60":["Gyarados","XY60",["holo","",["prerelease"]],[1451,102802,"Gyarados - XY60 (Prerelease)","XY60","Holofoil"],[1612,289785,"Gyarados [Full Retaliation | Thrash]"]],
});

const reverseIds=new Set(['sm6-118','sm8-174','sm8-175','sm8-177','sm10-172','sv08.5-123','sv08.5-125','sv10.5b-085']);
const via='verified base gap review via TCGCSV';
const positive=n=>typeof n==='number'&&Number.isFinite(n)&&n>0;
const fresh=(at,now)=>{const d=Date.parse(now)-Date.parse(at);return d>=-3600000&&d<=7*86400000;};
const normNumber=s=>String(s||'').trim().toUpperCase().replace(/^0+(?=\d)/,'');
const normName=s=>String(s||'').normalize('NFKC').replace(/[’‘]/g,"'").replace(/[-–](?=(EX|GX)\b)/ig,' ').toLowerCase().trim();
const makePrinting=([type,foil,stamp])=>({type,foil,subtype:'',size:'standard',stamp});
const same=(p,q)=>p?.type===q.type&&(p.foil||'')===q.foil&&!(p.subtype||'')&&
 (p.size||'standard')===q.size&&JSON.stringify(p.stamp||[])===JSON.stringify(q.stamp);
function marketQuote(cm,direct,now,suffix){
 if(!cm||!fresh(direct?.updated,now))return null;
 const [exp,id,title]=cm,p=direct.catalogue?.get(id),g=direct.guide?.get(id);
 if(p?.idProduct!==id||p.idExpansion!==exp||p.name!==title||g?.idProduct!==id)return null;
 const read=f=>g[f+suffix];
 const field=!trendProblem(read('trend'),read('avg7'),read('avg30'),read('low'))?'trend':
  usableWeekly(read('avg7'),read('avg30'),read('avg1'),read('low'))?'avg7':rollingAverageFallbackField(read);
 if(!field)return null;
 return {amount:read(field),currency:'EUR',source:field==='trend'?'Cardmarket trend':field==='avg30'?'Cardmarket 30-day avg':'Cardmarket 7-day avg',
  via:'Cardmarket daily extract',updated:direct.updated,productId:id,field,fieldSuffix:suffix};
}
function tcgQuote(listing,feeds,now,bucket){
 const [group,id,name,printed]=listing,feed=feeds?.[group];
 if(!fresh(feed?.updated,now)||!Array.isArray(feed.products)||!Array.isArray(feed.prices))return null;
 const products=feed.products.filter(p=>p.productId===id),p=products[0];
 const numbers=(p?.extendedData||[]).filter(d=>d.name==='Number');
 if(products.length!==1||p.categoryId!==3||p.groupId!==group||p.name!==name||
  numbers.length!==1||numbers[0].value!==printed)return null;
 const quotes=feed.prices.filter(q=>q.productId===id&&q.subTypeName===bucket);
 if(quotes.length!==1||!positive(quotes[0].marketPrice))return null;
 return {amount:quotes[0].marketPrice,currency:'USD',source:'TCGplayer market',updated:feed.updated,productId:id,finishBucket:bucket,via};
}

export function applyRemainingBasePrices(snapshot,previous,feeds,direct,now){
 let reviewedBaseGapsPriced=0,reviewedBaseGapReversesPriced=0;
 for(const [id,[name,number,signature,listing,cm]] of Object.entries(reviewedGapPrices)){
  const card=snapshot.cards[id],prior=previous?.cards?.[id];
  const isCard=c=>c?.setId===id.slice(0,id.lastIndexOf('-'))&&normName(c.name)===normName(name)&&normNumber(c.number)===normNumber(number);
  if(!isCard(card))continue;
  const printing=makePrinting(signature);
  const [group,sku,,,bucket]=listing;
  const expected=q=>positive(q?.amount)&&(
   q.productId===cm?.[1]&&q.currency==='EUR'&&['Cardmarket 30-day avg','Cardmarket 7-day avg','Cardmarket trend'].includes(q.source)&&!q.fieldSuffix||
   q.productId===sku&&q.currency==='USD'&&q.source==='TCGplayer market'&&q.finishBucket===bucket);
  const existing=(card.printingQuotes||[]);
  const current=existing.filter(r=>same(r.printing,printing));
  if(current.length>1)continue;
  if(positive(card.quote?.amount)&&!expected(card.quote)&&
    (current.length!==1||!expected(current[0].quote)))continue;
  const older=isCard(prior)&&prior.identityStatus==='verified_gap_review'&&expected(prior.quote)&&fresh(prior.quote.updated,now)?prior.quote:null;
  const quote=marketQuote(cm,direct,now,'')||tcgQuote(listing,feeds,now,bucket)||
   (expected(card.quote)&&fresh(card.quote.updated,now)?card.quote:null)||
   (!feeds?.[group]&&!direct?.guide?.has(cm?.[1])?older:null);
  if(!quote)continue;
  // A bogus empty plain-foil row on a rich base must not become a second base.
  let printingQuotes=existing.filter(r=>!(printing.stamp.length||printing.foil)||r.quote||r.printing?.type!==printing.type||
   r.printing?.foil||r.printing?.subtype||r.printing?.stamp?.length);
  const upsert=(p,q)=>{
   if(printingQuotes.some(r=>same(r.printing,p)))printingQuotes=printingQuotes.map(r=>same(r.printing,p)?{...r,quote:q,reason:null}:r);
   else printingQuotes=[...printingQuotes,{printing:p,quote:q,reason:null}];
  };
  upsert(printing,quote);
  if(reverseIds.has(id)){
   const reverse=makePrinting(['reverse','',[]]);
   const value=marketQuote(cm,direct,now,'-holo')||tcgQuote(listing,feeds,now,'Reverse Holofoil');
   if(value&&printingQuotes.filter(r=>same(r.printing,reverse)).length<=1){upsert(reverse,value);reviewedBaseGapReversesPriced++;}
  }
  snapshot.cards[id]={...card,baseFinish:printing.type,quote,printingQuotes,printingQuotesVersion:252,
   checkedAt:now,identityStatus:'verified_gap_review',noPriceReason:null,marketMatchReason:'exact_numbered_base_review',rejectCachedQuote:true};
  reviewedBaseGapsPriced++;
 }
 return {reviewedBaseGapsPriced,reviewedBaseGapReversesPriced};
}
