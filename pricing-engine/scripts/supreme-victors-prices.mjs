import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// Official checklist: #1–140 have ordinary Reverses. #141–147 and SH7–SH9
// have one foil each; #148–150 are separately numbered secret bird Holos.
// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/PL3_Cardlist_Lo.pdf
// UK prerelease (Fan Boy Three, Manchester) and announced Milotic giveaway:
// https://www.smogon.com/forums/threads/tpci-announces-pokemon-leagues-to-have-prize-support-for-video-game-players.60674/page-3
// https://www.pokebeach.com/2009/07/worlds-2009-website-up
// League distribution (Arcanine scan from Plymouth); UK City/State/Nationals:
// https://www.pokebeach.com/2009/11/pokemon-league-cyrus-season-promos-dialga-g-arcanine
// https://chimeraccg.blogspot.com/2009/
// https://ptcgarchive.com/2010-state-championships/
// https://ptcgarchive.com/2010-uk-nationals/
const cards = [
 ["1","Absol G",278692,"Absol [G] Lv.59 [Feint Attack | Doom News]",83457,"Absol G","1"],
 ["2","Blaziken FB",278693,"Blaziken [FB] Lv.50 [Luring Flame | Vapor Kick]",83914,"Blaziken FB","2"],
 ["3","Drifblim FB",278694,"Drifblim [FB] Lv.50 [Pump Up | Shadow Ball]",84952,"Drifblim FB","3"],
 ["4","Electivire FB",278695,"Electivire [FB] Lv.50 [Dump and Draw | Electric Current]",85125,"Electivire FB","4"],
 ["5","Garchomp",278696,"Garchomp Lv.71 [Dragon Intimidation | Guard Claw | Speed Impact]",85623,"Garchomp","5"],
 ["6","Magmortar",278697,"Magmortar Lv.54 [Evolutionary Flame | Fire Arrow | Flame Ball]",87058,"Magmortar","6"],
 ["7","Metagross",278698,"Metagross Lv.68 [Gravitation | Geo Impact]",87339,"Metagross","7"],
 ["8","Rayquaza C",278699,"Rayquaza [C] Lv.73 [Trash Burst | Twister]",88639,"Rayquaza C","8"],
 ["9","Regigigas FB",278700,"Regigigas [FB] Lv.50 [Drain Punch | Rainbow Lariat]",88668,"Regigigas FB","9"],
 ["10","Rhyperior",278701,"Rhyperior Lv.66 [Raging Drill | Deep Scrap]",88746,"Rhyperior","10"],
 ["11","Staraptor FB",278702,"Staraptor [FB] Lv.50 [Quick Attack | Whirlwind]",89511,"Staraptor FB","11"],
 ["12","Swampert",278703,"Swampert Lv.60 [Root Protector | Drag Off | Push Over]",89681,"Swampert","12"],
 ["13","Venusaur",278704,"Venusaur Lv.55 [Green Aroma | Desperate Pollen | Special Reaction]",90321,"Venusaur","13"],
 ["14","Yanmega",278705,"Yanmega Lv.53 [Speed Boost | Wind Return | Speed Dive]",90692,"Yanmega","14"],
 ["15","Arcanine G",278706,"Arcanine [G] Lv.60 [Extreme Speed | Overrun]",83591,"Arcanine G","15"],
 ["16","Articuno",278707,"Articuno Lv.41 [Sharp Beak | Ice Beam]",83650,"Articuno (16)","16"],
 ["17","Butterfree FB",278708,"Butterfree [FB] Lv.50 [Compound Eyes | Select Powder]",84068,"Butterfree FB","17"],
 ["18","Camerupt",278709,"Camerupt Lv.49 [Moving Fire | Volcanic Crush]",84094,"Camerupt","18"],
 ["19","Camerupt G",278710,"Camerupt [G] Lv.57 [Searing Flame | Earth Power]",84097,"Camerupt G","19"],
 ["20","Charizard G",278711,"Charizard [G] Lv.65 [Flame Jet | Heat Blast]",84200,"Charizard G","20"],
 ["21","Chimecho",278712,"Chimecho Lv.30 [Heal Bell | Super Psywave]",84296,"Chimecho","21"],
 ["22","Claydol",278713,"Claydol Lv.51 [Antique Magic | Synchro Attack]",84338,"Claydol","22"],
 ["23","Crawdaunt G",278714,"Crawdaunt [G] Lv.61 [Smash Turn | Hyper Beam]",84466,"Crawdaunt G","23"],
 ["24","Dewgong",278715,"Dewgong Lv.40 [Thick Fat | Ice Shard | Aurora Beam]",84791,"Dewgong","24"],
 ["25","Dodrio",278716,"Dodrio Lv.32 [Echo Draw | Drill Peck]",84853,"Dodrio","25"],
 ["26","Dusknoir FB",278717,"Dusknoir [FB] Lv.50 [Ghost Hand | Cursed Wrath]",85042,"Dusknoir FB","26"],
 ["27","Empoleon FB",278718,"Empoleon [FB] Lv.50 [Rushing Water | Escort]",85205,"Empoleon FB","27"],
 ["28","Exploud",278719,"Exploud Lv.60 [Erasing Sound | Knock Back | Hyper Beam]",85373,"Exploud","28"],
 ["29","Honchkrow",278720,"Honchkrow Lv.46 [Darkness Restore | Riot]",86160,"Honchkrow","29"],
 ["30","Lickilicky C",278721,"Lickilicky [C] Lv.57 [Licking-Licking Heal | Return]",86715,"Lickilicky C","30"],
 ["31","Lucario C",278722,"Lucario [C] Lv.60 [Metal Claw | Mid-air Strike]",86887,"Lucario C","31"],
 ["32","Lunatone",278723,"Lunatone Lv.38 [Marvel Eyes | Gravity Wave]",86927,"Lunatone","32"],
 ["33","Mawile",278724,"Mawile Lv.41 [Turnaround Standby | Swallow | Bite]",87262,"Mawile","33"],
 ["34","Medicham",278725,"Medicham Lv.48 [Channeling | Chakra Points]",87276,"Medicham","34"],
 ["35","Milotic C",278726,"Milotic [C] Lv.58 [Aqua Tail | Wrap]",87459,"Milotic C","35"],
 ["36","Moltres",278727,"Moltres Lv.42 [Wing Attack | Sky Attack]",87562,"Moltres (36)","36"],
 ["37","Mr. Mime",278728,"Mr. Mime Lv.40 [Focus Wall | Desperate Slap]",87593,"Mr. Mime","37"],
 ["38","Parasect",278729,"Parasect Lv.33 [Nutritional Support | Hibernation Spore]",87959,"Parasect","38"],
 ["39","Primeape",278730,"Primeape Lv.45 [Top Drop | Brick Break]",88364,"Primeape","39"],
 ["40","Roserade C",278731,"Roserade [C] Lv.58 [Natural Cure | Magical Leaf]",88833,"Roserade C","40"],
 ["41","Sableye G",278732,"Sableye [G] Lv.58 [Scratch | Astonish]",88859,"Sableye G","41"],
 ["42","Sandslash",278733,"Sandslash Lv.32 [Dig Down | Needle]",88933,"Sandslash","42"],
 ["43","Seaking",278734,"Seaking Lv.43 [Horn Pierce | Endure]",89028,"Seaking","43"],
 ["44","Shedinja",278735,"Shedinja Lv.40 [Marvel Shell | Spike Wound]",89120,"Shedinja","44"],
 ["45","Solrock",278736,"Solrock Lv.41 [Sunshine Fate | Luna Turn]",89429,"Solrock","45"],
 ["46","Spinda",278737,"Spinda Lv.27 [Synchro Removal | Pulled Punch]",89463,"Spinda","46"],
 ["47","Wailord",278738,"Wailord Lv.41 [Rest | Giant Wave]",90460,"Wailord","47"],
 ["48","Zapdos",278739,"Zapdos Lv.40 [Drill Peck | Lightning Wind]",90718,"Zapdos (48)","48"],
 ["49","Altaria C",278740,"Altaria [C] Lv.59 [Sing | Sonic Wing]",83523,"Altaria C","49"],
 ["50","Arcanine",278741,"Arcanine Lv.32 [Overrun | Combustion]",83587,"Arcanine","50"],
 ["51","Bibarel",278742,"Bibarel Lv.20 [Rolling Tackle | Tail Rap]",83819,"Bibarel","51"],
 ["52","Breloom",278743,"Breloom Lv.37 [Hover Hit | Crash Bomber]",83958,"Breloom","52"],
 ["53","Carnivine",278744,"Carnivine Lv.34 [Vine Whip | Swallow]",84103,"Carnivine","53"],
 ["54","Chatot G",278745,"Chatot [G] Lv.49 [Disrupting Spy | Search and Escape]",84245,"Chatot G","54"],
 ["55","Cherrim",278746,"Cherrim Lv.29 [Ram | Petal Dance]",84254,"Cherrim","55"],
 ["56","Dragonite FB",278747,"Dragonite [FB] Lv.50 [Mach Blow | Giant Tail]",84920,"Dragonite FB","56"],
 ["57","Drifblim",278748,"Drifblim Lv.33 [Ram | Gust]",84947,"Drifblim","57"],
 ["58","Floatzel",278749,"Floatzel Lv.27 [Razor Fin | Jet Screw]",85514,"Floatzel","58"],
 ["59","Gabite",278750,"Gabite Lv.36 [Healing Scale | Sand Tomb]",85599,"Gabite","59"],
 ["60","Garchomp C",278751,"Garchomp [C] Lv.62 [Claw Swipe | Earthquake]",85628,"Garchomp C","60"],
 ["61","Hippopotas",278752,"Hippopotas Lv.29 [Double Headbutt | Mud Shot]",86081,"Hippopotas","61"],
 ["62","Ivysaur",278753,"Ivysaur Lv.26 [Evolutionary Pollen | Cut]",86303,"Ivysaur","62"],
 ["63","Lopunny",278754,"Lopunny Lv.34 [Ice Beam | Rear Kick]",86826,"Lopunny","63"],
 ["64","Loudred",278755,"Loudred Lv.35 [Smash Kick | Stomp Off]",86844,"Loudred","64"],
 ["65","Magmar",278756,"Magmar Lv.28 [Smokescreen | Fireworks]",87049,"Magmar","65"],
 ["66","Manectric G",278757,"Manectric [G] Lv.58 [Energy Absorption | Thunder Fang]",87168,"Manectric G","66"],
 ["67","Marshtomp",278758,"Marshtomp Lv.21 [Plunge | Mud Shot]",87240,"Marshtomp","67"],
 ["68","Masquerain",278759,"Masquerain Lv.36 [Intimidating Pattern | Skim Attack]",87249,"Masquerain","68"],
 ["69","Metang",278760,"Metang Lv.28 [Metallic Lift | Psychic]",87380,"Metang","69"],
 ["70","Milotic",278761,"Milotic Lv.49 [Cleansing Ring | Scale Blow]",87455,"Milotic","70"],
 ["71","Minun",278762,"Minun Lv.33 [Call for Family | Trash Charge]",87490,"Minun","71"],
 ["72","Murkrow",278763,"Murkrow Lv.22 [Switcheroo | Flap]",87654,"Murkrow","72"],
 ["73","Ninjask",278764,"Ninjask Lv.38 [Circling Dive | Parallel Drain]",87787,"Ninjask","73"],
 ["74","Numel",278765,"Numel Lv.21 [Draw In | Combustion]",87815,"Numel","74"],
 ["75","Pinsir",278766,"Pinsir Lv.32 [Gripthrow | Sever]",88138,"Pinsir","75"],
 ["76","Plusle",278767,"Plusle Lv.33 [Greedy Draw | Hand Charge]",88170,"Plusle","76"],
 ["77","Raichu",278768,"Raichu Lv.35 [Quick Attack | Gigashock]",88515,"Raichu","77"],
 ["78","Raticate G",278769,"Raticate [G] Lv.57 [Find | Biting Fang]",88609,"Raticate G","78"],
 ["79","Relicanth",278770,"Relicanth Lv.36 [Grand Swell | Amnesia]",88688,"Relicanth","79"],
 ["80","Rhydon",278771,"Rhydon Lv.45 [Fury Attack | Rock Tumble]",88735,"Rhydon","80"],
 ["81","Roserade",278772,"Roserade Lv.25 [Cut | Poison Seed]",88829,"Roserade","81"],
 ["82","Rotom",278773,"Rotom Lv.40 [Discharge | Uproar]",88838,"Rotom","82"],
 ["83","Skarmory FB",278774,"Skarmory [FB] Lv.50 [Silver Feather | Metal Max]",89250,"Skarmory FB","83"],
 ["84","Spiritomb C",278775,"Spiritomb [C] Lv.58 [Sharpshooting | Lock Up]",89469,"Spiritomb C","84"],
 ["85","Staravia",278776,"Staravia Lv.16 [Double Peck | Air Crash]",89517,"Staravia","85"],
 ["86","Togekiss C",278777,"Togekiss [C] Lv.60 [Collect | Reckless Charge]",89926,"Togekiss C","86"],
 ["87","Wailmer",278778,"Wailmer Lv.10 [Hydro Pump | Take Down]",90454,"Wailmer","87"],
 ["88","Yanma",278779,"Yanma Lv.17 [Supersonic | Air Slash]",90686,"Yanma","88"],
 ["89","Baltoy",278780,"Baltoy Lv.19 [Spinning Attack | Quick Turn]",83717,"Baltoy","89"],
 ["90","Beldum",278781,"Beldum Lv.10 [Pit Search | Ram]",83790,"Beldum","90"],
 ["91","Bidoof",278782,"Bidoof Lv.12 [Whimsy Tackle]",83828,"Bidoof","91"],
 ["92","Buizel",278783,"Buizel Lv.7 [Tackle | Wave Splash]",84021,"Buizel","92"],
 ["93","Bulbasaur",278784,"Bulbasaur Lv.13 [Tackle | Vine Whip]",84035,"Bulbasaur","93"],
 ["94","Buneary",278785,"Buneary Lv.9 [Bounce | Mini Drain]",84043,"Buneary","94"],
 ["95","Chatot",278786,"Chatot Lv.28 [Call for Family | Nosedive]",84242,"Chatot","95"],
 ["96","Cherubi",278787,"Cherubi Lv.10 [Growth | Razor Leaf]",84262,"Cherubi","96"],
 ["97","Chimchar",278788,"Chimchar Lv.11 [Chop | Jump On]",84290,"Chimchar","97"],
 ["98","Chingling",278789,"Chingling Lv.7 [Baby Evolution | Chime]",84315,"Chingling","98"],
 ["99","Combee",278790,"Combee Lv.4 [Nap | Zzzt]",84396,"Combee","99"],
 ["100","Corphish",278791,"Corphish Lv.11 [Crabhammer | Sharp Pincers]",84436,"Corphish","100"],
 ["101","Croagunk",278792,"Croagunk Lv.10 [Hook | Corkscrew Punch]",84477,"Croagunk","101"],
 ["102","Doduo",278793,"Doduo Lv.12 [Take Down]",84864,"Doduo","102"],
 ["103","Drifloon",278794,"Drifloon Lv.10 [Reckless Charge | Collect]",84959,"Drifloon","103"],
 ["104","Feebas",278795,"Feebas Lv.5 [Surprise Attack | Count and Draw]",85405,"Feebas","104"],
 ["105","Geodude",278796,"Geodude Lv.9 [Knuckle Punch | Focus Fist]",85692,"Geodude","105"],
 ["106","Gible",278797,"Gible Lv.12 [Sand Attack | Bite]",85701,"Gible","106"],
 ["107","Goldeen",278798,"Goldeen Lv.7 [Flail | Fury Attack]",85809,"Goldeen","107"],
 ["108","Growlithe",278799,"Growlithe Lv.15 [Smash Kick | Fireworks]",85959,"Growlithe","108"],
 ["109","Kricketot",278800,"Kricketot Lv.4 [Headbutt | Beat]",86529,"Kricketot","109"],
 ["110","Magikarp",278801,"Magikarp Lv.9 [Flail Around]",87031,"Magikarp","110"],
 ["111","Magnemite",278802,"Magnemite Lv.7 [Speed Ball | Quick Attack]",87084,"Magnemite","111"],
 ["112","Mankey",278803,"Mankey Lv.19 [Extra Punch]",87175,"Mankey","112"],
 ["113","Meditite",278804,"Meditite Lv.22 [Psyshot | Karate Chop]",87285,"Meditite","113"],
 ["114","Meowth",278805,"Meowth Lv.18 [Scratch | Double Kick]",87321,"Meowth","114"],
 ["115","Mime Jr.",278806,"Mime Jr. Lv.8 [Baby Evolution | Encore]",87471,"Mime Jr.","115"],
 ["116","Mudkip",278807,"Mudkip Lv.6 [Mud Sport | Surf]",87615,"Mudkip","116"],
 ["117","Nincada",278808,"Nincada Lv.8 [Call for Family | Dash Attack]",87761,"Nincada","117"],
 ["118","Pachirisu",278809,"Pachirisu Lv.14 [Tail Slap | Pachi]",87903,"Pachirisu","118"],
 ["119","Paras",278810,"Paras Lv.10 [Spore | Stomp]",87952,"Paras","119"],
 ["120","Pikachu",278811,"Pikachu Lv.11 [Gnaw | Thundershock]",88093,"Pikachu","120"],
 ["121","Piplup",278812,"Piplup Lv.13 [Pound | Surf]",88151,"Piplup","121"],
 ["122","Rhyhorn",278813,"Rhyhorn Lv.23 [Stomp | Horn Drill]",88743,"Rhyhorn","122"],
 ["123","Roselia",278814,"Roselia Lv.17 [Vine Slap | Spit Poison]",88822,"Roselia","123"],
 ["124","Sandshrew",278815,"Sandshrew Lv.10 [Scratch]",88925,"Sandshrew","124"],
 ["125","Seel",278816,"Seel Lv.20 [Tail Slap | Icy Wind]",89054,"Seel","125"],
 ["126","Shinx",278817,"Shinx Lv.8 [Bite]",89176,"Shinx","126"],
 ["127","Shroomish",278818,"Shroomish Lv.11 [Stun Spore | Tackle]",89186,"Shroomish","127"],
 ["128","Skorupi",278819,"Skorupi Lv.6 [Poison Sting | Tail Smash]",89275,"Skorupi","128"],
 ["129","Starly",278820,"Starly Lv.5 [Peck]",89525,"Starly","129"],
 ["130","Surskit",278821,"Surskit Lv.9 [Quick Attack]",89651,"Surskit","130"],
 ["131","Turtwig",278822,"Turtwig Lv.8 [Shell Attack | Stomp]",90079,"Turtwig","131"],
 ["132","Whismur",278823,"Whismur Lv.11 [Tone-Deaf | Rollout]",90584,"Whismur","132"],
 ["133","Zubat",278824,"Zubat Lv.6 [Quick Turn]",90775,"Zubat","133"],
 ["134","Battle Tower",278825,"Battle Tower",83742,"Battle Tower","134"],
 ["135","Champion's Room",278826,"Champion's Room",84161,"Champion's Room","135"],
 ["136","Cynthia's Guidance",278827,"Cynthia's Guidance",84556,"Cynthia's Guidance","136"],
 ["137","Cyrus's Initiative",278828,"Cyrus's Initiative",84558,"Cyrus's Initiative","137"],
 ["138","Night Teleporter",278829,"Night Teleporter",87754,"Night Teleporter","138"],
 ["139","Palmer's Contribution",278830,"Palmer's Contribution",87921,"Palmer's Contribution","139"],
 ["140","VS Seeker",278831,"VS Seeker",90427,"VS Seeker","140"],
 ["141","Absol G LV.X",278832,"Absol [G] LV.X [Darkness Send | Darkness Slugger]",83458,"Absol G Lv.X","141"],
 ["142","Blaziken FB LV.X",278833,"Blaziken [FB] LV.X [Burning Spirit | Jet Shoot]",83915,"Blaziken FB Lv.X","142"],
 ["143","Charizard G LV.X",278834,"Charizard [G] LV.X [Call for Power | Malevolent Fire]",84201,"Charizard G Lv.X","143"],
 ["144","Electivire FB LV.X",278835,"Electivire [FB] LV.X [Energy Recycle | Powerful Spark]",85126,"Electivire FB Lv.X","144"],
 ["145","Garchomp C LV.X",278836,"Garchomp [C] LV.X [Healing Breath | Dragon Rush]",85629,"Garchomp C Lv.X","145"],
 ["146","Rayquaza C LV.X",278837,"Rayquaza [C] LV.X [Dragon Spirit | Final Blowup]",88640,"Rayquaza C Lv.X","146"],
 ["147","Staraptor FB LV.X",278838,"Staraptor [FB] LV.X [Fast Call | Defog]",89512,"Staraptor FB Lv.X","147"],
 ["148","Articuno",278839,"Articuno Lv.34 [Diamond Dust]",83651,"Articuno (148)","148"],
 ["149","Moltres",278840,"Moltres Lv.33 [Hyper Flame]",87563,"Moltres (149)","149"],
 ["150","Zapdos",278841,"Zapdos Lv.30 [Lightning Burn]",90719,"Zapdos (150)","150"],
 ["SH7","Milotic",278689,"Milotic Lv.52 [Aqua Mirage | Dwindling Wave]",87456,"Milotic (Shiny)","SH7"],
 ["SH8","Relicanth",278690,"Relicanth Lv.39 [Deep Sea Pressure | Aqua Wave]",88689,"Relicanth (Shiny)","SH8"],
 ["SH9","Yanma",278691,"Yanma Lv.22 [Sonicboom | Baton Pass]",90687,"Yanma (Shiny)","SH9"],
];
const extras={"5":[["holo","cracked-ice",[],1840,117601,"Garchomp - 5/147 (Cracked Ice Holo)","005/147","Holofoil"],["holo","crosshatch",["sv-uk-national"],1539,164206,"Garchomp - 5/147 (Championship Promo)","005/147","Reverse Holofoil"]],"8":[["holo","cracked-ice",[],2374,164231,"Rayquaza C - 8/147 (Cracked Ice)","008/147","Holofoil"]],"12":[["normal","",[],1840,125075,"Swampert - 12/147 (DPPt Supreme Victors)","012/147","Normal"]],"13":[["normal","",[],1840,125073,"Venusaur (DPPt Supreme Victors)","013/147","Normal"]],"59":[["holo","crosshatch",["sv-uk-state"],1539,164202,"Gabite - 59/147 (Championship Promo)","059/147","Reverse Holofoil"]],"106":[["holo","crosshatch",["sv-uk-city"],1539,164209,"Gible - 106/147 (Championship Promo)","106/147","Reverse Holofoil"]],"15":[["holo","pixel-cosmos",[],1840,95826,"Arcanine G - 15/147","015/147","Holofoil"],["reverse","league",[],1539,153233,"Arcanine G - 15/147 (League Promo)","015/147","Reverse Holofoil"]],"17":[["reverse","league",[],1539,116005,"Butterfree FB - 17/147 (League Promo)","017/147","Reverse Holofoil"]],"26":[["reverse","league",[],1539,164073,"Dusknoir FB - 26/147 (League Promo)","026/147","Reverse Holofoil"]],"27":[["reverse","league",[],1539,164155,"Empoleon FB - 27/147 (League Promo)","027/147","Reverse Holofoil"]],"35":[["holo","pixel-cosmos",[],1840,125074,"Milotic C - 35/147 (DPPt Supreme Victors)","035/147","Holofoil"],["reverse","league",[],1539,153263,"Milotic C - 35/147 (League Promo)","035/147","Reverse Holofoil"]],"56":[["reverse","league",[],1539,164072,"Dragonite FB - 56/147 (League Promo)","056/147","Reverse Holofoil"]],"83":[["reverse","league",[],1539,178010,"Skarmory FB - 83/147 (League Promo)","083/147","Reverse Holofoil"]],"136":[["reverse","league",[],1539,123193,"Cynthia's Guidance - 136/147 (League Promo)","136/147","Reverse Holofoil"]],"70":[["normal","",["pre-release"],1423,164213,"Milotic - 70/147 (Prerelease)","70/147","Normal"]]};
const via='verified Supreme Victors printing via TCGCSV';
const fresh=(date,now)=>{
 const age=Date.parse(now)-Date.parse(date);
 return age>=-3600000&&age<=7*86400000;
};
const positive=n=>typeof n==='number'&&Number.isFinite(n)&&n>0;
const printing=(type,foil='',stamp=[])=>({type,foil,subtype:'',size:'standard',stamp});
const signature=p=>JSON.stringify([p?.type,p?.foil||'',p?.subtype||'',p?.size,p?.stamp]);
function cm(source,now,id,expansion,title,suffix=''){
 if(!fresh(source?.updated,now))return null;
 const entry=source.catalogue?.get(id), guide=source.guide?.get(id);
 if(entry?.idProduct!==id||entry.idExpansion!==expansion||entry.name!==title||guide?.idProduct!==id)return null;
 const get=f=>guide[f+suffix], t=get('trend'),w=get('avg7'),m=get('avg30'),d=get('avg1'),l=get('low');
 const thinSpike=positive(t)&&positive(w)&&positive(m)&&positive(d)&&t*3<Math.min(w,m,d)&&Math.max(w,m,d)<=2*Math.min(w,m,d);
 // Hold an isolated high trend when day, week and month agree much lower.
 const highSpike=positive(t)&&positive(w)&&positive(m)&&positive(d)&&t>2*Math.max(w,m,d)&&Math.max(w,m,d)<=2*Math.min(w,m,d);
 // Articuno #148's single-digit Trend can be far below both rolling
 // averages and the current Cardmarket floor. Keep the exact weekly quote.
 const secretDip=id===278839&&!suffix&&positive(t)&&positive(w)&&positive(m)&&positive(l)&&t*3<Math.min(w,m,l);
 const field=!secretDip&&!highSpike&&!thinSpike&&!trendProblem(t,w,m,l)?'trend':usableWeekly(w,m,d,l)?'avg7':rollingAverageFallbackField(get);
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
export function applySupremeVictorsPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={supremeVictorsBasePrices:0,supremeVictorsReverses:0,supremeVictorsExtras:0};
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed] of cards){
  const id='pl3-'+number, card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='pl3'&&keyName(c.name)===keyName(name)&&String(c.number).toUpperCase()===number;
  if(!exact(card))continue;
  const history=exact(old)?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket)=>{
   const current=(marketId?cm(direct,now,marketId,1564,listing,suffix):null)||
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
  const n=Number(number), shiny=number.startsWith('SH');
  const baseFinish=shiny?'reverse':n<=14||n>=141?'holo':'normal';
  const bucket=shiny?'Reverse Holofoil':baseFinish==='holo'?'Holofoil':'Normal';
  // These deck and stamped versions share ambiguous Cardmarket categories.
  // Prefer the exact TCGplayer finish on affected rows over mixed quotes.
  const quote=resolve(printing(baseFinish),[12,13].includes(n)?0:cmId,cmTitle,shiny?'-holo':'',1384,tcgId,tcgTitle,printed,bucket);
  if(add(printing(baseFinish),quote))stats.supremeVictorsBasePrices++;
  if(n<=140 && add(printing('reverse'),resolve(printing('reverse'),cmId,cmTitle,'-holo',1384,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.supremeVictorsReverses++;
  for(const extra of extras[number]||[]){
   const [type,foil,stamp,group,product,title,printedNumber,finish]=extra;
   const variant=printing(type,foil,stamp);
   if(add(variant,resolve(variant,0,'','',group,product,title,printedNumber,finish)))stats.supremeVictorsExtras++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:255,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
