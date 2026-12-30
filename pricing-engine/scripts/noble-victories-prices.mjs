import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// Official English booster checklist #1–96 parallel; #97–101 Full Art Holo,
// #102 the one secret Holo. In particular N #101 is not either N #92 or the
// 30th stamped reprint, which keeps the same number and artwork.
// https://assets.pokemon.com/assets/cms2/pdf/trading-card-game/checklist/bw3_web_cardlist_en.pdf
// https://assets.pokemon.com/assets/cms/pdf/tcg/carddex/bw_noble_victories.pdf#page=33
// Non-Staff #43, UK: https://themagmacave.wordpress.com/2011/11/19/special-report-noble-victories-in-noble-london-a-report-from-abroad/
// League history: https://www.pokemon.com/uk/play-pokemon/pokemon-events/leagues/3505/history?page_=5
// UK Kyurem box: https://totalcards.net/products/pokemon-legendary-dragons-of-unova-collection-box
// UK Ho-Oh deck: https://www.chaoscards.co.uk/prod/collection-boxes-pokemon/pokemon-legendary-battle-decks-ho-oh-and-lugia-set-of-2
const cards = [
 [1,"Sewaddle",280124,"Sewaddle [Leaf Boomerang]",89091,"Sewaddle","1/101"],
 [2,"Swadloon",280125,"Swadloon [Tackle | String Shot]",89667,"Swadloon","2/101"],
 [3,"Leavanny",280126,"Leavanny [Leaf Tailor | Cutting Arm]",86687,"Leavanny","3/101"],
 [4,"Petilil",280127,"Petilil [Ram | Absorb]",87992,"Petilil","4/101"],
 [5,"Lilligant",280128,"Lilligant [Aromax | Windmill]",86794,"Lilligant","5/101"],
 [6,"Dwebble",280129,"Dwebble [Withdraw | Slash]",85061,"Dwebble","6/101"],
 [7,"Crustle",280130,"Crustle [X-Scissor | Reckless Charge]",84508,"Crustle","7/101"],
 [8,"Karrablast",280131,"Karrablast [Mysterious Evolution | Fury Attack]",86425,"Karrablast","8/101"],
 [9,"Foongus",280132,"Foongus [Rollout]",85537,"Foongus","9/101"],
 [10,"Amoonguss",280133,"Amoonguss [Toxic | Body Slam]",83531,"Amoonguss","10/101"],
 [11,"Shelmet",280134,"Shelmet [Mysterious Evolution | Ram]",89146,"Shelmet","11/101"],
 [12,"Accelgor",280135,"Accelgor [Acid Spray | Slashing Strike]",83459,"Accelgor","12/101"],
 [13,"Virizion",280136,"Virizion [Double Draw | Leaf Wallop]",90388,"Virizion","13/101"],
 [14,"Victini",280137,"Victini [Victory Star | Stored Power]",90343,"Victini (14)","14/101"],
 [15,"Victini",280138,"Victini [V-create]",90344,"Victini (15)","15/101"],
 [16,"Pansear",280139,"Pansear [Beat | Lunge]",87942,"Pansear","16/101"],
 [17,"Simisear",280140,"Simisear [Scratch | Double Fire]",89227,"Simisear","17/101"],
 [18,"Heatmor",280141,"Heatmor [Singe | Incinerate]",86044,"Heatmor","18/101"],
 [19,"Larvesta",280142,"Larvesta [Ember]",86627,"Larvesta (19)","19/101"],
 [20,"Larvesta",280143,"Larvesta [Take Down]",86628,"Larvesta (20)","20/101"],
 [21,"Volcarona",280144,"Volcarona [Fiery Dance | Heat Wave]",90402,"Volcarona","21/101"],
 [22,"Tympole",280145,"Tympole [Vibration | Mud Shot]",90088,"Tympole","22/101"],
 [23,"Palpitoad",280146,"Palpitoad [Mud Shot | Round]",87922,"Palpitoad","23/101"],
 [24,"Seismitoad",280147,"Seismitoad [Round | Hyper Voice]",89057,"Seismitoad","24/101"],
 [25,"Tirtouga",280148,"Tirtouga [Water Gun | Surf]",89921,"Tirtouga","25/101"],
 [26,"Carracosta",280149,"Carracosta [Solid Rock | Crunch]",84109,"Carracosta","26/101"],
 [27,"Vanillite",280150,"Vanillite [Icicle Barb]",90268,"Vanillite","27/101"],
 [28,"Vanillish",280151,"Vanillish [Ice Beam | Frost Breath]",90263,"Vanillish","28/101"],
 [29,"Vanilluxe",280152,"Vanilluxe [Double Freeze | Frost Breath]",90273,"Vanilluxe","29/101"],
 [30,"Frillish",280153,"Frillish [Rain Splash]",85563,"Frillish","30/101"],
 [31,"Jellicent",280154,"Jellicent [Cursed Body | Hydro Pump]",86305,"Jellicent","31/101"],
 [32,"Cryogonal",280155,"Cryogonal [Icy Wind | Ice Shard]",84512,"Cryogonal (32)","32/101"],
 [33,"Cryogonal",280156,"Cryogonal [Ice Chain | Frost Vanish]",84513,"Cryogonal (33)","33/101"],
 [34,"Kyurem",280157,"Kyurem [Outrage | Glaciate]",86561,"Kyurem","34/101"],
 [35,"Blitzle",280158,"Blitzle [Agility]",83930,"Blitzle","35/101"],
 [36,"Zebstrika",280159,"Zebstrika [Quick Attack | Shock Bolt]",90729,"Zebstrika","36/101"],
 [37,"Emolga",280160,"Emolga [Electrichain]",85189,"Emolga","37/101"],
 [38,"Tynamo",280161,"Tynamo [Thunder Wave]",90093,"Tynamo (38)","38/101"],
 [39,"Tynamo",280162,"Tynamo [Tackle]",90094,"Tynamo (39)","39/101"],
 [40,"Eelektrik",280163,"Eelektrik [Dynamotor | Electric Ball]",85067,"Eelektrik","40/101"],
 [41,"Eelektross",280164,"Eelektross [Acid | Wild Charge]",85070,"Eelektross","41/101"],
 [42,"Stunfisk",280165,"Stunfisk [Mud Shot | Thunder]",89579,"Stunfisk (42)","42/101"],
 [43,"Victini",280166,"Victini [V-blast]",90345,"Victini (43)","43/101"],
 [44,"Yamask",280167,"Yamask [Perplex]",90675,"Yamask (44)","44/101"],
 [45,"Yamask",280168,"Yamask [Ambush]",90676,"Yamask (45)","45/101"],
 [46,"Cofagrigus",280169,"Cofagrigus [Damagriiigus | Perplex]",84384,"Cofagrigus (46)","46/101"],
 [47,"Cofagrigus",280170,"Cofagrigus [Durable Body | Ambush]",84385,"Cofagrigus (47)","47/101"],
 [48,"Trubbish",280171,"Trubbish [Garbage Collection | Sludge Bomb]",90065,"Trubbish","48/101"],
 [49,"Garbodor",280172,"Garbodor [Gentle Wrap | Gunk Shot]",85615,"Garbodor","49/101"],
 [50,"Solosis",280173,"Solosis [Rollout]",89421,"Solosis","50/101"],
 [51,"Duosion",280174,"Duosion [Rollout]",85017,"Duosion","51/101"],
 [52,"Reuniclus",280175,"Reuniclus [Future Sight | Net Force]",88720,"Reuniclus (52)","52/101"],
 [53,"Reuniclus",280176,"Reuniclus [Dizzy Punch | Mind Bend]",88721,"Reuniclus (53)","53/101"],
 [54,"Elgyem",280177,"Elgyem [Headbutt | Calm Mind]",85175,"Elgyem (54)","54/101"],
 [55,"Elgyem",280178,"Elgyem [First Contact | Headbutt]",85176,"Elgyem (55)","55/101"],
 [56,"Beheeyem",280179,"Beheeyem [Synchronoise | Psyshot]",83778,"Beheeyem","56/101"],
 [57,"Litwick",280180,"Litwick [Searing Flame]",86808,"Litwick (57)","57/101"],
 [58,"Litwick",280181,"Litwick [Teleportation Burst]",86809,"Litwick (58)","58/101"],
 [59,"Lampent",280182,"Lampent [Luring Light | Will-O-Wisp]",86587,"Lampent","59/101"],
 [60,"Chandelure",280183,"Chandelure [Cursed Shadow | Eerie Glow]",84164,"Chandelure","60/101"],
 [61,"Gigalith",280184,"Gigalith [Core Cannon | Power Gem]",85706,"Gigalith","61/101"],
 [62,"Timburr",280185,"Timburr [Pummel | NVI]",89914,"Timburr","62/101"],
 [63,"Gurdurr",280186,"Gurdurr [Strength | Pummel]",85981,"Gurdurr","63/101"],
 [64,"Conkeldurr",280187,"Conkeldurr [Craftsmanship | Top Down]",84418,"Conkeldurr (64)","64/101"],
 [65,"Conkeldurr",280188,"Conkeldurr [Chip Away | Swing Around]",84419,"Conkeldurr (65)","65/101"],
 [66,"Archen",280189,"Archen [Rock Throw | Acrobatics]",83607,"Archen","66/101"],
 [67,"Archeops",280190,"Archeops [Ancient Power | Rock Slide]",83609,"Archeops","67/101"],
 [68,"Stunfisk",280191,"Stunfisk [Trickle | Thundershock]",89580,"Stunfisk (68)","68/101"],
 [69,"Mienfoo",280192,"Mienfoo [Pound | High Jump Kick]",87436,"Mienfoo","69/101"],
 [70,"Mienshao",280193,"Mienshao [Feint | High Jump Kick]",87440,"Mienshao","70/101"],
 [71,"Golett",280194,"Golett [Dynamic Punch]",85832,"Golett","71/101"],
 [72,"Golurk",280195,"Golurk [Hammer Arm | Hurricane Punch]",85835,"Golurk","72/101"],
 [73,"Terrakion",280196,"Terrakion [Retaliate | Land Crush]",89887,"Terrakion","73/101"],
 [74,"Landorus",280197,"Landorus [Abundant Harvest | Gaia Hammer]",86591,"Landorus","74/101"],
 [75,"Pawniard",280198,"Pawniard [Iron Head]",87967,"Pawniard (75)","75/101"],
 [76,"Bisharp",280199,"Bisharp [Finishing Blow | Night Slash]",83842,"Bisharp (76)","76/101"],
 [77,"Deino",280200,"Deino [Headbutt | Bite]",84728,"Deino","77/101"],
 [78,"Zweilous",280201,"Zweilous [Double Hit | Strength]",90779,"Zweilous","78/101"],
 [79,"Hydreigon",280202,"Hydreigon [Dark Aura | Berserker Blade]",86239,"Hydreigon","79/101"],
 [80,"Escavalier",280203,"Escavalier [Guard Press | Twineedle]",85313,"Escavalier","80/101"],
 [81,"Pawniard",280204,"Pawniard [Pierce | Cut]",87968,"Pawniard (81)","81/101"],
 [82,"Bisharp",280205,"Bisharp [Energy Stream | Metal Scissors]",83843,"Bisharp (82)","82/101"],
 [83,"Durant",280206,"Durant [Devour | Vice Grip]",85020,"Durant","83/101"],
 [84,"Cobalion",280207,"Cobalion [Energy Press | Iron Breaker]",84378,"Cobalion","84/101"],
 [85,"Audino",280208,"Audino [Do the Wave]",83662,"Audino","85/101"],
 [86,"Axew",280209,"Axew [Dual Chop]",83668,"Axew","86/101"],
 [87,"Fraxure",280210,"Fraxure [Scratch | Dual Chop]",85558,"Fraxure","87/101"],
 [88,"Haxorus",280211,"Haxorus [Dual Chop | Giga Impact]",86032,"Haxorus","88/101"],
 [89,"Druddigon",280212,"Druddigon [Rough Skin | Clutch]",84978,"Druddigon","89/101"],
 [90,"Cover Fossil",280213,"Cover Fossil",84449,"Cover Fossil","90/101"],
 [91,"Eviolite",280214,"Eviolite",85333,"Eviolite","91/101"],
 [92,"N",280215,"N",87675,"N (Supporter)","92/101"],
 [93,"Plume Fossil",280216,"Plume Fossil",88159,"Plume Fossil","93/101"],
 [94,"Rocky Helmet",280217,"Rocky Helmet",88802,"Rocky Helmet","94/101"],
 [95,"Super Rod",280218,"Super Rod",89631,"Super Rod","95/101"],
 [96,"Xtransceiver",280219,"Xtransceiver",90674,"Xtransceiver","96/101"],
 [97,"Virizion",280220,"Virizion [Double Draw | Leaf Wallop]",90392,"Virizion (Full Art)","97/101"],
 [98,"Victini",280221,"Victini [Victory Star | Stored Power]",90349,"Victini (98 Full Art)","98/101"],
 [99,"Terrakion",280222,"Terrakion [Retaliate | Land Crush]",89891,"Terrakion (99 Full Art)","99/101"],
 [100,"Cobalion",280223,"Cobalion [Energy Press | Iron Breaker]",84381,"Cobalion (100 Full Art)","100/101"],
 [101,"N",280224,"N",87678,"N (Supporter) (Full Art)","101/101"],
 [102,"Meowth",280225,"Meowth [Fury Swipes | Pay Day]",87325,"Meowth","102/101"]
];
const extras={"3":[["normal","",[],1840,191916,"Leavanny - 3/101 (BW Noble Victories)","003/101","Normal","",0,""]],"8":[["holo","crosshatch",["city-championships"],1539,163858,"Karrablast - 8/101 (Championship Series)","008/101","Reverse Holofoil","",449653,"Karrablast [Mysterious Evolution | Fury Attack]"]],"11":[["holo","crosshatch",["regional-championships"],1539,126198,"Shelmet - 11/101 (Championship Series)","011/101","Reverse Holofoil","",450378,"Shelmet [Mysterious Evolution | Ram]"]],"12":[["holo","cracked-ice",[],1840,213001,"Accelgor - 12/101 (Cracked Ice Holo)","012/101","Holofoil","",0,""]],"15":[["normal","",[],1840,123623,"Victini - 15/101 (BW Noble Victories)","015/101","Normal","",0,""]],"32":[["holo","league",["play-pokemon"],1539,147240,"Cryogonal - 32/101 (League Promo)","032/101","Reverse Holofoil","",371588,"Cryogonal [Icy Wind | Ice Shard]"]],"34":[["holo","pixel-cosmos",[],2374,248804,"Kyurem - 34/101 (Cosmos Holo)","034/101","Holofoil","",0,""]],"41":[["normal","",[],1840,216812,"Eelektross - 41/101 (Noble Victories)","041/101","Normal","",0,""]],"43":[["normal","",["pre-release"],1407,228499,"Victini - 43/101 (Prerelease)","43/101","Holofoil","",0,""]],"80":[["holo","cracked-ice",[],1840,213002,"Escavalier - 80/101 (Cracked Ice Holo)","080/101","Holofoil","",0,""],["holo","crosshatch",["national-championships"],1539,251202,"Escavalier - 80/101 (Championship Series)","080/101","Reverse Holofoil","",449488,"Escavalier [Guard Press | Twineedle]"]],"84":[["normal","",[],1840,133797,"Cobalion - 84/101 (Battle Arena Deck Exclusive)","084/101","Normal","",0,""]],"87":[["holo","league",["play-pokemon"],1539,164164,"Fraxure - 87/101 (League Promo)","087/101","Reverse Holofoil","",371589,"Fraxure [Scratch | Dual Chop]"]]};
const via='verified Noble Victories printing via TCGCSV';
const fresh=(date,now)=>{
 const age=Date.parse(now)-Date.parse(date);
 return age>=-3600000&&age<=7*86400000;
};
const positive=n=>typeof n==='number'&&Number.isFinite(n)&&n>0;
const printing=(type,foil='',stamp=[],subtype='')=>({type,foil,subtype,size:'standard',stamp});
const signature=p=>JSON.stringify([p?.type,p?.foil||'',p?.subtype||'',p?.size,p?.stamp]);
function cm(source,now,id,expansion,title,suffix=''){
 if(!fresh(source?.updated,now))return null;
 const entry=source.catalogue?.get(id), guide=source.guide?.get(id);
 if(entry?.idProduct!==id||entry.idExpansion!==expansion||entry.name!==title||guide?.idProduct!==id)return null;
 const get=f=>guide[f+suffix], t=get('trend'),w=get('avg7'),m=get('avg30'),d=get('avg1'),l=get('low');
 const thinSpike=positive(t)&&positive(w)&&positive(m)&&positive(d)&&t*3<Math.min(w,m,d)&&Math.max(w,m,d)<=2*Math.min(w,m,d);
 // Hold an isolated high trend when day, week and month agree much lower.
 const highSpike=positive(t)&&positive(w)&&positive(m)&&positive(d)&&t>2*Math.max(w,m,d)&&Math.max(w,m,d)<=2*Math.min(w,m,d);
 const sparseSpike=positive(t)&&positive(w)&&positive(m)&&t>3*Math.max(w,m)&&Math.max(w,m)<=2*Math.min(w,m);
 const lowerThanRecent=positive(t)&&positive(w)&&positive(m)&&positive(d)&&t<.65*w&&d>=.8*w&&d<=1.25*w&&m>=w;
 // Psychic Victini’s booster Reverse has had extreme outlier sales in
 // Cardmarket’s bucket (not a license to price its distinct Prerelease).
 // Reject that bucket only while the day/week/month dispersion is this high.
 if(id===280166&&suffix==='-holo'&&positive(t)&&positive(d)&&positive(w)&&positive(m)&&
     d>4*t&&w>1.7*t&&w>2.5*m)return null;
 const field=!sparseSpike&&!highSpike&&!thinSpike&&!lowerThanRecent&&!trendProblem(t,w,m,l)?'trend':usableWeekly(w,m,d,l)?'avg7':rollingAverageFallbackField(get);
 return field&&positive(get(field))?{amount:get(field),currency:'EUR',source:field==='trend'?'Cardmarket trend':field==='avg30'?'Cardmarket 30-day avg':'Cardmarket 7-day avg',
  productId:id,field,fieldSuffix:suffix,updated:source.updated,via:'Cardmarket daily extract'}:null;
}
function tcg(feeds,now,group,id,title,number,bucket){
 const feed=feeds?.[group];
 if(!fresh(feed?.updated,now)||!Array.isArray(feed.products)||!Array.isArray(feed.prices))return null;
 const matches=feed.products.filter(row=>row.productId===id);
 const p=matches[0],nums=p?.extendedData?.filter(f=>f.name==='Number')||[];
 if(matches.length!==1||p.categoryId!==3||p.groupId!==group||p.name!==title||nums.length!==1||nums[0].value!==number)return null;
 const prices=feed.prices.filter(q=>q.productId===id&&q.subTypeName===bucket);
 return prices.length===1&&positive(prices[0].marketPrice)?{amount:prices[0].marketPrice,currency:'USD',source:'TCGplayer market',
  productId:id,finishBucket:bucket,via,updated:feed.updated}:null;
}
const retain=(q,now,id,suffix,tcgId,bucket)=>positive(q?.amount)&&fresh(q.updated,now)&&(
 q.currency==='EUR'&&q.productId===id&&(q.fieldSuffix||'')===suffix&&q.via==='Cardmarket daily extract'&&
    ['Cardmarket 30-day avg','Cardmarket 7-day avg','Cardmarket trend'].includes(q.source)||
 q.currency==='USD'&&q.productId===tcgId&&q.finishBucket===bucket&&q.via===via);
const keyName=value=>String(value||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
 .replace(/[’‘]/g,"'").replace(/\s*lv\.?x$/,'').replace(/\s*\(shiny\)$/,'').replace(/\s+/g,' ').trim();

export function applyNobleVictoriesPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={nobleVictoriesPrices:0,nobleVictoriesReverses:0,nobleVictoriesExtras:0};
 const holos=new Set([3,13,14,15,34,41,64,73,74,79,82,84,88,97,98,99,100,101,102]);
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed] of cards){
  const id='bw3-'+number;
  const card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='bw3'&&keyName(c.name)===keyName(name)&&String(c.number)===String(number);
  if(!exact(card))continue;
  const history=exact(old)&&old.printingQuotesVersion===263?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket)=>{
   const current=(marketId?cm(direct,now,marketId,1573,listing,suffix):null)||
     (product?tcg(feeds,now,group,product,title,printedNumber,bucket):null);
   if(current)return current;
   if(!marketId&&!product)return null;
   for(const source of [history,card.printingQuotesVersion===263?card.printingQuotes||[]:[]]){
    const matches=source.filter(row=>signature(row.printing)===signature(p)&&retain(row.quote,now,marketId,suffix,product,bucket));
    if(matches.length===1)return matches[0].quote;
   }
   return null;
  };
  const rows=[];
  const add=(printing,quote)=>{rows.push({printing,quote,reason:quote?null:'verified_printing_quote_unavailable'});return Boolean(quote);};
  const baseFinish=holos.has(number)?'holo':'normal';
  const bucket=baseFinish==='holo'?'Holofoil':'Normal';
  const quote=resolve(printing(baseFinish),cmId,cmTitle,'',1385,tcgId,tcgTitle,printed,bucket);
  if(add(printing(baseFinish),quote))stats.nobleVictoriesPrices++;
  if(number<=96&&add(printing('reverse'),resolve(printing('reverse'),cmId,cmTitle,'-holo',1385,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.nobleVictoriesReverses++;
  for(const [type,foil,stamp,group,product,title,printedNumber,finish,subtype,marketId,marketName] of extras[number]||[]){
   const variant=printing(type,foil,stamp,subtype);
   if(add(variant,resolve(variant,marketId,marketName,'',group,product,title,printedNumber,finish)))stats.nobleVictoriesExtras++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:263,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
