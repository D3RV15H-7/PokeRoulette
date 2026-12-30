import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';
// Exact numbered and separately released UK Primal Clash cards.
// Official expansion and theme decks: https://www.pokemon.com/uk/pokemon-tcg/xy-primal-clash
// UK Collector Chest: https://www.pokemon.com/uk/pokemon-tcg/product-gallery/pokemon-tcg-collector-chest
// Deck containing the non-Holo Manaphy: https://totalcards.net/products/pokemon-battle-arena-deck-mega-blastoise
// UK Vulpix launch includes a stamped card: https://mynintendonews.com/2017/10/12/vulpix-plush-now-available-at-build-a-bear-workshop-bulbasaur-coming-in-december/
const cards = [
 [1,"Weedle",273532,"Weedle [Multiply]",95885,"Weedle","1/160"],
 [2,"Kakuna",273533,"Kakuna [Bug Bite | Primal Clash]",95886,"Kakuna","2/160"],
 [3,"Beedrill",273534,"Beedrill [Allergic Shock | Twineedle]",95887,"Beedrill","3/160"],
 [4,"Tangela",273535,"Tangela [Absorb | Vine Whip]",95888,"Tangela","4/160"],
 [5,"Tangrowth",273536,"Tangrowth [Mega Drain | Grass Knot]",95889,"Tangrowth","5/160"],
 [6,"Treecko",273537,"Treecko [Quick Attack]",95890,"Treecko","6/160"],
 [7,"Grovyle",273538,"Grovyle [Pound | Agility]",95891,"Grovyle","7/160"],
 [8,"Sceptile",273539,"Sceptile [Nurture and Heal | Jungle Edge]",95892,"Sceptile","8/160"],
 [9,"Sceptile",273540,"Sceptile [Leaf Blade | Power Poison]",95893,"Sceptile (Omega)","9/160"],
 [10,"Lotad",273541,"Lotad [Beat]",95894,"Lotad","10/160"],
 [11,"Lombre",273542,"Lombre [Hook | Beat]",95895,"Lombre","11/160"],
 [12,"Ludicolo",273543,"Ludicolo [Captivating Rhythm | Solar Ray]",95896,"Ludicolo","12/160"],
 [13,"Surskit",273544,"Surskit [Stampede]",95897,"Surskit","13/160"],
 [14,"Masquerain",273545,"Masquerain [Spiral Gyration | Air Slash]",95898,"Masquerain","14/160"],
 [15,"Shroomish",273546,"Shroomish [Spore]",95899,"Shroomish","15/160"],
 [16,"Breloom",273547,"Breloom [Dynamic Punch | Mega Kick]",95900,"Breloom","16/160"],
 [17,"Volbeat",273548,"Volbeat [Acrobatics | Pester]",95901,"Volbeat","17/160"],
 [18,"Illumise",273549,"Illumise [Helping Hand | Twirling Sign]",95902,"Illumise","18/160"],
 [19,"Trevenant-EX",273550,"Trevenant EX [Dark Forest | Wood Blast]",95903,"Trevenant EX","19/160"],
 [20,"Vulpix",273551,"Vulpix [Roar | Gnaw]",95904,"Vulpix","20/160"],
 [21,"Ninetales",273552,"Ninetales [Barrier Shrine | Flickering Flames]",95905,"Ninetales","21/160"],
 [22,"Slugma",273553,"Slugma [Grass Fire | Ram]",95906,"Slugma","22/160"],
 [23,"Magcargo",273554,"Magcargo [Flame Burst | Flamethrower]",95907,"Magcargo","23/160"],
 [24,"Magcargo",273555,"Magcargo [Ram | Indomitable Blaze]",95908,"Magcargo (Omega)","24/160"],
 [25,"Torchic",273556,"Torchic [Ember]",95909,"Torchic","25/160"],
 [26,"Torchic",273557,"Torchic [Flare Bonus | Claw]",95918,"Torchic (Omega)","26/160"],
 [27,"Combusken",273558,"Combusken [Quick Attack | Spiral Kick]",95919,"Combusken","27/160"],
 [28,"Blaziken",273559,"Blaziken [Spreading Flames | Heat Blow]",95920,"Blaziken","28/160"],
 [29,"Camerupt-EX",273560,"Camerupt EX [Tumbling Attack | Explosive Jet]",95921,"Camerupt EX","29/160"],
 [30,"Horsea",273561,"Horsea [Bubble | Primal Clash]",95922,"Horsea","30/160"],
 [31,"Seadra",273562,"Seadra [Knockout Needle | Water Gun]",95923,"Seadra","31/160"],
 [32,"Staryu",273563,"Staryu [Lunge]",95924,"Staryu","32/160"],
 [33,"Mudkip",273564,"Mudkip [Tackle | Mud-Slap]",95925,"Mudkip","33/160"],
 [34,"Marshtomp",273565,"Marshtomp [Mud-Slap | Endeavor]",95926,"Marshtomp","34/160"],
 [35,"Swampert",273566,"Swampert [Water Arrow | Waterfall]",95927,"Swampert","35/160"],
 [36,"Swampert",273567,"Swampert [Diving Search | Hydro Pump]",95928,"Swampert (Alpha)","36/160"],
 [37,"Ludicolo",273568,"Ludicolo [Astonish | Splash Dance]",95929,"Ludicolo (Alpha)","37/160"],
 [38,"Wailord-EX",273569,"Wailord EX [Water Veil | High Breaching]",95930,"Wailord EX","38/160"],
 [39,"Barboach",273570,"Barboach [Rain Splash]",95931,"Barboach","39/160"],
 [40,"Whiscash",273571,"Whiscash [Amnesia | Rising Lunge]",95932,"Whiscash","40/160"],
 [41,"Whiscash",273572,"Whiscash [Water Gun | Earthquake]",95938,"Whiscash (Alpha)","41/160"],
 [42,"Corphish",273573,"Corphish [Vice Grip | Knock Off]",95939,"Corphish","42/160"],
 [43,"Feebas",273574,"Feebas [Float On]",95940,"Feebas","43/160"],
 [44,"Milotic",273575,"Milotic [Sparkling Ripples | Aqua Swirl]",95941,"Milotic","44/160"],
 [45,"Spheal",273576,"Spheal [Ball Roll]",95942,"Spheal (45)","45/160"],
 [46,"Spheal",273577,"Spheal [Ice Ball]",95944,"Spheal (46)","46/160"],
 [47,"Sealeo",273578,"Sealeo [Freezing Headbutt | Aurora Beam]",95945,"Sealeo","47/160"],
 [48,"Walrein",273579,"Walrein [Knock Over | Frozen Splash]",95946,"Walrein","48/160"],
 [49,"Clamperl",273580,"Clamperl [Shell Protection]",95947,"Clamperl","49/160"],
 [50,"Huntail",273581,"Huntail [Powerful Storm | Crunch]",95948,"Huntail","50/160"],
 [51,"Gorebyss",273582,"Gorebyss [Captivate | Psychic]",95949,"Gorebyss","51/160"],
 [52,"Gorebyss",273583,"Gorebyss [Psy Bolt]",95950,"Gorebyss (Alpha)","52/160"],
 [53,"Kyogre",273584,"Kyogre [Spring Tides | Ocean Cyclone]",95951,"Kyogre","53/160"],
 [54,"Kyogre-EX",273585,"Kyogre EX [Water Pulse | Giant Whirlpool]",95952,"Kyogre EX","54/160"],
 [55,"Primal Kyogre-EX",273586,"Primal Kyogre EX [Tidal Storm]",95953,"Primal Kyogre EX (Alpha)","55/160"],
 [56,"Manaphy",273587,"Manaphy [Deep Sea Swirl | Life Saver]",95954,"Manaphy","56/160"],
 [57,"Chinchou",273588,"Chinchou [Wave Splash]",95955,"Chinchou","57/160"],
 [58,"Lanturn",273589,"Lanturn [Dive | Take Down]",95956,"Lanturn","58/160"],
 [59,"Electrike",273590,"Electrike [Charge | Bite]",95957,"Electrike","59/160"],
 [60,"Electrike",273591,"Electrike [Thunder Fang]",95958,"Electrike (Omega)","60/160"],
 [61,"Manectric",273592,"Manectric [Lightning Turn | Electric Shock]",95959,"Manectric","61/160"],
 [62,"Tynamo",273593,"Tynamo [Water Splash]",95960,"Tynamo","62/160"],
 [63,"Eelektrik",273594,"Eelektrik [Gnaw | Buzz Flip]",95961,"Eelektrik","63/160"],
 [64,"Eelektrik",273595,"Eelektrik [Thrash]",95962,"Eelektrik (Alpha)","64/160"],
 [65,"Eelektross",273596,"Eelektross [Energy Connect | Electricannon]",95963,"Eelektross","65/160"],
 [66,"Nidoran ♀",273597,"Nidoran ♀ [Scratch | Bite]",95964,"Nidoran (F)","66/160"],
 [67,"Nidorina",273598,"Nidorina [Scratch | Strength]",95965,"Nidorina","67/160"],
 [68,"Nidoqueen",273599,"Nidoqueen [Double Kick | Poison Fang]",95966,"Nidoqueen","68/160"],
 [69,"Nidoqueen",273600,"Nidoqueen [Poison Jab | Dynamite Punch]",95967,"Nidoqueen (Omega)","69/160"],
 [70,"Tentacool",273601,"Tentacool [Lost in the Waves]",95968,"Tentacool","70/160"],
 [71,"Tentacool",273602,"Tentacool [Psyshot]",95969,"Tentacool (Alpha)","71/160"],
 [72,"Tentacruel",273603,"Tentacruel [Dancing Tentacles | Stick and Absorb]",95970,"Tentacruel","72/160"],
 [73,"Starmie",273604,"Starmie [Synchro Star]",95971,"Starmie","73/160"],
 [74,"Rhyhorn",273605,"Rhyhorn [Take Down]",95972,"Rhyhorn","74/160"],
 [75,"Rhydon",273606,"Rhydon [Take Down | Horn Drill]",95973,"Rhydon","75/160"],
 [76,"Rhyperior",273607,"Rhyperior [Rock Shower | Stone Edge]",95974,"Rhyperior","76/160"],
 [77,"Rhyperior",273608,"Rhyperior [Rock Wall | Hammer Arm]",95975,"Rhyperior (Omega)","77/160"],
 [78,"Nosepass",273609,"Nosepass [Stiffen | Ram]",95976,"Nosepass","78/160"],
 [79,"Meditite",273610,"Meditite [Smack]",95977,"Meditite","79/160"],
 [80,"Medicham",273611,"Medicham [Pure Power | Windmill Kick]",95978,"Medicham","80/160"],
 [81,"Medicham",273612,"Medicham [Calm Mind | Yoga Kick]",95979,"Medicham (Omega)","81/160"],
 [82,"Trapinch",273613,"Trapinch [Gnaw | Mud-Slap]",95980,"Trapinch","82/160"],
 [83,"Solrock",273614,"Solrock [Solar Generator | Knock Away]",95981,"Solrock","83/160"],
 [84,"Groudon",273615,"Groudon [Rock Smash | Break Ground]",95982,"Groudon","84/160"],
 [85,"Groudon-EX",273616,"Groudon EX [Rip Claw | Massive Rend]",95983,"Groudon EX","85/160"],
 [86,"Primal Groudon-EX",273617,"Primal Groudon EX [Gaia Volcano]",95984,"Primal Groudon EX (Omega)","86/160"],
 [87,"Hippopotas",273618,"Hippopotas [Tackle | Rolling Tackle]",95985,"Hippopotas","87/160"],
 [88,"Hippowdon",273619,"Hippowdon [Resistance Desert | Double-Edge]",95986,"Hippowdon","88/160"],
 [89,"Drilbur",273620,"Drilbur [Fury Swipes]",95987,"Drilbur","89/160"],
 [90,"Diggersby",273621,"Diggersby [Ear Dig | Hammer In]",95988,"Diggersby","90/160"],
 [91,"Sharpedo-EX",273622,"Sharpedo EX [Hunt | Jagged Fang]",95989,"Sharpedo EX","91/160"],
 [92,"Crawdaunt",273623,"Crawdaunt [Unruly Claw | Crabhammer]",95990,"Crawdaunt","92/160"],
 [93,"Aggron-EX",273624,"Aggron EX [Steel Headbutt | Raging Hammer]",95991,"Aggron EX","93/160"],
 [94,"M Aggron-EX",273625,"MAggron EX [Megaton Slam]",95992,"M Aggron EX","94/160"],
 [95,"Probopass",273626,"Probopass [Triple Smash | Reinforced Nose]",95993,"Probopass","95/160"],
 [96,"Excadrill",273627,"Excadrill [Drill Run | Straight Claw]",95994,"Excadrill","96/160"],
 [97,"Excadrill",273628,"Excadrill [Dredge | Mach Claw]",95995,"Excadrill (Omega)","97/160"],
 [98,"Honedge",273629,"Honedge [Metal Sound | Primal Clash]",95996,"Honedge","98/160"],
 [99,"Doublade",273630,"Doublade [False Swipe | Slash]",95997,"Doublade","99/160"],
 [100,"Aegislash",273631,"Aegislash [Miracle Guard | Protect Charge]",95998,"Aegislash","100/160"],
 [101,"Mr. Mime",273632,"Mr. Mime [Trick | Lock Up]",95999,"Mr. Mime","101/160"],
 [102,"Marill",273633,"Marill [Tackle | Rollout]",96000,"Marill","102/160"],
 [103,"Azumarill",273634,"Azumarill [Bubble Beam | Superpower]",96001,"Azumarill","103/160"],
 [104,"Azumarill",273635,"Azumarill [Tail Rap | Dwindling Wave]",96002,"Azumarill (Alpha)","104/160"],
 [105,"Gardevoir-EX",273636,"Gardevoir EX [Life Leap | Shining Wind]",96003,"Gardevoir EX","105/160"],
 [106,"M Gardevoir-EX",273637,"MGardevoir EX [Brilliant Arrow]",96004,"M Gardevoir EX","106/160"],
 [107,"Kingdra",273638,"Kingdra [Shred | Twister]",96005,"Kingdra","107/160"],
 [108,"Kingdra",273639,"Kingdra [Gather Strength | Dragon Blast]",96006,"Kingdra (Alpha)","108/160"],
 [109,"Vibrava",273640,"Vibrava [Sand Attack | Super Vibration]",96007,"Vibrava","109/160"],
 [110,"Flygon",273641,"Flygon [Sand Flap | Sand Tomb]",96008,"Flygon","110/160"],
 [111,"Zigzagoon",273642,"Zigzagoon [Sand Attack | Headbutt]",96009,"Zigzagoon","111/160"],
 [112,"Linoone",273643,"Linoone [Fury Swipes | Dash Attack]",96010,"Linoone","112/160"],
 [113,"Skitty",273644,"Skitty [Charm | Tail Smack]",96011,"Skitty","113/160"],
 [114,"Delcatty",273645,"Delcatty [Replace | Play Rough]",96012,"Delcatty","114/160"],
 [115,"Spinda",273646,"Spinda [Staggering Steps | Uproar]",96013,"Spinda","115/160"],
 [116,"Bidoof",273647,"Bidoof [Gnaw | Scrunch]",96014,"Bidoof","116/160"],
 [117,"Bidoof",273648,"Bidoof [Drench]",96015,"Bidoof (Alpha)","117/160"],
 [118,"Bibarel",273649,"Bibarel [Yawn | Continuous Headbutt]",96016,"Bibarel","118/160"],
 [119,"Bouffalant",273650,"Bouffalant [Sap Sipper | Derail]",96017,"Bouffalant","119/160"],
 [120,"Bunnelby",273651,"Bunnelby [Trip Over]",96018,"Bunnelby","120/160"],
 [121,"Bunnelby",273652,"Bunnelby [Burrow | Rototiller]",96019,"Bunnelby (Omega)","121/160"],
 [122,"Acro Bike",273653,"Acro Bike",96020,"Acro Bike","122/160"],
 [123,"Aggron Spirit Link",273654,"Aggron Spirit Link",96063,"Aggron Spirit Link","123/160"],
 [124,"Archie's Ace in the Hole",273655,"Archie's Ace in the Hole",96022,"Archie's Ace in the Hole","124/160"],
 [125,"Dive Ball",273656,"Dive Ball",96023,"Dive Ball","125/160"],
 [126,"Energy Retrieval",273657,"Energy Retrieval",96024,"Energy Retrieval","126/160"],
 [127,"Escape Rope",273658,"Escape Rope",96025,"Escape Rope","127/160"],
 [128,"Exp. Share",273659,"Exp. Share",96026,"Exp. Share","128/160"],
 [129,"Fresh Water Set",273660,"Fresh Water Set",96027,"Fresh Water Set","129/160"],
 [130,"Gardevoir Spirit Link",273661,"Gardevoir Spirit Link",96028,"Gardevoir Spirit Link","130/160"],
 [131,"Groudon Spirit Link",273662,"Groudon Spirit Link",96029,"Groudon Spirit Link","131/160"],
 [132,"Kyogre Spirit Link",273663,"Kyogre Spirit Link",96030,"Kyogre Spirit Link","132/160"],
 [133,"Maxie's Hidden Ball Trick",273664,"Maxie's Hidden Ball Trick",96031,"Maxie's Hidden Ball Trick","133/160"],
 [134,"Professor Birch's Observations",273665,"Professor Birch's Observations",96032,"Professor Birch's Observations","134/160"],
 [135,"Rare Candy",273666,"Rare Candy",96033,"Rare Candy","135/160"],
 [136,"Repeat Ball",273667,"Repeat Ball",96034,"Repeat Ball","136/160"],
 [137,"Rough Seas",273668,"Rough Seas",96035,"Rough Seas","137/160"],
 [138,"Scorched Earth",273669,"Scorched Earth",96036,"Scorched Earth","138/160"],
 [139,"Shrine of Memories",273670,"Shrine of Memories",96037,"Shrine of Memories","139/160"],
 [140,"Silent Lab",273671,"Silent Lab",96038,"Silent Lab","140/160"],
 [141,"Teammates",273672,"Teammates",96039,"Teammates","141/160"],
 [142,"Weakness Policy",273673,"Weakness Policy",96040,"Weakness Policy","142/160"],
 [143,"Shield Energy",273674,"Shield Energy",96041,"Shield Energy","143/160"],
 [144,"Wonder Energy",273675,"Wonder Energy",96042,"Wonder Energy","144/160"],
 [145,"Trevenant-EX",273676,"Trevenant EX [Dark Forest | Wood Blast]",96043,"Trevenant EX (145 Full Art)","145/160"],
 [146,"Camerupt-EX",273677,"Camerupt EX [Tumbling Attack | Explosive Jet]",96044,"Camerupt EX (146 Full Art)","146/160"],
 [147,"Wailord-EX",273678,"Wailord EX [Water Veil | High Breaching]",96045,"Wailord EX (147 Full Art)","147/160"],
 [148,"Kyogre-EX",273679,"Kyogre EX [Water Pulse | Giant Whirlpool]",96046,"Kyogre EX (148 Full Art)","148/160"],
 [149,"Primal Kyogre-EX",273680,"Primal Kyogre EX [Tidal Storm]",96047,"Primal Kyogre EX (Alpha - 149 Full Art)","149/160"],
 [150,"Groudon-EX",273681,"Groudon EX [Rip Claw | Massive Rend]",96048,"Groudon EX (150 Full Art)","150/160"],
 [151,"Primal Groudon-EX",273682,"Primal Groudon EX [Gaia Volcano]",96049,"Primal Groudon EX (Omega - 151 Full Art)","151/160"],
 [152,"Sharpedo-EX",273683,"Sharpedo EX [Hunt | Jagged Fang]",96050,"Sharpedo EX (152 Full Art)","152/160"],
 [153,"Aggron-EX",273684,"Aggron EX [Steel Headbutt | Raging Hammer]",96051,"Aggron EX (153 Full Art)","153/160"],
 [154,"M Aggron-EX",273685,"MAggron EX [Megaton Slam]",96052,"M Aggron EX (154 Full Art)","154/160"],
 [155,"Gardevoir-EX",273686,"Gardevoir EX [Life Leap | Shining Wind]",96053,"Gardevoir EX (155 Full Art)","155/160"],
 [156,"M Gardevoir-EX",273687,"MGardevoir EX [Brilliant Arrow]",96054,"M Gardevoir EX (156 Full Art)","156/160"],
 [157,"Archie's Ace in the Hole",273688,"Archie's Ace in the Hole",96055,"Archie's Ace in the Hole (157 Full Art)","157/160"],
 [158,"Maxie's Hidden Ball Trick",273689,"Maxie's Hidden Ball Trick",96056,"Maxie's Hidden Ball Trick (158 Full Art)","158/160"],
 [159,"Professor Birch's Observations",273690,"Professor Birch's Observations",96057,"Professor Birch's Observations (159 Full Art)","159/160"],
 [160,"Teammates",273691,"Teammates",96058,"Teammates (160 Full Art)","160/160"],
 [161,"Dive Ball",273692,"Dive Ball",96059,"Dive Ball (161 Secret Rare)","161/160"],
 [162,"Enhanced Hammer",273693,"Enhanced Hammer",96060,"Enhanced Hammer (162 Secret Rare)","162/160"],
 [163,"Switch",273694,"Switch",96061,"Switch (163 Secret Rare)","163/160"],
 [164,"Weakness Policy",273695,"Weakness Policy",96062,"Weakness Policy (164 Secret Rare)","164/160"],
];
const extras={"6":[["holo","sheen",[],2374,212048,"Treecko - 6/160 (Sheen Holo)","006/160","Holofoil","",0,""]],"20":[["normal","",["build-a-bear"],2374,155088,"Vulpix - 20/160 (Build-A-Bear Workshop Exclusive)","020/160","Normal","",0,""]],"25":[["holo","sheen",[],2374,212047,"Torchic - 25/160 (Sheen Holo)","025/160","Holofoil","",0,""]],"33":[["holo","sheen",[],2374,212046,"Mudkip - 33/160 (Sheen Holo)","033/160","Holofoil","",0,""]],"44":[["normal","",[],1840,123626,"Milotic - 44/160 (XY Primal Clash)","044/160","Normal","",0,""]],"53":[["holo","cracked-ice",[],1840,131320,"Kyogre - 53/160 (Cracked Ice Holo)","053/160","Holofoil","",0,""]],"56":[["normal","",[],1840,177164,"Manaphy - 56/160 (Battle Arena Deck Exclusive)","056/160","Normal","",0,""]],"61":[["normal","",[],1840,131322,"Manectric - 61/160 (XY Primal Clash)","061/160","Normal","",0,""]],"84":[["holo","cracked-ice",[],1840,131321,"Groudon - 84/160 (XY Primal Clash)","084/160","Holofoil","",0,""]]};
const via='verified Primal Clash printing via TCGCSV';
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
 const underMarketFloor=positive(t)&&positive(l)&&positive(w)&&positive(m)&&t<l&&t<.2*Math.min(w,m);
 const field=!underMarketFloor&&!sparseSpike&&!highSpike&&!thinSpike&&!lowerThanRecent&&!trendProblem(t,w,m,l)?'trend':usableWeekly(w,m,d,l)?'avg7':rollingAverageFallbackField(get);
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
 .replace(/♀/g,' female').replace(/♂/g,' male').replace(/[’‘]/g,"'").replace(/[-–](?=EX\b)/ig,' ').replace(/\s*lv\.?x$/,'').replace(/\s*\(shiny\)$/,'').replace(/\s+/g,' ').trim();

export function applyPrimalClashPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={primalClashPrices:0,primalClashReverses:0,primalClashExtras:0,primalClashExtrasUnpriced:0};
 const holos=new Set([9,12,19,28,29,36,38,44,50,54,55,56,61,65,77,80,85,86,88,91,92,93,94,97,100,104,105,106,108,110,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164]);
 const noParallel=new Set([19,29,38,54,55,85,86,91,93,94,105,106,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164]);
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed] of cards){
  const id='xy5-'+number;
  const card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='xy5'&&keyName(c.name)===keyName(name)&&String(c.number)===String(number);
  if(!exact(card))continue;
  const history=exact(old)&&old.printingQuotesVersion===277?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket)=>{
   const entry=direct?.catalogue?.get(marketId);
   const cmConflict=Boolean(marketId&&fresh(direct?.updated,now)&&entry&&
     (entry.idProduct!==marketId||entry.idExpansion!==1585||entry.name!==listing));
   const feed=feeds?.[group];
   const entries=product&&fresh(feed?.updated,now)&&Array.isArray(feed.products)?feed.products.filter(x=>x.productId===product):[];
   const tcgConflict=Boolean(entries.length&&(entries.length!==1||entries[0].categoryId!==3||
     entries[0].groupId!==group||entries[0].name!==title||
     JSON.stringify(entries[0].extendedData?.filter(f=>f.name==='Number').map(f=>f.value))!==JSON.stringify([printedNumber])));
   const current=(!cmConflict&&marketId?cm(direct,now,marketId,1585,listing,suffix):null)||
     (!tcgConflict&&product?tcg(feeds,now,group,product,title,printedNumber,bucket):null);
   if(current)return {quote:current,conflict:false};
   for(const source of [history,card.printingQuotesVersion===277?card.printingQuotes||[]:[]]){
    const matches=source.filter(row=>signature(row.printing)===signature(p)&&
     retain(row.quote,now,cmConflict?null:marketId,suffix,tcgConflict?null:product,bucket));
    if(matches.length===1)return {quote:matches[0].quote,conflict:false};
   }
   return {quote:null,conflict:cmConflict||tcgConflict};
  };
  const rows=[];
  const add=(printing,{quote,conflict})=>{rows.push({printing,quote,reason:quote?null:conflict?'verified_printing_source_conflict':'verified_printing_quote_unavailable'});return Boolean(quote);};
  const baseFinish=holos.has(number)?'holo':'normal';
  const bucket=baseFinish==='holo'?'Holofoil':'Normal';
  const base=resolve(printing(baseFinish),cmId,cmTitle,'',1509,tcgId,tcgTitle,printed,bucket);
  const {quote}=base;
  if(add(printing(baseFinish),base))stats.primalClashPrices++;
  if(!noParallel.has(number)&&add(printing('reverse'),resolve(printing('reverse'),cmId,cmTitle,'-holo',1509,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.primalClashReverses++;
  for(const [type,foil,stamp,group,product,title,printedNumber,finish,subtype,marketId,marketName] of extras[number]||[]){
   const variant=printing(type,foil,stamp,subtype);
   if(add(variant,resolve(variant,marketId,marketName,'',group,product,title,printedNumber,finish)))stats.primalClashExtras++;
   else stats.primalClashExtrasUnpriced++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:277,rejectCachedQuote:true,
   noPriceReason:rows[0]?.reason||null,identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
