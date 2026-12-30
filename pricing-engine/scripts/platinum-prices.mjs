import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// The official checklist covers #1–127 and SH4–SH6; secret reprints #128–130
// are separately numbered holo listings with independent English card scans.
// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/PL1_Cardlist_Lo.pdf
// #7 League: contemporaneous scans supplied by the Plymouth Pokémon League.
// https://www.pokebeach.com/2009/11/pokemon-league-cyrus-season-promos-dialga-g-arcanine
// #53: published participation promo + documented Crawley prerelease (non-Staff).
// https://www.pocketmonsters.net/index.php/news/410
// https://www.pokebeach.com/forums/threads/pre-release-confuison-please-halp.53369/#post-1043203
// #104 League: registered Snivy season and contemporaneous UK League activity.
// https://www.pokemon.com/uk/play-pokemon/pokemon-events/leagues/3505/history?page_=5
// https://chimeraccg.blogspot.com/2011/06/
// https://www.pokebeach.com/2011/05/upcoming-pokemon-league-promos
const cards = [
 ["1","Ampharos",278422,"Ampharos Lv.57 [Damage Bind | Gigavolt | Reflect Energy]",83543,"Ampharos","1/127"],
 ["2","Blastoise",278423,"Blastoise Lv.60 [Dig Well | Aqua Press | Double Launcher]",83894,"Blastoise","2/127"],
 ["3","Blaziken",278424,"Blaziken Lv.59 [Fire Breath | Clutch | Fire Spin]",83910,"Blaziken","3/127"],
 ["4","Delcatty",278425,"Delcatty Lv.53 [Power Circulation | Power Heal | Rear Kick]",84741,"Delcatty","4/127"],
 ["5","Dialga",278426,"Dialga Lv.72 [Reverse Time | Time-Space Traveling]",84804,"Dialga (5)","5/127"],
 ["6","Dialga",278427,"Dialga Lv.70 [Time Aura | Metal Burn]",84803,"Dialga (6)","6/127"],
 ["7","Dialga G",278428,"Dialga [G] Lv.79 [Deafen | Second Strike]",84810,"Dialga G","7/127"],
 ["8","Gardevoir",278429,"Gardevoir Lv.61 [Psychic Connect | Energy Burst | Psychic Protection]",85636,"Gardevoir","8/127"],
 ["9","Giratina",278430,"Giratina Lv.55 [Let Loose | Earth Power]",85737,"Giratina (9)","9/127"],
 ["10","Giratina",278431,"Giratina Lv.63 [Over Slash | Dark Wing Flaps | Wrack Down]",85736,"Giratina (10)","10/127"],
 ["11","Manectric",278432,"Manectric Lv.45 [Electric Barrier | Power Wave | Attract Current]",87162,"Manectric","11/127"],
 ["12","Palkia G",278433,"Palkia [G] Lv.78 [Splashing Turn | Pearl Breath]",87917,"Palkia G","12/127"],
 ["13","Rampardos",278434,"Rampardos Lv.54 [Iron Skull | Head Smash | Mold Breaker]",88571,"Rampardos","13/127"],
 ["14","Shaymin",278435,"Shaymin Lv.42 [Flower Aroma | Damage Aid]",89108,"Shaymin (14)","14/127"],
 ["15","Shaymin",278436,"Shaymin Lv.56 [Growth | Air Slash]",89107,"Shaymin (15)","15/127"],
 ["16","Slaking",278437,"Slaking Lv.62 [Lazy Paunch | Best Dash]",89292,"Slaking","16/127"],
 ["17","Weavile G",278438,"Weavile [G] Lv.48 [Call for Family | Team Attack]",90536,"Weavile G","17/127"],
 ["18","Altaria",278439,"Altaria Lv.48 [Midnight Eyes | Perish Song | Healing Song]",83517,"Altaria","18/127"],
 ["19","Banette",278440,"Banette Lv.48 [Temper Tantrum | Darkness Switch | Loneliness]",83723,"Banette","19/127"],
 ["20","Bastiodon",278441,"Bastiodon Lv.56 [Metal Trait | Iron Defense | Iron Tackle]",83736,"Bastiodon","20/127"],
 ["21","Beautifly",278442,"Beautifly Lv.37 [Colorful Powder | Silver Scale]",83759,"Beautifly","21/127"],
 ["22","Blissey",278443,"Blissey Lv.40 [Nurse Call | Return | Double-edge]",83922,"Blissey","22/127"],
 ["23","Dialga",278444,"Dialga Lv.73 [Energy Stream | Diamond Blow]",84802,"Dialga (23)","23/127"],
 ["24","Dugtrio",278445,"Dugtrio Lv.50 [Sinkhole | Push Down | Magnitude]",85003,"Dugtrio","24/127"],
 ["25","Dustox",278446,"Dustox Lv.42 [Camouflage | Smogscreen | Chemical Scale]",85058,"Dustox","25/127"],
 ["26","Empoleon",278447,"Empoleon Lv.47 [Knock Off | Jet Smash]",85200,"Empoleon","26/127"],
 ["27","Giratina",278448,"Giratina Lv.59 [Strafe | Broken-space Blow]",85735,"Giratina (27)","27/127"],
 ["28","Giratina",278449,"Giratina Lv.70 [Dragon Claw | Dragonbreath]",85734,"Giratina (28)","28/127"],
 ["29","Golduck",278450,"Golduck Lv.47 [Swim | Water Slide]",85816,"Golduck","29/127"],
 ["30","Gyarados G",278451,"Gyarados [G] Lv.46 [Wriggle | Dwindling Wave]",86005,"Gyarados G","30/127"],
 ["31","Infernape",278452,"Infernape Lv.44 [Rushing Flames | Rage]",86277,"Infernape","31/127"],
 ["32","Kricketune",278453,"Kricketune Lv.46 [Revenge Melody | Bug Buzz]",86533,"Kricketune","32/127"],
 ["33","Lickilicky",278454,"Lickilicky Lv.52 [Harrumph | Body Press]",86713,"Lickilicky","33/127"],
 ["34","Ludicolo",278455,"Ludicolo Lv.52 [Cheerful Voice | Mad Dance | Best Dance]",86900,"Ludicolo","34/127"],
 ["35","Luvdisc",278456,"Luvdisc Lv.33 [Love Call | Sweet Kiss]",86937,"Luvdisc","35/127"],
 ["36","Ninetales",278457,"Ninetales Lv.43 [Flame Bash | Mysterious Flames]",87773,"Ninetales","36/127"],
 ["37","Palkia",278458,"Palkia Lv.72 [Tsunami | Water Pulse]",87910,"Palkia","37/127"],
 ["38","Shaymin",278459,"Shaymin Lv.44 [Energy Blow | Aromatherapy]",89106,"Shaymin (38)","38/127"],
 ["39","Torterra",278460,"Torterra Lv.48 [Green Blast | Soothing Scent]",89986,"Torterra","39/127"],
 ["40","Toxicroak G",278461,"Toxicroak [G] Lv.40 [Anticipation | Deep Poison]",90012,"Toxicroak G","40/127"],
 ["41","Bronzong G",278462,"Bronzong [G] Lv.58 [Galactic Switch | Psychic Pulse]",84000,"Bronzong G","41/127"],
 ["42","Cacturne",278463,"Cacturne Lv.44 [Spike Wound | Poison Experiment]",84081,"Cacturne","42/127"],
 ["43","Carnivine",278464,"Carnivine Lv.38 [Stretch Vine | Absorb | Vine Extract]",84102,"Carnivine (43)","43/127"],
 ["44","Cascoon",278465,"Cascoon Lv.10 [Ascension | Poison Thread]",84122,"Cascoon","44/127"],
 ["45","Combusken",278466,"Combusken Lv.27 [Firebreathing | High Jump Kick]",84412,"Combusken","45/127"],
 ["46","Cranidos",278467,"Cranidos Lv.27 [Rock Smash | Knock Over]",84460,"Cranidos","46/127"],
 ["47","Crobat G",278468,"Crobat [G] Lv.44 [Flash Bite | Toxic Fang]",84494,"Crobat G","47/127"],
 ["48","Flaaffy",278469,"Flaaffy Lv.22 [Spark | Tail Code]",85481,"Flaaffy","48/127"],
 ["49","Grotle",278470,"Grotle Lv.26 [Absorb | Razor Leaf]",85918,"Grotle","49/127"],
 ["50","Houndoom G",278471,"Houndoom [G] Lv.45 [Black Dry | Dark Slash]",86215,"Houndoom G","50/127"],
 ["51","Kirlia",278472,"Kirlia Lv.24 [Teleportation Burst | Super Psy Bolt]",86468,"Kirlia","51/127"],
 ["52","Lombre",278473,"Lombre Lv.30 [Interrupt | Gentle Slap]",86820,"Lombre","52/127"],
 ["53","Lucario",278474,"Lucario Lv.42 [Aura Sphere | Do the Wave]",86878,"Lucario","53/127"],
 ["54","Mightyena",278475,"Mightyena Lv.47 [Cold Feet | Collude | Desperate Attack]",87448,"Mightyena","54/127"],
 ["55","Mismagius",278476,"Mismagius Lv.40 [Upper Hand | Psybeam]",87516,"Mismagius","55/127"],
 ["56","Monferno",278477,"Monferno Lv.27 [Fire Tail Slap | Paralyzing Gaze]",87572,"Monferno","56/127"],
 ["57","Muk",278478,"Muk Lv.49 [Sludge Cell | Strange Poison | Strange Sludge]",87624,"Muk","57/127"],
 ["58","Octillery",278479,"Octillery Lv.40 [Water Vein | Octazooka]",87833,"Octillery","58/127"],
 ["59","Prinplup",278480,"Prinplup Lv.25 [Surf | Bubblebeam]",88371,"Prinplup","59/127"],
 ["60","Probopass",278481,"Probopass Lv.49 [Stealth Rock | Hyper Beam]",88377,"Probopass","60/127"],
 ["61","Seviper",278482,"Seviper Lv.30 [Shed Skin | Bite and Escape | Paralyze Poison]",89087,"Seviper","61/127"],
 ["62","Shieldon",278483,"Shieldon Lv.21 [Endure | Rock Slide]",89151,"Shieldon","62/127"],
 ["63","Silcoon",278484,"Silcoon Lv.10 [Ascension | Sticky String]",89213,"Silcoon","63/127"],
 ["64","Vigoroth",278485,"Vigoroth Lv.28 [Reckless Charge | Fight Back]",90371,"Vigoroth","64/127"],
 ["65","Wartortle",278486,"Wartortle Lv.25 [Double Slap | Rocket Tackle]",90490,"Wartortle","65/127"],
 ["66","Zangoose",278487,"Zangoose Lv.29 [Thick Skin | Invite and Strike | Chop Up]",90707,"Zangoose","66/127"],
 ["67","Cacnea",278488,"Cacnea Lv.16 [Sneaky Attack | Shoot Needle]",84076,"Cacnea","67/127"],
 ["68","Carnivine",278489,"Carnivine Lv.39 [Poison Breath | Sweet Saliva]",84101,"Carnivine (68)","68/127"],
 ["69","Chansey",278490,"Chansey Lv.26 [Healing Trial | Pulled Punch]",84176,"Chansey","69/127"],
 ["70","Chimchar",278491,"Chimchar Lv.10 [Bite | Fire Punch]",84288,"Chimchar","70/127"],
 ["71","Combee",278492,"Combee Lv.19 [Collect | Shoot Through]",84395,"Combee","71/127"],
 ["72","Diglett",278493,"Diglett Lv.13 [Dig Under | Trip Over]",84824,"Diglett","72/127"],
 ["73","Dunsparce",278494,"Dunsparce Lv.17 [Call for Family | Spring Out]",85011,"Dunsparce","73/127"],
 ["74","Electrike",278495,"Electrike Lv.10 [Roar | Thunder Fang]",85141,"Electrike","74/127"],
 ["75","Grimer",278496,"Grimer Lv.23 [Division | Poison Gas]",85912,"Grimer","75/127"],
 ["76","Happiny",278497,"Happiny Lv.5 [Baby Evolution | Hospitality]",86008,"Happiny","76/127"],
 ["77","Honchkrow G",278498,"Honchkrow [G] Lv.47 [Honcho's Command | Target Attack]",86164,"Honchkrow G","77/127"],
 ["78","Kricketot",278499,"Kricketot Lv.6 [Lullaby | Rollout]",86528,"Kricketot","78/127"],
 ["79","Lapras",278500,"Lapras Lv.41 [Grind | Ice Beam]",86619,"Lapras","79/127"],
 ["80","Lickitung",278501,"Lickitung Lv.30 [Stretch Tongue | Knock Off]",86722,"Lickitung","80/127"],
 ["81","Lotad",278502,"Lotad Lv.11 [Energy Ball | Synthesis]",86837,"Lotad","81/127"],
 ["82","Mareep",278503,"Mareep Lv.13 [Minor Errand-Running | Expand]",87203,"Mareep","82/127"],
 ["83","Misdreavus",278504,"Misdreavus Lv.12 [Take Back | Tackle]",87509,"Misdreavus","83/127"],
 ["84","Nosepass",278505,"Nosepass Lv.10 [Pull | Rollout]",87802,"Nosepass","84/127"],
 ["85","Piplup",278506,"Piplup Lv.12 [Muddy Water | Pound]",88149,"Piplup","85/127"],
 ["86","Poochyena",278507,"Poochyena Lv.12 [Howl | Lunge]",88301,"Poochyena","86/127"],
 ["87","Psyduck",278508,"Psyduck Lv.19 [Headache | Latent Power]",88439,"Psyduck","87/127"],
 ["88","Purugly G",278509,"Purugly [G] Lv.40 [Chip Off | Poor Sleep]",88466,"Purugly G","88/127"],
 ["89","Ralts",278510,"Ralts Lv.16 [Future Sight | Hypnoblast]",88563,"Ralts","89/127"],
 ["90","Remoraid",278511,"Remoraid Lv.18 [Splash | Trickle]",88698,"Remoraid","90/127"],
 ["91","Riolu",278512,"Riolu Lv.15 [Light Punch | Steady Punch]",88756,"Riolu","91/127"],
 ["92","Shuppet",278513,"Shuppet Lv.17 [Hypnotic Gaze | Fade Out]",89201,"Shuppet","92/127"],
 ["93","Skitty",278514,"Skitty Lv.20 [Heal Bell | Take Down]",89268,"Skitty","93/127"],
 ["94","Skuntank G",278515,"Skuntank [G] Lv.46 [Poison Structure | Smokescreen]",89284,"Skuntank G","94/127"],
 ["95","Slakoth",278516,"Slakoth Lv.11 [Flail | Slack Off]",89299,"Slakoth","95/127"],
 ["96","Squirtle",278517,"Squirtle Lv.16 [Skull Bash | Bite]",89495,"Squirtle","96/127"],
 ["97","Swablu",278518,"Swablu Lv.11 [Sing | Run Around]",89658,"Swablu","97/127"],
 ["98","Tauros",278519,"Tauros Lv.23 [Show Off | Take Down]",89765,"Tauros","98/127"],
 ["99","Torchic",278520,"Torchic Lv.12 [Focus Energy | Fire Shard]",89961,"Torchic","99/127"],
 ["100","Torkoal",278521,"Torkoal Lv.28 [Super Singe | Flame Ball]",89971,"Torkoal","100/127"],
 ["101","Turtwig",278522,"Turtwig Lv.14 [Ram | Body Slam]",90077,"Turtwig","101/127"],
 ["102","Vulpix",278523,"Vulpix Lv.12 [Reheat | Confuse Ray]",90442,"Vulpix","102/127"],
 ["103","Wurmple",278524,"Wurmple Lv.5 [Ram | Poison Sting]",90652,"Wurmple","103/127"],
 ["104","Broken Time-Space",278525,"Broken Time-Space",83991,"Broken Time-Space","104/127"],
 ["105","Cyrus's Conspiracy",278526,"Cyrus's Conspiracy",84557,"Cyrus's Conspiracy","105/127"],
 ["106","Galactic HQ",278527,"Galactic HQ",85603,"Galactic HQ","106/127"],
 ["107","Level Max",278528,"Level Max",86711,"Level Max","107/127"],
 ["108","Life Herb",278529,"Life Herb",86732,"Life Herb","108/127"],
 ["109","Looker's Investigation",278530,"Looker's Investigation",86822,"Looker's Investigation","109/127"],
 ["110","Memory Berry",278531,"Memory Berry",87306,"Memory Berry","110/127"],
 ["111","Miasma Valley",278532,"Miasma Valley",87435,"Miasma Valley","111/127"],
 ["112","PlusPower",278533,"PlusPower",88178,"PlusPower","112/127"],
 ["113","Poké Ball",278534,"Poké Ball",88188,"Poke Ball","113/127"],
 ["114","Pokédex HANDY910is",278535,"Pokédex HANDY910is",88203,"Pokedex HANDY910is","114/127"],
 ["115","Pokémon Rescue",278536,"Pokémon Rescue",88233,"Pokemon Rescue","115/127"],
 ["116","Team Galactic's Invention G-101 Energy Gain",278537,"Team Galactic's Invention G-101 Energy Gain",89805,"Team Galactic's Invention G-101 Energy Gain","116/127"],
 ["117","Team Galactic's Invention G-103 Power Spray",278538,"Team Galactic's Invention G-103 Power Spray",89806,"Team Galactic's Invention G-103 Power Spray","117/127"],
 ["118","Team Galactic's Invention G-105 Poké Turn",278539,"Team Galactic's Invention G-105 Poké Turn",89807,"Team Galactic's Invention G-105 Poke Turn","118/127"],
 ["119","Armor Fossil",278540,"Armor Fossil [Armor Stone]",83626,"Armor Fossil","119/127"],
 ["120","Skull Fossil",278541,"Skull Fossil [Skull Stone]",89278,"Skull Fossil","120/127"],
 ["121","Rainbow Energy",278542,"Rainbow Energy",88547,"Rainbow Energy","121/127"],
 ["122","Dialga G LV.X",278543,"Dialga [G] LV.X [Time Crystal | Remove Lost]",84811,"Dialga G LV.X","122/127"],
 ["123","Drapion LV.X",278544,"Drapion LV.X [Tri-Poison | Sniping Tail]",84926,"Drapion LV.X","123/127"],
 ["124","Giratina LV.X",278545,"Giratina LV.X [Invisible Tentacles | Darkness Lost]",85742,"Giratina LV.X","124/127"],
 ["125","Palkia G LV.X",278546,"Palkia [G] LV.X [Lost Cyclone | Hydro Shot]",87918,"Palkia G Lv.X","125/127"],
 ["126","Shaymin LV.X",278547,"Shaymin LV.X [Thankfulness | Seed Flare]",89114,"Shaymin Lv.X (Land Forme)","126/127"],
 ["127","Shaymin LV.X",278548,"Shaymin LV.X [Revenge Seed | Energy Flare]",89115,"Shaymin Lv.X (Sky Forme)","127/127"],
 ["128","Electabuzz",278549,"Electabuzz Lv.35 [Thundershock | Thunderpunch]",85116,"Electabuzz","128/127"],
 ["129","Hitmonchan",278550,"Hitmonchan Lv.33 [Jab | Special Punch]",86094,"Hitmonchan","129/127"],
 ["130","Scyther",278551,"Scyther Lv.25 [Swords Dance | Slash]",89002,"Scyther","130/127"],
 ["SH4","Lotad",278419,"Lotad Lv.14 [Swift Swim | Blot | Jump On]",86838,"Lotad (Shiny)","SH4"],
 ["SH5","Swablu",278421,"Swablu Lv.16 [Roost | Mirror Move | Fury Attack]",89659,"Swablu (Shiny)","SH5"],
 ["SH6","Vulpix",278420,"Vulpix Lv.20 [Find Wilfire | Brushfire | Inflame]",90443,"Vulpix (Shiny)","SH6"],
];
const extras={"7":["reverse","league",[],1539,178008,"Dialga G - 7/127 (League Promo)","007/127","Reverse Holofoil"],"8":["normal","",[],1840,125076,"Gardevoir - 8/127 (DPPt Platinum)","008/127","Normal"],"28":["holo","pixel-cosmos",[],1840,125078,"Giratina Lv. 70 - 28/127 (DPPt Platinum)","028/127","Holofoil"],"38":["holo","pixel-cosmos",[],1840,125077,"Shaymin - 38/127 (DPPt Platinum)","038/127","Holofoil"],"53":["normal","",["pre-release"],1421,187215,"Lucario - 53/127 (Prerelease)","53/127","Normal"],"104":["reverse","league",[],1539,123188,"Broken Time-Space - 104/127 (League Promo)","104/127","Reverse Holofoil"]};
const via='verified Platinum printing via TCGCSV';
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
 // The #122 trend can drop well below both longer averages. Use a backed
 // weekly figure in that case rather than displaying a lone low trend.
 const dialgaDip=id===278543&&!suffix&&positive(t)&&positive(w)&&positive(m)&&t*2<w&&w<m;
 const field=!dialgaDip&&!thinSpike&&!trendProblem(t,w,m,l)?'trend':usableWeekly(w,m,d,l)?'avg7':rollingAverageFallbackField(get);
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
export function applyPlatinumPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={platinumBasePrices:0,platinumReverses:0,platinumExtras:0};
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed] of cards){
  const id='pl1-'+number, card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='pl1'&&keyName(c.name)===keyName(name)&&String(c.number).toUpperCase()===number;
  if(!exact(card))continue;
  const history=exact(old)?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket)=>{
   const current=(marketId?cm(direct,now,marketId,1562,listing,suffix):null)||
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
  const baseFinish=shiny?'reverse':n<=17||n>=122?'holo':'normal';
  const bucket=shiny?'Reverse Holofoil':baseFinish==='holo'?'Holofoil':'Normal';
  // These deck and stamped versions share ambiguous Cardmarket categories.
  // Prefer the exact TCGplayer finish on affected rows over mixed quotes.
  const quote=resolve(printing(baseFinish),n===8?0:cmId,cmTitle,shiny?'-holo':'',1406,tcgId,tcgTitle,printed,bucket);
  if(add(printing(baseFinish),quote))stats.platinumBasePrices++;
  if(n<=121 && add(printing('reverse'),resolve(printing('reverse'),[7,28,38,104,112].includes(n)?0:cmId,cmTitle,'-holo',1406,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.platinumReverses++;
  const extra=extras[number];
  if(extra){
   const [type,foil,stamp,group,product,title,printedNumber,finish]=extra;
   const variant=printing(type,foil,stamp);
   if(add(variant,resolve(variant,0,'','',group,product,title,printedNumber,finish)))stats.platinumExtras++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:254,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
