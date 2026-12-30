import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// 39 numbered cards: https://assets.pokemon.com/assets/cms2/pdf/trading-card-game/checklist/xy0_web_cardlist_en.pdf
// UK Starter Decks: https://www.pokemon.com/uk/pokemon-tcg/xy-kalos-starter-set
// UK Deluxe products: https://totalcards.net/products/xy-kalos-starter-set-deluxe-fennekin-deck
// Physical League promo (not a code card): https://bulbanews.bulbagarden.net/wiki/Chesnaught_Pok%C3%A9mon_League_Season_live
// UK League seasons: https://www.pokemon.com/uk/play-pokemon/pokemon-events/leagues/1623/history?page_=4
// Sheen use exact TCGplayer Holofoil bucket. Cardmarket's 'Only Reverse?' filter is not confirmed
// to isolate the English Sheen from foreign-exclusive foils. There is no ordinary Reverse in Kalos.
const cards = [[1, "Weedle", 281267, "Weedle [String Shot]", 90549, "Weedle", "1/39"], [2, "Pansage", 281268, "Pansage [Collect | Fury Swipes]", 87939, "Pansage", "2/39"], [3, "Chespin", 281269, "Chespin [Vine Whip | Seed Bomb]", 84271, "Chespin", "3/39"], [4, "Quilladin", 281270, "Quilladin [Leech Seed | Needle Arm]", 88490, "Quilladin", "4/39"], [5, "Chesnaught", 281271, "Chesnaught [Needle Arm | Tumbling Attack]", 84268, "Chesnaught", "5/39"], [6, "Slugma", 281272, "Slugma [Combustion]", 89348, "Slugma", "6/39"], [7, "Pansear", 281273, "Pansear [Collect | Fury Swipes]", 87946, "Pansear", "7/39"], [8, "Fennekin", 281274, "Fennekin [Scratch | Live Coal]", 85411, "Fennekin", "8/39"], [9, "Braixen", 281275, "Braixen [Firebreathing | Flame Tail]", 83949, "Braixen", "9/39"], [10, "Delphox", 281276, "Delphox [Will-O-Wisp | Fire Blast]", 84753, "Delphox", "10/39"], [11, "Panpour", 281277, "Panpour [Collect | Fury Swipes]", 87931, "Panpour", "11/39"], [12, "Froakie", 281278, "Froakie [Pound | Water Drip]", 85569, "Froakie", "12/39"], [13, "Frogadier", 281279, "Frogadier [Water Drip | Aqua Wave]", 85571, "Frogadier", "13/39"], [14, "Greninja", 281280, "Greninja [Mat Block | Aqua Edge]", 85903, "Greninja", "14/39"], [15, "Clauncher", 281281, "Clauncher [Water Gun | XY]", 84326, "Clauncher", "15/39"], [16, "Poochyena", 281282, "Poochyena [Bite | XY]", 88302, "Poochyena", "16/39"], [17, "Mightyena", 281283, "Mightyena [Hard Bite]", 87449, "Mightyena", "17/39"], [18, "Inkay", 281284, "Inkay [Peck]", 86285, "Inkay", "18/39"], [19, "Pawniard", 281285, "Pawniard [Pierce | Cut]", 87973, "Pawniard", "19/39"], [20, "Bisharp", 281286, "Bisharp [Wicked Jab | Metal Claw]", 83847, "Bisharp", "20/39"], [21, "Honedge", 281287, "Honedge [Continuous Slash]", 86167, "Honedge", "21/39"], [22, "Snubbull", 281288, "Snubbull [Headbutt]", 89418, "Snubbull", "22/39"], [23, "Granbull", 281289, "Granbull [Headbutt | Double Stomp]", 85867, "Granbull", "23/39"], [24, "Swirlix", 281290, "Swirlix [Draining Kiss | XY]", 89708, "Swirlix", "24/39"], [25, "Farfetch'd", 281291, "Farfetch'd [Slash]", 85390, "Farfetch'd", "25/39"], [26, "Snorlax", 281292, "Snorlax [Rock Smash | Strength]", 89394, "Snorlax", "26/39"], [27, "Miltank", 281293, "Miltank [Sitdown Splash]", 87468, "Miltank", "27/39"], [28, "Skitty", 281294, "Skitty [Jump On]", 89272, "Skitty", "28/39"], [29, "Bidoof", 281295, "Bidoof [Rollout]", 83831, "Bidoof", "29/39"], [30, "Bunnelby", 281296, "Bunnelby [Tackle]", 84047, "Bunnelby", "30/39"], [31, "Fletchling", 281297, "Fletchling [Razor Wind]", 85508, "Fletchling", "31/39"], [32, "Furfrou", 281298, "Furfrou [Tight Jaw | Sharp Fang]", 85587, "Furfrou (32)", "32/39"], [33, "Furfrou", 281299, "Furfrou [Tight Jaw | Sharp Fang]", 85588, "Furfrou (33)", "33/39"], [34, "Crushing Hammer", 281300, "Crushing Hammer", 84507, "Crushing Hammer", "34/39"], [35, "Poké Ball", 281301, "Poké Ball", 88194, "Poke Ball", "35/39"], [36, "Pokémon Catcher", 281302, "Pokémon Catcher", 88211, "Pokemon Catcher", "36/39"], [37, "Potion", 281303, "Potion", 88349, "Potion", "37/39"], [38, "Switch", 281304, "Switch", 89723, "Switch", "38/39"], [39, "Tierno", 281305, "Tierno", 89911, "Tierno", "39/39"]];
const sheen = new Set([3, 4, 5, 8, 9, 10, 12, 13, 14]);
const league = {"34": [371596, 126176, "Crushing Hammer - 34/39 (Pokemon League)"], "36": [371597, 177707, "Pokemon Catcher - 36/39 (Pokemon League)"], "39": [371598, 126201, "Tierno - 39/39 (Pokemon League)"]};
const VERSION=272, expansion=1637, via='verified Kalos Starter Set printing via TCGCSV';
const positive=x=>typeof x==='number'&&Number.isFinite(x)&&x>0;
const fresh=(date,now)=>{const age=Date.parse(now)-Date.parse(date);return age>=-3600000&&age<=7*86400000;};
const pint=(type,foil='',stamp=[])=>({type,foil,subtype:'',size:'standard',stamp});
const signature=p=>JSON.stringify([p?.type,p?.foil||'',p?.subtype||'',p?.size,p?.stamp]);
const keyName=x=>String(x||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
function cm(direct,now,id,name){
 if(!id||!fresh(direct?.updated,now))return {};
 const item=direct.catalogue?.get(id),g=direct.guide?.get(id);
 if(item&&(item.idProduct!==id||item.idExpansion!==expansion||item.name!==name))return {conflict:true};
 if(!item||g?.idProduct!==id)return {};
 const t=g.trend,w=g.avg7,m=g.avg30,d=g.avg1,l=g.low;
 const sparseSpike=positive(t)&&positive(w)&&positive(m)&&t>3*Math.max(w,m)&&Math.max(w,m)<=2*Math.min(w,m);
 const thinSpike=positive(t)&&positive(w)&&positive(m)&&positive(d)&&t*3<Math.min(w,m,d)&&Math.max(w,m,d)<=2*Math.min(w,m,d);
 const field=!sparseSpike&&!thinSpike&&!trendProblem(t,w,m,l)?'trend':usableWeekly(w,m,d,l)?'avg7':rollingAverageFallbackField((k=>g[k]));
 return field&&positive(g[field])?{quote:{amount:g[field],currency:'EUR',source:field==='trend'?'Cardmarket trend':field==='avg30'?'Cardmarket 30-day avg':'Cardmarket 7-day avg',
   productId:id,field,fieldSuffix:'',updated:direct.updated,via:'Cardmarket daily extract'}}:{};
}
function tcg(feeds,now,group,id,name,printed,bucket){
 const f=feeds?.[group];
 if(!id||!fresh(f?.updated,now)||!Array.isArray(f.products)||!Array.isArray(f.prices))return {};
 const matches=f.products.filter(row=>row.productId===id), p=matches[0];
 if(!p)return {};
 const nums=p.extendedData?.filter(x=>x.name==='Number')||[];
 if(matches.length!==1||p.categoryId!==3||p.groupId!==group||p.name!==name||nums.length!==1||nums[0].value!==printed)return {conflict:true};
 const rows=f.prices.filter(row=>row.productId===id&&row.subTypeName===bucket);
 if(rows.length>1)return {conflict:true};
 return rows.length===1&&positive(rows[0].marketPrice)?{quote:{amount:rows[0].marketPrice,currency:'USD',
   source:'TCGplayer market',productId:id,finishBucket:bucket,via,updated:f.updated}}:{};
}
export function applyKalosStarterSetPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={kalosStarterPrices:0,kalosStarterExtras:0,kalosStarterExtrasUnpriced:0,kalosStarterIdentityConflicts:0};
 for(const [n,name,cmId,cmName,tcgId,tcgTitle,printed] of cards){
  const id='xy0-'+n, card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='xy0'&&keyName(c.name)===keyName(name)&&new RegExp('^0*'+n+'$').test(String(c.number));
  if(!exact(card))continue;
  const history=[exact(old)&&old.printingQuotesVersion===VERSION?old.printingQuotes||[]:[],card.printingQuotesVersion===VERSION?card.printingQuotes||[]:[]];
  const rows=[];
  const add=(p,marketId,marketName,g,productId,title,num,bucket)=>{
   const a=cm(direct,now,marketId,marketName),b=tcg(feeds,now,g,productId,title,num,bucket);
   const conflict=Boolean(a.conflict||b.conflict);
   if(conflict)stats.kalosStarterIdentityConflicts++;
   let q=a.quote||b.quote||null;
   const retain=q=>positive(q?.amount)&&fresh(q.updated,now)&&(
      marketId&&!a.conflict&&q.currency==='EUR'&&q.productId===marketId&&(q.fieldSuffix||'')===''&&
      q.via==='Cardmarket daily extract'&&['Cardmarket 30-day avg','Cardmarket 7-day avg','Cardmarket trend'].includes(q.source)||
      productId&&!b.conflict&&q.currency==='USD'&&q.productId===productId&&q.finishBucket===bucket&&q.via===via);
   if(!q)for(const source of history){
    const m=source.filter(row=>signature(row.printing)===signature(p)&&retain(row.quote));
    if(m.length===1){q=m[0].quote;break;}
   }
   rows.push({printing:p,quote:q,reason:q?null:conflict?'verified_printing_identity_conflict':'verified_printing_quote_unavailable'});
   return q;
  };
  const quote=add(pint('normal'),cmId,cmName,1522,tcgId,tcgTitle,printed,'Normal');
  if(quote)stats.kalosStarterPrices++;
  let alternate;
  if(sheen.has(n))alternate=add(pint('holo','sheen'),0,'',1522,tcgId,tcgTitle,printed,'Holofoil');
  if(league[n]){
   const [market,product,title]=league[n];
   alternate=add(pint('holo','mirror',['play-pokemon']),market,name,1539,product,title,
      String(n).padStart(3,'0')+'/039','Reverse Holofoil');
  }
  if(sheen.has(n)||league[n])stats[alternate?'kalosStarterExtras':'kalosStarterExtrasUnpriced']++;
  snapshot.cards[id]={...card,baseFinish:'normal',quote,printingQuotes:rows,printingQuotesVersion:VERSION,
   rejectCachedQuote:true,noPriceReason:rows[0].reason,identityStatus:'verified_numbered_base',marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
