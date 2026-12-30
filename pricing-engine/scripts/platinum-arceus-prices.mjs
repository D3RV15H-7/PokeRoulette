import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// https://assets.pokemon.com/assets/cms2/pdf/trading-card-game/checklist/pl4_web_cardlist_en.pdf
// Ordinary Reverses are #1–93; #94–99, AR1–AR9 and SH10–SH12 have one
// foil each. AR numbers map to attack and type, not number order in the feed.
// Arceus theme decks:
// https://pocketmonsters.net/index.php/news/675
// Raichu is the announced non-Staff prerelease, with contemporary UK
// organizer evidence for the next expansion after Supreme Victors.
// https://www.pokebeach.com/2009/10/platinum-arceus-prerelease-promo-and-sleeves
// https://www.smogon.com/forums/threads/tpci-announces-pokemon-leagues-to-have-prize-support-for-video-game-players.60674/page-3
// Spiritomb and Expert Belt are Ring Drop and Hurdle Dash League promos.
// https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_League_Rewards_(TCG)
const cards = [
 ["1","Charizard",278873,"Charizard Lv.60 [Fire Formation | Fire Wing | Burning Tail]",84191,"Charizard","1/99"],
 ["2","Froslass",278874,"Froslass Lv.45 [Snow Gift | Ground Frost]",85573,"Froslass","2/99"],
 ["3","Heatran",278875,"Heatran Lv.58 [Fire Fang | Magma Mantle]",86050,"Heatran","3/99"],
 ["4","Kabutops",278876,"Kabutops Lv.59 [Primal Scythe | Rock Slide]",86400,"Kabutops","4/99"],
 ["5","Luxray",278877,"Luxray Lv.53 [Flash | Gadget Bolt]",86949,"Luxray","5/99"],
 ["6","Mothim",278878,"Mothim Lv.43 [Cloak Party | Energy Assist]",87583,"Mothim","6/99"],
 ["7","Probopass",278879,"Probopass Lv.55 [Competitiveness | Top Chop | Tumbling Attack]",88378,"Probopass","7/99"],
 ["8","Salamence",278880,"Salamence Lv.68 [Top Accelerator | Shoot Through | Dragon Claw]",88899,"Salamence","8/99"],
 ["9","Swalot",278881,"Swalot Lv.40 [Damage Roller | Entangle Tackle]",89674,"Swalot","9/99"],
 ["10","Tangrowth",278882,"Tangrowth Lv.48 [Leaf Guard | Swallow Up]",89753,"Tangrowth","10/99"],
 ["11","Toxicroak",278883,"Toxicroak Lv.44 [Corner | Convert Blow]",90009,"Toxicroak","11/99"],
 ["12","Zapdos G",278884,"Zapdos [G] Lv.60 [Charge Beam | Lightning Strike]",90726,"Zapdos G","12/99"],
 ["13","Aerodactyl",278885,"Aerodactyl Lv.47 [Unearth | Hyper Beam]",83470,"Aerodactyl","13/99"],
 ["14","Bronzong",278886,"Bronzong Lv.49 [Oracle Arrow | Antigravity]",83995,"Bronzong (14)","14/99"],
 ["15","Cherrim",278887,"Cherrim Lv.33 [Cloudy Sky | Worry Seed]",84255,"Cherrim","15/99"],
 ["16","Gengar",278888,"Gengar Lv.44 [Curse | Shadow Skip]",85677,"Gengar (16)","16/99"],
 ["17","Gengar",278889,"Gengar Lv.46 [Sharpshooting | Poison Jab]",85678,"Gengar (17)","17/99"],
 ["18","Glalie",278890,"Glalie Lv.46 [Wreck | Avalanche]",85756,"Glalie","18/99"],
 ["19","Golem",278891,"Golem Lv.56 [Lunge Out | Tumble Down | Rock Tumble]",85829,"Golem","19/99"],
 ["20","Hariyama",278892,"Hariyama Lv.42 [Push Out | Vortex Chop]",86015,"Hariyama","20/99"],
 ["21","Lopunny",278893,"Lopunny Lv.40 [Relaxing Shower | Hover Heal]",86827,"Lopunny","21/99"],
 ["22","Manectric",278894,"Manectric Lv.46 [Second Bite | Swift]",87163,"Manectric (22)","22/99"],
 ["23","Omastar",278895,"Omastar Lv.55 [Time Spiral | Primal Tentacles]",87871,"Omastar","23/99"],
 ["24","Pelipper",278896,"Pelipper Lv.50 [Water Pulse | Continuous Crush]",87978,"Pelipper (24)","24/99"],
 ["25","Pichu",278897,"Pichu Lv.9 [Baby Evolution | Baby Steps]",88021,"Pichu","25/99"],
 ["26","Porygon-Z G",278898,"Porygon-Z [G] Lv.56 [Dowsing Code | Ambush]",88320,"Porygon-Z G","26/99"],
 ["27","Raichu",278899,"Raichu Lv.46 [Boosted Voltage | Thunder Blast]",88516,"Raichu","27/99"],
 ["28","Rapidash",278900,"Rapidash Lv.41 [Wild Guard | Fire Mane | Rising Lunge]",88585,"Rapidash (28)","28/99"],
 ["29","Raticate",278901,"Raticate Lv.31 [Recruit | Extend Fang]",88605,"Raticate","29/99"],
 ["30","Sceptile",278902,"Sceptile Lv.57 [Green Breath | Leaf Blast | Poison Claws]",88951,"Sceptile (30)","30/99"],
 ["31","Sceptile",278903,"Sceptile Lv.59 [Leaf Supply | Dual Cut]",88952,"Sceptile (31)","31/99"],
 ["32","Spiritomb",278904,"Spiritomb Lv.39 [Keystone Seal | Darkness Grace | Will-o'-the-wisp]",89466,"Spiritomb","32/99"],
 ["33","Bronzong",278905,"Bronzong Lv.45 [Wide Laser | Hyper Beam]",83996,"Bronzong (33)","33/99"],
 ["34","Bronzor",278906,"Bronzor Lv.9 [Speed Dive | Extrasensory]",84004,"Bronzor (34)","34/99"],
 ["35","Charmeleon",278907,"Charmeleon Lv.31 [Slam | Fire Punch]",84233,"Charmeleon","35/99"],
 ["36","Gastly",278908,"Gastly Lv.16 [Lick | Night Shade]",85654,"Gastly (36)","36/99"],
 ["37","Graveler",278909,"Graveler Lv.37 [Tackle | Double-edge]",85894,"Graveler","37/99"],
 ["38","Grovyle",278910,"Grovyle Lv.28 [Detect | Blade Arms]",85943,"Grovyle (38)","38/99"],
 ["39","Grovyle",278911,"Grovyle Lv.24 [Quick Attack | Cut]",85944,"Grovyle (39)","39/99"],
 ["40","Gulpin",278912,"Gulpin Lv.21 [Endure | Pound]",85978,"Gulpin (40)","40/99"],
 ["41","Haunter",278913,"Haunter Lv.31 [Hidden Poison | Tongue Spring]",86029,"Haunter (41)","41/99"],
 ["42","Haunter",278914,"Haunter Lv.37 [Psyshot | Shadow Bind]",86030,"Haunter (42)","42/99"],
 ["43","Luxio",278915,"Luxio Lv.25 [Kick | Discharge]",86942,"Luxio","43/99"],
 ["44","Manectric",278916,"Manectric Lv.44 [Tackle | Head Bolt]",87164,"Manectric (44)","44/99"],
 ["45","Pelipper",278917,"Pelipper Lv.49 [Water Ball | Wing Attack]",87979,"Pelipper (45)","45/99"],
 ["46","Ponyta",278918,"Ponyta Lv.8 [Ascension | Combustion]",88289,"Ponyta (46)","46/99"],
 ["47","Rapidash",278919,"Rapidash Lv.45 [Searing Flame | Flare]",88586,"Rapidash (47)","47/99"],
 ["48","Shelgon",278920,"Shelgon Lv.34 [Scrunch | Dragon Bump]",89129,"Shelgon","48/99"],
 ["49","Wormadam Plant Cloak",278921,"Wormadam Plant Cloak Lv.46 [Magical Needle | Cloak Scale]",90641,"Wormadam Plant Cloak","49/99"],
 ["50","Wormadam Sandy Cloak",278922,"Wormadam Sandy Cloak Lv.45 [Hang Down | Cloak Headbutt]",90644,"Wormadam Sandy Cloak","50/99"],
 ["51","Wormadam Trash Cloak",278923,"Wormadam Trash Cloak Lv.44 [Cloak Shard | Serve Trash]",90646,"Wormadam Trash Cloak","51/99"],
 ["52","Bagon",278924,"Bagon Lv.18 [Smash Kick | Super Singe]",83699,"Bagon","52/99"],
 ["53","Beedrill G",278925,"Beedrill [G] Lv.56 [Raid | Fury Attack]",83776,"Beedrill G","53/99"],
 ["54","Bronzor",278926,"Bronzor Lv.15 [Hypnosis | Spinning Attack]",84005,"Bronzor (54)","54/99"],
 ["55","Buneary",278927,"Buneary Lv.17 [Bunny Hop]",84044,"Buneary","55/99"],
 ["56","Burmy Plant Cloak",278928,"Burmy Plant Cloak Lv.11 [Cloak Evolution | Tackle]",84051,"Burmy Plant Cloak","56/99"],
 ["57","Burmy Sandy Cloak",278929,"Burmy Sandy Cloak Lv.11 [Cloak Evolution | Tackle]",84055,"Burmy Sandy Cloak","57/99"],
 ["58","Burmy Trash Cloak",278930,"Burmy Trash Cloak Lv.11 [Cloak Evolution | Tackle]",84057,"Burmy Trash Cloak","58/99"],
 ["59","Charmander",278931,"Charmander Lv.13 [Call for Friends | Steady Firebreathing]",84217,"Charmander","59/99"],
 ["60","Cherubi",278932,"Cherubi Lv.12 [Ram | Solarbeam]",84263,"Cherubi","60/99"],
 ["61","Croagunk",278933,"Croagunk Lv.15 [Astonish | Punch]",84478,"Croagunk","61/99"],
 ["62","Electrike",278934,"Electrike Lv.22 [Zap Kick | Thunder Jolt]",85142,"Electrike (62)","62/99"],
 ["63","Electrike",278935,"Electrike Lv.20 [Bite]",85143,"Electrike (63)","63/99"],
 ["64","Gastly",278936,"Gastly Lv.15 [Gnaw | Suffocating Gas]",85655,"Gastly (64)","64/99"],
 ["65","Geodude",278937,"Geodude Lv.14 [Stone Barrage]",85693,"Geodude","65/99"],
 ["66","Gulpin",278938,"Gulpin Lv.19 [Collect | Drool]",85979,"Gulpin (66)","66/99"],
 ["67","Kabuto",278939,"Kabuto Lv.33 [Fast Evolution | Speed Attack]",86387,"Kabuto","67/99"],
 ["68","Makuhita",278940,"Makuhita Lv.21 [Sand Attack | Magnum Punch]",87132,"Makuhita","68/99"],
 ["69","Nosepass",278941,"Nosepass Lv.13 [Harden | Knock Away]",87803,"Nosepass","69/99"],
 ["70","Omanyte",278942,"Omanyte Lv.38 [Collect | Tickle]",87861,"Omanyte","70/99"],
 ["71","Pikachu",278943,"Pikachu Lv.17 [Pika Ball | Mega Shot]",88094,"Pikachu","71/99"],
 ["72","Ponyta",278944,"Ponyta Lv.13 [Tackle | Stomp]",88290,"Ponyta (72)","72/99"],
 ["73","Rattata",278945,"Rattata Lv.12 [Lunge]",88619,"Rattata","73/99"],
 ["74","Shinx",278946,"Shinx Lv.13 [Gnaw | Swagger]",89177,"Shinx","74/99"],
 ["75","Snorunt",278947,"Snorunt Lv.16 [Ice Breath | Double Headbutt]",89403,"Snorunt","75/99"],
 ["76","Tangela",278948,"Tangela Lv.15 [Absorb | Sleep Powder]",89746,"Tangela (76)","76/99"],
 ["77","Tangela",278949,"Tangela Lv.9 [Collect | Stun Spore]",89747,"Tangela (77)","77/99"],
 ["78","Treecko",278950,"Treecko Lv.14 [Tail Crush]",90041,"Treecko (78)","78/99"],
 ["79","Treecko",278951,"Treecko Lv.13 [Pound | Slash]",90042,"Treecko (79)","79/99"],
 ["80","Wingull",278952,"Wingull Lv.5 [Glide | Slashing Strike]",90610,"Wingull (80)","80/99"],
 ["81","Wingull",278953,"Wingull Lv.8 [Rain Splash]",90611,"Wingull (81)","81/99"],
 ["82","Beginning Door",278954,"Beginning Door",83777,"Beginning Door","82/99"],
 ["83","Bench Shield",278955,"Bench Shield",83811,"Bench Shield","83/99"],
 ["84","Buffer Piece",278956,"Buffer Piece",84014,"Buffer Piece","84/99"],
 ["85","Department Store Girl",278957,"Department Store Girl",84780,"Department Store Girl","85/99"],
 ["86","Energy Restore",278958,"Energy Restore",85229,"Energy Restore","86/99"],
 ["87","Expert Belt",278959,"Expert Belt",85369,"Expert Belt","87/99"],
 ["88","Lucky Egg",278960,"Lucky Egg",86892,"Lucky Egg","88/99"],
 ["89","Old Amber",278961,"Old Amber [Hard Amber]",87849,"Old Amber","89/99"],
 ["90","Professor Oak's Visit",278962,"Professor Oak's Visit",88406,"Professor Oak's Visit","90/99"],
 ["91","Ultimate Zone",278963,"Ultimate Zone",90133,"Ultimate Zone","91/99"],
 ["92","Dome Fossil",278964,"Dome Fossil [Rock Reaction]",84869,"Dome Fossil","92/99"],
 ["93","Helix Fossil",278965,"Helix Fossil [Aqua Reaction]",86058,"Helix Fossil","93/99"],
 ["94","Arceus LV.X",278966,"Arceus LV.X [Multitype | Ominiscient]",83602,"Arceus Lv.X (94)","94/99"],
 ["95","Arceus LV.X",278967,"Arceus LV.X [Multitype | Meteor Blast]",83603,"Arceus Lv.X (95)","95/99"],
 ["96","Arceus LV.X",278968,"Arceus LV.X [Multitype | Psychic Bolt]",83604,"Arceus Lv.X (96)","96/99"],
 ["97","Gengar LV.X",278969,"Gengar LV.X [Level-Down | Compound Pain]",85682,"Gengar Lv.X","97/99"],
 ["98","Salamence LV.X",278970,"Salamence LV.X [Double Fall | Steam Blast]",88906,"Salamence Lv.X","98/99"],
 ["99","Tangrowth LV.X",278971,"Tangrowth LV.X [Healing Growth | Big Growth]",89757,"Tangrowth Lv.X","99/99"],
 ["AR1","Arceus",278865,"Arceus Lv.100 [Darkness | Prize Count]",83592,"Arceus (AR1)","AR1"],
 ["AR2","Arceus",278864,"Arceus Lv.100 [Grass | Leaf Refresh]",83593,"Arceus (AR2)","AR2"],
 ["AR3","Arceus",278863,"Arceus Lv.100 [Fire | Bright Flame]",83594,"Arceus (AR3)","AR3"],
 ["AR4","Arceus",278861,"Arceus Lv.100 [Water | Fastwave]",83595,"Arceus (AR4)","AR4"],
 ["AR5","Arceus",278867,"Arceus Lv.100 [Ripple Swell | Sky Spear]",83596,"Arceus (AR5)","AR5"],
 ["AR6","Arceus",278862,"Arceus Lv.100 [Lightning Turn]",83597,"Arceus (AR6)","AR6"],
 ["AR7","Arceus",278866,"Arceus Lv.100 [Psychic | Mind Bend]",83598,"Arceus (AR7)","AR7"],
 ["AR8","Arceus",278868,"Arceus Lv.100 [Fighting | Break Ground]",83599,"Arceus (AR8)","AR8"],
 ["AR9","Arceus",278871,"Arceus Lv.100 [Metal Barrier]",83600,"Arceus (AR9)","AR9"],
 ["SH10","Bagon",278870,"Bagon Lv.15 [Star Barrier | Dragon Rage]",83700,"Bagon (Shiny)","SH10"],
 ["SH11","Ponyta",278869,"Ponyta Lv.17 [Star Barrier | Blue Fire]",88291,"Ponyta (Shiny)","SH11"],
 ["SH12","Shinx",278872,"Shinx Lv.11 [Star Barrier | Payback]",89178,"Shinx (Shiny)","SH12"],
];
const extras={"1":[["holo","cracked-ice",[],2374,153234,"Charizard - 1/99 (Cracked Ice Holo)","001/099","Holofoil"]],"5":[["normal","",[],1840,125055,"Luxray - 5/99","005/099","Normal"]],"9":[["normal","",[],1840,125057,"Swalot - 9/99 (DPPt Arceus)","009/099","Normal"]],"10":[["normal","",[],1840,125056,"Tangrowth - 10/99 (DPPt Arceus)","010/099","Normal"]],"27":[["normal","",["pre-release"],1423,221178,"Raichu - 27/99 (Prerelease)","27/99","Normal"]],"32":[["reverse","league",[],1539,164282,"Spiritomb - 32/99 (League Promo)","032/099","Reverse Holofoil"]],"87":[["reverse","league",[],1539,164160,"Expert Belt - 87/99 (League Promo)","087/099","Reverse Holofoil"]]};
const via='verified Platinum Arceus printing via TCGCSV';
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
 // The three individually numbered Arceus LV.X listings can have a
 // thin trend. Prefer a supported weekly figure when trend is under half.
 const secretDip=[278966,278967,278968].includes(id)&&!suffix&&
   positive(t)&&positive(w)&&positive(m)&&t*2<Math.min(w,m);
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
export function applyPlatinumArceusPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={platinumArceusBasePrices:0,platinumArceusReverses:0,platinumArceusExtras:0};
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed] of cards){
  const id='pl4-'+number, card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='pl4'&&keyName(c.name)===keyName(name)&&String(c.number).toUpperCase()===number;
  if(!exact(card))continue;
  const history=exact(old)?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket)=>{
   const current=(marketId?cm(direct,now,marketId,1565,listing,suffix):null)||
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
  const baseFinish=shiny?'reverse':n<=12||n>=94||number.startsWith('AR')?'holo':'normal';
  const bucket=shiny?'Reverse Holofoil':baseFinish==='holo'?'Holofoil':'Normal';
  // These deck and stamped versions share ambiguous Cardmarket categories.
  // Prefer the exact TCGplayer finish on affected rows over mixed quotes.
  const quote=resolve(printing(baseFinish),[5,9,10].includes(n)?0:cmId,cmTitle,'',1391,tcgId,tcgTitle,printed,bucket);
  if(add(printing(baseFinish),quote))stats.platinumArceusBasePrices++;
  if(n<=93 && add(printing('reverse'),resolve(printing('reverse'),cmId,cmTitle,'-holo',1391,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.platinumArceusReverses++;
  for(const extra of extras[number]||[]){
   const [type,foil,stamp,group,product,title,printedNumber,finish]=extra;
   const variant=printing(type,foil,stamp);
   if(add(variant,resolve(variant,0,'','',group,product,title,printedNumber,finish)))stats.platinumArceusExtras++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:256,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
