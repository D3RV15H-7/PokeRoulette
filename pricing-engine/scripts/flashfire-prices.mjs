import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';
// Official Flashfire checklist: https://assets.pokemon.com/assets/cms2/pdf/trading-card-game/checklist/xy2_web_cardlist_en.pdf
// UK theme deck listings: https://totalcards.net/collections/pokemon-flash-fire
// UK Mega Charizard X deck: https://totalcards.net/collections/pokemon-sealed-products/products/pokemon-battle-arena-deck-mega-charizard-x-vs-mega-blastoise
// UK Xerneas vs. Yveltal deck: https://totalcards.net/products/battle-arena-decks-xerneas-vs-yveltal
// UK Ho-Oh deck: https://magicmadhouse.co.uk/pokemon-legendary-battle-deck-ho-oh-ex
// UK Pyroar Box: https://www.pokemon.com/uk/pokemon-tcg/product-gallery/xy-pyroar-box
// UK League Challenges, 22 Feb and 12 Apr 2015: https://www.pokemon.com/uk/play-pokemon/pokemon-events/leagues/3926/challenge?page_=5
// UK Build-A-Bear launch bundle: https://www.nintendolife.com/news/2019/11/jumbo_snorlax_joins_the_pokemon_build-a-bear_range
// #88a remains in Yellow A Alternate. #70 Cosmos Knock Out printing lacked original UK distribution evidence.
// No deck Sheen Charizard may inherit its same-number booster quote.

const cards = [
 [1,"Caterpie",281484,"Caterpie [Adaptive Evolution | Bug Bite]",91134,"Caterpie","1/106"],
 [2,"Metapod",281485,"Metapod [Adaptive Evolution | Harden]",91135,"Metapod","2/106"],
 [3,"Butterfree",281486,"Butterfree [Quiver Dance | Gust]",91136,"Butterfree","3/106"],
 [4,"Pineco",281487,"Pineco [Ram]",91137,"Pineco","4/106"],
 [5,"Seedot",281488,"Seedot [Call for Family]",91138,"Seedot","5/106"],
 [6,"Nuzleaf",281489,"Nuzleaf [Razor Leaf | Cut]",91139,"Nuzleaf","6/106"],
 [7,"Shiftry",281490,"Shiftry [Leaf Draw | Deranged Dance]",91140,"Shiftry","7/106"],
 [8,"Roselia",281491,"Roselia [Sleep Powder | Cut]",91141,"Roselia","8/106"],
 [9,"Roserade",281492,"Roserade [Whiplash | Mega Drain]",91142,"Roserade","9/106"],
 [10,"Maractus",281493,"Maractus [Exciting Shake | Prickly Needles]",91143,"Maractus","10/106"],
 [11,"Charizard-EX",281494,"Charizard EX [Stoke | Fire Blast]",91144,"Charizard EX (11)","11/106"],
 [12,"Charizard-EX",281495,"Charizard EX [Wing Attack | Combustion Blast]",91145,"Charizard EX (12)","12/106"],
 [13,"M Charizard-EX",281496,"MCharizard EX [Crimson Dive]",91146,"M Charizard EX (Y)","13/106"],
 [14,"Ponyta",281497,"Ponyta [Agility | Flame Tail]",91147,"Ponyta","14/106"],
 [15,"Rapidash",281498,"Rapidash [Agility | Overrun]",91148,"Rapidash","15/106"],
 [16,"Torkoal",281499,"Torkoal [Live Coal | Flamethrower]",91149,"Torkoal","16/106"],
 [17,"Fletchinder",281500,"Fletchinder [Firebreathing]",91150,"Fletchinder","17/106"],
 [18,"Litleo",281501,"Litleo [Combustion]",91151,"Litleo (18)","18/106"],
 [19,"Litleo",281502,"Litleo [Fire Mane]",91152,"Litleo (19)","19/106"],
 [20,"Pyroar",281503,"Pyroar [Intimidating Mane | Scorching Fang]",91153,"Pyroar","20/106"],
 [21,"Qwilfish",281504,"Qwilfish [Counterattack Quills | Poison Sting]",91154,"Qwilfish","21/106"],
 [22,"Feebas",281505,"Feebas [Surprise Attack]",91155,"Feebas","22/106"],
 [23,"Milotic",281506,"Milotic [Energy Grace | Waterfall]",91156,"Milotic","23/106"],
 [24,"Spheal",281507,"Spheal [Ice Ball]",91157,"Spheal","24/106"],
 [25,"Sealeo",281508,"Sealeo [Rest | Ice Ball]",91158,"Sealeo","25/106"],
 [26,"Walrein",281509,"Walrein [Powder Snow | Big Tusk]",91159,"Walrein","26/106"],
 [27,"Luvdisc",281510,"Luvdisc [Heart Wink | Spike Draw]",91160,"Luvdisc","27/106"],
 [28,"Buizel",281511,"Buizel [Water Gun | Quick Attack]",91161,"Buizel","28/106"],
 [29,"Floatzel",281512,"Floatzel [Rescue | Screw Tail]",91162,"Floatzel","29/106"],
 [30,"Bergmite",281513,"Bergmite [Stomp Off | Tackle]",91163,"Bergmite","30/106"],
 [31,"Avalugg",281514,"Avalugg [Frost Barrier | Shatter]",91164,"Avalugg","31/106"],
 [32,"Shinx",281515,"Shinx [Paralyzing Gaze | Static Shock]",91165,"Shinx","32/106"],
 [33,"Luxio",281516,"Luxio [Bite | Electricounter]",91166,"Luxio","33/106"],
 [34,"Luxray",281517,"Luxray [Fang Snipe | Wild Charge]",91167,"Luxray","34/106"],
 [35,"Magnezone-EX",281518,"Magnezone EX [Electro Ball | Dual Bullet]",91168,"Magnezone EX","35/106"],
 [36,"Helioptile",281519,"Helioptile [Pound | Destructive Beam]",91169,"Helioptile","36/106"],
 [37,"Heliolisk",281520,"Heliolisk [Parabolic Charge | Quick Attack]",91170,"Heliolisk","37/106"],
 [38,"Duskull",281521,"Duskull [Revival | Sneaky Placement]",91171,"Duskull","38/106"],
 [39,"Dusclops",281522,"Dusclops [Confuse Ray | Cursed Drop]",91172,"Dusclops","39/106"],
 [40,"Dusknoir",281523,"Dusknoir [Shadow Void | Pain Pellets]",91173,"Dusknoir","40/106"],
 [41,"Toxicroak-EX",281524,"Toxicroak EX [Triple Poison | Smash Uppercut]",91174,"Toxicroak EX","41/106"],
 [42,"Espurr",281525,"Espurr [Psyshot | Fake Out]",91175,"Espurr","42/106"],
 [43,"Meowstic",281526,"Meowstic [Ear Influence | Psychic]",91176,"Meowstic","43/106"],
 [44,"Skrelp",281527,"Skrelp [Spit Poison]",91177,"Skrelp","44/106"],
 [45,"Geodude",281528,"Geodude [Rollout | Flail]",91178,"Geodude","45/106"],
 [46,"Graveler",281529,"Graveler [Double-Edge | Rollout]",91179,"Graveler","46/106"],
 [47,"Golem",281530,"Golem [Stone Edge | Explosion]",91180,"Golem","47/106"],
 [48,"Binacle",281531,"Binacle [Double Scratch]",91181,"Binacle","48/106"],
 [49,"Barbaracle",281532,"Barbaracle [Rock Rush | Boulder Crush]",91182,"Barbaracle","49/106"],
 [50,"Sneasel",281533,"Sneasel [Scratch | Flash Claw]",91183,"Sneasel (50)","50/106"],
 [51,"Sneasel",281534,"Sneasel [Icy Wind | Scratch]",91184,"Sneasel (51)","51/106"],
 [52,"Weavile",281535,"Weavile [Call for Family | Claw Rend]",91185,"Weavile","52/106"],
 [53,"Stunky",281536,"Stunky [Smokescreen | Slash]",91190,"Stunky (53)","53/106"],
 [54,"Stunky",281537,"Stunky [Collect | Spray Fluid]",91191,"Stunky (54)","54/106"],
 [55,"Skuntank",281538,"Skuntank [Push Down | Acid Spray]",91192,"Skuntank","55/106"],
 [56,"Sandile",281539,"Sandile [Surprise Attack]",91193,"Sandile","56/106"],
 [57,"Krokorok",281540,"Krokorok [Dark Clamp | Double Swing]",91194,"Krokorok","57/106"],
 [58,"Scraggy",281541,"Scraggy [Tail Rap]",91195,"Scraggy","58/106"],
 [59,"Scrafty",281542,"Scrafty [Corner | Jet Headbutt]",91196,"Scrafty","59/106"],
 [60,"Forretress",281543,"Forretress [Thorn Tempest | Iron Crash]",91197,"Forretress","60/106"],
 [61,"Durant",281544,"Durant [Chip Off | X-Scissor]",91198,"Durant","61/106"],
 [62,"Flabébé",281545,"Flabébé [Aromatherapy]",91199,"Flabebe (62)","62/106"],
 [63,"Flabébé",281546,"Flabébé [Razor Leaf]",91200,"Flabebe (63)","63/106"],
 [64,"Floette",281547,"Floette [Flower Veil | Fairy Wind]",91201,"Floette (64)","64/106"],
 [65,"Floette",281548,"Floette [Petal Blizzard | Razor Leaf]",91202,"Floette (65)","65/106"],
 [66,"Florges",281549,"Florges [Brilliant Search | Petal Blizzard]",91203,"Florges","66/106"],
 [67,"Spritzee",281550,"Spritzee [Fairy Wind | Fickle Attack]",91204,"Spritzee","67/106"],
 [68,"Carbink",281551,"Carbink [Crystal Barrier | Wonder Blast]",91205,"Carbink","68/106"],
 [69,"M Charizard-EX",281552,"MCharizard EX [Wild Blaze]",91206,"M Charizard EX (X)","69/106"],
 [70,"Druddigon",281553,"Druddigon [Revenge | Dragon Claw]",91207,"Druddigon","70/106"],
 [71,"Dragalge",281554,"Dragalge [Poison Barrier | Poison Breath]",91208,"Dragalge","71/106"],
 [72,"Goomy",281555,"Goomy [Gooey | Tackle]",91209,"Goomy","72/106"],
 [73,"Sliggoo",281556,"Sliggoo [Gooey | Gentle Slap]",91210,"Sliggoo","73/106"],
 [74,"Goodra",281557,"Goodra [Gooey Regeneration | Heavy Whip]",91211,"Goodra","74/106"],
 [75,"Pidgey",281558,"Pidgey [Peck Off]",91212,"Pidgey","75/106"],
 [76,"Pidgeotto",281559,"Pidgeotto [Sand-Attack | Ambush]",91213,"Pidgeotto","76/106"],
 [77,"Pidgeot",281560,"Pidgeot [Clutch | Strong Gust]",91214,"Pidgeot","77/106"],
 [78,"Kangaskhan-EX",281561,"Kangaskhan EX [Triple Draw | Kindred Kick]",91215,"Kangaskhan EX","78/106"],
 [79,"M Kangaskhan-EX",281562,"MKangaskhan EX [Wham Bam Punch]",91216,"M Kangaskhan EX","79/106"],
 [80,"Snorlax",281563,"Snorlax [Stir and Snooze | Sleepy Press]",91217,"Snorlax","80/106"],
 [81,"Sentret",281564,"Sentret [Scratch | Tail Smack]",91218,"Sentret","81/106"],
 [82,"Furret",281565,"Furret [Buried Treasure Hunt | Slam]",91219,"Furret","82/106"],
 [83,"Miltank",281566,"Miltank [Powerful Friends | Hammer In]",91220,"Miltank","83/106"],
 [84,"Buneary",281567,"Buneary [Bounce]",91221,"Buneary","84/106"],
 [85,"Lopunny",281568,"Lopunny [Big Jump | Sitdown Bounce]",91222,"Lopunny","85/106"],
 [86,"Fletchling",281569,"Fletchling [Quick Attack]",91223,"Fletchling","86/106"],
 [87,"Furfrou",281570,"Furfrou [Tight Jaw | Sharp Fang]",91224,"Furfrou","87/106"],
 [88,"Blacksmith",281571,"Blacksmith",91225,"Blacksmith","88/106"],
 [89,"Fiery Torch",281572,"Fiery Torch",91226,"Fiery Torch","89/106"],
 [90,"Lysandre",281573,"Lysandre",91227,"Lysandre","90/106"],
 [91,"Magnetic Storm",281574,"Magnetic Storm",91228,"Magnetic Storm","91/106"],
 [92,"Pal Pad",281575,"Pal Pad",91229,"Pal Pad","92/106"],
 [93,"Pokémon Center Lady",281576,"Pokémon Center Lady",91230,"Pokemon Center Lady","93/106"],
 [94,"Pokémon Fan Club",281577,"Pokémon Fan Club",91231,"Pokemon Fan Club","94/106"],
 [95,"Protection Cube",281578,"Protection Cube",91232,"Protection Cube","95/106"],
 [96,"Sacred Ash",281579,"Sacred Ash",91233,"Sacred Ash","96/106"],
 [97,"Startling Megaphone",281580,"Startling Megaphone",91234,"Startling Megaphone","97/106"],
 [98,"Trick Shovel",281581,"Trick Shovel",91235,"Trick Shovel","98/106"],
 [99,"Ultra Ball",281582,"Ultra Ball",91236,"Ultra Ball","99/106"],
 [100,"Charizard-EX",281583,"Charizard EX [Stoke | Fire Blast]",91238,"Charizard EX (100 Full Art)","100/106"],
 [101,"Magnezone-EX",281584,"Magnezone EX [Electro Ball | Dual Bullet]",91239,"Magnezone EX (101 Full Art)","101/106"],
 [102,"Toxicroak-EX",281585,"Toxicroak EX [Triple Poison | Smash Uppercut]",91240,"Toxicroak EX (102 Full Art)","102/106"],
 [103,"Kangaskhan-EX",281586,"Kangaskhan EX [Triple Draw | Kindred Kick]",91241,"Kangaskhan EX (103 Full Art)","103/106"],
 [104,"Lysandre",281587,"Lysandre",91242,"Lysandre (104 Full Art)","104/106"],
 [105,"Pokémon Center Lady",281588,"Pokémon Center Lady",91243,"Pokemon Center Lady (105 Full Art)","105/106"],
 [106,"Pokémon Fan Club",281589,"Pokémon Fan Club",91244,"Pokemon Fan Club (106 Full Art)","106/106"],
 [107,"M Charizard-EX",281590,"MCharizard EX [Crimson Dive]",91245,"M Charizard EX (Y) (Secret)","107/106"],
 [108,"M Charizard-EX",281591,"MCharizard EX [Wild Blaze]",91246,"M Charizard EX (X) (Secret)","108/106"],
 [109,"M Kangaskhan-EX",281592,"MKangaskhan EX [Wham Bam Punch]",91247,"M Kangaskhan EX (109 Secret Rare)","109/106"],
];
const extras={"12":[["holo","sheen",[],0,0,"","","Holofoil","",0,""]],"23":[["normal","",[],1840,131326,"Milotic - 23/106 (XY Flashfire)","023/106","Normal","",0,""]],"31":[["holo","crosshatch",["play-pokemon"],1539,227709,"Avalugg - 31/106 (Pokemon League) [1st Place]","031/106","Reverse Holofoil","league-challenge-1st-place",449263,"Avalugg [Frost Barrier | Shatter]"],["holo","crosshatch",["play-pokemon"],1539,227712,"Avalugg - 31/106 (Pokemon League) [2nd Place]","031/106","Reverse Holofoil","league-challenge-2nd-place",449268,"Avalugg [Frost Barrier | Shatter]"],["holo","crosshatch",["play-pokemon"],1539,227707,"Avalugg - 31/106 (Pokemon League) [3rd Place]","031/106","Reverse Holofoil","league-challenge-3rd-place",449273,"Avalugg [Frost Barrier | Shatter]"],["holo","crosshatch",["play-pokemon"],1539,227710,"Avalugg - 31/106 (Pokemon League) [4th Place]","031/106","Reverse Holofoil","league-challenge-4th-place",449278,"Avalugg [Frost Barrier | Shatter]"]],"37":[["holo","cracked-ice",[],1840,91369,"Heliolisk - 37/106 (XY Flashfire)","037/106","Holofoil","",0,""]],"43":[["holo","cracked-ice",[],1840,91368,"Meowstic - 43/106 (XY Flashfire)","043/106","Holofoil","",0,""]],"68":[["normal","",[],1840,236076,"Carbink - 68/106","068/106","Normal","",0,""]],"69":[["holo","sheen",[],0,0,"","","Holofoil","",0,""]],"70":[["normal","",[],1840,245734,"Druddigon - 70/106 (Flashfire)","070/106","Normal","",0,""]],"80":[["normal","",["build-a-bear"],2374,232309,"Snorlax - 80/106 (Build-a-Bear Workshop Exclusive)","080/106","Normal","",886906,"Snorlax [Stir and Snooze | Sleepy Press]"]],"88":[["holo","sheen",[],2374,189838,"Blacksmith - 88/106 (Sheen Holo)","088/106","Reverse Holofoil","",0,""]],"89":[["holo","sheen",[],2374,138127,"Fiery Torch - 89/106 (Sheen Holo)","089/106","Reverse Holofoil","",0,""],["holo","crosshatch",["play-pokemon"],1539,126179,"Fiery Torch - 89/106 (Pokemon League)","089/106","Reverse Holofoil","",371602,"Fiery Torch"]],"91":[["holo","crosshatch",["play-pokemon"],1539,138126,"Magnetic Storm - 91/106 (Pokemon League)","091/106","Reverse Holofoil","",371601,"Magnetic Storm"]],"94":[["holo","crosshatch",["play-pokemon"],1539,126192,"Pokemon Fan Club - 94/106 (Pokemon League)","094/106","Reverse Holofoil","",371603,"Pokémon Fan Club"]]};
const via='verified Flashfire printing via TCGCSV';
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

export function applyFlashfirePrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={flashfirePrices:0,flashfireReverses:0,flashfireExtras:0,flashfireExtrasUnpriced:0};
 const holos=new Set([7,11,12,13,20,23,35,40,41,66,68,69,70,74,78,79,100,101,102,103,104,105,106,107,108,109]);
 const noParallel=new Set([11,12,13,35,41,69,78,79,100,101,102,103,104,105,106,107,108,109]);
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed] of cards){
  const id='xy2-'+number;
  const card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='xy2'&&keyName(c.name)===keyName(name)&&String(c.number)===String(number);
  if(!exact(card))continue;
  const history=exact(old)&&old.printingQuotesVersion===274?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket)=>{
   const entry=direct?.catalogue?.get(marketId);
   const cmConflict=Boolean(marketId&&fresh(direct?.updated,now)&&entry&&
     (entry.idProduct!==marketId||entry.idExpansion!==1583||entry.name!==listing));
   const feed=feeds?.[group];
   const entries=product&&fresh(feed?.updated,now)&&Array.isArray(feed.products)?feed.products.filter(x=>x.productId===product):[];
   const tcgConflict=Boolean(entries.length&&(entries.length!==1||entries[0].categoryId!==3||
     entries[0].groupId!==group||entries[0].name!==title||
     JSON.stringify(entries[0].extendedData?.filter(f=>f.name==='Number').map(f=>f.value))!==JSON.stringify([printedNumber])));
   const current=(!cmConflict&&marketId?cm(direct,now,marketId,1583,listing,suffix):null)||
     (!tcgConflict&&product?tcg(feeds,now,group,product,title,printedNumber,bucket):null);
   if(current)return {quote:current,conflict:false};
   for(const source of [history,card.printingQuotesVersion===274?card.printingQuotes||[]:[]]){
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
  const base=resolve(printing(baseFinish),cmId,cmTitle,'',1464,tcgId,tcgTitle,printed,bucket);
  const {quote}=base;
  if(add(printing(baseFinish),base))stats.flashfirePrices++;
  if(!noParallel.has(number)&&add(printing('reverse'),resolve(printing('reverse'),cmId,cmTitle,'-holo',1464,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.flashfireReverses++;
  for(const [type,foil,stamp,group,product,title,printedNumber,finish,subtype,marketId,marketName] of extras[number]||[]){
   const variant=printing(type,foil,stamp,subtype);
   if(add(variant,resolve(variant,marketId,marketName,'',group,product,title,printedNumber,finish)))stats.flashfireExtras++;
   else stats.flashfireExtrasUnpriced++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:274,rejectCachedQuote:true,
   noPriceReason:rows[0]?.reason||null,identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
