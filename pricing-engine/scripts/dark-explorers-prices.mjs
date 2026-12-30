import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// Official numbered English checklist:
// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/BW5_CardList_EN.pdf
// UK Raiders and Shadows: https://totalcards.net/collections/pokemon-decks/products/black-white-dark-explorers-theme-decks-raiders-shadows
// UK Plasma Blast blisters: https://totalcards.net/blogs/pokemon/new-plasma-blast-blisters-revealed
// UK Lugia and Mewtwo vs Darkrai deck releases: Chaos Cards.
// Contemporary UK Cities and Regionals: https://suttoncoldfieldpokeclub.weebly.com/old-news.html
// UK Fennekin League Challenge: https://suttoncoldfieldpokeclub.weebly.com/fennekin-league-challenge-2013.html
// UK Bulbasaur bundle launch: https://www.actionfigureinsider.com/pokemon-bulbasaur-arrives-at-build-a-bear/
// UK Nationals 2013: https://bulbanews.bulbagarden.net/wiki/Pok%C3%A9mon_UK_National_Championships_TCG_Results
// Separate exact SKUs: no alternate borrows the booster price.
const cards = [
 [1,"Bulbasaur",280329,"Bulbasaur [Tackle | Razor Leaf]",84036,"Bulbasaur","1/108"],
 [2,"Ivysaur",280330,"Ivysaur [Sleep Powder | Poison Powder]",86304,"Ivysaur","2/108"],
 [3,"Venusaur",280331,"Venusaur [Floral Scent | Poison Powder]",90322,"Venusaur","3/108"],
 [4,"Scyther",280332,"Scyther [Air Slash]",89005,"Scyther","4/108"],
 [5,"Carnivine",280333,"Carnivine [Lure Poison | Spit Squall]",84106,"Carnivine","5/108"],
 [6,"Leafeon",280334,"Leafeon [Quick Attack | Energy Assist]",86682,"Leafeon","6/108"],
 [7,"Dwebble",280335,"Dwebble [Beat | Cut]",85062,"Dwebble","7/108"],
 [8,"Crustle",280336,"Crustle [Cut | Heavy Bullet]",84509,"Crustle","8/108"],
 [9,"Karrablast",280337,"Karrablast [Beat | Reckless Charge]",86426,"Karrablast","9/108"],
 [10,"Shelmet",280338,"Shelmet [Body Slam]",89147,"Shelmet","10/108"],
 [11,"Accelgor",280339,"Accelgor [Hammer In | Deck and Cover]",83460,"Accelgor","11/108"],
 [12,"Flareon",280340,"Flareon [Sand-Attack | Fire Slash]",85500,"Flareon","12/108"],
 [13,"Entei-EX",280341,"Entei EX [Fire Fang | Grand Flame]",85279,"Entei EX","13/108"],
 [14,"Torchic",280342,"Torchic [Reckless Charge]",89962,"Torchic (14)","14/108"],
 [15,"Torchic",280343,"Torchic [Peck | Live Coal | BW]",89963,"Torchic (15)","15/108"],
 [16,"Combusken",280344,"Combusken [Double Kick | Flamethrower | DEX]",84413,"Combusken","16/108"],
 [17,"Blaziken",280345,"Blaziken [Blaze Kick | Flamethrower]",83911,"Blaziken","17/108"],
 [18,"Torkoal",280346,"Torkoal [Flame Cloak | Heat Blast]",89973,"Torkoal","18/108"],
 [19,"Heatmor",280347,"Heatmor [Hot Lick | Firebreathing]",86045,"Heatmor","19/108"],
 [20,"Larvesta",280348,"Larvesta [Ram | Flare]",86629,"Larvesta (20)","20/108"],
 [21,"Larvesta",280349,"Larvesta [Super Singe]",86630,"Larvesta (21)","21/108"],
 [22,"Volcarona",280350,"Volcarona [Scorching Scales | Burning Wind]",90404,"Volcarona","22/108"],
 [23,"Slowpoke",280351,"Slowpoke [Big Yawn | Shot in the Dark]",89335,"Slowpoke","23/108"],
 [24,"Slowbro",280352,"Slowbro [Airhead | Lazy Headbutt]",89309,"Slowbro","24/108"],
 [25,"Vaporeon",280353,"Vaporeon [Muddy Water | Spiral Drain]",90288,"Vaporeon","25/108"],
 [26,"Kyogre-EX",280354,"Kyogre EX [Smash Turn | Dual Splash]",86559,"Kyogre EX","26/108"],
 [27,"Piplup",280355,"Piplup [Fury Attack]",88152,"Piplup","27/108"],
 [28,"Prinplup",280356,"Prinplup [Razor Wing | Fury Attack]",88372,"Prinplup","28/108"],
 [29,"Empoleon",280357,"Empoleon [Diving Draw | Attack Command]",85201,"Empoleon","29/108"],
 [30,"Glaceon",280358,"Glaceon [Quick Attack | Reflect Energy]",85747,"Glaceon","30/108"],
 [31,"Tympole",280359,"Tympole [Spiral Drain]",90089,"Tympole","31/108"],
 [32,"Palpitoad",280360,"Palpitoad [Bubble Beam]",87923,"Palpitoad","32/108"],
 [33,"Vanillite",280361,"Vanillite [Double Spin]",90270,"Vanillite","33/108"],
 [34,"Vanillish",280362,"Vanillish [Triple Spin | Frost Breath]",90265,"Vanillish","34/108"],
 [35,"Ducklett",280363,"Ducklett [Water Pulse]",84993,"Ducklett","35/108"],
 [36,"Swanna",280364,"Swanna [Healing Pirouette | Incessant Peck]",89686,"Swanna","36/108"],
 [37,"Jolteon",280365,"Jolteon [Electrigun | Pin Missile]",86347,"Jolteon","37/108"],
 [38,"Raikou-EX",280366,"Raikou EX [Thunder Fang | Volt Bolt]",88541,"Raikou EX","38/108"],
 [39,"Plusle",280367,"Plusle [Tag Draw | Positive Ion]",88173,"Plusle","39/108"],
 [40,"Minun",280368,"Minun [Negative Ion | Electrishower]",87493,"Minun","40/108"],
 [41,"Joltik",280369,"Joltik [Ram | Bug Bite]",86356,"Joltik (41)","41/108"],
 [42,"Joltik",280370,"Joltik [Static Shock]",86357,"Joltik (42)","42/108"],
 [43,"Galvantula",280371,"Galvantula [Quick Turn | Electrisilk]",85612,"Galvantula","43/108"],
 [44,"Tynamo",280372,"Tynamo [Charge Beam]",90095,"Tynamo (44)","44/108"],
 [45,"Tynamo",280373,"Tynamo [Spark]",90096,"Tynamo (45)","45/108"],
 [46,"Eelektrik",280374,"Eelektrik [Headbutt | Shock Bolt]",85068,"Eelektrik","46/108"],
 [47,"Eelektross",280375,"Eelektross [Suction Heal | Slurp Shakedown]",85071,"Eelektross","47/108"],
 [48,"Espeon",280376,"Espeon [Solar Revelation | Psy Report]",85325,"Espeon","48/108"],
 [49,"Slowking",280377,"Slowking [Psy Bolt | Hand Press]",89320,"Slowking","49/108"],
 [50,"Woobat",280378,"Woobat [Supersonic | Heart Stamp]",90626,"Woobat","50/108"],
 [51,"Yamask",280379,"Yamask [Astonish]",90677,"Yamask","51/108"],
 [52,"Cofagrigus",280380,"Cofagrigus [Chuck | Lock Up]",84386,"Cofagrigus","52/108"],
 [53,"Aerodactyl",280381,"Aerodactyl [Ancient Scream | Wing Attack]",83471,"Aerodactyl","53/108"],
 [54,"Groudon-EX",280382,"Groudon EX [Tromp | Giant Claw]",85932,"Groudon EX","54/108"],
 [55,"Drilbur",280383,"Drilbur [Scratch]",84966,"Drilbur","55/108"],
 [56,"Excadrill",280384,"Excadrill [Tunnel Strike | Dig Uppercut]",85338,"Excadrill (56)","56/108"],
 [57,"Excadrill",280385,"Excadrill [Reinforced Drill | Mach Claw]",85339,"Excadrill (57)","57/108"],
 [58,"Timburr",280386,"Timburr [Low Kick | Hammer In]",89915,"Timburr","58/108"],
 [59,"Gurdurr",280387,"Gurdurr [Low Kick | Steel Swing]",85982,"Gurdurr","59/108"],
 [60,"Umbreon",280388,"Umbreon [Shadow Drain | Slashing Strike]",90148,"Umbreon (60)","60/108"],
 [61,"Umbreon",280389,"Umbreon [Confuse Ray | Shadow Shutdown]",90149,"Umbreon (61)","61/108"],
 [62,"Sableye",280390,"Sableye [Confuse Ray | Junk Hunt]",88855,"Sableye","62/108"],
 [63,"Darkrai-EX",280391,"Darkrai EX [Dark Cloak | Night Spear]",84706,"Darkrai EX","63/108"],
 [64,"Sandile",280392,"Sandile [Sand Dive | Corkscrew Punch]",88915,"Sandile","64/108"],
 [65,"Krokorok",280393,"Krokorok [Mud-Slap | Corkscrew Punch]",86538,"Krokorok","65/108"],
 [66,"Krookodile",280394,"Krookodile [Dark Clamp | Bomblast]",86543,"Krookodile","66/108"],
 [67,"Scraggy",280395,"Scraggy [Rising Lunge]",88984,"Scraggy","67/108"],
 [68,"Scrafty",280396,"Scrafty [Headbutt | Crushing Blow]",88979,"Scrafty","68/108"],
 [69,"Zorua",280397,"Zorua [Ascension | Scratch]",90761,"Zorua (69)","69/108"],
 [70,"Zorua",280398,"Zorua [Paralyzing Gaze | Shadow Bind]",90762,"Zorua (70)","70/108"],
 [71,"Zoroark",280399,"Zoroark [Brutal Bash | Dark Rush]",90754,"Zoroark","71/108"],
 [72,"Bisharp",280400,"Bisharp [Slash | Fury Cutter]",83844,"Bisharp (72)","72/108"],
 [73,"Vullaby",280401,"Vullaby [Whirlwind]",90430,"Vullaby","73/108"],
 [74,"Escavalier",280402,"Escavalier [Joust | Cavalry Lance]",85314,"Escavalier","74/108"],
 [75,"Klink",280403,"Klink [Smash Turn]",86482,"Klink","75/108"],
 [76,"Klang",280404,"Klang [Vice Grip | Charge Beam]",86476,"Klang","76/108"],
 [77,"Klinklang",280405,"Klinklang [Metal Blast | Lock Gear]",86487,"Klinklang","77/108"],
 [78,"Pawniard",280406,"Pawniard [Scratch | Metal Claw]",87969,"Pawniard","78/108"],
 [79,"Bisharp",280407,"Bisharp [Aerial Ace | Metal Claw]",83845,"Bisharp (79)","79/108"],
 [80,"Chansey",280408,"Chansey [Sing | Double-Edge]",84178,"Chansey (80)","80/108"],
 [81,"Chansey",280409,"Chansey [Continuous Tumble]",84179,"Chansey (81)","81/108"],
 [82,"Blissey",280410,"Blissey [Softboiled | Double-Edge]",83925,"Blissey","82/108"],
 [83,"Eevee",280411,"Eevee [Surprise Attack]",85090,"Eevee (83)","83/108"],
 [84,"Eevee",280412,"Eevee [Smash Kick | Tail Whap]",85091,"Eevee (84)","84/108"],
 [85,"Chatot",280413,"Chatot [Tone-Deaf | Peck]",84243,"Chatot","85/108"],
 [86,"Lillipup",280414,"Lillipup [Tackle | Take Down]",86799,"Lillipup","86/108"],
 [87,"Herdier",280415,"Herdier [Roar | Tackle]",86070,"Herdier","87/108"],
 [88,"Stoutland",280416,"Stoutland [Special Fang | Ferocious Bellow]",89571,"Stoutland","88/108"],
 [89,"Haxorus",280417,"Haxorus [Guillotine | Stunning Uppercut]",86033,"Haxorus","89/108"],
 [90,"Tornadus-EX",280418,"Tornadus EX [Blow Through | Power Blast]",89978,"Tornadus EX","90/108"],
 [91,"Cheren",280419,"Cheren",84249,"Cheren","91/108"],
 [92,"Dark Claw",280420,"Dark Claw",84575,"Dark Claw","92/108"],
 [93,"Dark Patch",280421,"Dark Patch",84636,"Dark Patch","93/108"],
 [94,"Enhanced Hammer",280422,"Enhanced Hammer",85265,"Enhanced Hammer","94/108"],
 [95,"Hooligans Jim & Cas",280423,"Hooligans Jim & Cas",86168,"Hooligans Jim & Cas","95/108"],
 [96,"N",280424,"N",87676,"N (Supporter)","96/108"],
 [97,"Old Amber Aerodactyl",280425,"Old Amber Aerodactyl",87850,"Old Amber Aerodactyl","97/108"],
 [98,"Professor Juniper",280426,"Professor Juniper",88396,"Professor Juniper","98/108"],
 [99,"Random Receiver",280427,"Random Receiver",88573,"Random Receiver","99/108"],
 [100,"Rare Candy",280428,"Rare Candy",88596,"Rare Candy","100/108"],
 [101,"Twist Mountain",280429,"Twist Mountain",90087,"Twist Mountain","101/108"],
 [102,"Ultra Ball",280430,"Ultra Ball",90134,"Ultra Ball","102/108"],
 [103,"Entei-EX",280431,"Entei EX [Fire Fang | Grand Flame]",85280,"Entei EX (103 Full Art)","103/108"],
 [104,"Kyogre-EX",280432,"Kyogre EX [Smash Turn | Dual Splash]",86560,"Kyogre EX (104 Full Art)","104/108"],
 [105,"Raikou-EX",280433,"Raikou EX [Thunder Fang | Volt Bolt]",88542,"Raikou EX (105 Full Art)","105/108"],
 [106,"Groudon-EX",280434,"Groudon EX [Tromp | Giant Claw]",85933,"Groudon EX (106 Full Art)","106/108"],
 [107,"Darkrai-EX",280435,"Darkrai EX [Dark Cloak | Night Spear]",84709,"Darkrai EX (107 Full Art)","107/108"],
 [108,"Tornadus-EX",280436,"Tornadus EX [Blow Through | Power Blast]",89980,"Tornadus EX (108 Full Art)","108/108"],
 [109,"Gardevoir",280437,"Gardevoir [Psychic Mirage | Mind Shock]",85638,"Gardevoir","109/108"],
 [110,"Archeops",280438,"Archeops [Ancient Power | Rock Slide]",83610,"Archeops","110/108"],
 [111,"Pokémon Catcher",280439,"Pokémon Catcher",88212,"Pokemon Catcher (Gold)","111/108"]
];
const extras={"1":[["normal","",["build-a-bear"],2374,155082,"Bulbasaur - 1/108 (Build-A-Bear Workshop Exclusive)","001/108","Normal","",886900,"Bulbasaur [Tackle | Razor Leaf]"]],"4":[["holo","crosshatch",["play-pokemon"],1539,212988,"Scyther - 4/108 (Pokemon League) [1st Place]","004/108","Reverse Holofoil","league-challenge-1st-place",450328,"Scyther [Air Slash]"],["holo","crosshatch",["play-pokemon"],1539,212989,"Scyther - 4/108 (Pokemon League) [2nd Place]","004/108","Reverse Holofoil","league-challenge-2nd-place",450333,"Scyther [Air Slash]"],["holo","crosshatch",["play-pokemon"],1539,212990,"Scyther - 4/108 (Pokemon League) [3rd Place]","004/108","Reverse Holofoil","league-challenge-3rd-place",450338,"Scyther [Air Slash]"],["holo","crosshatch",["play-pokemon"],1539,212991,"Scyther - 4/108 (Pokemon League) [4th Place]","004/108","Reverse Holofoil","league-challenge-4th-place",450343,"Scyther [Air Slash]"]],"17":[["holo","pixel-cosmos",[],0,0,"","","Holofoil","",0,""]],"25":[["holo","crosshatch",[],0,0,"","","Holofoil","dex-eu-regional",449318,"Vaporeon [Muddy Water | Spiral Drain]"]],"29":[["normal","",[],1840,177163,"Empoleon - 29/108 (Battle Arena Deck Exclusive)","029/108","Normal","",0,""]],"37":[["holo","crosshatch",[],1539,232885,"Jolteon - 37/108 (Regional Championships)","037/108","Reverse Holofoil","dex-autumn-regional",449643,"Jolteon [Electrigun | Pin Missile]"]],"48":[["holo","crosshatch",[],1539,231414,"Espeon - 48/108 (National Championships)","048/108","Reverse Holofoil","dex-national",449493,"Espeon [Solar Revelation | Psy Report]"]],"52":[["holo","cracked-ice",[],1840,210884,"Cofagrigus - 52/108 (Cracked Ice Holo)","052/108","Holofoil","",0,""]],"63":[["holo","sheen",[],0,0,"","","Holofoil","",0,""]],"66":[["normal","",[],1840,217632,"Krookodile - 66/108","066/108","Normal","",0,""],["holo","pixel-cosmos",[],2289,220179,"Krookodile - 66/108 (Cosmos Holo)","066/108","Holofoil","",0,""]],"71":[["holo","cracked-ice",[],1840,191906,"Zoroark - 71/108 (Cracked Ice Holo)","071/108","Holofoil","",0,""]],"82":[["normal","",[],1840,133795,"Blissey - 82/108 (Battle Arena Deck Exclusive)","082/108","Normal","",0,""]],"84":[["holo","crosshatch",[],1539,209530,"Eevee - 84/108 (City Championships)","084/108","Reverse Holofoil","dex-city",449458,"Eevee [Smash Kick | Tail Whap]"]],"94":[["holo","mirror",["play-pokemon"],1539,126177,"Enhanced Hammer - 94/108 (Pokemon League)","094/108","Reverse Holofoil","",371594,"Enhanced Hammer"]],"98":[["holo","crosshatch",["professor-program"],2332,176632,"Professor Juniper - 98/108 (2013)","98/108","Reverse Holofoil","",450653,"Professor Juniper"]]};
const via='verified Dark Explorers printing via TCGCSV';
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
 .replace(/[’‘]/g,"'").replace(/[-–](?=EX\b)/ig,' ').replace(/\s*lv\.?x$/,'').replace(/\s*\(shiny\)$/,'').replace(/\s+/g,' ').trim();

export function applyDarkExplorersPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={darkExplorersPrices:0,darkExplorersReverses:0,darkExplorersExtras:0,darkExplorersExtrasUnpriced:0};
 const holos=new Set([3,13,17,22,26,29,38,47,54,63,66,77,82,89,90,103,104,105,106,107,108,109,110,111]);
 const noParallel=new Set([13,26,38,54,63,90,103,104,105,106,107,108,109,110,111]);
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed] of cards){
  const id='bw5-'+number;
  const card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='bw5'&&keyName(c.name)===keyName(name)&&String(c.number)===String(number);
  if(!exact(card))continue;
  const history=exact(old)&&old.printingQuotesVersion===265?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket)=>{
   const current=(marketId?cm(direct,now,marketId,1575,listing,suffix):null)||
     (product?tcg(feeds,now,group,product,title,printedNumber,bucket):null);
   if(current)return current;
   if(!marketId&&!product)return null;
   for(const source of [history,card.printingQuotesVersion===265?card.printingQuotes||[]:[]]){
    const matches=source.filter(row=>signature(row.printing)===signature(p)&&retain(row.quote,now,marketId,suffix,product,bucket));
    if(matches.length===1)return matches[0].quote;
   }
   return null;
  };
  const rows=[];
  const add=(printing,quote)=>{rows.push({printing,quote,reason:quote?null:'verified_printing_quote_unavailable'});return Boolean(quote);};
  const baseFinish=holos.has(number)?'holo':'normal';
  const bucket=baseFinish==='holo'?'Holofoil':'Normal';
  const quote=resolve(printing(baseFinish),cmId,cmTitle,'',1386,tcgId,tcgTitle,printed,bucket);
  if(add(printing(baseFinish),quote))stats.darkExplorersPrices++;
  if(!noParallel.has(number)&&add(printing('reverse'),resolve(printing('reverse'),cmId,cmTitle,'-holo',1386,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.darkExplorersReverses++;
  for(const [type,foil,stamp,group,product,title,printedNumber,finish,subtype,marketId,marketName] of extras[number]||[]){
   const variant=printing(type,foil,stamp,subtype);
   if(add(variant,resolve(variant,marketId,marketName,'',group,product,title,printedNumber,finish)))stats.darkExplorersExtras++;
   else stats.darkExplorersExtrasUnpriced++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:265,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
