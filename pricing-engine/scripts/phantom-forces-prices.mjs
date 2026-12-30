import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// Official UK checklist: https://assets.pokemon.com/assets/cms2-en-uk/pdf/trading-card-game/checklist/xy4_web_cardlist_en.pdf
// UK theme decks: https://totalcards.net/collections/pokemon-phantom-forces
// UK Hydreigon and Pyroar blisters, Goodra mini album and Feraligatr enhanced blister: https://www.chaoscards.co.uk/
// UK Legacy Evolution Pin Collection: https://totalcards.net/products/pokemon-legacy-evolution-pin-collection-box
// UK League season records: https://www.pokemon.com/uk/play-pokemon/pokemon-events/leagues/3556/history?page_=3
// UK 2015 October League Challenge organiser archive: https://suttoncoldfieldpokeclub.weebly.com/news.html
// GameStop's 2-pack #95 and the BREAKthrough #43 Chandelure blister are not asserted as UK-original based on import evidence.
const cards = [
 [1, "Venonat", 281802, "Venonat [Stun Spore]", 94134, "Venonat", "1/119"],
 [2, "Venomoth", 281803, "Venomoth [Dizzying Wind | Noxious Scales]", 94135, "Venomoth", "2/119"],
 [3, "Yanma", 281804, "Yanma [Air Slash]", 94136, "Yanma", "3/119"],
 [4, "Yanmega", 281805, "Yanmega [Windfall | Surprise Strike]", 94137, "Yanmega", "4/119"],
 [5, "Sewaddle", 281806, "Sewaddle [Nap | Bug Bite]", 94138, "Sewaddle", "5/119"],
 [6, "Swadloon", 281807, "Swadloon [Protect | Corkscrew Punch]", 94139, "Swadloon", "6/119"],
 [7, "Leavanny", 281808, "Leavanny [Coordinate | Leaf Storm]", 94140, "Leavanny", "7/119"],
 [8, "Karrablast", 281809, "Karrablast [Peck | Headbutt]", 94141, "Karrablast", "8/119"],
 [9, "Fletchinder", 281810, "Fletchinder [Peck | Combustion]", 94142, "Fletchinder", "9/119"],
 [10, "Talonflame", 281811, "Talonflame [Acrobatics | Jet Shoot]", 94143, "Talonflame", "10/119"],
 [11, "Litleo", 281813, "Litleo [Roar | Live Coal]", 94144, "Litleo", "11/119"],
 [12, "Pyroar", 281815, "Pyroar [Flare Command | Inferno Onrush]", 94145, "Pyroar", "12/119"],
 [13, "Krabby", 281816, "Krabby [Vice Grip | Crabhammer]", 94146, "Krabby", "13/119"],
 [14, "Kingler", 281817, "Kingler [Guard Claw | Crabhammer]", 94147, "Kingler", "14/119"],
 [15, "Totodile", 281818, "Totodile [Fury Strikes]", 94148, "Totodile", "15/119"],
 [16, "Croconaw", 281819, "Croconaw [Wave Splash | Crunch]", 94149, "Croconaw", "16/119"],
 [17, "Feraligatr", 281820, "Feraligatr [Hyper Whirlpool | Second Strike]", 94150, "Feraligatr", "17/119"],
 [18, "Finneon", 281822, "Finneon [Pound]", 94151, "Finneon", "18/119"],
 [19, "Lumineon", 281823, "Lumineon [Neon Sign | Water Pulse]", 94152, "Lumineon", "19/119"],
 [20, "Frillish", 281824, "Frillish [Confuse Ray]", 94153, "Frillish", "20/119"],
 [21, "Jellicent", 281825, "Jellicent [Meddling | Ensnaring Spray]", 94154, "Jellicent", "21/119"],
 [22, "Alomomola", 281826, "Alomomola [Super Deep Dive | Surf]", 94155, "Alomomola", "22/119"],
 [23, "Manectric EX", 281827, "Manectric EX [Overrun | Assault Laser]", 94156, "Manectric EX", "23/119"],
 [24, "M Manectric EX", 281828, "MManectric EX [Turbo Bolt]", 94157, "M Manectric EX", "24/119"],
 [25, "Pachirisu", 281829, "Pachirisu [Trick Sticker | Pachi]", 94158, "Pachirisu", "25/119"],
 [26, "Joltik", 281830, "Joltik [Gnaw | Night March]", 94159, "Joltik", "26/119"],
 [27, "Galvantula", 281831, "Galvantula [Cobweb Trip | Electroweb]", 94160, "Galvantula", "27/119"],
 [28, "Helioptile", 281833, "Helioptile [Tail Rap]", 94161, "Helioptile (28)", "28/119"],
 [29, "Helioptile", 281834, "Helioptile [Quick Attack | Static Shock]", 94162, "Helioptile (29)", "29/119"],
 [30, "Heliolisk", 281835, "Heliolisk [Pound | Parabolic Spark]", 94163, "Heliolisk", "30/119"],
 [31, "Zubat", 281837, "Zubat [Skill Dive]", 94164, "Zubat", "31/119"],
 [32, "Golbat", 281838, "Golbat [Sneaky Bite | Swoop Across]", 94165, "Golbat", "32/119"],
 [33, "Crobat", 281839, "Crobat [Surprise Bite | Skill Dive]", 94166, "Crobat", "33/119"],
 [34, "Gengar EX", 281840, "Gengar EX [Night Attack | Dark Corridor]", 94167, "Gengar EX", "34/119"],
 [35, "M Gengar EX", 281841, "MGengar EX [Phantom Gate]", 94168, "M Gengar EX", "35/119"],
 [36, "Wobbuffet", 281842, "Wobbuffet [Bide Barricade | Psychic Assault]", 94169, "Wobbuffet", "36/119"],
 [37, "Gulpin", 281843, "Gulpin [Poison Gas | Sludge Bomb]", 94235, "Gulpin", "37/119"],
 [38, "Swalot", 281844, "Swalot [Poison Gas | Swallow Up]", 94236, "Swalot", "38/119"],
 [39, "Munna", 281845, "Munna [See Through | Double Headbutt]", 94237, "Munna", "39/119"],
 [40, "Musharna", 281846, "Musharna [Dream of Memories | Dream Dance]", 94238, "Musharna", "40/119"],
 [41, "Litwick", 281847, "Litwick [Trip Over]", 94239, "Litwick", "41/119"],
 [42, "Lampent", 281848, "Lampent [Cursed Drop | Night March]", 94500, "Lampent", "42/119"],
 [43, "Chandelure", 281849, "Chandelure [Fainting Spell | Cursed Drop]", 94501, "Chandelure", "43/119"],
 [44, "Pumpkaboo", 281850, "Pumpkaboo [Ram | Night March]", 94502, "Pumpkaboo", "44/119"],
 [45, "Gourgeist", 281851, "Gourgeist [Gourgantic | Horror Note]", 94503, "Gourgeist", "45/119"],
 [46, "Gligar", 281852, "Gligar [Rock Cannon]", 94504, "Gligar", "46/119"],
 [47, "Gliscor", 281853, "Gliscor [Submission Hold | Poison Jab]", 94505, "Gliscor", "47/119"],
 [48, "Roggenrola", 281854, "Roggenrola [Tackle]", 94506, "Roggenrola", "48/119"],
 [49, "Boldore", 281855, "Boldore [Core Heal | Power Gem]", 94507, "Boldore", "49/119"],
 [50, "Gigalith", 281856, "Gigalith [High Density Armor | Overdrive Smash]", 94508, "Gigalith", "50/119"],
 [51, "Murkrow", 281857, "Murkrow [Ambush | Wing Attack]", 94509, "Murkrow", "51/119"],
 [52, "Honchkrow", 281858, "Honchkrow [Hypnoblast | Nightmare Mambo]", 94510, "Honchkrow", "52/119"],
 [53, "Poochyena", 281859, "Poochyena [Bite | Lunge]", 94511, "Poochyena", "53/119"],
 [54, "Mightyena", 281860, "Mightyena [Crunch | Darkness Fang]", 94512, "Mightyena", "54/119"],
 [55, "Spiritomb", 281861, "Spiritomb [B Cancel | Confuse Ray]", 94513, "Spiritomb", "55/119"],
 [56, "Purrloin", 281862, "Purrloin [Fake Out]", 94514, "Purrloin", "56/119"],
 [57, "Liepard", 281863, "Liepard [Gentle Bite | Mach Claw]", 94515, "Liepard", "57/119"],
 [58, "Malamar EX", 281864, "Malamar EX [Hyper Hypnosis | MAXamar]", 94626, "Malamar EX", "58/119"],
 [59, "Skarmory", 281865, "Skarmory [Slash | Iron Wing]", 94627, "Skarmory", "59/119"],
 [60, "Bronzor", 281866, "Bronzor [Tackle]", 94628, "Bronzor", "60/119"],
 [61, "Bronzong", 281867, "Bronzong [Metal Links | Hammer In]", 94629, "Bronzong", "61/119"],
 [62, "Dialga EX", 281868, "Dialga EX [Chrono Wind | Full Metal Impact]", 94630, "Dialga EX", "62/119"],
 [63, "Heatran", 281869, "Heatran [Steel Drop | Steam Blast]", 94631, "Heatran", "63/119"],
 [64, "Escavalier", 281870, "Escavalier [Poke Through | Spiral Rush]", 94632, "Escavalier", "64/119"],
 [65, "Aegislash EX", 281871, "Aegislash EX [Mighty Shield | Slash Blast]", 94633, "Aegislash EX", "65/119"],
 [66, "Klefki", 281872, "Klefki [Call for Family | Dull Light]", 94634, "Klefki", "66/119"],
 [67, "Florges EX", 281873, "Florges EX [Lead | Bright Garden]", 94635, "Florges EX", "67/119"],
 [68, "Swirlix", 281874, "Swirlix [Lick Away | Tackle]", 94636, "Swirlix", "68/119"],
 [69, "Slurpuff", 281875, "Slurpuff [Tasting | Light Pulse]", 94637, "Slurpuff", "69/119"],
 [70, "Dedenne", 281876, "Dedenne [Nuzzle | Spiral Drain]", 94638, "Dedenne", "70/119"],
 [71, "Diancie", 281877, "Diancie [Sparkle | Diamond Storm]", 94639, "Diancie", "71/119"],
 [72, "Deino", 281878, "Deino [Gnaw Off]", 94640, "Deino", "72/119"],
 [73, "Zweilous", 281879, "Zweilous [Slam]", 94641, "Zweilous", "73/119"],
 [74, "Hydreigon", 281880, "Hydreigon [Dark Impulse | Crazy Headbutt]", 94642, "Hydreigon", "74/119"],
 [75, "Goomy", 281881, "Goomy [Gooey | Tackle]", 94643, "Goomy", "75/119"],
 [76, "Sliggoo", 281882, "Sliggoo [Gooey | Gentle Slap]", 94644, "Sliggoo", "76/119"],
 [77, "Goodra", 281883, "Goodra [Slip Trip | Dragon Pulse]", 94645, "Goodra", "77/119"],
 [78, "Spearow", 281884, "Spearow [Whirlwind]", 94646, "Spearow", "78/119"],
 [79, "Fearow", 281885, "Fearow [Fly | Drill Peck]", 94647, "Fearow", "79/119"],
 [80, "Chansey", 281886, "Chansey [Nap | Lucky Punch]", 94648, "Chansey", "80/119"],
 [81, "Blissey", 281887, "Blissey [Tender Vengeance | Charge Dash]", 94649, "Blissey", "81/119"],
 [82, "Girafarig", 281888, "Girafarig [Tackle | Psybite]", 94650, "Girafarig", "82/119"],
 [83, "Whismur", 281889, "Whismur [Screaming Fit]", 94651, "Whismur", "83/119"],
 [84, "Loudred", 281890, "Loudred [Pound | Energy Press]", 94652, "Loudred", "84/119"],
 [85, "Exploud", 281891, "Exploud [Boomburst | Hyper Voice]", 94653, "Exploud", "85/119"],
 [86, "Regigigas", 281892, "Regigigas [Daunt | Heavy Impact]", 94654, "Regigigas", "86/119"],
 [87, "Bunnelby", 281893, "Bunnelby [Tackle | Mud Shot]", 94655, "Bunnelby", "87/119"],
 [88, "Diggersby", 281894, "Diggersby [Smithereen Smash | Earthquake]", 94656, "Diggersby", "88/119"],
 [89, "Fletchling", 281895, "Fletchling [Peck | Quick Attack]", 94657, "Fletchling", "89/119"],
 [90, "Furfrou", 281896, "Furfrou [Tight Jaw | Sharp Fang]", 94658, "Furfrou", "90/119"],
 [91, "AZ", 281897, "AZ", 94659, "AZ", "91/119"],
 [92, "Battle Compressor Team Flare Gear", 281898, "Battle Compressor Team Flare Gear", 94661, "Battle Compressor", "92/119"],
 [93, "Dimension Valley", 281899, "Dimension Valley", 94662, "Dimension Valley", "93/119"],
 [94, "Enhanced Hammer", 281900, "Enhanced Hammer", 94690, "Enhanced Hammer", "94/119"],
 [95, "Gengar Spirit Link", 281902, "Gengar Spirit Link", 94663, "Gengar Spirit Link", "95/119"],
 [96, "Hand Scope", 281903, "Hand Scope", 94664, "Hand Scope", "96/119"],
 [97, "Head Ringer Team Flare Hyper Gear", 281904, "Head Ringer Team Flare Hyper Gear", 94665, "Head Ringer", "97/119"],
 [98, "Jamming Net Team Flare Hyper Gear", 281905, "Jamming Net Team Flare Hyper Gear", 94666, "Jamming Net", "98/119"],
 [99, "Lysandre's Trump Card", 281906, "Lysandre's Trump Card", 94667, "Lysandre's Trump Card", "99/119"],
 [100, "Manectric Spirit Link", 281907, "Manectric Spirit Link", 94668, "Manectric Spirit Link", "100/119"],
 [101, "Professor Sycamore", 281908, "Professor Sycamore", 94669, "Professor Sycamore", "101/119"],
 [102, "Robo Substitute Team Flare Gear", 281909, "Robo Substitute Team Flare Gear", 94670, "Robo Substitute", "102/119"],
 [103, "Roller Skates", 281910, "Roller Skates", 94671, "Roller Skates", "103/119"],
 [104, "Shauna", 281911, "Shauna", 94672, "Shauna", "104/119"],
 [105, "Steel Shelter", 281912, "Steel Shelter", 94673, "Steel Shelter", "105/119"],
 [106, "Target Whistle Team Flare Gear", 281913, "Target Whistle Team Flare Gear", 94674, "Target Whistle", "106/119"],
 [107, "Tierno", 281914, "Tierno", 94675, "Tierno", "107/119"],
 [108, "Trick Coin", 281915, "Trick Coin", 94676, "Trick Coin", "108/119"],
 [109, "VS Seeker", 281916, "VS Seeker", 94677, "VS Seeker", "109/119"],
 [110, "Xerosic", 281917, "Xerosic", 94678, "Xerosic", "110/119"],
 [111, "Double Colorless Energy", 281918, "Double Colorless Energy", 94680, "Double Colorless Energy", "111/119"],
 [112, "Mystery Energy", 281919, "Mystery Energy", 94681, "Mystery Energy", "112/119"],
 [113, "Manectric EX", 281920, "Manectric EX [Overrun | Assault Laser]", 94682, "Manectric EX (113 Full Art)", "113/119"],
 [114, "Gengar EX", 281921, "Gengar EX [Night Attack | Dark Corridor]", 94683, "Gengar EX (114 Full Art)", "114/119"],
 [115, "Malamar EX", 281922, "Malamar EX [Hyper Hypnosis | MAXamar]", 94684, "Malamar EX (115 Full Art)", "115/119"],
 [116, "Florges EX", 281923, "Florges EX [Lead | Bright Garden]", 94685, "Florges EX (116 Full Art)", "116/119"],
 [117, "AZ", 281924, "AZ", 94660, "AZ (117 Full Art)", "117/119"],
 [118, "Lysandre's Trump Card", 281925, "Lysandre's Trump Card", 94686, "Lysandre's Trump Card (118 Full Art)", "118/119"],
 [119, "Xerosic", 281926, "Xerosic", 94679, "Xerosic (119 Full Art)", "119/119"],
 [120, "M Manectric EX", 281927, "MManectric EX [Turbo Bolt]", 94687, "M Manectric EX (120 Secret Rare)", "120/119"],
 [121, "M Gengar EX", 281928, "MGengar EX [Phantom Gate]", 94688, "M Gengar EX (121 Secret Rare)", "121/119"],
 [122, "Dialga EX", 281929, "Dialga EX [Chrono Wind | Full Metal Impact]", 94689, "Dialga EX (122 Secret Rare)", "122/119"],
];
const extras={"10": [["holo", "cracked-ice", [], 1840, 94751, "Talonflame - 10/119 (XY Phantom Forces)", "010/119", "Holofoil", "", 281812, "Talonflame (Theme Deck)"]], "12": [["normal", "", [], 1840, 94750, "Pyroar - 12/119 (XY Phantom Forces)", "012/119", "Normal", "", 281814, "Pyroar (Theme Deck)"], ["holo", "cosmos", [], 2289, 153309, "Pyroar - 12/119 (Cosmos Holo)", "012/119", "Holofoil", "", 0, ""]], "17": [["normal", "", [], 1840, 94747, "Feraligatr - 17/119 (XY Phantom Forces)", "017/119", "Normal", "", 281821, "Feraligatr (Theme Deck)"], ["holo", "cosmos", [], 2289, 141247, "Feraligatr - 17/119 (Cosmos Holo)", "017/119", "Holofoil", "", 0, ""]], "27": [["holo", "cracked-ice", [], 1840, 131323, "Galvantula - 27/119 (XY Phantom Forces)", "027/119", "Holofoil", "", 281832, "Galvantula (Theme Deck)"]], "30": [["normal", "", [], 1840, 94749, "Heliolisk - 30/119 (XY Phantom Forces)", "030/119", "Normal", "", 281836, "Heliolisk (Theme Deck)"]], "33": [["holo", "cosmos", [], 2374, 148385, "Crobat - 33/119 (Cosmos Holo)", "033/119", "Holofoil", "", 0, ""]], "66": [["holo", "crosshatch", ["play-pokemon"], 1539, 126180, "Klefki - 66/119 (Pokemon League) [1st Place]", "066/119", "Reverse Holofoil", "league-challenge-1st-place", 449658, "Klefki [Call for Family | Dull Light]"], ["holo", "crosshatch", ["play-pokemon"], 1539, 126181, "Klefki - 66/119 (Pokemon League) [2nd Place]", "066/119", "Reverse Holofoil", "league-challenge-2nd-place", 449663, "Klefki [Call for Family | Dull Light]"], ["holo", "crosshatch", ["play-pokemon"], 1539, 126182, "Klefki - 66/119 (Pokemon League) [3rd Place]", "066/119", "Reverse Holofoil", "league-challenge-3rd-place", 449668, "Klefki [Call for Family | Dull Light]"], ["holo", "crosshatch", ["play-pokemon"], 1539, 126183, "Klefki - 66/119 (League Promo) [4th Place]", "066/119", "Reverse Holofoil", "league-challenge-4th-place", 449673, "Klefki [Call for Family | Dull Light]"]], "74": [["holo", "cosmos", [], 2289, 173113, "Hydreigon - 074/119 (Cosmos Holo)", "074/119", "Holofoil", "", 0, ""]], "77": [["holo", "cosmos", [], 2289, 173114, "Goodra - 77/119 (Cosmos Holo)", "077/119", "Holofoil", "", 0, ""]], "81": [["holo", "cosmos", [], 2374, 148386, "Blissey - 81/119 (Cosmos Holo)", "081/119", "Holofoil", "", 0, ""]], "93": [["holo", "crosshatch", ["play-pokemon"], 1539, 200602, "Dimension Valley - 93/119 (Pokemon League)", "093/119", "Reverse Holofoil", "", 371605, "Dimension Valley"]]};
const via='verified Phantom Forces printing via TCGCSV';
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

export function applyPhantomForcesPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={phantomForcesPrices:0,phantomForcesReverses:0,phantomForcesExtras:0,phantomForcesExtrasUnpriced:0};
 const holos=new Set([12, 17, 23, 24, 30, 34, 35, 43, 45, 50, 58, 62, 63, 65, 67, 69, 71, 74, 77, 86, 97, 98, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122]);
 const noParallel=new Set([23, 24, 34, 35, 58, 62, 65, 67, 97, 98, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122]);
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed] of cards){
  const id='xy4-'+number;
  const card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='xy4'&&keyName(c.name)===keyName(name)&&String(c.number)===String(number);
  if(!exact(card))continue;
  const history=exact(old)&&old.printingQuotesVersion===276?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket)=>{
   const current=(marketId?cm(direct,now,marketId,1521,listing,suffix):null)||
     (product?tcg(feeds,now,group,product,title,printedNumber,bucket):null);
   if(current)return current;
   if(!marketId&&!product)return null;
   const entry=marketId&&fresh(direct?.updated,now)?direct.catalogue?.get(marketId):null;
   const cmConflict=Boolean(entry&&(entry.idProduct!==marketId||entry.idExpansion!==1521||entry.name!==listing));
   const feed=feeds?.[group];
   const products=product&&fresh(feed?.updated,now)&&Array.isArray(feed.products)?feed.products.filter(row=>row.productId===product):[];
   const matched=products[0];
   const numbers=matched?.extendedData?.filter(f=>f.name==='Number')||[];
   const tcgConflict=products.length>0&&(products.length!==1||matched.categoryId!==3||matched.groupId!==group||matched.name!==title||numbers.length!==1||numbers[0].value!==printedNumber);
   for(const source of [history,card.printingQuotesVersion===276?card.printingQuotes||[]:[]]){
    const matches=source.filter(row=>signature(row.printing)===signature(p)&&!(row.quote?.currency==='EUR'?cmConflict:tcgConflict)&&retain(row.quote,now,marketId,suffix,product,bucket));
    if(matches.length===1)return matches[0].quote;
   }
   return null;
  };
  const rows=[];
  const add=(printing,quote)=>{rows.push({printing,quote,reason:quote?null:'verified_printing_quote_unavailable'});return Boolean(quote);};
  const baseFinish=holos.has(number)?'holo':'normal';
  const bucket=baseFinish==='holo'?'Holofoil':'Normal';
  const quote=resolve(printing(baseFinish),cmId,cmTitle,'',1494,tcgId,tcgTitle,printed,bucket);
  if(add(printing(baseFinish),quote))stats.phantomForcesPrices++;
  if(!noParallel.has(number)&&add(printing('reverse'),resolve(printing('reverse'),cmId,cmTitle,'-holo',1494,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.phantomForcesReverses++;
  for(const [type,foil,stamp,group,product,title,printedNumber,finish,subtype,marketId,marketName] of extras[number]||[]){
   const variant=printing(type,foil,stamp,subtype);
   if(add(variant,resolve(variant,marketId,marketName,'',group,product,title,printedNumber,finish)))stats.phantomForcesExtras++;
   else stats.phantomForcesExtrasUnpriced++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:276,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
