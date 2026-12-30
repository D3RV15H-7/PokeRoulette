import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// The official English checklist marks two physically different #17 Vivillon patterns.
// https://assets.pokemon.com/assets/cms2/pdf/trading-card-game/checklist/xy1_web_cardlist_en.pdf
// The existing #17 base stays Meadow; High Plains has its own exact listing, not a reused Meadow quote.
// https://www.cardmarket.com/en/Pokemon/Products/Singles/XY/Vivillon-V2-XY17
// UK Talonflame: https://totalcards.net/products/xy-phantom-forces-checklane-blister-pair-talonflame-greninja
// UK Pikachu: TPCi press release mirrored at https://pocketmonsters.net/news/1801
// UK league placement stamps: https://suttoncoldfieldpokeclub.weebly.com/rustboro-league-challenge.html
// and the same club's Delphox and Greninja League Challenge event archives.
// TCGplayer Furfrou 164178 has a feed denominator typo (114/116); its named product and card front say 114/146.
const cards = [
 [1,"Venusaur-EX",281338,"Venusaur EX [Poison Powder | Jungle Hammer]",90324,"Venusaur EX","1/146"],
 [2,"M Venusaur-EX",281339,"MVenusaur EX [Crisis Vine]",86955,"M Venusaur EX","2/146"],
 [3,"Weedle",281340,"Weedle [Leaf Munch]",90548,"Weedle","3/146"],
 [4,"Kakuna",281341,"Kakuna [Harden]",86417,"Kakuna","4/146"],
 [5,"Beedrill",281342,"Beedrill [Poison Jab | Flash Needle]",83774,"Beedrill","5/146"],
 [6,"Ledyba",281343,"Ledyba [Spinning Attack]",86706,"Ledyba","6/146"],
 [7,"Ledian",281344,"Ledian [Tackle | Mach Punch]",86696,"Ledian","7/146"],
 [8,"Volbeat",281345,"Volbeat [Luring Glow | Signal Beam]",90401,"Volbeat","8/146"],
 [9,"Illumise",281346,"Illumise [Pheromotion | Quick Attack]",86269,"Illumise","9/146"],
 [10,"Pansage",281347,"Pansage [Vine Whip | Leech Seed]",87938,"Pansage","10/146"],
 [11,"Simisage",281348,"Simisage [Torment | Solar Beam]",89224,"Simisage","11/146"],
 [12,"Chespin",281349,"Chespin [Pin Missile]",84269,"Chespin","12/146"],
 [13,"Quilladin",281350,"Quilladin [Scrunch | Wood Hammer]",88489,"Quilladin","13/146"],
 [14,"Chesnaught",281351,"Chesnaught [Spiky Shield | Touchdown]",84267,"Chesnaught","14/146"],
 [15,"Scatterbug",281352,"Scatterbug [Bug Bite]",88943,"Scatterbug","15/146"],
 [16,"Spewpa",281353,"Spewpa [Bug Bite | Stun Spore]",89444,"Spewpa","16/146"],
 [17,"Vivillon",281354,"Vivillon [Conversion Powder | Colorful Wind]",91249,"Vivillon (Meadow [Pink])","17/146"],
 [18,"Skiddo",281355,"Skiddo [Lead | Tackle]",89251,"Skiddo","18/146"],
 [19,"Gogoat",281356,"Gogoat [Lead | Charge Dash]",85789,"Gogoat","19/146"],
 [20,"Slugma",281357,"Slugma [Flamethrower]",89347,"Slugma","20/146"],
 [21,"Magcargo",281358,"Magcargo [Magma Mantle | Heat Blast]",87018,"Magcargo","21/146"],
 [22,"Pansear",281359,"Pansear [Live Coal | Fireworks]",87945,"Pansear","22/146"],
 [23,"Simisear",281360,"Simisear [Yawn | Flamethrower]",89230,"Simisear","23/146"],
 [24,"Fennekin",281361,"Fennekin [Will-O-Wisp]",85409,"Fennekin","24/146"],
 [25,"Braixen",281362,"Braixen [Clairvoyant Eye | Fire Tail Slap]",83948,"Braixen","25/146"],
 [26,"Delphox",281363,"Delphox [Mystical Fire | Blaze Ball]",84752,"Delphox","26/146"],
 [27,"Fletchinder",281364,"Fletchinder [Flame Charge | Fire Wing]",85506,"Fletchinder","27/146"],
 [28,"Talonflame",281365,"Talonflame [Devastating Wind | Flare Blitz]",89739,"Talonflame","28/146"],
 [29,"Blastoise-EX",281366,"Blastoise EX [Rapid Spin | Splash Bomb]",83901,"Blastoise EX","29/146"],
 [30,"M Blastoise-EX",281367,"MBlastoise EX [Hydro Bombard]",86954,"M Blastoise EX","30/146"],
 [31,"Shellder",281368,"Shellder [Rain Splash]",89139,"Shellder","31/146"],
 [32,"Cloyster",281369,"Cloyster [Clamp Crush | Spike Cannon]",84375,"Cloyster","32/146"],
 [33,"Staryu",281370,"Staryu [Reckless Charge]",89554,"Staryu","33/146"],
 [34,"Starmie",281371,"Starmie [Recover | Core Splash]",89539,"Starmie","34/146"],
 [35,"Lapras",281372,"Lapras [Seafaring | Hydro Pump]",86625,"Lapras","35/146"],
 [36,"Corsola",281373,"Corsola [Refresh | Spiny Rush]",84444,"Corsola","36/146"],
 [37,"Panpour",281374,"Panpour [Wave Splash | Water Splash]",87930,"Panpour","37/146"],
 [38,"Simipour",281375,"Simipour [Recycle | Surf]",89220,"Simipour","38/146"],
 [39,"Froakie",281376,"Froakie [Bounce]",85567,"Froakie","39/146"],
 [40,"Frogadier",281377,"Frogadier [Lick]",85570,"Frogadier","40/146"],
 [41,"Greninja",281378,"Greninja [Water Shuriken | Mist Slash]",85902,"Greninja","41/146"],
 [42,"Pikachu",281379,"Pikachu [Nuzzle | Quick Attack]",88106,"Pikachu","42/146"],
 [43,"Raichu",281380,"Raichu [Circle Circuit | Thunderbolt]",88523,"Raichu","43/146"],
 [44,"Voltorb",281381,"Voltorb [Destiny Burst | Rollout]",90425,"Voltorb","44/146"],
 [45,"Electrode",281382,"Electrode [Eerie Impulse | Rollout]",85163,"Electrode","45/146"],
 [46,"Emolga-EX",281383,"Emolga EX [Energy Glide | Electron Crush]",85195,"Emolga EX","46/146"],
 [47,"Ekans",281384,"Ekans [Bite]",85104,"Ekans","47/146"],
 [48,"Arbok",281385,"Arbok [Gastro Acid | Poison Jab]",83571,"Arbok","48/146"],
 [49,"Spoink",281386,"Spoink [Splash | XY]",89480,"Spoink","49/146"],
 [50,"Grumpig",281387,"Grumpig [Tricky Steps | Psybeam]",85973,"Grumpig","50/146"],
 [51,"Venipede",281388,"Venipede [Poison Sting | XY]",90297,"Venipede","51/146"],
 [52,"Whirlipede",281389,"Whirlipede [Continuous Tumble]",90573,"Whirlipede","52/146"],
 [53,"Scolipede",281390,"Scolipede [Random Peck | Poison Ring]",88971,"Scolipede","53/146"],
 [54,"Phantump",281391,"Phantump [Astonish | Hook]",88006,"Phantump","54/146"],
 [55,"Trevenant",281392,"Trevenant [Forest's Curse | Tree Slam]",90047,"Trevenant","55/146"],
 [56,"Pumpkaboo",281393,"Pumpkaboo [Confuse Ray]",88444,"Pumpkaboo","56/146"],
 [57,"Gourgeist",281394,"Gourgeist [Eerie Voice | Spirit Scream]",85860,"Gourgeist","57/146"],
 [58,"Diglett",281395,"Diglett [Mine | Mud Slap]",84827,"Diglett","58/146"],
 [59,"Dugtrio",281396,"Dugtrio [Earthquake | Rock Tumble]",85005,"Dugtrio","59/146"],
 [60,"Rhyhorn",281397,"Rhyhorn [Dig Out | Horn Drill]",88744,"Rhyhorn","60/146"],
 [61,"Rhydon",281398,"Rhydon [Horn Drill | Mad Mountain]",88736,"Rhydon","61/146"],
 [62,"Rhyperior",281399,"Rhyperior [Rock Blast | Rock Wrecker]",88747,"Rhyperior","62/146"],
 [63,"Lunatone",281400,"Lunatone [Double Draw | Moonblast]",86930,"Lunatone","63/146"],
 [64,"Solrock",281401,"Solrock [Cosmic Spin | Solar Beam]",89432,"Solrock","64/146"],
 [65,"Timburr",281402,"Timburr [Pummel]",89917,"Timburr","65/146"],
 [66,"Gurdurr",281403,"Gurdurr [Pummel | Hammer Arm]",85984,"Gurdurr","66/146"],
 [67,"Conkeldurr",281404,"Conkeldurr [Wake-Up Slap | Dynamic Punch]",84421,"Conkeldurr","67/146"],
 [68,"Sableye",281405,"Sableye [Filch | Rip Claw]",88857,"Sableye","68/146"],
 [69,"Sandile",281406,"Sandile [Ram | Darkness Fang]",88917,"Sandile","69/146"],
 [70,"Krokorok",281407,"Krokorok [Crunch | Darkness Fang]",86540,"Krokorok","70/146"],
 [71,"Krookodile",281408,"Krookodile [Bother | Knock Back]",86545,"Krookodile","71/146"],
 [72,"Zorua",281409,"Zorua [Scratch | Nasty Plot]",90764,"Zorua","72/146"],
 [73,"Zoroark",281410,"Zoroark [Corner | Night Claw]",90756,"Zoroark","73/146"],
 [74,"Inkay",281411,"Inkay [Upside-Down Evolution | Confusion Wave]",86283,"Inkay (74)","74/146"],
 [75,"Inkay",281412,"Inkay [Tackle | Puncture]",86284,"Inkay (75)","75/146"],
 [76,"Malamar",281413,"Malamar [Mental Trash | Distortion Beam]",87136,"Malamar (76)","76/146"],
 [77,"Malamar",281414,"Malamar [Mental Panic | Puncture]",87137,"Malamar (77)","77/146"],
 [78,"Yveltal",281415,"Yveltal [Oblivion Wing | Darkness Blade]",90697,"Yveltal","78/146"],
 [79,"Yveltal-EX",281416,"Yveltal EX [Evil Ball | Y Cyclone]",90699,"Yveltal EX","79/146"],
 [80,"Skarmory-EX",281417,"Skarmory EX [Joust | Tailspin Piledriver]",89248,"Skarmory EX","80/146"],
 [81,"Pawniard",281418,"Pawniard [Cut Down | Metal Claw]",87972,"Pawniard","81/146"],
 [82,"Bisharp",281419,"Bisharp [Metal Sound | Metal Wallop]",83846,"Bisharp","82/146"],
 [83,"Honedge",281420,"Honedge [Pierce]",86166,"Honedge","83/146"],
 [84,"Doublade",281421,"Doublade [Dual Blades]",84881,"Doublade","84/146"],
 [85,"Aegislash",281422,"Aegislash [Stance Change | Buster Swing]",83462,"Aegislash (85)","85/146"],
 [86,"Aegislash",281423,"Aegislash [Stance Change | King's Shield]",83463,"Aegislash (86)","86/146"],
 [87,"Jigglypuff",281424,"Jigglypuff [Rollout | Heartfelt Song]",86322,"Jigglypuff (87)","87/146"],
 [88,"Jigglypuff",281425,"Jigglypuff [Body Slam]",86323,"Jigglypuff (88)","88/146"],
 [89,"Wigglytuff",281426,"Wigglytuff [Gather Energy | Hocus Pinkus]",90601,"Wigglytuff (89)","89/146"],
 [90,"Wigglytuff",281427,"Wigglytuff [Balloon Barrage | Double-Edge]",90602,"Wigglytuff (90)","90/146"],
 [91,"Mr. Mime",281428,"Mr. Mime [Massage | Slap Down]",87596,"Mr. Mime","91/146"],
 [92,"Spritzee",281429,"Spritzee [Sweet Scent | Flop]",89481,"Spritzee","92/146"],
 [93,"Aromatisse",281430,"Aromatisse [Fairy Transfer | Fairy Wind]",83627,"Aromatisse","93/146"],
 [94,"Swirlix",281431,"Swirlix [Tackle | Fairy Wind]",89707,"Swirlix","94/146"],
 [95,"Slurpuff",281432,"Slurpuff [Sweet Veil | Draining Kiss]",89349,"Slurpuff","95/146"],
 [96,"Xerneas",281433,"Xerneas [Geomancy | Rainbow Spear]",90669,"Xerneas","96/146"],
 [97,"Xerneas-EX",281434,"Xerneas EX [Break Through | X Blast]",90671,"Xerneas EX","97/146"],
 [98,"Doduo",281435,"Doduo [Double Hit]",84867,"Doduo","98/146"],
 [99,"Dodrio",281436,"Dodrio [Rage | Endeavor]",84856,"Dodrio","99/146"],
 [100,"Tauros",281437,"Tauros [Take Down | Seething Anger]",89767,"Tauros","100/146"],
 [101,"Dunsparce",281438,"Dunsparce [Glare | Second Bite]",85015,"Dunsparce","101/146"],
 [102,"Taillow",281439,"Taillow [Aerial Ace]",89737,"Taillow","102/146"],
 [103,"Swellow",281440,"Swellow [Drive Off | Wing Attack]",89695,"Swellow","103/146"],
 [104,"Skitty",281441,"Skitty [Heal Bell | Tail Whap]",89271,"Skitty","104/146"],
 [105,"Delcatty",281442,"Delcatty [Energy Salon | Fake Out]",84743,"Delcatty","105/146"],
 [106,"Bidoof",281443,"Bidoof [Hyper Fang]",83830,"Bidoof","106/146"],
 [107,"Bibarel",281444,"Bibarel [Double Headbutt | Hypno Headbutt]",83822,"Bibarel","107/146"],
 [108,"Lillipup",281445,"Lillipup [Tackle | Bite]",86802,"Lillipup","108/146"],
 [109,"Herdier",281446,"Herdier [Bite | Jump On]",86072,"Herdier","109/146"],
 [110,"Stoutland",281447,"Stoutland [Bite Off | Wild Barking]",89573,"Stoutland","110/146"],
 [111,"Bunnelby",281448,"Bunnelby [Dig]",84046,"Bunnelby","111/146"],
 [112,"Diggersby",281449,"Diggersby [Pickup | Dig]",84816,"Diggersby","112/146"],
 [113,"Fletchling",281450,"Fletchling [Me First | Peck]",85507,"Fletchling","113/146"],
 [114,"Furfrou",281451,"Furfrou [Fur Coat | Energy Cutoff]",85586,"Furfrou","114/146"],
 [115,"Cassius",281452,"Cassius",84124,"Cassius","115/146"],
 [116,"Evosoda",281453,"Evosoda",85335,"Evosoda","116/146"],
 [117,"Fairy Garden",281454,"Fairy Garden",85379,"Fairy Garden","117/146"],
 [118,"Great Ball",281455,"Great Ball",85901,"Great Ball","118/146"],
 [119,"Hard Charm",281456,"Hard Charm",86009,"Hard Charm","119/146"],
 [120,"Max Revive",281457,"Max Revive",87269,"Max Revive","120/146"],
 [121,"Muscle Band",281458,"Muscle Band",87658,"Muscle Band","121/146"],
 [122,"Professor Sycamore",281459,"Professor Sycamore",88409,"Professor Sycamore","122/146"],
 [123,"Professor's Letter",281460,"Professor's Letter",88410,"Professor's Letter","123/146"],
 [124,"Red Card",281461,"Red Card",88655,"Red Card","124/146"],
 [125,"Roller Skates",281462,"Roller Skates",88808,"Roller Skates","125/146"],
 [126,"Shadow Circle",281463,"Shadow Circle",89095,"Shadow Circle","126/146"],
 [127,"Shauna",281464,"Shauna",89105,"Shauna","127/146"],
 [128,"Super Potion",281465,"Super Potion",89630,"Super Potion","128/146"],
 [129,"Team Flare Grunt",281466,"Team Flare Grunt",89804,"Team Flare Grunt","129/146"],
 [130,"Double Colorless Energy",281467,"Double Colorless Energy",84886,"Double Colorless Energy","130/146"],
 [131,"Rainbow Energy",281468,"Rainbow Energy",88549,"Rainbow Energy","131/146"],
 [132,"Grass Energy",281469,"Grass Energy",85883,"Grass Energy","132/146"],
 [133,"Fire Energy",281470,"Fire Energy",85468,"Fire Energy","133/146"],
 [134,"Water Energy",281471,"Water Energy",90528,"Water Energy","134/146"],
 [135,"Lightning Energy",281472,"Lightning Energy",86784,"Lightning Energy","135/146"],
 [136,"Psychic Energy",281473,"Psychic Energy",88428,"Psychic Energy","136/146"],
 [137,"Fighting Energy",281474,"Fighting Energy",85448,"Fighting Energy","137/146"],
 [138,"Darkness Energy",281475,"Darkness Energy",84681,"Darkness Energy (Basic)","138/146"],
 [139,"Metal Energy",281476,"Metal Energy",87354,"Metal Energy (Basic)","139/146"],
 [140,"Fairy Energy",281477,"Fairy Energy",85377,"Fairy Energy","140/146"],
 [141,"Venusaur-EX",281478,"Venusaur EX [Poison Powder | Jungle Hammer]",90325,"Venusaur EX (141 Full Art)","141/146"],
 [142,"Blastoise-EX",281479,"Blastoise EX [Rapid Spin | Splash Bomb]",83902,"Blastoise EX (142 Full Art)","142/146"],
 [143,"Emolga-EX",281480,"Emolga EX [Energy Glide | Electron Crush]",85196,"Emolga EX (143 Full Art)","143/146"],
 [144,"Yveltal-EX",281481,"Yveltal EX [Evil Ball | Y Cyclone]",90700,"Yveltal EX (144 Full Art)","144/146"],
 [145,"Skarmory-EX",281482,"Skarmory EX [Joust | Tailspin Piledriver]",89249,"Skarmory EX (145 Full Art)","145/146"],
 [146,"Xerneas-EX",281483,"Xerneas EX [Break Through | X Blast]",90672,"Xerneas EX (146 Full Art)","146/146"]
];
const extras={"17":[["holo","",[],1387,90395,"Vivillon (High Plains [Orange])","17/146","Holofoil","high-plains",700737,"Vivillon [Conversion Powder | Colorful Wind]",1582,""],["reverse","",[],1387,90395,"Vivillon (High Plains [Orange])","17/146","Reverse Holofoil","high-plains",700737,"Vivillon [Conversion Powder | Colorful Wind]",1582,"-holo"],["holo","cosmos",[],2289,257484,"Vivillon - 17/146 (Cosmos Holo)","017/146","Holofoil","",0,"",0,""]],"14":[["holo","cosmos",[],2289,141245,"Chesnaught - 14/146 (Cosmos Holo)","014/146","Holofoil","",0,"",0,""]],"19":[["holo","cosmos",[],2289,257485,"Gogoat - 19/146 (Cosmos Holo)","019/146","Holofoil","",0,"",0,""]],"26":[["holo","cosmos",[],2289,141246,"Delphox - 26/146 (Cosmos Holo)","026/146","Holofoil","",0,"",0,""],["normal","",[],1840,135042,"Delphox - 26/146 (XY Base Set)","026/146","Normal","",0,"",0,""]],"28":[["holo","cosmos",[],2289,173116,"Talonflame - 28/146 (Cosmos Holo)","028/146","Holofoil","",0,"",0,""]],"41":[["holo","cosmos",[],2289,141248,"Greninja - 41/146 (Cosmos Holo)","041/146","Holofoil","",0,"",0,""]],"42":[["holo","cosmos",[],2374,98641,"Pikachu - 42/146 (2014 Movie Promo)","042/146","Holofoil","",0,"",0,""]],"43":[["holo","cosmos",[],2289,212045,"Raichu - 43/146 (Cosmos Holo)","043/146","Holofoil","",0,"",0,""],["normal","",[],1840,123625,"Raichu - 43/146 (Battle Arena Deck Exclusive)","043/146","Normal","",0,"",0,""]],"62":[["holo","cosmos",[],2289,173115,"Rhyperior - 62/146 (Cosmos Holo)","062/146","Holofoil","",0,"",0,""]],"73":[["holo","cosmos",[],2289,153310,"Zoroark - 73/146 (Cosmos Holo)","073/146","Holofoil","",0,"",0,""]],"114":[["holo","cosmos",[],2289,164178,"Furfrou - 114/146 (Cosmos Holo)","114/116","Holofoil","",0,"",0,""]],"93":[["normal","",[],1840,131327,"Aromatisse - 93/146 (XY Base Set)","093/146","Normal","",0,"",0,""]],"95":[["normal","",[],1840,131328,"Slurpuff - 95/146 (XY Base Set)","095/146","Normal","",0,"",0,""]],"78":[["holo","cracked-ice",[],1840,91252,"Yveltal - 78/146 (Cracked Ice Holo)","078/146","Holofoil","",0,"",0,""]],"96":[["holo","cracked-ice",[],1840,123478,"Xerneas - 96/146 (Cracked Ice Holo)","096/146","Holofoil","",0,"",0,""]],"29":[["holo","sheen",[],0,0,"","","","",0,"",0,""]],"30":[["holo","sheen",[],0,0,"","","","",0,"",0,""]],"56":[["holo","crosshatch",["play-pokemon"],1539,230926,"Pumpkaboo - 56/146 (Pokemon League) [1st Place]","056/146","Reverse Holofoil","league-challenge-1st-place",450183,"Pumpkaboo [Confuse Ray]",1582,""],["holo","crosshatch",["play-pokemon"],1539,230927,"Pumpkaboo - 56/146 (Pokemon League) [2nd Place]","056/146","Reverse Holofoil","league-challenge-2nd-place",450188,"Pumpkaboo [Confuse Ray]",1582,""],["holo","crosshatch",["play-pokemon"],1539,230928,"Pumpkaboo - 56/146 (Pokemon League) [3rd Place]","056/146","Reverse Holofoil","league-challenge-3rd-place",450193,"Pumpkaboo [Confuse Ray]",1582,""],["holo","crosshatch",["play-pokemon"],1539,230930,"Pumpkaboo - 56/146 (Pokemon League) [4th Place]","056/146","Reverse Holofoil","league-challenge-4th-place",450198,"Pumpkaboo [Confuse Ray]",1582,""]],"64":[["holo","crosshatch",["play-pokemon"],1539,213017,"Solrock - 64/146 (Pokemon League) [1st Place]","064/146","Reverse Holofoil","league-challenge-1st-place",450393,"Solrock [Cosmic Spin | Solar Beam]",1582,""],["holo","crosshatch",["play-pokemon"],1539,213018,"Solrock - 64/146 (Pokemon League) [2nd Place]","064/146","Reverse Holofoil","league-challenge-2nd-place",450398,"Solrock [Cosmic Spin | Solar Beam]",1582,""],["holo","crosshatch",["play-pokemon"],1539,213019,"Solrock - 64/146 (Pokemon League) [3rd Place]","064/146","Reverse Holofoil","league-challenge-3rd-place",450403,"Solrock [Cosmic Spin | Solar Beam]",1582,""],["holo","crosshatch",["play-pokemon"],1539,213020,"Solrock - 64/146 (Pokemon League) [4th Place]","064/146","Reverse Holofoil","league-challenge-4th-place",450408,"Solrock [Cosmic Spin | Solar Beam]",1582,""]],"85":[["holo","crosshatch",[],1539,209551,"Aegislash - 85/146 (Regional Championships)","085/146","Reverse Holofoil","xy-spring-regional",449258,"Aegislash [Stance Change | Buster Swing]",1582,""]],"86":[["holo","",["pre-release"],1451,243195,"Aegislash - 86/146 (Prerelease)","86/146","Holofoil","",0,"",0,""]],"121":[["holo","crosshatch",["play-pokemon"],1539,204242,"Muscle Band - 121/146 - (Pokemon League)","121/146","Reverse Holofoil","",371600,"Muscle Band",1582,""]],"122":[["holo","crosshatch",["professor-program"],2332,176638,"Professor Sycamore (2015)","122/146","Reverse Holofoil","",0,"",0,""]],"123":[["holo","crosshatch",["play-pokemon"],1539,126193,"Professor's Letter - 123/146 (Pokemon League)","123/146","Reverse Holofoil","",371599,"Professor's Letter",1582,""]]};
const via='verified XY Base printing via TCGCSV';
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
function cmConflict(source,now,id,expansion,title){
 if(!id||!fresh(source?.updated,now))return false;
 const entry=source.catalogue?.get(id),price=source.guide?.get(id);
 return !!(entry&&(entry.idProduct!==id||entry.idExpansion!==expansion||entry.name!==title)||price&&price.idProduct!==id);
}
function tcgConflict(feeds,now,group,id,title,number){
 const feed=feeds?.[group];
 if(!id||!fresh(feed?.updated,now)||!Array.isArray(feed.products))return false;
 const matching=feed.products.filter(row=>row.productId===id);
 if(!matching.length)return false;
 const p=matching[0],nums=p.extendedData?.filter(f=>f.name==='Number')||[];
 return matching.length!==1||p.categoryId!==3||p.groupId!==group||p.name!==title||nums.length!==1||nums[0].value!==number;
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
 .replace(/\bblend energy (?:wlfm|water lightning fighting metal)\b/,'blend energy wlfm').replace(/\s*lv\.?x$/,'').replace(/\s*\(shiny\)$/,'').replace(/^basic\s+/,'').replace(/\s+/g,' ').trim();

export function applyXyBasePrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={xyBasePrices:0,xyBaseReverses:0,xyBaseExtras:0,xyBaseExtrasUnpriced:0};
 const holos=new Set([1, 2, 14, 17, 19, 26, 28, 29, 30, 35, 41, 43, 46, 55, 57, 62, 73, 79, 80, 86, 93, 95, 97, 114, 141, 142, 143, 144, 145, 146]);
 const noParallel=new Set([1, 2, 29, 30, 46, 79, 80, 97, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146]);
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed] of cards){
  const id='xy1-'+number;
  const card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='xy1'&&keyName(c.name)===keyName(name)&&String(c.number)===String(number);
  if(!exact(card))continue;
  const history=exact(old)&&old.printingQuotesVersion===273?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket,expansion=1582)=>{
   const current=(marketId?cm(direct,now,marketId,expansion,listing,suffix):null)||
     (product?tcg(feeds,now,group,product,title,printedNumber,bucket):null);
   if(current)return current;
   if(!marketId&&!product)return null;
   // Retain recent exact history for an outage, never for a source contradicting the configured identity.
   const cmDisagrees=cmConflict(direct,now,marketId,expansion,listing);
   const tcgDisagrees=tcgConflict(feeds,now,group,product,title,printedNumber);
   for(const source of [history,card.printingQuotesVersion===273?card.printingQuotes||[]:[]]){
    const matches=source.filter(row=>signature(row.printing)===signature(p)&&
      !(row.quote?.currency==='EUR'?cmDisagrees:tcgDisagrees)&&retain(row.quote,now,marketId,suffix,product,bucket));
    if(matches.length===1)return matches[0].quote;
   }
   return null;
  };
  const rows=[];
  const add=(printing,quote)=>{rows.push({printing,quote,reason:quote?null:'verified_printing_quote_unavailable'});return Boolean(quote);};
  const baseFinish=holos.has(number)?'holo':'normal';
  const bucket=baseFinish==='holo'?'Holofoil':'Normal';
  const quote=resolve(printing(baseFinish),cmId,cmTitle,'',1387,tcgId,tcgTitle,printed,bucket);
  if(add(printing(baseFinish),quote))stats.xyBasePrices++;
  if(!noParallel.has(number)&&add(printing('reverse'),resolve(printing('reverse'),cmId,cmTitle,'-holo',1387,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.xyBaseReverses++;
  for(const [type,foil,stamp,group,product,title,printedNumber,finish,subtype,marketId,marketName,expansion,suffix] of extras[number]||[]){
   const variant=printing(type,foil,stamp,subtype);
   if(add(variant,resolve(variant,marketId,marketName,suffix,group,product,title,printedNumber,finish,expansion)))stats.xyBaseExtras++;
   else stats.xyBaseExtrasUnpriced++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:273,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
