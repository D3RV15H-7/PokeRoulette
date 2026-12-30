import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// Official Plasma Storm checklist: https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/BW8_CardList_EN.pdf
// UK Plasma Claw/Shadow: https://totalcards.net/collections/pokemon-sealed-products/products/black-white-plasma-storm-theme-decks-plasmaclaw-plasmashadow
// UK bird Legendary Battle Decks: https://www.chaoscards.co.uk/prod/collection-boxes-pokemon/pokemon-legendary-battle-decks-set-of-3-articuno-moltres-zapdos
// UK Kyurem Battle Arena Decks: https://totalcards.net/products/pokemon-battle-arena-decks-black-kyurem-vs-white-kyurem
// UK Gallade blister: https://www.chaoscards.co.uk/prod/other-pokemon/pokemon-xy-3-pack-blister-with-holo-gallade
// UK Yveltal League records: https://www.pokemon.com/uk/play-pokemon/pokemon-events/leagues/1623/history?page_=4
// The deck Sheen EX cards and untextured Colress do not inherit booster quotes.
const cards = [
 [1,"Turtwig",280741,"Turtwig [Nap | Razor Leaf]",90081,"Turtwig","1/135"],
 [2,"Grotle",280742,"Grotle [Knock Away]",85920,"Grotle","2/135"],
 [3,"Torterra",280743,"Torterra [Guard Press | Rumble Stomp]",89988,"Torterra (Team Plasma)","3/135"],
 [4,"Combee",280744,"Combee [Sting Missile]",84398,"Combee","4/135"],
 [5,"Vespiquen",280745,"Vespiquen [Gather Order | Damage Beat]",90330,"Vespiquen","5/135"],
 [6,"Cherubi",280746,"Cherubi [Leech Seed]",84265,"Cherubi","6/135"],
 [7,"Cherrim",280747,"Cherrim [Fair-Weather Heal | Random Peck]",84258,"Cherrim","7/135"],
 [8,"Sewaddle",280748,"Sewaddle [Bug Bite]",89092,"Sewaddle","8/135"],
 [9,"Swadloon",280749,"Swadloon [Swaddle Guard | Surprise Attack]",89668,"Swadloon","9/135"],
 [10,"Leavanny",280750,"Leavanny [Cleave | Leaf Blade]",86688,"Leavanny","10/135"],
 [11,"Maractus",280751,"Maractus [Dazzle Dance | Ambush]",87191,"Maractus","11/135"],
 [12,"Foongus",280752,"Foongus [Astonish]",85540,"Foongus","12/135"],
 [13,"Amoonguss",280753,"Amoonguss [Astonish | Miracle Powder]",83533,"Amoonguss (Team Plasma)","13/135"],
 [14,"Moltres-EX",280754,"Moltres EX [Destructive Flame | Power Flame]",87568,"Moltres EX (Team Plasma)","14/135"],
 [15,"Chimchar",280755,"Chimchar [Flare]",84291,"Chimchar","15/135"],
 [16,"Monferno",280756,"Monferno [Loud Howl | Fire Tail Slap]",87573,"Monferno","16/135"],
 [17,"Infernape",280757,"Infernape [Torment | Malevolent Fire]",86278,"Infernape (Team Plasma)","17/135"],
 [18,"Victini-EX",280758,"Victini EX [Turbo Energize | Intensifying Burn]",90350,"Victini EX","18/135"],
 [19,"Pansear",280759,"Pansear [Scratch | Double Fire]",87944,"Pansear","19/135"],
 [20,"Simisear",280760,"Simisear [Searing Flame | Flame Blast]",89229,"Simisear","20/135"],
 [21,"Litwick",280761,"Litwick [Surprise Attack]",86812,"Litwick","21/135"],
 [22,"Lampent",280762,"Lampent [Freefloating | Will-O-Wisp]",86589,"Lampent","22/135"],
 [23,"Heatmor",280763,"Heatmor [Luring Flame | Fiery Licks]",86046,"Heatmor","23/135"],
 [24,"Squirtle",280764,"Squirtle [Tackle]",89498,"Squirtle","24/135"],
 [25,"Articuno-EX",280765,"Articuno EX [Blizzard | Frost Prison]",83656,"Articuno EX (Team Plasma)","25/135"],
 [26,"Swinub",280766,"Swinub [Double Headbutt]",89706,"Swinub","26/135"],
 [27,"Piloswine",280767,"Piloswine [Ice Beam | Quintuple Headbutt]",88121,"Piloswine","27/135"],
 [28,"Mamoswine",280768,"Mamoswine [Frost Stone | Continuous Headbutt]",87141,"Mamoswine","28/135"],
 [29,"Lotad",280769,"Lotad [Bubble Beam]",86839,"Lotad","29/135"],
 [30,"Lombre",280770,"Lombre [Jump On | Wave Splash]",86821,"Lombre","30/135"],
 [31,"Ludicolo",280771,"Ludicolo [Rain Dish | Groovy Dance]",86901,"Ludicolo","31/135"],
 [32,"Carvanha",280772,"Carvanha [Bite | BKW]",84117,"Carvanha","32/135"],
 [33,"Sharpedo",280773,"Sharpedo [Rough Skin | Hard Bite]",89103,"Sharpedo (Team Plasma)","33/135"],
 [34,"Manaphy",280774,"Manaphy [Final Wish | Seafaring]",87149,"Manaphy","34/135"],
 [35,"Vanillite",280775,"Vanillite [Snow Squall]",90271,"Vanillite","35/135"],
 [36,"Vanillish",280776,"Vanillish [Icy Snow]",90266,"Vanillish","36/135"],
 [37,"Vanilluxe",280777,"Vanilluxe [Enefountain | Blizzard]",90275,"Vanilluxe","37/135"],
 [38,"Frillish",280778,"Frillish [Absorb]",85566,"Frillish","38/135"],
 [39,"Jellicent",280779,"Jellicent [Spiteful Spirit | Aqua Bullet]",86308,"Jellicent (Team Plasma)","39/135"],
 [40,"Cubchoo",280780,"Cubchoo [Hail | Icy Snow]",84526,"Cubchoo","40/135"],
 [41,"Beartic",280781,"Beartic [Powerful Rage | Glacier Drop]",83754,"Beartic (Team Plasma)","41/135"],
 [42,"Magnemite",280782,"Magnemite [Metal Sound | Electro Ball]",87086,"Magnemite (42)","42/135"],
 [43,"Magnemite",280783,"Magnemite [Electro Ball]",87087,"Magnemite (43)","43/135"],
 [44,"Magneton",280784,"Magneton [Metal Sound | Electro Ball]",87111,"Magneton (44)","44/135"],
 [45,"Magneton",280785,"Magneton [Knock Away]",87112,"Magneton (45)","45/135"],
 [46,"Magnezone",280786,"Magnezone [Dual Brains | Gyro Ball]",87120,"Magnezone (Team Plasma)","46/135"],
 [47,"Magnezone",280787,"Magnezone [Double Assist | Tumbling Attack]",87119,"Magnezone","47/135"],
 [48,"Zapdos-EX",280788,"Zapdos EX [Agility | Powervolt]",90725,"Zapdos EX (Team Plasma)","48/135"],
 [49,"Rotom",280789,"Rotom [Electribonus | Poltergeist]",88840,"Rotom (Team Plasma)","49/135"],
 [50,"Joltik",280790,"Joltik [Jump On]",86358,"Joltik","50/135"],
 [51,"Galvantula",280791,"Galvantula [Discharge | Signal Beam]",85613,"Galvantula","51/135"],
 [52,"Zubat",280792,"Zubat [Spiral Drain]",90777,"Zubat (52)","52/135"],
 [53,"Zubat",280793,"Zubat [Free Flight | Wing Attack]",90778,"Zubat (53)","53/135"],
 [54,"Golbat",280794,"Golbat [Spiral Drain]",85798,"Golbat","54/135"],
 [55,"Crobat",280795,"Crobat [Night Sight | Ultra-Toxic Fang]",84491,"Crobat (Team Plasma)","55/135"],
 [56,"Koffing",280796,"Koffing [Tackle | Double Spin]",86500,"Koffing (56)","56/135"],
 [57,"Koffing",280797,"Koffing [Smokescreen]",86501,"Koffing (57)","57/135"],
 [58,"Weezing",280798,"Weezing [Aftermath | Smogbank]",90566,"Weezing (Team Plasma)","58/135"],
 [59,"Ralts",280799,"Ralts [Psy Bolt]",88565,"Ralts","59/135"],
 [60,"Kirlia",280800,"Kirlia [Psy Bolt]",86470,"Kirlia","60/135"],
 [61,"Gallade",280801,"Gallade [Powerful Storm | Swift Lunge]",85606,"Gallade","61/135"],
 [62,"Giratina",280802,"Giratina [Hex | Shadow Claw]",85738,"Giratina (Team Plasma)","62/135"],
 [63,"Trubbish",280803,"Trubbish [Pile Up | Sludge Toss]",90067,"Trubbish (63)","63/135"],
 [64,"Trubbish",280804,"Trubbish [Pound | Sludge Bomb]",90068,"Trubbish (64)","64/135"],
 [65,"Trubbish",280805,"Trubbish [Tool Drop]",90069,"Trubbish (65)","65/135"],
 [66,"Garbodor",280806,"Garbodor [Biosmog | Sludge Bomb]",85619,"Garbodor (Team Plasma) (66)","66/135"],
 [67,"Garbodor",280807,"Garbodor [Ensnarl | Double Ducts]",85620,"Garbodor (Team Plasma) (67)","67/135"],
 [68,"Elgyem",280808,"Elgyem [Psyshot]",85179,"Elgyem (68)","68/135"],
 [69,"Elgyem",280809,"Elgyem [Reflect | Smash Punch]",85180,"Elgyem (69)","69/135"],
 [70,"Beheeyem",280810,"Beheeyem [Lock Up | Damakinesis]",83780,"Beheeyem (Team Plasma)","70/135"],
 [71,"Phanpy",280811,"Phanpy [Tackle | Rollout]",88005,"Phanpy","71/135"],
 [72,"Donphan",280812,"Donphan [Spinning Turn | Wreck]",84880,"Donphan","72/135"],
 [73,"Lunatone",280813,"Lunatone [Premonition | Rock Throw]",86929,"Lunatone","73/135"],
 [74,"Solrock",280814,"Solrock [Heat Burn | Explosion]",89431,"Solrock","74/135"],
 [75,"Riolu",280815,"Riolu [Punch | Kick]",88761,"Riolu (75)","75/135"],
 [76,"Riolu",280816,"Riolu [Kick | Feint]",88762,"Riolu (76)","76/135"],
 [77,"Lucario",280817,"Lucario [Kick | Mach Cross]",86883,"Lucario (77)","77/135"],
 [78,"Lucario",280818,"Lucario [Dual Armor | Hurricane Kick]",86884,"Lucario (78)","78/135"],
 [79,"Timburr",280819,"Timburr [Knock Back | Low Kick]",89916,"Timburr","79/135"],
 [80,"Gurdurr",280820,"Gurdurr [Dynamic Punch | Hammer In]",85983,"Gurdurr","80/135"],
 [81,"Conkeldurr",280821,"Conkeldurr [Facade | Drain Punch]",84420,"Conkeldurr","81/135"],
 [82,"Purrloin",280822,"Purrloin [Tail Trickery | Fury Swipes]",88460,"Purrloin (82)","82/135"],
 [83,"Purrloin",280823,"Purrloin [Scout | Fasten Claws]",88461,"Purrloin (83)","83/135"],
 [84,"Liepard",280824,"Liepard [Silent Claw | Fake Out]",86728,"Liepard (Team Plasma)","84/135"],
 [85,"Scraggy",280825,"Scraggy [Headbutt | Low Kick]",88985,"Scraggy","85/135"],
 [86,"Scrafty",280826,"Scrafty [Kick Away | Reinforced Headbutt]",88980,"Scrafty (Team Plasma)","86/135"],
 [87,"Skarmory",280827,"Skarmory [Cargo Jet | Steel Wing]",89246,"Skarmory (Team Plasma)","87/135"],
 [88,"Klink",280828,"Klink [Rigidify | Vice Grip]",86484,"Klink","88/135"],
 [89,"Klang",280829,"Klang [Vice Grip | Gear Smash]",86477,"Klang","89/135"],
 [90,"Klinklang",280830,"Klinklang [Plasma Steel | Heavy Bullet]",86488,"Klinklang (Team Plasma)","90/135"],
 [91,"Durant",280831,"Durant [Gnaw | Hard Crunch]",85022,"Durant (Team Plasma) (91)","91/135"],
 [92,"Durant",280832,"Durant [Call for Backup | Metal Jail]",85023,"Durant (Team Plasma) (92)","92/135"],
 [93,"Cobalion-EX",280833,"Cobalion EX [Righteous Edge | Steel Bullet]",84382,"Cobalion EX","93/135"],
 [94,"Druddigon",280834,"Druddigon [Guard Press | Dragon Claw]",84982,"Druddigon (Team Plasma)","94/135"],
 [95,"Black Kyurem-EX",280835,"Black Kyurem EX [Slash | Black Ballista]",83854,"Black Kyurem EX","95/135"],
 [96,"White Kyurem-EX",280836,"White Kyurem EX [Slash | White Inferno]",90589,"White Kyurem EX","96/135"],
 [97,"Clefairy",280837,"Clefairy [Pound | Double Slap]",84360,"Clefairy","97/135"],
 [98,"Clefable",280838,"Clefable [Moon Guidance | Moon Impact]",84349,"Clefable","98/135"],
 [99,"Doduo",280839,"Doduo [Gatling Peck]",84866,"Doduo","99/135"],
 [100,"Dodrio",280840,"Dodrio [Raging Pecks | Drill Peck]",84855,"Dodrio","100/135"],
 [101,"Snorlax",280841,"Snorlax [Block | Teampact]",89396,"Snorlax (Team Plasma)","101/135"],
 [102,"Togepi",280842,"Togepi [Yawn]",89937,"Togepi","102/135"],
 [103,"Togetic",280843,"Togetic [Sweet Kiss]",89945,"Togetic","103/135"],
 [104,"Togekiss",280844,"Togekiss [Bright Veil | Return]",89925,"Togekiss","104/135"],
 [105,"Whismur",280845,"Whismur [Shout | Hyper Voice]",90585,"Whismur","105/135"],
 [106,"Loudred",280846,"Loudred [Supersonic | Hyper Voice]",86845,"Loudred","106/135"],
 [107,"Exploud",280847,"Exploud [Destructive Sound | Round]",85374,"Exploud","107/135"],
 [108,"Lugia-EX",280848,"Lugia EX [Overflow | Plasma Gale]",86913,"Lugia EX (Team Plasma)","108/135"],
 [109,"Skitty",280849,"Skitty [Triple Slap]",89270,"Skitty","109/135"],
 [110,"Patrat",280850,"Patrat [Reckless Charge]",87965,"Patrat (110)","110/135"],
 [111,"Patrat",280851,"Patrat [Collect | Slam]",87966,"Patrat (111)","111/135"],
 [112,"Watchog",280852,"Watchog [Fast Swipe | Biting Fang]",90498,"Watchog (Team Plasma) (112)","112/135"],
 [113,"Watchog",280853,"Watchog [Second Bite | Low Kick]",90499,"Watchog (Team Plasma) (113)","113/135"],
 [114,"Bouffalant",280854,"Bouffalant [Tool Breaker | Hammer In]",83946,"Bouffalant (Team Plasma)","114/135"],
 [115,"Rufflet",280855,"Rufflet [Incessant Peck]",88844,"Rufflet","115/135"],
 [116,"Braviary",280856,"Braviary [Big Wing | Wild Edge]",83952,"Braviary","116/135"],
 [117,"Bicycle",280857,"Bicycle",83823,"Bicycle","117/135"],
 [118,"Colress",280858,"Colress",84389,"Colress (Team Plasma)","118/135"],
 [119,"Colress Machine",280859,"Colress Machine",84391,"Colress Machine (Team Plasma)","119/135"],
 [120,"Escape Rope",280860,"Escape Rope",85312,"Escape Rope","120/135"],
 [121,"Ether",280861,"Ether",85332,"Ether","121/135"],
 [122,"Eviolite",280862,"Eviolite",85334,"Eviolite","122/135"],
 [123,"Hypnotoxic Laser",280863,"Hypnotoxic Laser",86256,"Hypnotoxic Laser (Team Plasma)","123/135"],
 [124,"Plasma Frigate",280864,"Plasma Frigate",88158,"Plasma Frigate (Team Plasma)","124/135"],
 [125,"Team Plasma Grunt",280865,"Team Plasma Grunt",89849,"Team Plasma Grunt (Team Plasma)","125/135"],
 [126,"Virbank City Gym",280866,"Virbank City Gym",90385,"Virbank City Gym","126/135"],
 [127,"Plasma Energy",280867,"Plasma Energy",88155,"Plasma Energy (Team Plasma)","127/135"],
 [128,"Dowsing Machine",280868,"Dowsing Machine",84896,"Dowsing Machine","128/135"],
 [129,"Scramble Switch",280869,"Scramble Switch",88990,"Scramble Switch","129/135"],
 [130,"Victory Piece",280870,"Victory Piece",90357,"Victory Piece","130/135"],
 [131,"Victini-EX",280871,"Victini EX [Turbo Energize | Intensifying Burn]",90352,"Victini EX (131 Full Art)","131/135"],
 [132,"Articuno-EX",280872,"Articuno EX [Blizzard | Frost Prison]",83657,"Articuno EX (Team Plasma) (132 Full Art)","132/135"],
 [133,"Cobalion-EX",280873,"Cobalion EX [Righteous Edge | Steel Bullet]",84383,"Cobalion EX (133 Full Art)","133/135"],
 [134,"Lugia-EX",280874,"Lugia EX [Overflow | Plasma Gale]",86916,"Lugia EX (Team Plasma) (134 Full Art)","134/135"],
 [135,"Colress",280875,"Colress",84390,"Colress (Team Plasma) (135 Full Art)","135/135"],
 [136,"Charizard",280876,"Charizard [Split Bomb | Scorching Fire]",84193,"Charizard","136/135"],
 [137,"Blastoise",280877,"Blastoise [Deluge | Hydro Pump]",83897,"Blastoise","137/135"],
 [138,"Random Receiver",280878,"Random Receiver",88574,"Random Receiver","138/135"]
];
const extras={"14":[["holo","sheen",[],0,0,"","","Holofoil","",0,""]],"17":[["normal","",[],1840,131333,"Infernape - 17/135 (BW Plasma Storm)","017/135","Normal","",0,""]],"25":[["holo","sheen",[],0,0,"","","Holofoil","",0,""]],"46":[["normal","",[],1840,168356,"Magnezone (Team Plasma) - 46/135","046/135","Normal","",0,""]],"48":[["holo","sheen",[],0,0,"","","Holofoil","",0,""]],"58":[["normal","",[],1840,131332,"Weezing - 58/135 (BW Plasma Storm)","058/135","Normal","",0,""]],"61":[["holo","cosmos",[],2289,144668,"Gallade - 61/135 (Cosmos Holo)","061/135","Holofoil","",0,""]],"62":[["holo","cracked-ice",[],1840,91388,"Giratina - 62/135 (BW Plasma Storm)","062/135","Holofoil","",0,""]],"94":[["holo","cracked-ice",[],1840,131334,"Druddigon - 94/135 (BW Plasma Storm)","094/135","Holofoil","",0,""]],"95":[["holo","sheen",[],0,0,"","","Holofoil","",0,""]],"96":[["holo","sheen",[],0,0,"","","Holofoil","",0,""]],"120":[["holo","mirror",["play-pokemon"],1539,126178,"Escape Rope - 120/135 (Pokemon League)","120/135","Reverse Holofoil","",371595,"Escape Rope"]],"135":[["holo","",[],0,0,"","","Holofoil","missing-texture-error",0,""]]};
const via='verified Plasma Storm printing via TCGCSV';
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

export function applyPlasmaStormPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={plasmaStormPrices:0,plasmaStormReverses:0,plasmaStormExtras:0,plasmaStormExtrasUnpriced:0};
 const holos=new Set([14,17,18,25,34,46,48,55,58,61,66,78,90,93,95,96,104,108,128,129,130,131,132,133,134,135,136,137,138]);
 const noParallel=new Set([14,18,25,48,93,95,96,108,128,129,130,131,132,133,134,135,136,137,138]);
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed] of cards){
  const id='bw8-'+number;
  const card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='bw8'&&keyName(c.name)===keyName(name)&&String(c.number)===String(number);
  if(!exact(card))continue;
  const history=exact(old)&&old.printingQuotesVersion===268?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket)=>{
   const current=(marketId?cm(direct,now,marketId,1578,listing,suffix):null)||
     (product?tcg(feeds,now,group,product,title,printedNumber,bucket):null);
   if(current)return current;
   if(!marketId&&!product)return null;
   for(const source of [history,card.printingQuotesVersion===268?card.printingQuotes||[]:[]]){
    const matches=source.filter(row=>signature(row.printing)===signature(p)&&retain(row.quote,now,marketId,suffix,product,bucket));
    if(matches.length===1)return matches[0].quote;
   }
   return null;
  };
  const rows=[];
  const add=(printing,quote)=>{rows.push({printing,quote,reason:quote?null:'verified_printing_quote_unavailable'});return Boolean(quote);};
  const baseFinish=holos.has(number)?'holo':'normal';
  const bucket=baseFinish==='holo'?'Holofoil':'Normal';
  const quote=resolve(printing(baseFinish),cmId,cmTitle,'',1413,tcgId,tcgTitle,printed,bucket);
  if(add(printing(baseFinish),quote))stats.plasmaStormPrices++;
  if(!noParallel.has(number)&&add(printing('reverse'),resolve(printing('reverse'),cmId,cmTitle,'-holo',1413,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.plasmaStormReverses++;
  for(const [type,foil,stamp,group,product,title,printedNumber,finish,subtype,marketId,marketName] of extras[number]||[]){
   const variant=printing(type,foil,stamp,subtype);
   if(add(variant,resolve(variant,marketId,marketName,'',group,product,title,printedNumber,finish)))stats.plasmaStormExtras++;
   else stats.plasmaStormExtrasUnpriced++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:268,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
