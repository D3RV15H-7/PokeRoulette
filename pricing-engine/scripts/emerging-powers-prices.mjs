import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// Pokémon's checklist has standard plus parallel for #1–96 and only one foil
// printing each in boosters for Full Art Thundurus #97 and Tornadus #98.
// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/BW2_CardList_EN.pdf
// Non-Staff Gigalith: https://chimeraccg.blogspot.com/2011/07/
// Product-specific UK release evidence: https://totalcards.net/blogs/pokemon/dragons-exalted-update-chandelure-and-excadrill-blisters
// League Jet Season: https://www.pokemon.com/uk/play-pokemon/pokemon-events/leagues/3505/history?page_=5
const cards = [
 [1,"Pansage",279966,"Pansage [Collect | Scratch]",87933,"Pansage","1/98"],
 [2,"Simisage",279967,"Simisage [Fire's Power | Seed Bomb]",89222,"Simisage","2/98"],
 [3,"Sewaddle",279968,"Sewaddle [Tackle | String Shot]",89089,"Sewaddle (3)","3/98"],
 [4,"Sewaddle",279969,"Sewaddle [Gnaw | Razor Leaf]",89090,"Sewaddle (4)","4/98"],
 [5,"Swadloon",279970,"Swadloon [Gnaw | Double Razor Leaf]",89665,"Swadloon (5)","5/98"],
 [6,"Swadloon",279971,"Swadloon [Grass Cocooning | Razor Leaf]",89666,"Swadloon (6)","6/98"],
 [7,"Leavanny",279972,"Leavanny [Nurturing | X-Scissor]",86685,"Leavanny (7)","7/98"],
 [8,"Leavanny",279973,"Leavanny [Slash | Triple Cutter]",86686,"Leavanny (8)","8/98"],
 [9,"Cottonee",279974,"Cottonee [Absorb]",84445,"Cottonee (9)","9/98"],
 [10,"Cottonee",279975,"Cottonee [Cotton Guard]",84446,"Cottonee (10)","10/98"],
 [11,"Whimsicott",279976,"Whimsicott [Helping Hand | Cotton Guard]",90567,"Whimsicott (11)","11/98"],
 [12,"Whimsicott",279977,"Whimsicott [Encore | U-turn]",90568,"Whimsicott (12)","12/98"],
 [13,"Petilil",279978,"Petilil [Stun Spore | Cut]",87991,"Petilil","13/98"],
 [14,"Lilligant",279979,"Lilligant [Bemusing Aroma | Cut]",86793,"Lilligant","14/98"],
 [15,"Deerling",279980,"Deerling [Tackle | Wild Kick]",84725,"Deerling","15/98"],
 [16,"Sawsbuck",279981,"Sawsbuck [Push Down | Take Down]",88942,"Sawsbuck","16/98"],
 [17,"Virizion",279982,"Virizion [Giga Drain | Sacred Sword]",90387,"Virizion","17/98"],
 [18,"Pansear",279983,"Pansear [Collect | Scratch]",87941,"Pansear","18/98"],
 [19,"Simisear",279984,"Simisear [Water's Power | Flamethrower]",89226,"Simisear","19/98"],
 [20,"Darumaka",279985,"Darumaka [Tackle | Combustion]",84719,"Darumaka","20/98"],
 [21,"Darmanitan",279986,"Darmanitan [Rock Smash | Fire Punch]",84714,"Darmanitan","21/98"],
 [22,"Panpour",279987,"Panpour [Collect | Scratch]",87928,"Panpour","22/98"],
 [23,"Simipour",279988,"Simipour [Grass' Power | Rushing Water]",89218,"Simipour","23/98"],
 [24,"Basculin",279989,"Basculin [Flail | Final Gambit]",83731,"Basculin (24)","24/98"],
 [25,"Basculin",279990,"Basculin [Tackle | Splatter]",83732,"Basculin (25)","25/98"],
 [26,"Ducklett",279991,"Ducklett [Roost | Rain Splash]",84991,"Ducklett","26/98"],
 [27,"Swanna",279992,"Swanna [Wing Dance | Air Slash]",89685,"Swanna","27/98"],
 [28,"Cubchoo",279993,"Cubchoo [Powder Snow | Rest]",84523,"Cubchoo (28)","28/98"],
 [29,"Cubchoo",279994,"Cubchoo [Icicle Punch]",84524,"Cubchoo (29)","29/98"],
 [30,"Beartic",279995,"Beartic [Sheer Cold | Icicle Crash]",83751,"Beartic (30)","30/98"],
 [31,"Beartic",279996,"Beartic [Icy Wind | Superpower]",83752,"Beartic (31)","31/98"],
 [32,"Emolga",279997,"Emolga [Thundershock | Acrobatics]",85188,"Emolga","32/98"],
 [33,"Joltik",279998,"Joltik [Gnaw]",86355,"Joltik","33/98"],
 [34,"Galvantula",279999,"Galvantula [Gnaw | Stun Needle]",85611,"Galvantula","34/98"],
 [35,"Thundurus",280000,"Thundurus [Charge | Disaster Volt]",89903,"Thundurus","35/98"],
 [36,"Woobat",280001,"Woobat [Psy Bolt]",90625,"Woobat","36/98"],
 [37,"Swoobat",280002,"Swoobat [Psyshot | Phat Sound]",89725,"Swoobat","37/98"],
 [38,"Venipede",280003,"Venipede [Poison Sting | Tackle]",90295,"Venipede","38/98"],
 [39,"Whirlipede",280004,"Whirlipede [Venoshock | Steamroller]",90571,"Whirlipede","39/98"],
 [40,"Scolipede",280005,"Scolipede [Toxic Claws | Wild Horn]",88969,"Scolipede","40/98"],
 [41,"Sigilyph",280006,"Sigilyph [Reflect | Telekinesis]",89204,"Sigilyph (41)","41/98"],
 [42,"Sigilyph",280007,"Sigilyph [Quick Turn | Psychic Assault]",89205,"Sigilyph (42)","42/98"],
 [43,"Gothita",280008,"Gothita [Hypnotic Gaze | Double Slap]",85845,"Gothita (43)","43/98"],
 [44,"Gothita",280009,"Gothita [Smack]",85846,"Gothita (44)","44/98"],
 [45,"Gothorita",280010,"Gothorita [Double Slap | Psybeam]",85855,"Gothorita (45)","45/98"],
 [46,"Gothorita",280011,"Gothorita [Deleting Glare | Super Psy Bolt]",85856,"Gothorita (46)","46/98"],
 [47,"Gothitelle",280012,"Gothitelle [Magic Room | Madkinesis]",85851,"Gothitelle (47)","47/98"],
 [48,"Gothitelle",280013,"Gothitelle [Smack | Mental Shock]",85852,"Gothitelle (48)","48/98"],
 [49,"Roggenrola",280014,"Roggenrola [Harden | Headbutt]",88805,"Roggenrola (49)","49/98"],
 [50,"Roggenrola",280015,"Roggenrola [Headbutt | Reckless Charge]",88806,"Roggenrola (50)","50/98"],
 [51,"Boldore",280016,"Boldore [Smack Down | Power Gem]",83933,"Boldore (51)","51/98"],
 [52,"Boldore",280017,"Boldore [Headbutt | Hard Crash]",83934,"Boldore (52)","52/98"],
 [53,"Gigalith",280018,"Gigalith [Shear | Rock Bullet]",85705,"Gigalith","53/98"],
 [54,"Drilbur",280019,"Drilbur [Hone Claws | Scratch]",84964,"Drilbur (54)","54/98"],
 [55,"Drilbur",280020,"Drilbur [Mud-Slap]",84965,"Drilbur (55)","55/98"],
 [56,"Excadrill",280021,"Excadrill [Metal Claw | Drill Run]",85336,"Excadrill (56)","56/98"],
 [57,"Excadrill",280022,"Excadrill [Dig | Earthquake]",85337,"Excadrill (57)","57/98"],
 [58,"Throh",280023,"Throh [Scarf Hold]",89900,"Throh","58/98"],
 [59,"Sawk",280024,"Sawk [Five Fierce Chops]",88938,"Sawk","59/98"],
 [60,"Sandile",280025,"Sandile [Bite]",88914,"Sandile","60/98"],
 [61,"Krokorok",280026,"Krokorok [Bite | Crunch]",86537,"Krokorok","61/98"],
 [62,"Krookodile",280027,"Krookodile [Black Eyes | Thrash]",86542,"Krookodile","62/98"],
 [63,"Terrakion",280028,"Terrakion [Boulder Crush | Sacred Sword]",89886,"Terrakion","63/98"],
 [64,"Purrloin",280029,"Purrloin [Knock Off]",88458,"Purrloin","64/98"],
 [65,"Liepard",280030,"Liepard [Feint Attack | Claw Rend]",86726,"Liepard","65/98"],
 [66,"Zorua",280031,"Zorua [Ram | Rising Lunge]",90759,"Zorua","66/98"],
 [67,"Zoroark",280032,"Zoroark [Fury Swipes | Night Daze]",90750,"Zoroark","67/98"],
 [68,"Vullaby",280033,"Vullaby [Rear Guard | Gust]",90429,"Vullaby","68/98"],
 [69,"Mandibuzz",280034,"Mandibuzz [Bone Rush | Dark Pulse]",87151,"Mandibuzz","69/98"],
 [70,"Ferroseed",280035,"Ferroseed [Pin Missile]",85425,"Ferroseed (70)","70/98"],
 [71,"Ferroseed",280036,"Ferroseed [Pierce]",85426,"Ferroseed (71)","71/98"],
 [72,"Ferrothorn",280037,"Ferrothorn [Steel Feelers | Gyro Ball]",85428,"Ferrothorn (72)","72/98"],
 [73,"Ferrothorn",280038,"Ferrothorn [Iron Defense | Power Whip]",85429,"Ferrothorn (73)","73/98"],
 [74,"Klink",280039,"Klink [Spinning Attack | Gear Grind]",86481,"Klink","74/98"],
 [75,"Klang",280040,"Klang [Metal Sound | Guard Press]",86475,"Klang","75/98"],
 [76,"Klinklang",280041,"Klinklang [Charge Beam | Zap Cannon]",86486,"Klinklang","76/98"],
 [77,"Cobalion",280042,"Cobalion [Metal Horns | Sacred Sword]",84377,"Cobalion","77/98"],
 [78,"Patrat",280043,"Patrat [Hyper Fang]",87963,"Patrat","78/98"],
 [79,"Watchog",280044,"Watchog [Watcheck | Quick Tail Smash]",90496,"Watchog","79/98"],
 [80,"Pidove",280045,"Pidove [Gust]",88056,"Pidove","80/98"],
 [81,"Tranquill",280046,"Tranquill [Claw | Wing Attack]",90015,"Tranquill","81/98"],
 [82,"Unfezant",280047,"Unfezant [Tailwind | Feather Strike]",90160,"Unfezant","82/98"],
 [83,"Audino",280048,"Audino [Powerful Slap | Heal Pulse]",83661,"Audino","83/98"],
 [84,"Minccino",280049,"Minccino [Last Resort]",87474,"Minccino","84/98"],
 [85,"Cinccino",280050,"Cinccino [Captivate | Fluffy Tail]",84318,"Cinccino","85/98"],
 [86,"Rufflet",280051,"Rufflet [Peck | Slash]",88841,"Rufflet (86)","86/98"],
 [87,"Rufflet",280052,"Rufflet [Peck | Claw]",88842,"Rufflet (87)","87/98"],
 [88,"Braviary",280053,"Braviary [Wing Attack | Brave Bird]",83950,"Braviary","88/98"],
 [89,"Tornadus",280054,"Tornadus [Energy Wheel | Hurricane]",89974,"Tornadus","89/98"],
 [90,"Bianca",280055,"Bianca",83814,"Bianca","90/98"],
 [91,"Cheren",280056,"Cheren",84248,"Cheren","91/98"],
 [92,"Crushing Hammer",280057,"Crushing Hammer",84505,"Crushing Hammer","92/98"],
 [93,"Great Ball",280058,"Great Ball",85899,"Great Ball","93/98"],
 [94,"Max Potion",280059,"Max Potion",87266,"Max Potion","94/98"],
 [95,"Pokémon Catcher",280060,"Pokémon Catcher",88209,"Pokemon Catcher","95/98"],
 [96,"Recycle",280061,"Recycle",88653,"Recycle","96/98"],
 [97,"Thundurus",280062,"Thundurus [Charge | Disaster Volt]",89906,"Thundurus (97 Full Art)","97/98"],
 [98,"Tornadus",280063,"Tornadus [Energy Wheel | Hurricane]",89977,"Tornadus (98 Full Art)","98/98"]
];
const extras={"40":[["holo","cracked-ice",[],1840,91460,"Scolipede - 40/98 (BW Emerging Powers)","040/098","Holofoil","",750082,"Scolipede [Toxic Claws | Wild Horn]"]],"53":[["holo","",["pre-release"],1407,173095,"Gigalith - 53/98 (Prerelease)","53/98","Holofoil","",0,""]],"56":[["holo","pixel-cosmos",[],2289,173097,"Excadrill - 56/98 (Cosmos Holo)","056/098","Holofoil","",0,""]],"62":[["holo","cracked-ice",[],1840,173098,"Krookodile - 62/98 (BW Emerging Powers)","062/098","Holofoil","",0,""]],"82":[["holo","league",["play-pokemon"],1539,164285,"Unfezant - 82/98 (League Promo)","082/098","Reverse Holofoil","",371587,"Unfezant [Tailwind | Feather Strike]"]]};
const via='verified Emerging Powers printing via TCGCSV';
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
 // Gigalith's unstamped bucket has had a high trend even after a
 // much lower most-recent sale. Fall back to the exact unstamped SKU
 // only when the trend, weekly average and daily average diverge this far.
 if(id===280018&&!suffix&&positive(t)&&positive(w)&&positive(d)&&t>2.5*w&&w>2*d)return null;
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

export function applyEmergingPowersPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={emergingPowersPrices:0,emergingPowersReverses:0,emergingPowersExtras:0};
 const holos=new Set([17,30,35,47,56,63,67,77,88,89,97,98]);
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed] of cards){
  const id='bw2-'+number;
  const card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='bw2'&&keyName(c.name)===keyName(name)&&String(c.number)===String(number);
  if(!exact(card))continue;
  const history=exact(old)&&old.printingQuotesVersion===262?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket)=>{
   const current=(marketId?cm(direct,now,marketId,1572,listing,suffix):null)||
     (product?tcg(feeds,now,group,product,title,printedNumber,bucket):null);
   if(current)return current;
   if(!marketId&&!product)return null;
   for(const source of [history,card.printingQuotesVersion===262?card.printingQuotes||[]:[]]){
    const matches=source.filter(row=>signature(row.printing)===signature(p)&&retain(row.quote,now,marketId,suffix,product,bucket));
    if(matches.length===1)return matches[0].quote;
   }
   return null;
  };
  const rows=[];
  const add=(printing,quote)=>{rows.push({printing,quote,reason:quote?null:'verified_printing_quote_unavailable'});return Boolean(quote);};
  const baseFinish=holos.has(number)?'holo':'normal';
  const bucket=baseFinish==='holo'?'Holofoil':'Normal';
  const quote=resolve(printing(baseFinish),cmId,cmTitle,'',1424,tcgId,tcgTitle,printed,bucket);
  if(add(printing(baseFinish),quote))stats.emergingPowersPrices++;
  if(number<=96&&add(printing('reverse'),resolve(printing('reverse'),cmId,cmTitle,'-holo',1424,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.emergingPowersReverses++;
  for(const [type,foil,stamp,group,product,title,printedNumber,finish,subtype,marketId,marketName] of extras[number]||[]){
   const variant=printing(type,foil,stamp,subtype);
   if(add(variant,resolve(variant,marketId,marketName,'',group,product,title,printedNumber,finish)))stats.emergingPowersExtras++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:262,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
