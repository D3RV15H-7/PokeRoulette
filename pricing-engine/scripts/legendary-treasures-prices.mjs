import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// Official checklist: https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/BW11_CardList_EN.pdf
// Numeric 114/115 are Gold Holo secrets, not RC22 or the numeric 28/51.
// Radiant Collection has a distinct RC number/identity, and TCGplayer group 1465.
// UK Mega Charizard Box: https://www.pokemon.com/uk/pokemon-tcg/product-gallery/xy-mega-charizard-box
// UK decks: https://www.pokemon.com/uk/pokemon-tcg/product-gallery/battle-arena-decks-rayquaza-vs-keldeo
// https://totalcards.net/products/pokemon-battle-arena-decks-black-kyurem-vs-white-kyurem
// https://totalcards.net/collections/pokemon-sealed-products/products/pokemon-battle-arena-deck-mega-charizard-x-vs-mega-blastoise
// https://www.chaoscards.co.uk/prod/theme-decks-pokemon/pokemon-battle-arena-decks-mewtwo-ex-vs-darkrai-ex
// UK 2016 Build-A-Bear: https://www.nintendolife.com/news/2016/12/charmander_joins_the_ranks_at_build-a-bear
// UK Zoroark blister: https://totalcards.net/collections/pokemon-blister-packs/products/xy-furious-fists-checklane-blister-zoroark
// Deino challenge: https://suttoncoldfieldpokeclub.weebly.com/yveltal-league-challenge-2014.html
// https://bulbanews.bulbagarden.net/wiki/Deino_to_be_Winner%27s_Promo_for_Yveltal%2C_Chesnaught_League_Challenges
// Bianca is Mirror, not Crosshatch, per the contemporary Froakie League shipment:
// https://bulbanews.bulbagarden.net/wiki/Bianca,_Delibird_promos_available_for_Froakie_League_Season
// https://suttoncoldfieldpokeclub.weebly.com/froakie-league-challenge-2014.html
const cards = [
 [1,"Tangela",281152,"Tangela [Beat | Flog]",89750,"Tangela","1/113",1409],
 [2,"Tangrowth",281153,"Tangrowth [Bind Down | Flog]",89756,"Tangrowth","2/113",1409],
 [3,"Shuckle",281154,"Shuckle [Share | Double Stab]",89194,"Shuckle","3/113",1409],
 [4,"Cherubi",281155,"Cherubi [Double Spin]",84266,"Cherubi","4/113",1409],
 [5,"Carnivine",281156,"Carnivine [Ambush Bite]",84107,"Carnivine","5/113",1409],
 [6,"Snivy",281157,"Snivy [Leaf Blade]",89381,"Snivy","6/113",1409],
 [7,"Servine",281158,"Servine [Wring Out]",89079,"Servine","7/113",1409],
 [8,"Serperior",281159,"Serperior [Royal Heal | Leaf Tornado]",89074,"Serperior","8/113",1409],
 [9,"Sewaddle",281160,"Sewaddle [Leaf Boomerang]",89093,"Sewaddle (9)","9/113",1409],
 [10,"Sewaddle",281161,"Sewaddle [Gnaw]",89094,"Sewaddle (10)","10/113",1409],
 [11,"Swadloon",281162,"Swadloon [Tackle | String Shot]",89669,"Swadloon","11/113",1409],
 [12,"Leavanny",281163,"Leavanny [Leaf Tailor | Cutting Arm]",86689,"Leavanny","12/113",1409],
 [13,"Dwebble",281164,"Dwebble [Bug Bite]",85064,"Dwebble","13/113",1409],
 [14,"Crustle",281165,"Crustle [Hard Press | Hammer In]",84511,"Crustle","14/113",1409],
 [15,"Virizion",281166,"Virizion [Double Draw | Leaf Wallop]",90391,"Virizion","15/113",1409],
 [16,"Genesect",281167,"Genesect [Slash | Gaia Blaster]",85662,"Genesect","16/113",1409],
 [17,"Charmander",281168,"Charmander [Draw In | Flare]",84219,"Charmander","17/113",1409],
 [18,"Charmeleon",281169,"Charmeleon [Flare | Raging Claws]",84235,"Charmeleon","18/113",1409],
 [19,"Charizard",281170,"Charizard [Split Bomb | Scorching Fire]",84194,"Charizard","19/113",1409],
 [20,"Vulpix",281171,"Vulpix [Firebreathing]",90448,"Vulpix","20/113",1409],
 [21,"Ninetales",281172,"Ninetales [Color Coordination]",87780,"Ninetales","21/113",1409],
 [22,"Moltres",281173,"Moltres [Searing Flame | Fire Blast]",87565,"Moltres","22/113",1409],
 [23,"Victini",281174,"Victini [Victory Star | Stored Power]",90348,"Victini","23/113",1409],
 [24,"Victini-EX",281175,"Victini EX [Turbo Energize | Intensifying Burn]",90351,"Victini EX","24/113",1409],
 [25,"Tepig",281176,"Tepig [Take Down]",89885,"Tepig","25/113",1409],
 [26,"Pignite",281177,"Pignite [Rollout | Flamethrower]",88063,"Pignite","26/113",1409],
 [27,"Emboar",281178,"Emboar [Inferno Fandango | Heat Crash]",85186,"Emboar","27/113",1409],
 [28,"Reshiram",281179,"Reshiram [Outrage | Blue Flare]",88709,"Reshiram","28/113",1409],
 [29,"Reshiram-EX",281180,"Reshiram EX [Glinting Claw | Brave Fire]",88715,"Reshiram EX","29/113",1409],
 [30,"Magikarp",281181,"Magikarp [Flailing Flop]",87037,"Magikarp","30/113",1409],
 [31,"Gyarados",281182,"Gyarados [Howling Rampage | Hydro Splash]",86001,"Gyarados","31/113",1409],
 [32,"Articuno",281183,"Articuno [Ice Beam | Ice Wing]",83653,"Articuno","32/113",1409],
 [33,"Piplup",281184,"Piplup [Water Splash]",88153,"Piplup","33/113",1409],
 [34,"Prinplup",281185,"Prinplup [Water Splash]",88373,"Prinplup","34/113",1409],
 [35,"Empoleon",281186,"Empoleon [Surf | Emperor's Strike]",85204,"Empoleon","35/113",1409],
 [36,"Phione",281187,"Phione [Pull Out | Aqua Boomerang]",88009,"Phione","36/113",1409],
 [37,"Oshawott",281188,"Oshawott [Razor Shell]",87896,"Oshawott","37/113",1409],
 [38,"Dewott",281189,"Dewott [Aqua Tail]",84796,"Dewott","38/113",1409],
 [39,"Samurott",281190,"Samurott [Shell Armor | Hydro Pump]",88911,"Samurott","39/113",1409],
 [40,"Tympole",281191,"Tympole [Vibration | Mud Shot]",90092,"Tympole","40/113",1409],
 [41,"Palpitoad",281192,"Palpitoad [Mud Shot | Round]",87926,"Palpitoad","41/113",1409],
 [42,"Seismitoad",281193,"Seismitoad [Round | Hyper Voice]",89059,"Seismitoad","42/113",1409],
 [43,"Kyurem",281194,"Kyurem [Outrage | Glaciate]",86564,"Kyurem","43/113",1409],
 [44,"Kyurem-EX",281195,"Kyurem EX [Frozen Wings | Hail Blizzard]",86569,"Kyurem EX","44/113",1409],
 [45,"Keldeo-EX",281196,"Keldeo EX [Rush In | Secret Sword]",86438,"Keldeo EX","45/113",1409],
 [46,"Zapdos",281197,"Zapdos [Random Spark | Thundering Hurricane]",90722,"Zapdos","46/113",1409],
 [47,"Plusle",281198,"Plusle [Tag Draw | Positive Ion]",88174,"Plusle","47/113",1409],
 [48,"Minun",281199,"Minun [Negative Ion | Electrishower]",87494,"Minun","48/113",1409],
 [49,"Emolga",281200,"Emolga [Call for Family | Static Shock]",85192,"Emolga","49/113",1409],
 [50,"Thundurus",281201,"Thundurus [Charge | Disaster Volt]",89905,"Thundurus","50/113",1409],
 [51,"Zekrom",281202,"Zekrom [Outrage | Bolt Strike]",90737,"Zekrom","51/113",1409],
 [52,"Zekrom-EX",281203,"Zekrom EX [Glinting Claw | Strong Volt]",90742,"Zekrom EX","52/113",1409],
 [53,"Mewtwo",281204,"Mewtwo [Power Edge | Psyslash]",87424,"Mewtwo","53/113",1409],
 [54,"Mewtwo-EX",281205,"Mewtwo EX [X Ball | Psydrive]",87431,"Mewtwo EX","54/113",1409],
 [55,"Natu",281206,"Natu [Peck | BW]",87688,"Natu","55/113",1409],
 [56,"Xatu",281207,"Xatu [Fortunate Draw | Miracle Wing]",90667,"Xatu","56/113",1409],
 [57,"Misdreavus",281208,"Misdreavus [Spooky Shot]",87513,"Misdreavus","57/113",1409],
 [58,"Mismagius",281209,"Mismagius [Absorb Life | Spooky Shot]",87520,"Mismagius","58/113",1409],
 [59,"Ralts",281210,"Ralts [Mind Bend]",88566,"Ralts","59/113",1409],
 [60,"Kirlia",281211,"Kirlia [Mind Bend | Spinning Attack]",86471,"Kirlia","60/113",1409],
 [61,"Sableye",281212,"Sableye [Tight Jaw]",88856,"Sableye","61/113",1409],
 [62,"Croagunk",281213,"Croagunk [Poison Jab]",84481,"Croagunk","62/113",1409],
 [63,"Toxicroak",281214,"Toxicroak [Revenge | Poison Jab]",90011,"Toxicroak","63/113",1409],
 [64,"Woobat",281215,"Woobat [Dual Cut]",90628,"Woobat","64/113",1409],
 [65,"Swoobat",281216,"Swoobat [Energy Gift | Heart Stamp]",89727,"Swoobat","65/113",1409],
 [66,"Sigilyph",281217,"Sigilyph [Safeguard | Psychic]",89209,"Sigilyph","66/113",1409],
 [67,"Trubbish",281218,"Trubbish [Pound | Poison Gas]",90070,"Trubbish","67/113",1409],
 [68,"Garbodor",281219,"Garbodor [Garbotoxin | Sludge Toss]",85618,"Garbodor","68/113",1409],
 [69,"Gothita",281220,"Gothita [Hypnotic Gaze | Double Slap]",85849,"Gothita (69)","69/113",1409],
 [70,"Gothita",281221,"Gothita [Trip Over]",85850,"Gothita (70)","70/113",1409],
 [71,"Gothorita",281222,"Gothorita [Double Slap | Psybeam]",85859,"Gothorita","71/113",1409],
 [72,"Gothitelle",281223,"Gothitelle [Magic Room | Madkinesis]",85854,"Gothitelle","72/113",1409],
 [73,"Solosis",281224,"Solosis [Rollout]",89423,"Solosis (73)","73/113",1409],
 [74,"Solosis",281225,"Solosis [Nap | Ram]",89424,"Solosis (74)","74/113",1409],
 [75,"Duosion",281226,"Duosion [Rollout]",85019,"Duosion","75/113",1409],
 [76,"Reuniclus",281227,"Reuniclus [Future Sight | Net Force]",88724,"Reuniclus","76/113",1409],
 [77,"Chandelure-EX",281228,"Chandelure EX [Cursed Drop | Eerie Glow]",84168,"Chandelure EX","77/113",1409],
 [78,"Meloetta",281229,"Meloetta [Psychic | Echoed Voice]",87302,"Meloetta (78)","78/113",1409],
 [79,"Riolu",281230,"Riolu [Punch | Quick Attack]",88763,"Riolu","79/113",1409],
 [80,"Lucario",281231,"Lucario [Reflexive Retaliation | Aura Sphere]",86886,"Lucario","80/113",1409],
 [81,"Gallade",281232,"Gallade [Nerve Shot | Pandemonium Blade]",85607,"Gallade","81/113",1409],
 [82,"Excadrill-EX",281233,"Excadrill EX [Dig Out | Break Ground]",85340,"Excadrill EX","82/113",1409],
 [83,"Stunfisk",281234,"Stunfisk [Muddy Water | Rumble]",89582,"Stunfisk","83/113",1409],
 [84,"Terrakion",281235,"Terrakion [Retaliate | Land Crush]",89890,"Terrakion","84/113",1409],
 [85,"Landorus",281236,"Landorus [Abundant Harvest | Gaia Hammer]",86593,"Landorus","85/113",1409],
 [86,"Meloetta",281237,"Meloetta [Magical Dance | Shooting Star Pirouette]",87303,"Meloetta (86)","86/113",1409],
 [87,"Spiritomb",281238,"Spiritomb [Sealing Scream | Hexed Mirror]",89468,"Spiritomb","87/113",1409],
 [88,"Darkrai-EX",281239,"Darkrai EX [Dark Cloak | Night Spear]",84708,"Darkrai EX","88/113",1409],
 [89,"Zorua",281240,"Zorua [Ascension | Scratch]",90763,"Zorua","89/113",1409],
 [90,"Zoroark",281241,"Zoroark [Brutal Bash | Dark Rush]",90755,"Zoroark","90/113",1409],
 [91,"Cobalion",281242,"Cobalion [Energy Press | Iron Breaker]",84380,"Cobalion","91/113",1409],
 [92,"Altaria",281243,"Altaria [Speed Dive | Cleave]",83522,"Altaria","92/113",1409],
 [93,"Rayquaza",281244,"Rayquaza [Dragon Pulse | Shred]",88632,"Rayquaza","93/113",1409],
 [94,"Gible",281245,"Gible [Tackle | Gnaw]",85704,"Gible","94/113",1409],
 [95,"Gabite",281246,"Gabite [Tackle | Shred]",85602,"Gabite","95/113",1409],
 [96,"Garchomp",281247,"Garchomp [Mach Cut | Dragonblade]",85627,"Garchomp","96/113",1409],
 [97,"Deino",281248,"Deino [Deep Growl | Power Breath]",84733,"Deino","97/113",1409],
 [98,"Zweilous",281249,"Zweilous [Crunch | Dragon Claw]",90783,"Zweilous","98/113",1409],
 [99,"Hydreigon",281250,"Hydreigon [Dark Trance | Dragonblast]",86243,"Hydreigon","99/113",1409],
 [100,"Black Kyurem-EX",281251,"Black Kyurem EX [Dragon Fang | Freeze Shock]",83856,"Black Kyurem EX","100/113",1409],
 [101,"White Kyurem-EX",281252,"White Kyurem EX [Dragon Stream | Ice Burn]",90591,"White Kyurem EX","101/113",1409],
 [102,"Lugia-EX",281253,"Lugia EX [Overflow | Plasma Gale]",86915,"Lugia EX (Team Plasma)","102/113",1409],
 [103,"Swablu",281254,"Swablu [Glare and Peck]",89663,"Swablu","103/113",1409],
 [104,"Minccino",281255,"Minccino [Call for Family | Tail Smack]",87478,"Minccino","104/113",1409],
 [105,"Cinccino",281256,"Cinccino [Smooth Coat | Echoed Voice]",84320,"Cinccino","105/113",1409],
 [106,"Druddigon",281257,"Druddigon [Rough Skin | Clutch]",84981,"Druddigon","106/113",1409],
 [107,"Bouffalant",281258,"Bouffalant [Revenge | Head Charge]",83945,"Bouffalant","107/113",1409],
 [108,"Tornadus",281259,"Tornadus [Energy Wheel | Hurricane]",89976,"Tornadus","108/113",1409],
 [109,"Bianca",281260,"Bianca",83815,"Bianca","109/113",1409],
 [110,"Cedric Juniper",281261,"Cedric Juniper",84139,"Cedric Juniper","110/113",1409],
 [111,"Crushing Hammer",281262,"Crushing Hammer",84506,"Crushing Hammer","111/113",1409],
 [112,"Energy Switch",281263,"Energy Switch",85263,"Energy Switch","112/113",1409],
 [113,"Double Colorless Energy",281264,"Double Colorless Energy",84885,"Double Colorless Energy","113/113",1409],
 [114,"Reshiram",281265,"Reshiram [Outrage | Blue Flare]",88711,"Reshiram (114 Full Art Secret Rare)","114/113",1409],
 [115,"Zekrom",281266,"Zekrom [Outrage | Bolt Strike]",90739,"Zekrom (115 Full Art Secret Rare)","115/113",1409],
 ["RC1","Snivy",281150,"Snivy [Growth | Razor Leaf]",89382,"Snivy","RC1/RC25",1465],
 ["RC2","Servine",281129,"Servine [Leaf Blade | Vine Whip]",89080,"Servine","RC2/RC25",1465],
 ["RC3","Serperior",281151,"Serperior [Royal Garden | Solar Beam]",89075,"Serperior","RC3/RC25",1465],
 ["RC4","Growlithe",281146,"Growlithe [Rest | Lunge]",85963,"Growlithe","RC4/RC25",1465],
 ["RC5","Torchic",281145,"Torchic [Peck | Live Coal | BW]",89964,"Torchic","RC5/RC25",1465],
 ["RC6","Piplup",281141,"Piplup [Charm | Peck]",88154,"Piplup","RC6/RC25",1465],
 ["RC7","Pikachu",281142,"Pikachu [Thundershock | Tail Whap]",88105,"Pikachu","RC7/RC25",1465],
 ["RC8","Ralts",281143,"Ralts [Hypnotic Gaze | Pound]",88567,"Ralts","RC8/RC25",1465],
 ["RC9","Kirlia",281144,"Kirlia [Tiptoe Step | Double Slap]",86472,"Kirlia","RC9/RC25",1465],
 ["RC10","Gardevoir",281135,"Gardevoir [Psybeam | Eternal Radiance]",85639,"Gardevoir","RC10/RC25",1465],
 ["RC11","Meloetta-EX",281134,"Meloetta EX [Brilliant Voice | Round]",87304,"Meloetta EX","RC11/RC25",1465],
 ["RC12","Stunfisk",281136,"Stunfisk [Attract | Mud-Slap]",89583,"Stunfisk","RC12/RC25",1465],
 ["RC13","Purrloin",281137,"Purrloin [Captivate]",88462,"Purrloin","RC13/RC25",1465],
 ["RC14","Eevee",281138,"Eevee [Surprise Attack]",85094,"Eevee","RC14/RC25",1465],
 ["RC15","Teddiursa",281133,"Teddiursa [Honey Snack | Scratch]",89862,"Teddiursa","RC15/RC25",1465],
 ["RC16","Ursaring",281132,"Ursaring [Picnic Weather | Fury Swipes]",90257,"Ursaring","RC16/RC25",1465],
 ["RC17","Audino",281140,"Audino [Relaxed Roll]",83665,"Audino","RC17/RC25",1465],
 ["RC18","Minccino",281128,"Minccino [Tail Slap]",87479,"Minccino","RC18/RC25",1465],
 ["RC19","Cinccino",281127,"Cinccino [Smooth Coat | Echoed Voice]",84321,"Cinccino","RC19/RC25",1465],
 ["RC20","Elesa",281130,"Elesa",85174,"Elesa","RC20/RC25",1465],
 ["RC21","Shaymin-EX",281131,"Shaymin EX [Synthesis | Revenge Blast]",89113,"Shaymin EX (Full Art)","RC21/RC25",1465],
 ["RC22","Reshiram",281139,"Reshiram [Outrage | Blue Flare]",88712,"Reshiram (Full Art)","RC22/RC25",1465],
 ["RC23","Emolga",281147,"Emolga [Call for Family | Static Shock]",85194,"Emolga (Full Art)","RC23/RC25",1465],
 ["RC24","Mew-EX",281148,"Mew EX [Versatile | Replace]",87413,"Mew EX (Full Art)","RC24/RC25",1465],
 ["RC25","Meloetta-EX",281149,"Meloetta EX [Brilliant Voice | Round]",87305,"Meloetta EX (Full Art)","RC25/RC25",1465]
];
const extras={"15":[["normal","",[],1840,177165,"Virizion - 15/113","015/113","Normal","",0,""]],"17":[["normal","",["build-a-bear"],2374,155083,"Charmander - 17/113 (Build-A-Bear Workshop Exclusive)","017/113","Normal","",886890,"Charmander [Draw In | Flare]"]],"19":[["holo","cosmos",[],2374,226672,"Charizard - 19/113 (Cosmos Holo)","019/113","Holofoil","",0,""]],"23":[["normal","",[],1840,123627,"Victini - 23/113 (BW Legendary Treasures)","023/113","Normal","",0,""]],"27":[["normal","",[],1840,179850,"Emboar - 27/113 (Legendary Treasures)","027/113","Normal","",0,""]],"43":[["normal","",[],1840,135039,"Kyurem 43/113 (BW Legendary Treasures)","043/113","Normal","",0,""]],"46":[["normal","",[],1840,123624,"Zapdos - 46/113 (BW Legendary Treasures)","046/113","Normal","",0,""]],"50":[["normal","",[],1840,135040,"Thundurus - 50/113 (BW Legendary Treasures)","050/113","Normal","",0,""]],"90":[["holo","cosmos",[],2289,177866,"Zoroark - 90/113 (Cosmos Holo)","090/113","Holofoil","",0,""],["normal","",[],1840,213291,"Zoroark - 90/113","090/113","Normal","",0,""]],"97":[["holo","crosshatch",["play-pokemon"],1539,212984,"Deino - 97/113 (Pokemon League) [1st Place]","097/113","Reverse Holofoil","league-challenge-1st-place",449393,"Deino [Deep Growl | Power Breath]"],["holo","crosshatch",["play-pokemon"],1539,212985,"Deino - 97/113 (Pokemon League) [2nd Place]","097/113","Reverse Holofoil","league-challenge-2nd-place",449398,"Deino [Deep Growl | Power Breath]"],["holo","crosshatch",["play-pokemon"],1539,212986,"Deino - 97/113 (Pokemon League) [3rd Place]","097/113","Reverse Holofoil","league-challenge-3rd-place",449403,"Deino [Deep Growl | Power Breath]"],["holo","crosshatch",["play-pokemon"],1539,212987,"Deino - 97/113 (Pokemon League) [4th Place]","097/113","Reverse Holofoil","league-challenge-4th-place",449408,"Deino [Deep Growl | Power Breath]"]],"109":[["holo","mirror",["play-pokemon"],1539,126175,"Bianca - 109/113 (Pokemon League)","109/113","Reverse Holofoil","",371593,"Bianca"]]};
const via='verified Legendary Treasures printing via TCGCSV';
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

export function applyLegendaryTreasuresPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={legendaryTreasuresPrices:0,legendaryTreasuresReverses:0,legendaryTreasuresExtras:0,legendaryTreasuresExtrasUnpriced:0};
 const holos=new Set([8,12,15,16,19,22,23,24,27,28,29,32,39,43,44,45,46,50,51,52,53,54,66,68,72,77,78,80,82,84,85,88,90,91,93,96,99,100,101,102,105,108,114,115]);
 const noParallel=new Set([24,29,44,45,52,54,77,82,88,100,101,102,114,115]);
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed,baseGroup] of cards){
  const id='bw11-'+number;
  const card=snapshot.cards[id], old=previous?.cards?.[id];
  const radiant=baseGroup===1465;
  const exact=c=>(c?.setId==='bw11'||radiant&&['rc','bw11rc'].includes(c?.setId))&&keyName(c.name)===keyName(name)&&String(c.number).toUpperCase()===String(number);
  if(!exact(card))continue;
  const history=exact(old)&&old.printingQuotesVersion===271?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket)=>{
   const current=(marketId?cm(direct,now,marketId,1581,listing,suffix):null)||
     (product?tcg(feeds,now,group,product,title,printedNumber,bucket):null);
   if(current)return current;
   if(!marketId&&!product)return null;
   for(const source of [history,card.printingQuotesVersion===271?card.printingQuotes||[]:[]]){
    const matches=source.filter(row=>signature(row.printing)===signature(p)&&retain(row.quote,now,marketId,suffix,product,bucket));
    if(matches.length===1)return matches[0].quote;
   }
   return null;
  };
  const rows=[];
  const add=(printing,quote)=>{rows.push({printing,quote,reason:quote?null:'verified_printing_quote_unavailable'});return Boolean(quote);};
  const baseFinish=radiant||holos.has(number)?'holo':'normal';
  const bucket=baseFinish==='holo'?'Holofoil':'Normal';
  const quote=resolve(printing(baseFinish),cmId,cmTitle,'',baseGroup,tcgId,tcgTitle,printed,bucket);
  if(add(printing(baseFinish),quote))stats.legendaryTreasuresPrices++;
  if(!radiant&&!noParallel.has(number)&&add(printing('reverse'),resolve(printing('reverse'),cmId,cmTitle,'-holo',baseGroup,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.legendaryTreasuresReverses++;
  for(const [type,foil,stamp,group,product,title,printedNumber,finish,subtype,marketId,marketName] of extras[number]||[]){
   const variant=printing(type,foil,stamp,subtype);
   if(add(variant,resolve(variant,marketId,marketName,'',group,product,title,printedNumber,finish)))stats.legendaryTreasuresExtras++;
   else stats.legendaryTreasuresExtrasUnpriced++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:271,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
