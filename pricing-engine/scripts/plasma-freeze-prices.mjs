import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// Official Pokémon checklist: https://assets.pokemon.com/assets/cms2/pdf/trading-card-game/checklist/bw9_web_cardlist_en.pdf
// Two ACE SPECs (#107/108) are original foils with no regular Reverse parallel.
// UK evidence: Total Cards archived Plasma Freeze theme decks, Legendary Dragons of Unova,
// XY Dragonite Checklane, Articuno/Moltres Legendary Battle Decks; Sutton Coldfield's
// 2014 Aberdare Spring Regional and Sheffield City events establish UK eligibility for non-Staff stamps.
// Staff, North American States, jumbo and unverified-UK Player Rewards remain outside the selectable catalogue.
const cards = [
 [1,"Weedle",280879,"Weedle [Triple Stab]",90547,"Weedle","1/116"],
 [2,"Kakuna",280880,"Kakuna [Hide]",86416,"Kakuna","2/116"],
 [3,"Beedrill",280881,"Beedrill [Swift Sting | Pierce]",83773,"Beedrill","3/116"],
 [4,"Exeggcute",280882,"Exeggcute [Propagation | Seed Bomb]",85350,"Exeggcute","4/116"],
 [5,"Exeggutor",280883,"Exeggutor [Blockade | Stomp]",85363,"Exeggutor","5/116"],
 [6,"Treecko",280884,"Treecko [Pound | Reckless Charge]",90043,"Treecko","6/116"],
 [7,"Grovyle",280885,"Grovyle [Pound | Cut]",85945,"Grovyle","7/116"],
 [8,"Sceptile",280886,"Sceptile [X-Scissor | Energy Bloom]",88953,"Sceptile","8/116"],
 [9,"Cacnea",280887,"Cacnea [Poison Sting]",84077,"Cacnea","9/116"],
 [10,"Cacturne",280888,"Cacturne [Rapid-Fire Needles | Payback]",84082,"Cacturne","10/116"],
 [11,"Leafeon",280889,"Leafeon [Energy Crush | Leaf Blade]",86683,"Leafeon (Team Plasma)","11/116"],
 [12,"Flareon",280890,"Flareon [Vengeance | Heat Tackle]",85502,"Flareon (Team Plasma)","12/116"],
 [13,"Heatran-EX",280891,"Heatran EX [Heat Boiler | Dynamite Press]",86052,"Heatran EX (Team Plasma)","13/116"],
 [14,"Litwick",280892,"Litwick [Singe | Live Coal]",86813,"Litwick","14/116"],
 [15,"Lampent",280893,"Lampent [Live Coal | Searing Flame]",86590,"Lampent","15/116"],
 [16,"Chandelure",280894,"Chandelure [Flare Navigate | Absorb Life]",84167,"Chandelure (Team Plasma)","16/116"],
 [17,"Reshiram",280895,"Reshiram [Purifying Flame | Fusion Flare]",88708,"Reshiram","17/116"],
 [18,"Horsea",280896,"Horsea [Fin Smack]",86193,"Horsea","18/116"],
 [19,"Seadra",280897,"Seadra [Smokescreen]",89017,"Seadra","19/116"],
 [20,"Vaporeon",280898,"Vaporeon [Refreshing Rain | Gold Breaker]",90291,"Vaporeon (Team Plasma)","20/116"],
 [21,"Wooper",280899,"Wooper [Slam]",90638,"Wooper","21/116"],
 [22,"Quagsire",280900,"Quagsire [Laid-Back | Mud Gun]",88474,"Quagsire","22/116"],
 [23,"Glaceon",280901,"Glaceon [Freeze Zone | Icy Wind]",85749,"Glaceon (Team Plasma)","23/116"],
 [24,"Tympole",280902,"Tympole [Surprise Attack]",90091,"Tympole","24/116"],
 [25,"Palpitoad",280903,"Palpitoad [Vibration | Suspicious Soundwave]",87925,"Palpitoad","25/116"],
 [26,"Seismitoad",280904,"Seismitoad [Seismic Punch | Splashing Turn]",89060,"Seismitoad (Team Plasma)","26/116"],
 [27,"Vanillite",280905,"Vanillite [Jump On]",90272,"Vanillite","27/116"],
 [28,"Vanillish",280906,"Vanillish [Surefire Spin]",90267,"Vanillish","28/116"],
 [29,"Vanilluxe",280907,"Vanilluxe [ChillMAX | Cold Breath]",90276,"Vanilluxe (Team Plasma)","29/116"],
 [30,"Cryogonal",280908,"Cryogonal [Call Sign | Cryofreeze]",84515,"Cryogonal (Team Plasma)","30/116"],
 [31,"Kyurem",280909,"Kyurem [Frost Spear | Blizzard Burn]",86565,"Kyurem (Team Plasma)","31/116"],
 [32,"Voltorb",280910,"Voltorb [Rollout]",90424,"Voltorb","32/116"],
 [33,"Electrode",280911,"Electrode [Magnetic Draw | Electro Ball]",85162,"Electrode","33/116"],
 [34,"Jolteon",280912,"Jolteon [Pin Missile | Electri-Defuse]",86350,"Jolteon (Team Plasma)","34/116"],
 [35,"Chinchou",280913,"Chinchou [Static Shock]",84312,"Chinchou","35/116"],
 [36,"Lanturn",280914,"Lanturn [Special Tackle | Extreme Current]",86612,"Lanturn","36/116"],
 [37,"Pachirisu",280915,"Pachirisu [Minor Errand-Running | Electric Tail]",87905,"Pachirisu","37/116"],
 [38,"Thundurus-EX",280916,"Thundurus EX [Raiden Knuckle | Thunderous Noise]",89907,"Thundurus EX (Team Plasma)","38/116"],
 [39,"Zekrom",280917,"Zekrom [Mach Claw | Fusion Bolt]",90736,"Zekrom","39/116"],
 [40,"Nidoran♀",280918,"Nidoran ♀ [Poison Sting]",87721,"Nidoran F","40/116"],
 [41,"Nidorina",280919,"Nidorina [Poison Sting | Double Kick]",87739,"Nidorina","41/116"],
 [42,"Nidoqueen",280920,"Nidoqueen [Poison Horn | Double Stomp]",87711,"Nidoqueen","42/116"],
 [43,"Nidoran♂",280921,"Nidoran ♂ [Hit Back]",87730,"Nidoran M","43/116"],
 [44,"Nidorino",280922,"Nidorino [Double Kick | Horn Attack]",87748,"Nidorino","44/116"],
 [45,"Grimer",280923,"Grimer [Lure Poison | Sludge Toss]",85915,"Grimer","45/116"],
 [46,"Muk",280924,"Muk [Poison Suction | Sludge Crash]",87627,"Muk (Team Plasma)","46/116"],
 [47,"Mr. Mime",280925,"Mr. Mime [Bench Barrier | Psy Bolt]",87595,"Mr. Mime","47/116"],
 [48,"Espeon",280926,"Espeon [Psy Alert | Shadow Ball]",85328,"Espeon (Team Plasma)","48/116"],
 [49,"Sableye",280927,"Sableye [Scratch | Shadow Cage]",88858,"Sableye (Team Plasma)","49/116"],
 [50,"Beldum",280928,"Beldum [Calculate | Psypunch]",83793,"Beldum","50/116"],
 [51,"Metang",280929,"Metang [Psy Bolt | Psypunch]",87383,"Metang","51/116"],
 [52,"Metagross",280930,"Metagross [Plasma Search | Mind Bend]",87343,"Metagross (Team Plasma)","52/116"],
 [53,"Deoxys-EX",280931,"Deoxys EX [Power Connect | Helix Force]",84775,"Deoxys EX (Team Plasma)","53/116"],
 [54,"Yamask",280932,"Yamask [Transfer Pain]",90678,"Yamask (54)","54/116"],
 [55,"Yamask",280933,"Yamask [Will-O-Wisp | Ram]",90679,"Yamask (55)","55/116"],
 [56,"Cofagrigus",280934,"Cofagrigus [Six Feet Under | Slap of Misfortune]",84387,"Cofagrigus (Team Plasma) (56)","56/116"],
 [57,"Cofagrigus",280935,"Cofagrigus [Elongating Arms | Crazy Slap]",84388,"Cofagrigus (Team Plasma) (57)","57/116"],
 [58,"Nidoking",280936,"Nidoking [Lovestrike | Horn Drill]",87700,"Nidoking","58/116"],
 [59,"Mankey",280937,"Mankey [Scratch | PLF]",87177,"Mankey","59/116"],
 [60,"Primeape",280938,"Primeape [Fury Swipes | Karate Chop]",88366,"Primeape","60/116"],
 [61,"Onix",280939,"Onix [Tackle | Swing Around]",87886,"Onix","61/116"],
 [62,"Makuhita",280940,"Makuhita [Continuous Slap | Hammer In]",87135,"Makuhita","62/116"],
 [63,"Hariyama",280941,"Hariyama [Fake Out | Pivot Throw]",86017,"Hariyama","63/116"],
 [64,"Umbreon",280942,"Umbreon [Dark Shade | Darkness Fang]",90152,"Umbreon (Team Plasma)","64/116"],
 [65,"Sneasel",280943,"Sneasel [Quick Attack]",89373,"Sneasel","65/116"],
 [66,"Weavile",280944,"Weavile [Hail | Vilify]",90535,"Weavile (Team Plasma)","66/116"],
 [67,"Absol",280945,"Absol [Mind Jack | Fearsome Shadow]",83455,"Absol (Team Plasma)","67/116"],
 [68,"Sandile",280946,"Sandile [Gentle Slap]",88916,"Sandile","68/116"],
 [69,"Krokorok",280947,"Krokorok [Bite | Corkscrew Punch]",86539,"Krokorok","69/116"],
 [70,"Krookodile",280948,"Krookodile [Piston Headbutt | Hammer In]",86546,"Krookodile (Team Plasma)","70/116"],
 [71,"Pawniard",280949,"Pawniard [Slash]",87970,"Pawniard (71)","71/116"],
 [72,"Pawniard",280950,"Pawniard [Cut]",87971,"Pawniard (72)","72/116"],
 [73,"Bisharp",280951,"Bisharp [Slash | Dragon Slayer]",83848,"Bisharp (Team Plasma) (73)","73/116"],
 [74,"Bisharp",280952,"Bisharp [Cut Down | Slicing Blade]",83849,"Bisharp (Team Plasma) (74)","74/116"],
 [75,"Deino",280953,"Deino [Push Down | Bite]",84731,"Deino (75)","75/116"],
 [76,"Deino",280954,"Deino [Slam]",84732,"Deino (76)","76/116"],
 [77,"Zweilous",280955,"Zweilous [Bite | Body Slam]",90782,"Zweilous","77/116"],
 [78,"Hydreigon",280956,"Hydreigon [Tractorbeam | Obsidian Fang]",86244,"Hydreigon (Team Plasma)","78/116"],
 [79,"Steelix",280957,"Steelix [Metal Defender | Heavy Impact]",89565,"Steelix (Team Plasma)","79/116"],
 [80,"Mawile",280958,"Mawile [Astonish | Big Ol' Bite]",87265,"Mawile","80/116"],
 [81,"Dratini",280959,"Dratini [Shed Skin | Tail Smack]",84939,"Dratini","81/116"],
 [82,"Dragonair",280960,"Dragonair [Wrap | Tail Smack]",84904,"Dragonair","82/116"],
 [83,"Dragonite",280961,"Dragonite [Deafen | Healwing]",84916,"Dragonite","83/116"],
 [84,"Kingdra",280962,"Kingdra [Dragon Vortex | Tri Bullet]",86449,"Kingdra","84/116"],
 [85,"Latias-EX",280963,"Latias EX [Bright Down | Barrier Break]",86660,"Latias EX","85/116"],
 [86,"Latios-EX",280964,"Latios EX [Mach Flight | Luster Purge]",86674,"Latios EX","86/116"],
 [87,"Rattata",280965,"Rattata [Lunge]",88623,"Rattata","87/116"],
 [88,"Raticate",280966,"Raticate [Transfer Junk | Bite]",88608,"Raticate (Team Plasma)","88/116"],
 [89,"Eevee",280967,"Eevee [Growl | Quick Attack]",85092,"Eevee (89)","89/116"],
 [90,"Eevee",280968,"Eevee [Signs of Evolution | Bite]",85093,"Eevee (90)","90/116"],
 [91,"Hoothoot",280969,"Hoothoot [Dual Draw]",86175,"Hoothoot","91/116"],
 [92,"Noctowl",280970,"Noctowl [Powerful Vision | Fly]",87796,"Noctowl","92/116"],
 [93,"Miltank",280971,"Miltank [Max Milk | Tackle]",87467,"Miltank","93/116"],
 [94,"Kecleon",280972,"Kecleon [Color Change | Imittack]",86432,"Kecleon","94/116"],
 [95,"Starly",280973,"Starly [Tackle]",89526,"Starly","95/116"],
 [96,"Staravia",280974,"Staravia [Take Down]",89518,"Staravia","96/116"],
 [97,"Staraptor",280975,"Staraptor [Wing Attack | Strong Breeze]",89510,"Staraptor","97/116"],
 [98,"Tornadus-EX",280976,"Tornadus EX [Windfall | Jet Blast]",89981,"Tornadus EX (Team Plasma)","98/116"],
 [99,"Float Stone",280977,"Float Stone",85510,"Float Stone","99/116"],
 [100,"Frozen City",280978,"Frozen City",85577,"Frozen City (Team Plasma)","100/116"],
 [101,"Ghetsis",280979,"Ghetsis",85694,"Ghetsis (Team Plasma)","101/116"],
 [102,"Shadow Triad",280980,"Shadow Triad",89096,"Shadow Triad (Team Plasma)","102/116"],
 [103,"Superior Energy Retrieval",280981,"Superior Energy Retrieval",89642,"Superior Energy Retrieval","103/116"],
 [104,"Team Plasma Badge",280982,"Team Plasma Badge",89847,"Team Plasma Badge (Team Plasma)","104/116"],
 [105,"Team Plasma Ball",280983,"Team Plasma Ball",89848,"Team Plasma Ball (Team Plasma)","105/116"],
 [106,"Plasma Energy",280984,"Plasma Energy",88156,"Plasma Energy (Team Plasma)","106/116"],
 [107,"Life Dew",280985,"Life Dew",86729,"Life Dew","107/116"],
 [108,"Rock Guard",280986,"Rock Guard",88766,"Rock Guard","108/116"],
 [109,"Heatran-EX",280987,"Heatran EX [Heat Boiler | Dynamite Press]",86053,"Heatran EX (Team Plasma) (Full Art)","109/116"],
 [110,"Thundurus-EX",280988,"Thundurus EX [Raiden Knuckle | Thunderous Noise]",89909,"Thundurus EX (Team Plasma) (110 Full Art)","110/116"],
 [111,"Deoxys-EX",280989,"Deoxys EX [Power Connect | Helix Force]",84777,"Deoxys EX (Team Plasma) (Full Art)","111/116"],
 [112,"Latias-EX",280990,"Latias EX [Bright Down | Barrier Break]",86662,"Latias EX (112 Full Art)","112/116"],
 [113,"Latios-EX",280991,"Latios EX [Mach Flight | Luster Purge]",86676,"Latios EX (113 Full Art)","113/116"],
 [114,"Tornadus-EX",280992,"Tornadus EX [Windfall | Jet Blast]",89982,"Tornadus EX (Team Plasma) (114 Full Art)","114/116"],
 [115,"Ghetsis",280993,"Ghetsis",85695,"Ghetsis (Team Plasma) (Full Art)","115/116"],
 [116,"Professor Juniper",280994,"Professor Juniper",88398,"Professor Juniper (116 Full Art)","116/116"],
 [117,"Empoleon",280995,"Empoleon [Diving Draw | Attack Command]",85203,"Empoleon (117 Secret Rare)","117/116"],
 [118,"Sigilyph",280996,"Sigilyph [Safeguard | Psychic]",89207,"Sigilyph","118/116"],
 [119,"Garbodor",280997,"Garbodor [Garbotoxin | Sludge Toss]",85617,"Garbodor (119 Secret Rare)","119/116"],
 [120,"Garchomp",280998,"Garchomp [Mach Cut | Dragonblade]",85626,"Garchomp (120 Secret Rare)","120/116"],
 [121,"Max Potion",280999,"Max Potion",87267,"Max Potion (121 Secret Rare)","121/116"],
 [122,"Ultra Ball",281000,"Ultra Ball",90135,"Ultra Ball","122/116"]
];
const extras={"11":[["holo","cracked-ice",[],1840,91386,"Leafeon - 11/116 (BW Plasma Freeze)","011/116","Holofoil","",0,""],["holo","crosshatch",[],1539,183200,"Leafeon - 11/116 (Regional Championship Promo)","11","Reverse Holofoil","plf-eu-regional",449153,"Leafeon [Energy Crush | Leaf Blade]"]],"16":[["normal","",[],1840,135041,"Chandelure - 16/116 (BW Plasma Freeze)","016/116","Normal","",0,""]],"17":[["holo","pixel-cosmos",[],0,0,"","","","",0,""]],"23":[["holo","cracked-ice",[],1840,91385,"Glaceon - 23/116 (BW Plasma Freeze)","023/116","Holofoil","",0,""],["holo","crosshatch",[],1539,209528,"Glaceon - 23/116 (City Championships)","023/116","Reverse Holofoil","plf-city",449148,"Glaceon [Freeze Zone | Icy Wind]"]],"31":[["normal","",[],1840,224354,"Kyurem - 31/116","031/116","Normal","",0,""]],"33":[["normal","",[],1840,131331,"Electrode - 33/116 (BW Plasma Freeze)","033/116","Normal","",0,""]],"39":[["holo","pixel-cosmos",[],0,0,"","","","",0,""]],"64":[["normal","",[],1840,158738,"Umbreon - 64/116","064/116","Normal","",0,""]],"67":[["normal","",[],1840,158739,"Absol - 67/116 (Moltres Legendary Battle Deck)","067/116","Normal","",0,""]],"83":[["holo","cosmos",[],2289,153312,"Dragonite - 83/116 (Cosmos Holo)","083/116","Holofoil","",0,""]],"101":[["normal","",[],1840,145860,"Ghetsis - 101/116 (BW Plasma Freeze)","101/116","Normal","",567076,"Ghetsis"]]};
const via='verified Plasma Freeze printing via TCGCSV';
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
 // This thin City stamped market recently had a trend >3x its 7-day / 1-day averages.
 const cityTrendSpike=id===449148&&positive(t)&&positive(w)&&positive(d)&&t>3*Math.max(w,d)&&Math.max(w,d)<=1.5*Math.min(w,d);
 const field=!cityTrendSpike&&!sparseSpike&&!highSpike&&!thinSpike&&!lowerThanRecent&&!trendProblem(t,w,m,l)?'trend':usableWeekly(w,m,d,l)?'avg7':rollingAverageFallbackField(get);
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
 .replace(/[’‘]/g,"'").replace(/[-–](?=EX\b)/ig,' ').replace(/\s*([♀♂])/g,'$1').replace(/\s*\(shiny\)$/,'').replace(/\s+/g,' ').trim();

export function applyPlasmaFreezePrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={plasmaFreezePrices:0,plasmaFreezeReverses:0,plasmaFreezeExtras:0,plasmaFreezeExtrasUnpriced:0};
 const holos=new Set([8,13,16,17,31,33,38,39,52,53,56,64,67,78,83,84,85,86,98,101,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122]);
 const noParallel=new Set([13,38,53,85,86,98,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122]);
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed] of cards){
  const id='bw9-'+number;
  const card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='bw9'&&keyName(c.name)===keyName(name)&&String(c.number)===String(number);
  if(!exact(card))continue;
  const history=exact(old)&&old.printingQuotesVersion===269?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket)=>{
   const current=(marketId?cm(direct,now,marketId,1579,listing,suffix):null)||
     (product?tcg(feeds,now,group,product,title,printedNumber,bucket):null);
   if(current)return current;
   if(!marketId&&!product)return null;
   for(const source of [history,card.printingQuotesVersion===269?card.printingQuotes||[]:[]]){
    const matches=source.filter(row=>signature(row.printing)===signature(p)&&retain(row.quote,now,marketId,suffix,product,bucket));
    if(matches.length===1)return matches[0].quote;
   }
   return null;
  };
  const rows=[];
  const add=(printing,quote)=>{rows.push({printing,quote,reason:quote?null:'verified_printing_quote_unavailable'});return Boolean(quote);};
  const baseFinish=holos.has(number)?'holo':'normal';
  const bucket=baseFinish==='holo'?'Holofoil':'Normal';
  const quote=resolve(printing(baseFinish),cmId,cmTitle,'',1382,tcgId,tcgTitle,printed,bucket);
  if(add(printing(baseFinish),quote))stats.plasmaFreezePrices++;
  if(!noParallel.has(number)&&add(printing('reverse'),resolve(printing('reverse'),cmId,cmTitle,'-holo',1382,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.plasmaFreezeReverses++;
  for(const [type,foil,stamp,group,product,title,printedNumber,finish,subtype,marketId,marketName] of extras[number]||[]){
   const variant=printing(type,foil,stamp,subtype);
   if(add(variant,resolve(variant,marketId,marketName,'',group,product,title,printedNumber,finish)))stats.plasmaFreezeExtras++;
   else stats.plasmaFreezeExtrasUnpriced++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:269,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
