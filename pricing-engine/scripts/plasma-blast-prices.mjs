import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// Official checklist: https://assets.pokemon.com/assets/cms2/pdf/trading-card-game/checklist/bw10_web_cardlist_en.pdf
// UK decks: https://www.pokemon.com/uk/pokemon-tcg/black-white-plasma-blast?section=theme-decks
// UK Flashfire blister: https://totalcards.net/collections/pokemon-xy-series/products/xy-flashfire-haxorus-machamp-3-pack-blister-set
// UK Kanto blister: https://www.japan2uk.com/products/pokemon-xy-kanto-english-two-pack-blister
// UK Nationals held in 2014: https://bulbanews.bulbagarden.net/wiki/UK_VGC_and_TCG_National_Championships_2014_Results
// Tropius officially issued to Nationals participants; use the exact non-Staff TCG product, never generic Reverse.
// Blastoise Cosmos ©2013 is confirmed; available market listing does not distinguish ©2012 and ©2013.
const cards = [
 [1,"Surskit",281022,"Surskit [Sweet Scent]",89652,"Surskit","1/101"],
 [2,"Masquerain",281023,"Masquerain [Tool Reversal | Bug Bite]",87250,"Masquerain (Team Plasma)","2/101"],
 [3,"Lileep",281024,"Lileep [Prehistoric Call | Spiral Drain]",86790,"Lileep","3/101"],
 [4,"Cradily",281025,"Cradily [Lifesplosion | Spiral Drain]",84455,"Cradily","4/101"],
 [5,"Tropius",281026,"Tropius [Return | Energy Press]",90063,"Tropius","5/101"],
 [6,"Karrablast",281027,"Karrablast [Peck]",86427,"Karrablast","6/101"],
 [7,"Shelmet",281028,"Shelmet [Yawn | Ram]",89148,"Shelmet","7/101"],
 [8,"Accelgor",281029,"Accelgor [Retribution | Signal Beam]",83461,"Accelgor (Team Plasma)","8/101"],
 [9,"Virizion-EX",281030,"Virizion EX [Verdant Wind | Emerald Slash]",90393,"Virizion EX","9/101"],
 [10,"Genesect",281031,"Genesect [Call for Family | Jet Impact]",85661,"Genesect","10/101"],
 [11,"Genesect-EX",281032,"Genesect EX [Red Signal | Megalo Cannon]",85665,"Genesect EX (Team Plasma)","11/101"],
 [12,"Larvesta",281033,"Larvesta [Flare | Ember]",86631,"Larvesta","12/101"],
 [13,"Volcarona",281034,"Volcarona [Solar Transporter | Leech Life]",90405,"Volcarona (Team Plasma)","13/101"],
 [14,"Squirtle",281035,"Squirtle [Bubble | Water Gun]",89499,"Squirtle","14/101"],
 [15,"Wartortle",281036,"Wartortle [Bubble | Double Spin]",90493,"Wartortle","15/101"],
 [16,"Blastoise",281037,"Blastoise [Deluge | Hydro Pump]",83898,"Blastoise","16/101"],
 [17,"Lapras",281038,"Lapras [Cleanse Away | Surf]",86624,"Lapras","17/101"],
 [18,"Remoraid",281039,"Remoraid [Bubble Beam]",88700,"Remoraid","18/101"],
 [19,"Octillery",281040,"Octillery [Sharpshooting | Bubble Beam]",87835,"Octillery (Team Plasma)","19/101"],
 [20,"Suicune",281041,"Suicune [Safeguard | Aurora Beam]",89607,"Suicune","20/101"],
 [21,"Snorunt",281042,"Snorunt [Powder Snow | Headbutt]",89404,"Snorunt","21/101"],
 [22,"Glalie",281043,"Glalie [Powder Snow | Reflect Energy]",85757,"Glalie (Team Plasma)","22/101"],
 [23,"Froslass",281044,"Froslass [Cursed Glare | Blizzard]",85574,"Froslass (Team Plasma)","23/101"],
 [24,"Relicanth",281045,"Relicanth [Fossil Hunt | Water Gun]",88691,"Relicanth (Team Plasma)","24/101"],
 [25,"Snover",281046,"Snover [Beat | Razor Leaf | BW]",89407,"Snover","25/101"],
 [26,"Abomasnow",281047,"Abomasnow [Razor Leaf | Bang Heads]",83442,"Abomasnow","26/101"],
 [27,"Tirtouga",281048,"Tirtouga [Prehistoric Call | Slam]",89922,"Tirtouga","27/101"],
 [28,"Carracosta",281049,"Carracosta [Fossil Clutch | Waterfall]",84110,"Carracosta","28/101"],
 [29,"Ducklett",281050,"Ducklett [Splatter]",84995,"Ducklett","29/101"],
 [30,"Kyurem-EX",281051,"Kyurem EX [Outrage | Giga Frost]",86568,"Kyurem EX","30/101"],
 [31,"Tynamo",281052,"Tynamo [Razor Fin]",90097,"Tynamo","31/101"],
 [32,"Eelektrik",281053,"Eelektrik [Thunder Wave | Headbutt]",85069,"Eelektrik","32/101"],
 [33,"Eelektross",281054,"Eelektross [Crush and Burn | Thunder Tempest]",85072,"Eelektross (Team Plasma)","33/101"],
 [34,"Drifloon",281055,"Drifloon [Creepy Wind | Wind Blast]",84963,"Drifloon","34/101"],
 [35,"Drifblim",281056,"Drifblim [Drifting Balloon | Derail]",84951,"Drifblim","35/101"],
 [36,"Uxie",281057,"Uxie [Psypower]",90261,"Uxie","36/101"],
 [37,"Mesprit",281058,"Mesprit [Mental Shroud | Psyshot]",87333,"Mesprit","37/101"],
 [38,"Azelf",281059,"Azelf [Trading Places | Psyjamming]",83676,"Azelf","38/101"],
 [39,"Munna",281060,"Munna [Mumble | Focused Wish]",87645,"Munna","39/101"],
 [40,"Musharna",281061,"Musharna [Precognitive Dream | Psybeam]",87662,"Musharna","40/101"],
 [41,"Sigilyph",281062,"Sigilyph [Toolbox | Cutting Wind]",89208,"Sigilyph","41/101"],
 [42,"Solosis",281063,"Solosis [Hide]",89422,"Solosis","42/101"],
 [43,"Duosion",281064,"Duosion [Focused Wish]",85018,"Duosion","43/101"],
 [44,"Reuniclus",281065,"Reuniclus [Barrier Attack | Telekinesis of Nobility]",88723,"Reuniclus","44/101"],
 [45,"Golett",281066,"Golett [Beat | Mega Punch]",85834,"Golett","45/101"],
 [46,"Golurk",281067,"Golurk [Iron Fist of Justice | Shadow Punch]",85838,"Golurk","46/101"],
 [47,"Machop",281068,"Machop [Low Kick | PLB]",86999,"Machop","47/101"],
 [48,"Machoke",281069,"Machoke [Last-Chance Chop | Seismic Toss]",86985,"Machoke","48/101"],
 [49,"Machamp",281070,"Machamp [Badge of Discipline | Close Combat]",86969,"Machamp (49)","49/101"],
 [50,"Machamp",281071,"Machamp [Knock Off | Reinforced Lariat]",86970,"Machamp (50)","50/101"],
 [51,"Throh",281072,"Throh [Freestyle Strike | Shoulder Throw]",89902,"Throh","51/101"],
 [52,"Sawk",281073,"Sawk [Kick of Righteousness | Low Sweep]",88940,"Sawk","52/101"],
 [53,"Archen",281074,"Archen [Prehistoric Call | Wing Attack]",83608,"Archen","53/101"],
 [54,"Archeops",281075,"Archeops [Acrobatics | Swift Dive]",83611,"Archeops","54/101"],
 [55,"Houndour",281076,"Houndour [Roar | Ambush]",86234,"Houndour","55/101"],
 [56,"Houndoom",281077,"Houndoom [Dark Clamp | Blazing Claws]",86213,"Houndoom","56/101"],
 [57,"Aron",281078,"Aron [Iron Head | Headbutt]",83641,"Aron","57/101"],
 [58,"Lairon",281079,"Lairon [Metal Claw | Iron Head]",86585,"Lairon","58/101"],
 [59,"Aggron",281080,"Aggron [Knock Back | Aura of the Land]",83482,"Aggron","59/101"],
 [60,"Jirachi-EX",281081,"Jirachi EX [Stellar Guidance | Hypnoblast]",86333,"Jirachi EX","60/101"],
 [61,"Escavalier",281082,"Escavalier [Steamroll | Slashing Strike]",85315,"Escavalier (Team Plasma)","61/101"],
 [62,"Bagon",281083,"Bagon [Headbutt | Dragon Claw]",83702,"Bagon","62/101"],
 [63,"Shelgon",281084,"Shelgon [Knock Away | Rollout]",89131,"Shelgon","63/101"],
 [64,"Salamence",281085,"Salamence [Breakwing | Gaia Crush]",88901,"Salamence","64/101"],
 [65,"Dialga-EX",281086,"Dialga EX [Reverse Edge | Fast Forward]",84808,"Dialga EX (Team Plasma)","65/101"],
 [66,"Palkia-EX",281087,"Palkia EX [Strafe | Dimension Heal]",87915,"Palkia EX (Team Plasma)","66/101"],
 [67,"Axew",281088,"Axew [Strong Bond | Dragon Claw]",83672,"Axew","67/101"],
 [68,"Fraxure",281089,"Fraxure [Paralyzing Gaze | Dragon Claw]",85561,"Fraxure","68/101"],
 [69,"Haxorus",281090,"Haxorus [Dragonaxe | Strike of the Champion]",86036,"Haxorus","69/101"],
 [70,"Druddigon",281091,"Druddigon [Big Swing | Shred]",84980,"Druddigon","70/101"],
 [71,"Kangaskhan",281092,"Kangaskhan [Call for Family | Comet Punch]",86424,"Kangaskhan","71/101"],
 [72,"Porygon",281093,"Porygon [Tackle]",88314,"Porygon","72/101"],
 [73,"Porygon2",281094,"Porygon2 [Destructive Beam]",88329,"Porygon2","73/101"],
 [74,"Porygon-Z",281095,"Porygon-Z [Plasma Transfer | Tri Attack]",88319,"Porygon-Z (Team Plasma)","74/101"],
 [75,"Teddiursa",281096,"Teddiursa [Fury Swipes]",89861,"Teddiursa","75/101"],
 [76,"Ursaring",281097,"Ursaring [Adrenalash | Strength]",90258,"Ursaring (Team Plasma)","76/101"],
 [77,"Chatot",281098,"Chatot [Misinformation | Tone-Deaf]",84244,"Chatot (Team Plasma)","77/101"],
 [78,"Caitlin",281099,"Caitlin",84085,"Caitlin","78/101"],
 [79,"Cover Fossil",281100,"Cover Fossil",84450,"Cover Fossil","79/101"],
 [80,"Energy Retrieval",281101,"Energy Retrieval",85231,"Energy Retrieval","80/101"],
 [81,"Iris",281102,"Iris",86288,"Iris","81/101"],
 [82,"Plume Fossil",281103,"Plume Fossil",88160,"Plume Fossil","82/101"],
 [83,"Pokémon Catcher",281104,"Pokémon Catcher",88210,"Pokemon Catcher","83/101"],
 [84,"Professor Juniper",281105,"Professor Juniper",88397,"Professor Juniper","84/101"],
 [85,"Rare Candy",281106,"Rare Candy",88597,"Rare Candy","85/101"],
 [86,"Reversal Trigger",281107,"Reversal Trigger",88725,"Reversal Trigger (Team Plasma)","86/101"],
 [87,"Root Fossil Lileep",281108,"Root Fossil Lileep",88814,"Root Fossil Lileep","87/101"],
 [88,"Silver Bangle",281109,"Silver Bangle",89215,"Silver Bangle","88/101"],
 [89,"Silver Mirror",281110,"Silver Mirror",89216,"Silver Mirror","89/101"],
 [90,"Ultra Ball",281111,"Ultra Ball",90136,"Ultra Ball","90/101"],
 [91,"Plasma Energy",281112,"Plasma Energy",88157,"Plasma Energy (Team Plasma)","91/101"],
 [92,"G Booster",281113,"G Booster [Cacém]",85595,"G Booster (Team Plasma)","92/101"],
 [93,"G Scope",281114,"G Scope",85596,"G Scope (Team Plasma)","93/101"],
 [94,"Master Ball",281115,"Master Ball",87256,"Master Ball","94/101"],
 [95,"Scoop Up Cyclone",281116,"Scoop Up Cyclone",88974,"Scoop Up Cyclone","95/101"],
 [96,"Virizion-EX",281117,"Virizion EX [Verdant Wind | Emerald Slash]",90394,"Virizion EX (Full Art)","96/101"],
 [97,"Genesect-EX",281118,"Genesect EX [Red Signal | Megalo Cannon]",85666,"Genesect EX (Team Plasma) (97 Full Art)","97/101"],
 [98,"Jirachi-EX",281119,"Jirachi EX [Stellar Guidance | Hypnoblast]",86334,"Jirachi EX (98 Full Art)","98/101"],
 [99,"Dialga-EX",281120,"Dialga EX [Reverse Edge | Fast Forward]",84809,"Dialga EX (Team Plasma) (99 Full Art)","99/101"],
 [100,"Palkia-EX",281121,"Palkia EX [Strafe | Dimension Heal]",87916,"Palkia EX (Team Plasma) (100 Full Art)","100/101"],
 [101,"Iris",281122,"Iris",86289,"Iris (101 Full Art)","101/101"],
 [102,"Exeggcute",281123,"Exeggcute [Propagation | Seed Bomb]",85351,"Exeggcute (102 Secret Rare)","102/101"],
 [103,"Virizion",281124,"Virizion [Double Draw | Leaf Wallop]",90390,"Virizion (Secret)","103/101"],
 [104,"Dusknoir",281125,"Dusknoir [Sinister Hand | Shadow Punch]",85041,"Dusknoir (104 Secret Rare)","104/101"],
 [105,"Rare Candy",281126,"Rare Candy",88598,"Rare Candy (105 Secret Rare)","105/101"]
];
const extras={"5":[["holo","crosshatch",[],1539,227404,"Tropius - 5/101 (National Championships)","005/101","Reverse Holofoil","plb-national",0,""]],"10":[["holo","cracked-ice",[],1840,91258,"Genesect - 10/101 (BW Plasma Blast)","010/101","Holofoil","",0,""]],"13":[["holo","cracked-ice",[],1840,91370,"Volcarona - 13/101 (BW Plasma Blast)","013/101","Holofoil","",0,""]],"14":[["normal","",["build-a-bear"],2374,155087,"Squirtle - 14/101 (Build-A-Bear Workshop Exclusive)","014/101","Normal","",886897,"Squirtle [Bubble | Water Gun]"]],"16":[["normal","",[],1840,131329,"Blastoise - 16/101 (BW Plasma Blast)","016/101","Normal","",0,""],["holo","cosmos",[],0,0,"","","Holofoil","",0,""]],"46":[["normal","",[],1840,131330,"Golurk - 46/101 (BW Plasma Blast)","046/101","Normal","",0,""]],"49":[["holo","cosmos",[],2289,256834,"Machamp - 49/101 (Cosmos Holo)","049/101","Holofoil","",0,""]],"69":[["holo","cosmos",[],2289,141252,"Haxorus - 69/101 (Cosmos Holo)","069/101","Holofoil","",0,""]]};
const via='verified Plasma Blast printing via TCGCSV';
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

export function applyPlasmaBlastPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={plasmaBlastPrices:0,plasmaBlastReverses:0,plasmaBlastExtras:0,plasmaBlastExtrasUnpriced:0};
 const holos=new Set([9,11,16,30,33,37,41,46,49,54,56,60,64,65,66,69,74,92,93,94,95,96,97,98,99,100,101,102,103,104,105]);
 const noParallel=new Set([9,11,30,60,65,66,92,93,94,95,96,97,98,99,100,101,102,103,104,105]);
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed] of cards){
  const id='bw10-'+number;
  const card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='bw10'&&keyName(c.name)===keyName(name)&&String(c.number)===String(number);
  if(!exact(card))continue;
  const history=exact(old)&&old.printingQuotesVersion===270?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket)=>{
   const current=(marketId?cm(direct,now,marketId,1580,listing,suffix):null)||
     (product?tcg(feeds,now,group,product,title,printedNumber,bucket):null);
   if(current)return current;
   if(!marketId&&!product)return null;
   for(const source of [history,card.printingQuotesVersion===270?card.printingQuotes||[]:[]]){
    const matches=source.filter(row=>signature(row.printing)===signature(p)&&retain(row.quote,now,marketId,suffix,product,bucket));
    if(matches.length===1)return matches[0].quote;
   }
   return null;
  };
  const rows=[];
  const add=(printing,quote)=>{rows.push({printing,quote,reason:quote?null:'verified_printing_quote_unavailable'});return Boolean(quote);};
  const baseFinish=holos.has(number)?'holo':'normal';
  const bucket=baseFinish==='holo'?'Holofoil':'Normal';
  const quote=resolve(printing(baseFinish),cmId,cmTitle,'',1370,tcgId,tcgTitle,printed,bucket);
  if(add(printing(baseFinish),quote))stats.plasmaBlastPrices++;
  if(!noParallel.has(number)&&add(printing('reverse'),resolve(printing('reverse'),cmId,cmTitle,'-holo',1370,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.plasmaBlastReverses++;
  for(const [type,foil,stamp,group,product,title,printedNumber,finish,subtype,marketId,marketName] of extras[number]||[]){
   const variant=printing(type,foil,stamp,subtype);
   if(add(variant,resolve(variant,marketId,marketName,'',group,product,title,printedNumber,finish)))stats.plasmaBlastExtras++;
   else stats.plasmaBlastExtrasUnpriced++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:270,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
