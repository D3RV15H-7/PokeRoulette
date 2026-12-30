import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// #1–104 have a parallel set foil. The eight basic Energies and all three
// chase cards do not. The UK checklist omits secret #115; Pokémon's Card-Dex
// lists it as Rare Holo, and the exact TCGplayer SKU agrees.
// https://assets.pokemon.com/assets/cms-en-uk/pdf/tcg/checklists/BW1_Cardlist_EN.pdf
// https://assets.pokemon.com/assets/cms/pdf/tcg/carddex/black_white.pdf#page=33
// Alternate sources: UK League history, packaged deck and retail references.
// https://www.pokemon.com/uk/play-pokemon/pokemon-events/leagues/3505/history?page_=5
// https://totalcards.net/products/double-album-box-including-5-packs-3-promos-2-mini-albums
// https://totalcards.net/blogs/pokemon/lilligant-and-scolipede-blisters-final-artwork-confirmed
// Both background shades of full-art Zekrom #114 share one catalogue entry.
// https://www.psacard.com/cert/120816438/psa
const cards = [
 [1,"Snivy",279739,"Snivy [Tackle | Vine Whip]",89375,"Snivy (1)","1/114"],
 [2,"Snivy",279740,"Snivy [Leaf Blade]",89376,"Snivy (2)","2/114"],
 [3,"Servine",279741,"Servine [Wrap | Tackle]",89076,"Servine (3)","3/114"],
 [4,"Servine",279742,"Servine [Wring Out]",89077,"Servine (4)","4/114"],
 [5,"Serperior",279743,"Serperior [Vine Whip | Leaf Storm]",89069,"Serperior (5)","5/114"],
 [6,"Serperior",279744,"Serperior [Royal Heal | Leaf Tornado]",89070,"Serperior (6)","6/114"],
 [7,"Pansage",279745,"Pansage [Scratch | Vine Whip]",87932,"Pansage","7/114"],
 [8,"Simisage",279746,"Simisage [Seed Bomb | Fury Swipes]",89221,"Simisage","8/114"],
 [9,"Petilil",279747,"Petilil [Magical Leaf]",87990,"Petilil","9/114"],
 [10,"Lilligant",279748,"Lilligant [Petal Dance | Leaf Storm]",86792,"Lilligant","10/114"],
 [11,"Maractus",279749,"Maractus [Mega Drain | Pin Missile]",87187,"Maractus (11)","11/114"],
 [12,"Maractus",279750,"Maractus [Constant Rattle | Giga Drain]",87188,"Maractus (12)","12/114"],
 [13,"Deerling",279751,"Deerling [Double Kick | Leech Seed]",84724,"Deerling","13/114"],
 [14,"Sawsbuck",279752,"Sawsbuck [Nature Power | Horn Leech]",88941,"Sawsbuck","14/114"],
 [15,"Tepig",279753,"Tepig [Tackle | Rollout]",89879,"Tepig (15)","15/114"],
 [16,"Tepig",279754,"Tepig [Take Down]",89880,"Tepig (16)","16/114"],
 [17,"Pignite",279755,"Pignite [Flame Charge | Heat Crash]",88060,"Pignite (17)","17/114"],
 [18,"Pignite",279756,"Pignite [Rollout | Flamethrower]",88061,"Pignite (18)","18/114"],
 [19,"Emboar",279757,"Emboar [Heat Crash | Flare Blitz]",85181,"Emboar (19)","19/114"],
 [20,"Emboar",279758,"Emboar [Inferno Fandango | Heat Crash]",85182,"Emboar (20)","20/114"],
 [21,"Pansear",279759,"Pansear [Scratch | Live Coal]",87940,"Pansear","21/114"],
 [22,"Simisear",279760,"Simisear [Flame Burst | Fury Swipes]",89225,"Simisear","22/114"],
 [23,"Darumaka",279761,"Darumaka [Firebreathing]",84717,"Darumaka (23)","23/114"],
 [24,"Darumaka",279762,"Darumaka [Singe | Rollout]",84718,"Darumaka (24)","24/114"],
 [25,"Darmanitan",279763,"Darmanitan [Fire Fang | Thrash]",84713,"Darmanitan","25/114"],
 [26,"Reshiram",279764,"Reshiram [Outrage | Blue Flare]",88704,"Reshiram","26/114"],
 [27,"Oshawott",279765,"Oshawott [Tackle | Water Gun]",87890,"Oshawott (27)","27/114"],
 [28,"Oshawott",279766,"Oshawott [Razor Shell]",87891,"Oshawott (28)","28/114"],
 [29,"Dewott",279767,"Dewott [Water Gun | Razor Shell]",84793,"Dewott (29)","29/114"],
 [30,"Dewott",279768,"Dewott [Aqua Tail]",84794,"Dewott (30)","30/114"],
 [31,"Samurott",279769,"Samurott [Pike | Surf]",88907,"Samurott (31)","31/114"],
 [32,"Samurott",279770,"Samurott [Shell Armor | Hydro Pump]",88908,"Samurott (32)","32/114"],
 [33,"Panpour",279771,"Panpour [Scratch | Water Gun]",87927,"Panpour","33/114"],
 [34,"Simipour",279772,"Simipour [Scald | Fury Swipes]",89217,"Simipour","34/114"],
 [35,"Basculin",279773,"Basculin [Crunch]",83730,"Basculin","35/114"],
 [36,"Ducklett",279774,"Ducklett [Water Gun]",84990,"Ducklett","36/114"],
 [37,"Swanna",279775,"Swanna [Feather Dance | Aqua Ring]",89684,"Swanna","37/114"],
 [38,"Alomomola",279776,"Alomomola [Pound | Wave Splash]",83505,"Alomomola (38)","38/114"],
 [39,"Alomomola",279777,"Alomomola [Water Pulse | Hydro Pump]",83506,"Alomomola (39)","39/114"],
 [40,"Blitzle",279778,"Blitzle [Rear Kick]",83927,"Blitzle (40)","40/114"],
 [41,"Blitzle",279779,"Blitzle [Stomp]",83928,"Blitzle (41)","41/114"],
 [42,"Zebstrika",279780,"Zebstrika [Stomp | Wild Charge]",90727,"Zebstrika (42)","42/114"],
 [43,"Zebstrika",279781,"Zebstrika [Rear Kick | Electrispark]",90728,"Zebstrika (43)","43/114"],
 [44,"Joltik",279782,"Joltik [Stun Needle]",86353,"Joltik (44)","44/114"],
 [45,"Joltik",279783,"Joltik [Leech Life | BW]",86354,"Joltik (45)","45/114"],
 [46,"Galvantula",279784,"Galvantula [Electroweb | Leech Life]",85610,"Galvantula","46/114"],
 [47,"Zekrom",279785,"Zekrom [Outrage | Bolt Strike]",90732,"Zekrom","47/114"],
 [48,"Munna",279786,"Munna [Hypnosis | Dream Eater]",87641,"Munna","48/114"],
 [49,"Musharna",279787,"Musharna [Hypnotic Ray | Dream Eater]",87659,"Musharna","49/114"],
 [50,"Woobat",279788,"Woobat [Gust]",90624,"Woobat","50/114"],
 [51,"Swoobat",279789,"Swoobat [Attract | Heart Stamp]",89724,"Swoobat","51/114"],
 [52,"Venipede",279790,"Venipede [Ram | Rollout]",90294,"Venipede","52/114"],
 [53,"Whirlipede",279791,"Whirlipede [Poison Sting | Rollout]",90570,"Whirlipede","53/114"],
 [54,"Scolipede",279792,"Scolipede [Steamroller | Poison Claws]",88968,"Scolipede","54/114"],
 [55,"Solosis",279793,"Solosis [Cell Culture | Rollout]",89420,"Solosis","55/114"],
 [56,"Duosion",279794,"Duosion [Recover | Rollout]",85016,"Duosion","56/114"],
 [57,"Reuniclus",279795,"Reuniclus [Damage Swap | Psywave]",88719,"Reuniclus","57/114"],
 [58,"Timburr",279796,"Timburr [Pound]",89912,"Timburr (58)","58/114"],
 [59,"Timburr",279797,"Timburr [Low Kick | Pound]",89913,"Timburr (59)","59/114"],
 [60,"Gurdurr",279798,"Gurdurr [Bulk Up | Pound]",85980,"Gurdurr","60/114"],
 [61,"Throh",279799,"Throh [Circle Throw | Storm Throw]",89899,"Throh","61/114"],
 [62,"Sawk",279800,"Sawk [Low Sweep | Beatdown]",88937,"Sawk","62/114"],
 [63,"Sandile",279801,"Sandile [Sand Tomb | Bite]",88912,"Sandile","63/114"],
 [64,"Krokorok",279802,"Krokorok [Torment | Bite]",86536,"Krokorok","64/114"],
 [65,"Krookodile",279803,"Krookodile [Torment | Krookoroll]",86541,"Krookodile","65/114"],
 [66,"Purrloin",279804,"Purrloin [Scratch | Slash]",88457,"Purrloin","66/114"],
 [67,"Liepard",279805,"Liepard [Taunt | Sucker Punch]",86725,"Liepard","67/114"],
 [68,"Scraggy",279806,"Scraggy [Headbutt]",88981,"Scraggy","68/114"],
 [69,"Scrafty",279807,"Scrafty [Spit Acid | High Jump Kick]",88977,"Scrafty","69/114"],
 [70,"Zorua",279808,"Zorua [Lunge]",90757,"Zorua","70/114"],
 [71,"Zoroark",279809,"Zoroark [Nasty Plot | Foul Play]",90749,"Zoroark","71/114"],
 [72,"Vullaby",279810,"Vullaby [Surprise Attack]",90428,"Vullaby","72/114"],
 [73,"Mandibuzz",279811,"Mandibuzz [Blindside | Punishment]",87150,"Mandibuzz","73/114"],
 [74,"Klink",279812,"Klink [Bind]",86479,"Klink","74/114"],
 [75,"Klang",279813,"Klang [Bind | Gear Grind]",86474,"Klang","75/114"],
 [76,"Klinklang",279814,"Klinklang [Shift Gear | Gear Grind]",86485,"Klinklang","76/114"],
 [77,"Patrat",279815,"Patrat [Tackle | Bite]",87961,"Patrat (77)","77/114"],
 [78,"Patrat",279816,"Patrat [Hyper Fang]",87962,"Patrat (78)","78/114"],
 [79,"Watchog",279817,"Watchog [Confuse Ray | Hyper Fang]",90495,"Watchog","79/114"],
 [80,"Lillipup",279818,"Lillipup [Pickup | Bite]",86797,"Lillipup (80)","80/114"],
 [81,"Lillipup",279819,"Lillipup [Collect | Tackle]",86798,"Lillipup (81)","81/114"],
 [82,"Herdier",279820,"Herdier [Collect | Bite]",86069,"Herdier","82/114"],
 [83,"Stoutland",279821,"Stoutland [Odor Sleuth | Giga Impact]",89570,"Stoutland","83/114"],
 [84,"Pidove",279822,"Pidove [Quick Attack]",88054,"Pidove","84/114"],
 [85,"Tranquill",279823,"Tranquill [Gust | Quick Attack]",90014,"Tranquill","85/114"],
 [86,"Unfezant",279824,"Unfezant [Fly | Cutting Wind]",90159,"Unfezant","86/114"],
 [87,"Audino",279825,"Audino [Doubleslap]",83659,"Audino","87/114"],
 [88,"Minccino",279826,"Minccino [Tail Slap]",87473,"Minccino","88/114"],
 [89,"Cinccino",279827,"Cinccino [Tail Slap | Do the Wave]",84317,"Cinccino","89/114"],
 [90,"Bouffalant",279828,"Bouffalant [Horn Attack | Double Stomp]",83942,"Bouffalant (90)","90/114"],
 [91,"Bouffalant",279829,"Bouffalant [Revenge | Head Charge]",83943,"Bouffalant (91)","91/114"],
 [92,"Energy Retrieval",279830,"Energy Retrieval",85230,"Energy Retrieval","92/114"],
 [93,"Energy Search",279831,"Energy Search",85249,"Energy Search","93/114"],
 [94,"Energy Switch",279832,"Energy Switch",85262,"Energy Switch","94/114"],
 [95,"Full Heal",279833,"Full Heal",85580,"Full Heal","95/114"],
 [96,"PlusPower",279834,"PlusPower",88180,"PlusPower","96/114"],
 [97,"Poké Ball",279835,"Poké Ball",88192,"Poke Ball","97/114"],
 [98,"Pokédex",279836,"Pokédex",88200,"Pokedex","98/114"],
 [99,"Pokémon Communication",279837,"Pokémon Communication",88223,"Pokemon Communication","99/114"],
 [100,"Potion",279838,"Potion",88347,"Potion","100/114"],
 [101,"Professor Juniper",279839,"Professor Juniper",88395,"Professor Juniper","101/114"],
 [102,"Revive",279840,"Revive",88726,"Revive","102/114"],
 [103,"Super Scoop Up",279841,"Super Scoop Up",89641,"Super Scoop Up","103/114"],
 [104,"Switch",279842,"Switch",89721,"Switch","104/114"],
 [105,"Grass Energy",279843,"Grass Energy",85881,"Grass Energy","105/114"],
 [106,"Fire Energy",279844,"Fire Energy",85466,"Fire Energy","106/114"],
 [107,"Water Energy",279845,"Water Energy",90526,"Water Energy","107/114"],
 [108,"Lightning Energy",279846,"Lightning Energy",86782,"Lightning Energy","108/114"],
 [109,"Psychic Energy",279847,"Psychic Energy",88426,"Psychic Energy","109/114"],
 [110,"Fighting Energy",279848,"Fighting Energy",85446,"Fighting Energy","110/114"],
 [111,"Darkness Energy",279849,"Darkness Energy",84679,"Darkness Energy (Basic)","111/114"],
 [112,"Metal Energy",279850,"Metal Energy",87352,"Metal Energy (Basic)","112/114"],
 [113,"Reshiram",279851,"Reshiram [Outrage | Blue Flare]",88710,"Reshiram (113 Full Art)","113/114"],
 [114,"Zekrom",279852,"Zekrom [Outrage | Bolt Strike]",90738,"Zekrom (114 Full Art)","114/114"],
 [115,"Pikachu",279853,"Pikachu [Energize | Thunderbolt]",88101,"Pikachu","115/114"]
];
const extras={"1":[["holo","league",[],1539,164280,"Snivy - 1/114 (League Promo)","001/114","Reverse Holofoil","",371569,"Snivy [Tackle | Vine Whip]"]],"15":[["holo","league",[],1539,164284,"Tepig - 15/114 (League Promo)","015/114","Reverse Holofoil","",371571,"Tepig [Tackle | Rollout]"]],"27":[["holo","league",[],1539,164215,"Oshawott - 27/114 (League Promo)","027/114","Reverse Holofoil","",371573,"Oshawott [Tackle | Water Gun]"]],"42":[["holo","league",["play-pokemon"],1539,153276,"Zebstrika - 42/114 (League Promo)","042/114","Reverse Holofoil","",371590,"Zebstrika [Stomp | Wild Charge]"]],"53":[["holo","league",["play-pokemon"],1539,164288,"Whirlipede - 53/114 (League Promo)","053/114","Reverse Holofoil","",371585,"Whirlipede [Poison Sting | Rollout]"]],"64":[["holo","league",["play-pokemon"],1539,164211,"Krokorok - 64/114 (League Promo)","064/114","Reverse Holofoil","",371586,"Krokorok [Torment | Bite]"]],"79":[["holo","league",["play-pokemon"],1539,164287,"Watchog - 79/114 (League Promo)","079/114","Reverse Holofoil","",371584,"Watchog [Confuse Ray | Hyper Fang]"]],"81":[["holo","league",["play-pokemon"],1539,164212,"Lillipup - 81/114 (League Promo)","081/114","Reverse Holofoil","",371575,"Lillipup [Collect | Tackle]"]],"105":[["holo","league",["play-pokemon"],1539,145863,"Grass Energy - 105/114 (Play! Pokemon)","105/114","Holofoil","",0,""]],"106":[["holo","league",["play-pokemon"],1539,153051,"Fire Energy - 106/114 (Play! Pokemon)","106/114","Holofoil","",0,""]],"107":[["holo","league",["play-pokemon"],1539,153052,"Water Energy - 107/114 (Play! Pokemon)","107/114","Holofoil","",0,""]],"108":[["holo","league",["play-pokemon"],1539,153053,"Lightning Energy - 108/114 (Play! Pokemon)","108/114","Holofoil","",0,""]],"109":[["holo","league",["play-pokemon"],1539,145869,"Psychic Energy - 109/114 (Play! Pokemon Promo)","109/114","Holofoil","",0,""]],"110":[["holo","league",["play-pokemon"],1539,153055,"Fighting Energy - 110/114 (Play! Pokemon)","110/114","Holofoil","",0,""]],"111":[["holo","league",["play-pokemon"],1539,153056,"Darkness Energy - 111/114 (Play! Pokemon)","111/114","Holofoil","",0,""]],"112":[["holo","league",["play-pokemon"],1539,153057,"Metal Energy - 112/114 (Play! Pokemon)","112/114","Holofoil","",0,""]],"5":[["holo","cracked-ice",[],1840,213003,"Serperior - 5/114 (Cracked Ice Holo)","005/114","Holofoil","",0,""],["normal","",[],1840,234975,"Serperior - 5/114 (Green Tornado Theme Deck Exclusive)","005/114","Normal","",0,""]],"19":[["holo","cracked-ice",[],1840,155561,"Emboar - 19/114 (Cracked Ice Holo)","019/114","Holofoil","",0,""],["normal","",[],1840,155560,"Emboar - 19/114","019/114","Normal","",0,""]],"31":[["holo","cracked-ice",[],1840,204231,"Samurott - 31/114 (Cracked Ice Holo)","031/114","Holofoil","",0,""],["normal","",[],1840,204232,"Samurott - 31/114","031/114","Normal","",0,""]],"7":[["reverse","energy",[],2374,262506,"Pansage - 7/114 (Energy Holo)","007/114","Reverse Holofoil","",0,""]],"21":[["reverse","energy",[],2374,153054,"Pansear - 21/114 (Energy Holo)","021/114","Reverse Holofoil","",0,""]],"33":[["reverse","energy",[],2374,262510,"Panpour - 33/114 (Energy Holo)","033/114","Reverse Holofoil","",0,""]],"25":[["normal","",["pre-release"],1407,228483,"Darmanitan - 25/114 (Prerelease)","25/114","Holofoil","",576682,"Darmanitan [Fire Fang | Thrash]"]],"54":[["holo","cracked-ice",[],2289,532125,"Scolipede - 54/114 (Cracked Ice Holo)","54/114","Holofoil","",0,""]],"65":[["holo","cracked-ice",[],2289,247288,"Krookodile - 65/114 (Cracked Ice Holo)","065/114","Holofoil","",0,""]],"71":[["holo","cracked-ice",[],2289,153069,"Zoroark - 71/114 (Cracked Ice Holo)","071/114","Holofoil","",0,""],["normal","",[],1840,235686,"Zoroark - 71/114","071/114","Normal","",0,""]],"101":[["holo","crosshatch",["professor-program"],2332,176633,"Professor Juniper - 101/114 (2013)","101/114","Reverse Holofoil","",0,""]]};
const via='verified Black & White printing via TCGCSV';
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
 // Zekrom #47's retail bucket has shown isolated high sales that
 // pushed up both Trend and weekly while the wider market stayed lower.
 if(id===279785&&suffix===''&&positive(t)&&positive(w)&&positive(m)&&positive(d)&&t>2.5*m&&w>2*m&&d>4*t)return null;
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
 .replace(/[’‘]/g,"'").replace(/\s*lv\.?x$/,'').replace(/\s*\(shiny\)$/,'').replace(/\s+/g,' ').trim();

export function applyBlackWhiteBasePrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={blackWhiteBasePrices:0,blackWhiteBaseReverses:0,blackWhiteBaseExtras:0};
 const holos=new Set([5,6,19,20,26,31,32,47,57,65,71,76,113,114,115]);
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed] of cards){
  const id='bw1-'+number;
  const card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='bw1'&&keyName(c.name)===keyName(name)&&String(c.number)===String(number);
  if(!exact(card))continue;
  const history=exact(old)&&old.printingQuotesVersion===261?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket)=>{
   const current=(marketId?cm(direct,now,marketId,1571,listing,suffix):null)||
     (product?tcg(feeds,now,group,product,title,printedNumber,bucket):null);
   if(current)return current;
   if(!marketId&&!product)return null;
   for(const source of [history,card.printingQuotesVersion===261?card.printingQuotes||[]:[]]){
    const matches=source.filter(row=>signature(row.printing)===signature(p)&&retain(row.quote,now,marketId,suffix,product,bucket));
    if(matches.length===1)return matches[0].quote;
   }
   return null;
  };
  const rows=[];
  const add=(printing,quote)=>{rows.push({printing,quote,reason:quote?null:'verified_printing_quote_unavailable'});return Boolean(quote);};
  const baseFinish=holos.has(number)?'holo':'normal';
  const bucket=baseFinish==='holo'?'Holofoil':'Normal';
  // Cardmarket's main/foil buckets are not guaranteed to separate the
  // theme-deck or blister versions on these cards. Use exact booster SKUs.
  const mixed=[5,19,31,65,71].includes(number);
  const quote=resolve(printing(baseFinish),mixed?0:cmId,cmTitle,'',1400,tcgId,tcgTitle,printed,bucket);
  if(add(printing(baseFinish),quote))stats.blackWhiteBasePrices++;
  if(number<=104&&add(printing('reverse'),resolve(printing('reverse'),mixed?0:cmId,cmTitle,'-holo',1400,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.blackWhiteBaseReverses++;
  for(const [type,foil,stamp,group,product,title,printedNumber,finish,subtype,marketId,marketName] of extras[number]||[]){
   const variant=printing(type,foil,stamp,subtype);
   if(add(variant,resolve(variant,marketId,marketName,'',group,product,title,printedNumber,finish)))stats.blackWhiteBaseExtras++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:261,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
