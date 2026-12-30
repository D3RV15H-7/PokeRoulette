import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// Pokémon checklist: https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/BW7_CardList_EN.pdf
// UK Furious Fists blisters: https://totalcards.net/products/pokemon-furious-fists-2-pack-blister-serperior-emboar-and-samurott
// https://totalcards.net/collections/pokemon-furious-fists/products/pokemon-furious-fists-2-pack-blister-scizor-dusknoir-and-electivire
// UK League events: https://suttoncoldfieldpokeclub.weebly.com/froakie-league-challenge-2014.html
// https://suttoncoldfieldpokeclub.weebly.com/xerneas-league-challenge-2014.html
// Retain only quotes from the exact numbered product and finish; no booster substitution for Battle Arena Sheen.
const cards = [
 [1,"Oddish",280588,"Oddish [Absorb | Acid]",87846,"Oddish","1/149"],
 [2,"Gloom",280589,"Gloom [Foul Odor | Poison Powder]",85787,"Gloom","2/149"],
 [3,"Vileplume",280590,"Vileplume [Allergy Panic | Pollen Spray]",90382,"Vileplume","3/149"],
 [4,"Bellossom",280591,"Bellossom [Grass Knot | Petal Dance]",83802,"Bellossom","4/149"],
 [5,"Tangela",280592,"Tangela [Nap | Vine Whip]",89749,"Tangela","5/149"],
 [6,"Tangrowth",280593,"Tangrowth [Hundred Furious Lashes | Mega Drain]",89755,"Tangrowth","6/149"],
 [7,"Scyther",280594,"Scyther [Slash | Sharp Scythe | BCR]",89006,"Scyther","7/149"],
 [8,"Heracross",280595,"Heracross [Horn Attack | Giga Horn]",86066,"Heracross","8/149"],
 [9,"Celebi-EX",280596,"Celebi EX [Time Recall | Wind Whisk]",84152,"Celebi EX","9/149"],
 [10,"Shaymin",280597,"Shaymin [Call for Family | Leaf Drain]",89110,"Shaymin","10/149"],
 [11,"Snivy",280598,"Snivy [Vine Whip | Cut]",89380,"Snivy","11/149"],
 [12,"Servine",280599,"Servine [Vine Whip | Double Slash]",89078,"Servine","12/149"],
 [13,"Serperior",280600,"Serperior [Double Slash | Mega Drain]",89073,"Serperior","13/149"],
 [14,"Cottonee",280601,"Cottonee [Ram]",84447,"Cottonee","14/149"],
 [15,"Whimsicott",280602,"Whimsicott [Fluffy Tag | Stun Spore]",90569,"Whimsicott","15/149"],
 [16,"Petilil",280603,"Petilil [Sleep Powder]",87993,"Petilil","16/149"],
 [17,"Lilligant",280604,"Lilligant [Return | Magical Leaf]",86796,"Lilligant","17/149"],
 [18,"Charmander",280605,"Charmander [Draw In | Flare]",84218,"Charmander","18/149"],
 [19,"Charmeleon",280606,"Charmeleon [Flare | Raging Claws]",84234,"Charmeleon","19/149"],
 [20,"Charizard",280607,"Charizard [Split Bomb | Scorching Fire]",84192,"Charizard","20/149"],
 [21,"Numel",280608,"Numel [Flamethrower]",87817,"Numel","21/149"],
 [22,"Camerupt",280609,"Camerupt [Fire Shard | Flamethrower]",84095,"Camerupt","22/149"],
 [23,"Victini",280610,"Victini [Collect | Relentless Flames]",90347,"Victini","23/149"],
 [24,"Tepig",280611,"Tepig [Flare | Rollout]",89884,"Tepig","24/149"],
 [25,"Pignite",280612,"Pignite [Rollout | Firebreathing]",88062,"Pignite","25/149"],
 [26,"Emboar",280613,"Emboar [Firebreathing | Fire Blast]",85185,"Emboar","26/149"],
 [27,"Darumaka",280614,"Darumaka [Reckless Charge]",84722,"Darumaka","27/149"],
 [28,"Darmanitan",280615,"Darmanitan [Continuous Tumble | Damage Counterpunch]",84716,"Darmanitan","28/149"],
 [29,"Squirtle",280616,"Squirtle [Shell Shield | Water Splash]",89497,"Squirtle","29/149"],
 [30,"Wartortle",280617,"Wartortle [Withdraw | Waterfall]",90492,"Wartortle","30/149"],
 [31,"Blastoise",280618,"Blastoise [Deluge | Hydro Pump]",83896,"Blastoise","31/149"],
 [32,"Psyduck",280619,"Psyduck [Dazzle Dance]",88441,"Psyduck (32)","32/149"],
 [33,"Psyduck",280620,"Psyduck [Firefighting]",88442,"Psyduck (33)","33/149"],
 [34,"Golduck",280621,"Golduck [Confuse Ray | Water Gun]",85818,"Golduck (34)","34/149"],
 [35,"Golduck",280622,"Golduck [Amnesia | Aquafall]",85819,"Golduck (35)","35/149"],
 [36,"Marill",280623,"Marill [Rollout | Water Gun]",87222,"Marill","36/149"],
 [37,"Azumarill",280624,"Azumarill [Deep Dive | Aqua Sonic]",83686,"Azumarill","37/149"],
 [38,"Delibird",280625,"Delibird [Present | Icy Wind]",84751,"Delibird","38/149"],
 [39,"Oshawott",280626,"Oshawott [Rain Splash | Seashell Attack]",87895,"Oshawott","39/149"],
 [40,"Dewott",280627,"Dewott [Rain Splash | Waterfall]",84795,"Dewott","40/149"],
 [41,"Samurott",280628,"Samurott [Waterfall | Destructive Whirlpool]",88910,"Samurott","41/149"],
 [42,"Ducklett",280629,"Ducklett [Rain Splash]",84994,"Ducklett","42/149"],
 [43,"Swanna",280630,"Swanna [Aerial Ace | Defog]",89687,"Swanna","43/149"],
 [44,"Frillish",280631,"Frillish [Wave Splash | BCR]",85565,"Frillish","44/149"],
 [45,"Jellicent",280632,"Jellicent [Stickiness | Eerie Light]",86307,"Jellicent","45/149"],
 [46,"Cryogonal",280633,"Cryogonal [Ice Edge]",84514,"Cryogonal","46/149"],
 [47,"Keldeo",280634,"Keldeo [Slicing Blade | Hydro Pump]",86433,"Keldeo (47)","47/149"],
 [48,"Keldeo",280635,"Keldeo [Rising Lunge | Hydro Kick]",86434,"Keldeo (48)","48/149"],
 [49,"Keldeo-EX",280636,"Keldeo EX [Rush In | Secret Sword]",86436,"Keldeo EX","49/149"],
 [50,"Pikachu",280637,"Pikachu [Pika Punch | Double Voltage]",88103,"Pikachu","50/149"],
 [51,"Voltorb",280638,"Voltorb [Static Shock]",90423,"Voltorb","51/149"],
 [52,"Electrode",280639,"Electrode [Static Shock | Electro Ball]",85161,"Electrode","52/149"],
 [53,"Electabuzz",280640,"Electabuzz [Low Kick | Magnetic Blast]",85118,"Electabuzz","53/149"],
 [54,"Electivire",280641,"Electivire [Electriwave | Shock Wave]",85124,"Electivire","54/149"],
 [55,"Chinchou",280642,"Chinchou [Electripult]",84311,"Chinchou","55/149"],
 [56,"Blitzle",280643,"Blitzle [Smash Kick]",83932,"Blitzle","56/149"],
 [57,"Zebstrika",280644,"Zebstrika [Flame Charge | Thunder]",90731,"Zebstrika","57/149"],
 [58,"Wobbuffet",280645,"Wobbuffet [Headbutt Bounce]",90623,"Wobbuffet","58/149"],
 [59,"Spoink",280646,"Spoink [Flail Around]",89479,"Spoink","59/149"],
 [60,"Grumpig",280647,"Grumpig [Psybeam | Extrasensory]",85972,"Grumpig","60/149"],
 [61,"Duskull",280648,"Duskull [Confuse Ray]",85055,"Duskull","61/149"],
 [62,"Dusclops",280649,"Dusclops [Astonish | Psyshot]",85031,"Dusclops","62/149"],
 [63,"Dusknoir",280650,"Dusknoir [Sinister Hand | Shadow Punch]",85040,"Dusknoir","63/149"],
 [64,"Croagunk",280651,"Croagunk [Paralyzing Jab]",84479,"Croagunk (64)","64/149"],
 [65,"Croagunk",280652,"Croagunk [Poison Jab]",84480,"Croagunk (65)","65/149"],
 [66,"Toxicroak",280653,"Toxicroak [Revenge | Poison Jab]",90010,"Toxicroak","66/149"],
 [67,"Cresselia-EX",280654,"Cresselia EX [Sparkling Particles | Psychic Protection]",84470,"Cresselia EX","67/149"],
 [68,"Munna",280655,"Munna [Long-Distance Hypnosis | Psyshot]",87644,"Munna","68/149"],
 [69,"Musharna",280656,"Musharna [Telekinesis | Dream Waltz]",87661,"Musharna","69/149"],
 [70,"Woobat",280657,"Woobat [Scout | Heart Stamp]",90627,"Woobat","70/149"],
 [71,"Swoobat",280658,"Swoobat [Jet Woofer | Acrobatics]",89726,"Swoobat","71/149"],
 [72,"Venipede",280659,"Venipede [Poison Point | Bug Bite]",90296,"Venipede","72/149"],
 [73,"Whirlipede",280660,"Whirlipede [Poison Point | Spinning Attack]",90572,"Whirlipede","73/149"],
 [74,"Scolipede",280661,"Scolipede [Poison Point | Venoshock]",88970,"Scolipede","74/149"],
 [75,"Gothita",280662,"Gothita [Pound | Psypunch]",85848,"Gothita","75/149"],
 [76,"Gothorita",280663,"Gothorita [Psypunch | Destructive Beam]",85858,"Gothorita","76/149"],
 [77,"Meloetta",280664,"Meloetta [Psychic | Echoed Voice]",87299,"Meloetta","77/149"],
 [78,"Sandshrew",280665,"Sandshrew [Rollout | Slash]",88927,"Sandshrew","78/149"],
 [79,"Sandslash",280666,"Sandslash [Sand-Attack | Earthquake]",88935,"Sandslash","79/149"],
 [80,"Gligar",280667,"Gligar [Tail Smack | Wicked Jab]",85769,"Gligar","80/149"],
 [81,"Gliscor",280668,"Gliscor [Poison Ring | Night Slash]",85775,"Gliscor","81/149"],
 [82,"Makuhita",280669,"Makuhita [Slap Push]",87134,"Makuhita","82/149"],
 [83,"Trapinch",280670,"Trapinch [Smithereen Smash | Bite]",90025,"Trapinch","83/149"],
 [84,"Dwebble",280671,"Dwebble [Flail]",85063,"Dwebble","84/149"],
 [85,"Crustle",280672,"Crustle [Sturdy | Stone Edge]",84510,"Crustle","85/149"],
 [86,"Mienfoo",280673,"Mienfoo [Steady Punch]",87438,"Mienfoo (86)","86/149"],
 [87,"Mienfoo",280674,"Mienfoo [Pound]",87439,"Mienfoo (87)","87/149"],
 [88,"Mienshao",280675,"Mienshao [Knock Off | Double Whip]",87442,"Mienshao","88/149"],
 [89,"Landorus-EX",280676,"Landorus EX [Hammerhead | Land's Judgment]",86595,"Landorus EX","89/149"],
 [90,"Purrloin",280677,"Purrloin [Captivate]",88459,"Purrloin","90/149"],
 [91,"Liepard",280678,"Liepard [Tail Trickery | Assist]",86727,"Liepard","91/149"],
 [92,"Vullaby",280679,"Vullaby [Gust | Razor Wing]",90431,"Vullaby","92/149"],
 [93,"Mandibuzz",280680,"Mandibuzz [Gust | Dual Cut]",87152,"Mandibuzz","93/149"],
 [94,"Scizor",280681,"Scizor [Steel Slash | Slashing Strike]",88965,"Scizor","94/149"],
 [95,"Skarmory",280682,"Skarmory [Claw | Drill Peck]",89244,"Skarmory (95)","95/149"],
 [96,"Skarmory",280683,"Skarmory [Metal Sound | Swift]",89245,"Skarmory (96)","96/149"],
 [97,"Klink",280684,"Klink [Reckless Charge]",86483,"Klink","97/149"],
 [98,"Vibrava",280685,"Vibrava [Quick Turn | Sand Pulse]",90339,"Vibrava","98/149"],
 [99,"Flygon",280686,"Flygon [Sand Slammer | Flying Beatdown]",85527,"Flygon","99/149"],
 [100,"Black Kyurem",280687,"Black Kyurem [Dual Claw | Flash Freeze]",83851,"Black Kyurem","100/149"],
 [101,"Black Kyurem-EX",280688,"Black Kyurem EX [Dragon Fang | Freeze Shock]",83853,"Black Kyurem EX","101/149"],
 [102,"White Kyurem",280689,"White Kyurem [Damage Rush | Cold Fire]",90586,"White Kyurem","102/149"],
 [103,"White Kyurem-EX",280690,"White Kyurem EX [Dragon Stream | Ice Burn]",90588,"White Kyurem EX","103/149"],
 [104,"Rattata",280691,"Rattata [Paralyzing Gaze]",88622,"Rattata","104/149"],
 [105,"Raticate",280692,"Raticate [Gnaw Through | Super Fang]",88607,"Raticate","105/149"],
 [106,"Meowth",280693,"Meowth [Fake Out | BCR]",87328,"Meowth","106/149"],
 [107,"Farfetch’d",280694,"Farfetch'd [Hard Swing]",85389,"Farfetch'd","107/149"],
 [108,"Ditto",280695,"Ditto [Transform | BCR]",84845,"Ditto","108/149"],
 [109,"Snorlax",280696,"Snorlax [Double Lariat | Rollout]",89393,"Snorlax","109/149"],
 [110,"Togepi",280697,"Togepi [Attract Smack]",89936,"Togepi","110/149"],
 [111,"Dunsparce",280698,"Dunsparce [Double Draw | Dig]",85014,"Dunsparce","111/149"],
 [112,"Taillow",280699,"Taillow [Peck]",89736,"Taillow","112/149"],
 [113,"Skitty",280700,"Skitty [Tackle | Double Slap]",89269,"Skitty","113/149"],
 [114,"Delcatty",280701,"Delcatty [Gather Energy | Double Slap]",84742,"Delcatty","114/149"],
 [115,"Spinda",280702,"Spinda [Whimsy Tackle]",89464,"Spinda","115/149"],
 [116,"Buneary",280703,"Buneary [Pound | Smash Kick]",84045,"Buneary","116/149"],
 [117,"Lopunny",280704,"Lopunny [Healing Melody | Kick Away]",86828,"Lopunny","117/149"],
 [118,"Patrat",280705,"Patrat [Patrol]",87964,"Patrat","118/149"],
 [119,"Watchog",280706,"Watchog [Hypnoblast | Psych Up]",90497,"Watchog","119/149"],
 [120,"Lillipup",280707,"Lillipup [Roar | Bite]",86800,"Lillipup","120/149"],
 [121,"Herdier",280708,"Herdier [Bite | Take Down]",86071,"Herdier","121/149"],
 [122,"Stoutland",280709,"Stoutland [Sentinel | Wild Tackle]",89572,"Stoutland","122/149"],
 [123,"Pidove",280710,"Pidove [Razor Wind]",88059,"Pidove","123/149"],
 [124,"Tranquill",280711,"Tranquill [Air Slash]",90016,"Tranquill","124/149"],
 [125,"Unfezant",280712,"Unfezant [Wing Flick | Air Slash]",90161,"Unfezant","125/149"],
 [126,"Audino",280713,"Audino [Busybody | Hip Bump]",83664,"Audino","126/149"],
 [127,"Aspertia City Gym",280714,"Aspertia City Gym",83658,"Aspertia City Gym","127/149"],
 [128,"Energy Search",280715,"Energy Search",85250,"Energy Search","128/149"],
 [129,"Great Ball",280716,"Great Ball",85900,"Great Ball","129/149"],
 [130,"Hugh",280717,"Hugh",86235,"Hugh","130/149"],
 [131,"Poké Ball",280718,"Poké Ball",88193,"Poke Ball","131/149"],
 [132,"Potion",280719,"Potion",88348,"Potion","132/149"],
 [133,"Rocky Helmet",280720,"Rocky Helmet",88803,"Rocky Helmet","133/149"],
 [134,"Skyla",280721,"Skyla",89286,"Skyla","134/149"],
 [135,"Switch",280722,"Switch",89722,"Switch","135/149"],
 [136,"Town Map",280723,"Town Map",90005,"Town Map","136/149"],
 [137,"Computer Search",280724,"Computer Search",84416,"Computer Search","137/149"],
 [138,"Crystal Edge",280725,"Crystal Edge",84517,"Crystal Edge","138/149"],
 [139,"Crystal Wall",280726,"Crystal Wall",84522,"Crystal Wall","139/149"],
 [140,"Gold Potion",280727,"Gold Potion",85800,"Gold Potion","140/149"],
 [141,"Celebi-EX",280728,"Celebi EX [Time Recall | Wind Whisk]",84153,"Celebi EX (141 Full Art)","141/149"],
 [142,"Keldeo-EX",280729,"Keldeo EX [Rush In | Secret Sword]",86439,"Keldeo EX (142 Full Art)","142/149"],
 [143,"Cresselia-EX",280730,"Cresselia EX [Sparkling Particles | Psychic Protection]",84471,"Cresselia EX (143 Full Art)","143/149"],
 [144,"Landorus-EX",280731,"Landorus EX [Hammerhead | Land's Judgment]",86596,"Landorus EX (144 Full Art)","144/149"],
 [145,"Black Kyurem-EX",280732,"Black Kyurem EX [Dragon Fang | Freeze Shock]",83857,"Black Kyurem EX (145 Full Art)","145/149"],
 [146,"White Kyurem-EX",280733,"White Kyurem EX [Dragon Stream | Ice Burn]",90592,"White Kyurem EX (146 Full Art)","146/149"],
 [147,"Bianca",280734,"Bianca",83816,"Bianca (147 Full Art)","147/149"],
 [148,"Cheren",280735,"Cheren",84250,"Cheren (148 Full Art)","148/149"],
 [149,"Skyla",280736,"Skyla",89287,"Skyla (149 Full Art)","149/149"],
 [150,"Golurk",280737,"Golurk [Devolution Punch | Ghost Hammer]",85837,"Golurk","150/149"],
 [151,"Terrakion",280738,"Terrakion [Retaliate | Land Crush]",89888,"Terrakion","151/149"],
 [152,"Altaria",280739,"Altaria [Fight Song | Glide]",83521,"Altaria","152/149"],
 [153,"Rocky Helmet",280740,"Rocky Helmet",88804,"Rocky Helmet (Secret)","153/149"]
];
const extras={"3":[["normal","",[],1840,188910,"Vileplume - 3/149 (BW Boundaries Crossed)","003/149","Normal","",0,""]],"13":[["holo","cosmos",[],2289,227087,"Serperior - 13/149 (Cosmos Holo)","013/149","Holofoil","",0,""]],"20":[["holo","cosmos",[],2289,220119,"Charizard - 20/149 (Cosmos Holo)","020/149","Holofoil","",0,""]],"26":[["holo","cosmos",[],2289,227085,"Emboar - 26/149 (Cosmos Holo)","026/149","Holofoil","",0,""]],"31":[["normal","",[],1840,123456,"Blastoise - 31/149 (Non-Holo)","031/149","Normal","",0,""]],"38":[["holo","crosshatch",["play-pokemon"],1539,166530,"Delibird - 38/149 (Pokemon League) [1st Place]","038/149","Reverse Holofoil","league-challenge-1st-place",449413,"Delibird [Present | Icy Wind]"],["holo","crosshatch",["play-pokemon"],1539,166531,"Delibird - 38/149 (Pokemon League) [2nd Place]","038/149","Reverse Holofoil","league-challenge-2nd-place",449418,"Delibird [Present | Icy Wind]"],["holo","crosshatch",["play-pokemon"],1539,166532,"Delibird - 38/149 (Pokemon League) [3rd Place]","038/149","Reverse Holofoil","league-challenge-3rd-place",449423,"Delibird [Present | Icy Wind]"],["holo","crosshatch",["play-pokemon"],1539,166533,"Delibird - 38/149 (Pokemon League) [4th Place]","038/149","Reverse Holofoil","league-challenge-4th-place",449428,"Delibird [Present | Icy Wind]"]],"41":[["holo","cosmos",[],2289,227086,"Samurott - 41/149 (Cosmos Holo)","041/149","Holofoil","",0,""],["normal","",[],1840,123458,"Samurott - 41/149 (BW Boundaries Crossed)","041/149","Normal","",0,""]],"49":[["holo","sheen",[],0,0,"","","","",0,""]],"54":[["holo","cosmos",[],2289,221300,"Electivire - 54/149 (Cosmos Holo)","054/149","Holofoil","",0,""],["normal","",[],1840,123457,"Electivire - 54/149 (BW Boundaries Crossed)","054/149","Normal","",0,""]],"63":[["holo","cosmos",[],2289,165633,"Dusknoir - 63/149 (Cosmos Holo)","063/149","Holofoil","",0,""]],"77":[["normal","",[],1840,245729,"Meloetta - 77/149 (Boundaries Crossed)","077/149","Normal","",0,""]],"94":[["holo","cosmos",[],2289,227093,"Scizor - 94/149 (Cosmos Holo)","094/149","Holofoil","",0,""]],"100":[["holo","cracked-ice",[],1840,123459,"Black Kyurem - 100/149 (BW Boundaries Crossed)","100/149","Holofoil","",0,""]],"101":[["holo","sheen",[],0,0,"","","","",0,""]],"102":[["holo","cracked-ice",[],1840,123460,"White Kyurem - 102/149 (BW Boundaries Crossed)","102/149","Holofoil","",0,""]],"103":[["holo","sheen",[],0,0,"","","","",0,""]],"134":[["holo","mirror",["play-pokemon"],1539,126200,"Skyla - 134/149 (Pokemon League)","134/149","Reverse Holofoil","",371591,"Skyla"]]};
const via='verified Boundaries Crossed printing via TCGCSV';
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
 .replace(/[’‘]/g,"'").replace(/[-–](?=EX\b)/ig,' ').replace(/\bblend energy (?:grpd|gfpd|grass fire psychic darkness)\b/,'blend energy grpd')
 .replace(/\bblend energy (?:wlfm|water lightning fighting metal)\b/,'blend energy wlfm').replace(/\s*lv\.?x$/,'').replace(/\s*\(shiny\)$/,'').replace(/\s+/g,' ').trim();

export function applyBoundariesCrossedPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={boundariesCrossedPrices:0,boundariesCrossedReverses:0,boundariesCrossedExtras:0,boundariesCrossedExtrasUnpriced:0};
 const holos=new Set([3,6,9,13,20,26,31,41,47,49,54,57,63,67,74,77,81,85,89,91,94,99,101,103,108,122,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153]);
 const noParallel=new Set([9,49,67,89,101,103,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153]);
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed] of cards){
  const id='bw7-'+number;
  const card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='bw7'&&keyName(c.name)===keyName(name)&&String(c.number)===String(number);
  if(!exact(card))continue;
  const history=exact(old)&&old.printingQuotesVersion===267?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket)=>{
   const current=(marketId?cm(direct,now,marketId,1577,listing,suffix):null)||
     (product?tcg(feeds,now,group,product,title,printedNumber,bucket):null);
   if(current)return current;
   if(!marketId&&!product)return null;
   for(const source of [history,card.printingQuotesVersion===267?card.printingQuotes||[]:[]]){
    const matches=source.filter(row=>signature(row.printing)===signature(p)&&retain(row.quote,now,marketId,suffix,product,bucket));
    if(matches.length===1)return matches[0].quote;
   }
   return null;
  };
  const rows=[];
  const add=(printing,quote)=>{rows.push({printing,quote,reason:quote?null:'verified_printing_quote_unavailable'});return Boolean(quote);};
  const baseFinish=holos.has(number)?'holo':'normal';
  const bucket=baseFinish==='holo'?'Holofoil':'Normal';
  const quote=resolve(printing(baseFinish),cmId,cmTitle,'',1408,tcgId,tcgTitle,printed,bucket);
  if(add(printing(baseFinish),quote))stats.boundariesCrossedPrices++;
  if(!noParallel.has(number)&&add(printing('reverse'),resolve(printing('reverse'),cmId,cmTitle,'-holo',1408,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.boundariesCrossedReverses++;
  for(const [type,foil,stamp,group,product,title,printedNumber,finish,subtype,marketId,marketName] of extras[number]||[]){
   const variant=printing(type,foil,stamp,subtype);
   if(add(variant,resolve(variant,marketId,marketName,'',group,product,title,printedNumber,finish)))stats.boundariesCrossedExtras++;
   else stats.boundariesCrossedExtrasUnpriced++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:267,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
