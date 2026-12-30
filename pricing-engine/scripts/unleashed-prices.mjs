import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// Exact English printings from the official checklist and contemporary scans.
// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/HGSS2_Cardlist_Lo.pdf
// https://www.pokebeach.com/2010/05/more-hs-unleashed-scans
// UK prerelease, theme decks and 2010–11 City Championships:
// https://chimeraccg.blogspot.com/2010/05/hgss-pre-release-ripley.html
// https://chimeraccg.blogspot.com/2010/05/new-in-get-your-hands-on-brand-new-hs.html
// https://chimeraccg.blogspot.com/2010/11/pokemon-city-championships-chimera.html
// https://ptcgarchive.com/2011-uk-nationals/
const cards = [
 ["1","Jirachi",279157,"Jirachi [Stardust Song | Time Hollow]",86330,"Jirachi","1/95"],
 ["2","Magmortar",279158,"Magmortar [Hard Crush | Mantle Bazooka]",87059,"Magmortar","2/95"],
 ["3","Manaphy",279159,"Manaphy [Deep Sea Swirl | Wave Splash]",87148,"Manaphy","3/95"],
 ["4","Metagross",279160,"Metagross [Psychic Float | Pulse Blast | Double Leg Hammer]",87340,"Metagross","4/95"],
 ["5","Mismagius",279161,"Mismagius [Magical Trans | Psychic Pulse]",87517,"Mismagius","5/95"],
 ["6","Octillery",279162,"Octillery [Switch Cannon | Ink Bomb]",87834,"Octillery","6/95"],
 ["7","Politoed",279163,"Politoed [Leap Frog | Big Chorus]",88251,"Politoed","7/95"],
 ["8","Shaymin",279164,"Shaymin [Celebration Wind | Energy Bloom]",89109,"Shaymin","8/95"],
 ["9","Sudowoodo",279165,"Sudowoodo [Push Over | Rumble]",89596,"Sudowoodo","9/95"],
 ["10","Torterra",279166,"Torterra [Giga Drain | Land Crush]",89987,"Torterra","10/95"],
 ["11","Xatu",279167,"Xatu [Psywave | Confuse Ray]",90666,"Xatu","11/95"],
 ["12","Beedrill",279168,"Beedrill [Twineedle | Paralyze Poison]",83772,"Beedrill","12/95"],
 ["13","Blastoise",279169,"Blastoise [Wash Out | Hydro Launcher]",83895,"Blastoise","13/95"],
 ["14","Crobat",279170,"Crobat [Supersonic | Hurricane Wing]",84488,"Crobat","14/95"],
 ["15","Fearow",279171,"Fearow [Wing Attack | Repeating Drill]",85399,"Fearow","15/95"],
 ["16","Floatzel",279172,"Floatzel [Water Acceleration | Waterfall]",85515,"Floatzel","16/95"],
 ["17","Kingdra",279173,"Kingdra [Water Arrow | Stream Pump]",86447,"Kingdra","17/95"],
 ["18","Lanturn",279174,"Lanturn [Confuse Ray | Reflect Energy]",86610,"Lanturn","18/95"],
 ["19","Lucario",279175,"Lucario [Bulk Up | Magnum Punch]",86880,"Lucario","19/95"],
 ["20","Ninetales",279176,"Ninetales [Heat Acceleration | Searing Flame]",87776,"Ninetales","20/95"],
 ["21","Poliwrath",279177,"Poliwrath [Steamroll | Dynamic Punch]",88279,"Poliwrath","21/95"],
 ["22","Primeape",279178,"Primeape [Low Kick | Bebop Punch]",88365,"Primeape","22/95"],
 ["23","Roserade",279179,"Roserade [Energy Signal | Power Blow]",88830,"Roserade","23/95"],
 ["24","Steelix",279180,"Steelix [Guard Press | Steel Swing]",89563,"Steelix","24/95"],
 ["25","Torkoal",279181,"Torkoal [Hot Snort | Flare]",89972,"Torkoal","25/95"],
 ["26","Tyranitar",279182,"Tyranitar [Tail Crush | Hyper Beam]",90121,"Tyranitar","26/95"],
 ["27","Ursaring",279183,"Ursaring [Confront | Cross Chop]",90254,"Ursaring","27/95"],
 ["28","Cherrim",279184,"Cherrim [Sunny Heal | Seed Bomb]",84258,"Cherrim","28/95"],
 ["29","Dunsparce",279185,"Dunsparce [Return]",85013,"Dunsparce","29/95"],
 ["30","Golbat",279186,"Golbat [Mean Look]",85797,"Golbat","30/95"],
 ["31","Grotle",279187,"Grotle [Razor Leaf | Sleep Powder]",85919,"Grotle","31/95"],
 ["32","Kakuna",279188,"Kakuna [Speed Evolution | Poison Sting]",86415,"Kakuna","32/95"],
 ["33","Metang",279189,"Metang [Energy Crane | Psypunch]",87381,"Metang","33/95"],
 ["34","Minun",279190,"Minun [Call for Family | Tag Team Boost]",87491,"Minun","34/95"],
 ["35","Numel",279191,"Numel [Flare Bonus | Combustion]",87816,"Numel","35/95"],
 ["36","Plusle",279192,"Plusle [Collect | Thunder Jolt]",88171,"Plusle","36/95"],
 ["37","Poliwhirl",279193,"Poliwhirl [Hypnoblast | Light Punch]",88268,"Poliwhirl","37/95"],
 ["38","Pupitar",279194,"Pupitar [Boost Gas | Rage]",88453,"Pupitar (38)","38/95"],
 ["39","Pupitar",279195,"Pupitar [Hammer In | Speed Attack]",88454,"Pupitar (39)","39/95"],
 ["40","Seadra",279196,"Seadra [Muddy Water | Razor Fin]",89016,"Seadra","40/95"],
 ["41","Tauros",279197,"Tauros [Smash Kick | Crimson Bull]",89766,"Tauros","41/95"],
 ["42","Wartortle",279198,"Wartortle [Water Arrow | Surf]",90491,"Wartortle","42/95"],
 ["43","Aipom",279199,"Aipom [Tail Code | Tail Smash]",83492,"Aipom","43/95"],
 ["44","Beldum",279200,"Beldum [Reaction]",83791,"Beldum","44/95"],
 ["45","Buizel",279201,"Buizel [Muddy Water]",84022,"Buizel","45/95"],
 ["46","Carnivine",279202,"Carnivine [Drawup Power | Split Up]",84104,"Carnivine","46/95"],
 ["47","Cherubi",279203,"Cherubi [Tackle]",84264,"Cherubi","47/95"],
 ["48","Chinchou",279204,"Chinchou [Ram | Lightning Ball]",84310,"Chinchou","48/95"],
 ["49","Horsea",279205,"Horsea [Beat | Fin Smack]",86192,"Horsea","49/95"],
 ["50","Larvitar",279206,"Larvitar [Mountain Eater | Reckless Charge]",86644,"Larvitar (50)","50/95"],
 ["51","Larvitar",279207,"Larvitar [Bite | Knuckle Punch]",86645,"Larvitar (51)","51/95"],
 ["52","Magmar",279208,"Magmar [Live Coal | Magma Punch]",87050,"Magmar","52/95"],
 ["53","Mankey",279209,"Mankey [Punch | Karate Chop]",87176,"Mankey","53/95"],
 ["54","Misdreavus",279210,"Misdreavus [Sharpshooting]",87510,"Misdreavus","54/95"],
 ["55","Natu",279211,"Natu [Peck | Teleport]",87687,"Natu","55/95"],
 ["56","Onix",279212,"Onix [Energy Healer | Boundless Power]",87884,"Onix (56)","56/95"],
 ["57","Onix",279213,"Onix [Swing Around]",87885,"Onix (57)","57/95"],
 ["58","Poliwag",279214,"Poliwag [Call for Family | Razor Fin]",88260,"Poliwag","58/95"],
 ["59","Remoraid",279215,"Remoraid [Rain Splash | Water Arrow]",88699,"Remoraid","59/95"],
 ["60","Riolu",279216,"Riolu [Kick | Double Chop]",88757,"Riolu","60/95"],
 ["61","Roselia",279217,"Roselia [Petal Dance | UL]",88823,"Roselia","61/95"],
 ["62","Spearow",279218,"Spearow [Roost | Flap]",89442,"Spearow","62/95"],
 ["63","Squirtle",279219,"Squirtle [Rain Splash | Shell Attack]",89496,"Squirtle","63/95"],
 ["64","Stantler",279220,"Stantler [Call for Family | Mystifying Horns]",89506,"Stantler","64/95"],
 ["65","Teddiursa",279221,"Teddiursa [Take Down]",89859,"Teddiursa","65/95"],
 ["66","Tropius",279222,"Tropius [Green Call | Gust]",90061,"Tropius","66/95"],
 ["67","Turtwig",279223,"Turtwig [Leech Seed | Ram]",90080,"Turtwig","67/95"],
 ["68","Vulpix",279224,"Vulpix [Fireworks]",90445,"Vulpix","68/95"],
 ["69","Weedle",279225,"Weedle [Speed Evolution | Sting]",90546,"Weedle","69/95"],
 ["70","Zubat",279226,"Zubat [Glide | Double Attack]",90776,"Zubat","70/95"],
 ["71","Cheerleader's Cheer",279227,"Cheerleader's Cheer",84246,"Cheerleader's Cheer","71/95"],
 ["72","Dual Ball",279228,"Dual Ball",84988,"Dual Ball","72/95"],
 ["73","Emcee's Chatter",279229,"Emcee's Chatter",85187,"Emcee's Chatter","73/95"],
 ["74","Energy Returner",279230,"Energy Returner",85234,"Energy Returner","74/95"],
 ["75","Engineer's Adjustments",279231,"Engineer's Adjustments",85264,"Engineer's Adjustments","75/95"],
 ["76","Good Rod",279232,"Good Rod",85840,"Good Rod","76/95"],
 ["77","Interviewer's Questions",279233,"Interviewer's Questions",86286,"Interviewer's Questions","77/95"],
 ["78","Judge",279234,"Judge",86359,"Judge","78/95"],
 ["79","Life Herb",279235,"Life Herb",86733,"Life Herb","79/95"],
 ["80","PlusPower",279236,"PlusPower",88179,"PlusPower","80/95"],
 ["81","Pokémon Circulator",279237,"Pokémon Circulator",88216,"Pokemon Circulator","81/95"],
 ["82","Rare Candy",279238,"Rare Candy",88595,"Rare Candy","82/95"],
 ["83","Super Scoop Up",279239,"Super Scoop Up",89640,"Super Scoop Up","83/95"],
 ["84","Crobat",279240,"Crobat [Severe Poison | Skill Dive | Prime]",84489,"Crobat (Prime)","84/95"],
 ["85","Kingdra",279241,"Kingdra [Spray Splash | Dragon Steam | Prime]",86448,"Kingdra (Prime)","85/95"],
 ["86","Lanturn",279242,"Lanturn [Underwater Dive | Powerful Spark | Prime]",86611,"Lanturn (Prime)","86/95"],
 ["87","Steelix",279243,"Steelix [Perfect Metal | Energy Stream | Gaia Crush | Prime]",89564,"Steelix (Prime)","87/95"],
 ["88","Tyranitar",279244,"Tyranitar [Darkness Howl | Power Claw | Megaton Tail | Prime]",90122,"Tyranitar (Prime)","88/95"],
 ["89","Ursaring",279245,"Ursaring [Berserk | Hammer Arm | Megaton Lariat | Prime]",90255,"Ursaring (Prime)","89/95"],
 ["90","Entei & Raikou LEGEND",279246,"Entei & Raikou LEGEND [Top]",85277,"Entei & Raikou Legend (top)","90/95"],
 ["91","Entei & Raikou LEGEND",279247,"Entei & Raikou LEGEND [Detonation Spin | Thunder Fall | Bottom]",85276,"Entei & Raikou Legend (bottom)","91/95"],
 ["92","Raikou & Suicune LEGEND",279248,"Raikou & Suicune LEGEND [Top]",88539,"Raikou & Suicune Legend (Top)","92/95"],
 ["93","Raikou & Suicune LEGEND",279249,"Raikou & Suicune LEGEND [Thunderbolt Spear | Aurora Gain | Bottom]",88538,"Raikou & Suicune Legend (Bottom)","93/95"],
 ["94","Suicune & Entei LEGEND",279250,"Suicune & Entei LEGEND [Top]",89610,"Suicune & Entei Legend (Top)","94/95"],
 ["95","Suicune & Entei LEGEND",279251,"Suicune & Entei LEGEND [Torrent Blade | Bursting Inferno | Bottom]",89609,"Suicune & Entei Legend (Bottom)","95/95"],
 ["TWO","Alph Lithograph",279156,"Alph Lithograph",83510,"Alph Lithograph","TWO"],
];
const extras={"5":[["normal","",[],1840,125048,"Mismagius - 5/95 (HGSS Unleashed)","005/095","Normal","",0,""]],"7":[["holo","crosshatch",[],1539,220667,"Politoed - 7/95 (League Promo)","007/095","Reverse Holofoil","unleashed-uk-national",450113,"Politoed [Leap Frog | Big Chorus]"]],"13":[["normal","",["pre-release"],0,0,"","","","",882913,"Blastoise [Wash Out | Hydro Launcher]"]],"14":[["reverse","league",[],1539,153256,"Crobat - 14/95 (League Promo)","014/095","Reverse Holofoil","",371561,"Crobat [Supersonic | Hurricane Wing]"]],"24":[["holo","pixel-cosmos",[],1840,125050,"Steelix - 24/95 (HGSS Unleashed)","024/095","Holofoil","",0,""],["reverse","league",[],1539,164283,"Steelix - 24/95 (League Promo)","024/095","Reverse Holofoil","",371565,"Steelix [Guard Press | Steel Swing]"]],"26":[["holo","pixel-cosmos",[],1840,125049,"Tyranitar - 26/95 (HGSS Unleashed)","026/095","Holofoil","",0,""]],"58":[["holo","crosshatch",[],1539,164216,"Poliwag - 58/95 (League Promo)","058/095","Reverse Holofoil","unleashed-uk-city",450128,"Poliwag [Call for Family | Razor Fin]"]],"78":[["holo","professor-program",[],1539,123183,"Judge - 78/95 (League Promo)","078/095","Reverse Holofoil","",449093,"Judge"]]};
const via='verified HS—Unleashed printing via TCGCSV';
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
 const field=!sparseSpike&&!highSpike&&!thinSpike&&!trendProblem(t,w,m,l)?'trend':usableWeekly(w,m,d,l)?'avg7':rollingAverageFallbackField(get);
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
export function applyUnleashedPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={unleashedBasePrices:0,unleashedReverses:0,unleashedExtras:0};
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed] of cards){
  const id='hgss2-'+number, card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='hgss2'&&keyName(c.name)===keyName(name)&&String(c.number).toUpperCase()===number;
  if(!exact(card))continue;
  const history=exact(old)?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket)=>{
   const current=(marketId?cm(direct,now,marketId,1567,listing,suffix):null)||
     tcg(feeds,now,group,product,title,printedNumber,bucket);
   if(current)return current;
   for(const source of [history,card.printingQuotes||[]]){
    const matches=source.filter(row=>signature(row.printing)===signature(p)&&retain(row.quote,now,marketId,suffix,product,bucket));
    if(matches.length===1)return matches[0].quote;
   }
   return null;
  };
  const rows=[];
  const add=(printing,quote)=>{ rows.push({printing,quote,reason:quote?null:'verified_printing_quote_unavailable'}); return Boolean(quote); };
  const n=Number(number), lithograph=number==='TWO';
  const baseFinish=n<=11||n>=84?'holo':'normal';
  // TWO is a single secret card. TCGplayer calls its only bucket Holofoil.
  const bucket=lithograph||baseFinish==='holo'?'Holofoil':'Normal';
  // #5 has both a booster Holo and a separately listed non-Holo deck copy.
  const quote=resolve(printing(baseFinish),n===5?0:cmId,cmTitle,'',1399,tcgId,tcgTitle,printed,bucket);
  if(add(printing(baseFinish),quote))stats.unleashedBasePrices++;
  if(n<=83 && add(printing('reverse'),resolve(printing('reverse'),cmId,cmTitle,'-holo',1399,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.unleashedReverses++;
  for(const extra of extras[number]||[]){
   const [type,foil,stamp,group,product,title,printedNumber,finish,subtype,marketId,marketName]=extra;
   const variant=printing(type,foil,stamp,subtype);
   if(add(variant,resolve(variant,marketId,marketName,'',group,product,title,printedNumber,finish)))stats.unleashedExtras++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:258,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
