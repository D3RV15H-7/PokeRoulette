import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// Official UK set and decks: https://www.pokemon.com/uk/pokemon-tcg/xy-furious-fists?section=theme-decks
// Ancient Power Box: https://totalcards.net/products/pokemon-ancient-power-box
// Legacy Evolution: https://www.chaoscards.co.uk/prod/collection-boxes-pokemon/pokemon-legacy-evolution-pin-collection-144142
// UK League/events: https://suttoncoldfieldpokeclub.weebly.com/fortree-league-challenge.html
// https://suttoncoldfieldpokeclub.weebly.com/city-championship-2015.html
// https://bulbanews.bulbagarden.net/wiki/UK_VGC_and_TCG_National_Championships_2015_Results
// Cardmarket product identities and TCGplayer number/finish buckets are exact. League market buckets
// use the publisher's Reverse Holofoil label for a separate placement-/event-specific product only.
const cards = [
 [1,"Bellsprout",281665,"Bellsprout [Vine Whip | Knock Off]",92170,"Bellsprout","1/111"],
 [2,"Weepinbell",281666,"Weepinbell [Vine Whip | Spit Poison]",92171,"Weepinbell","2/111"],
 [3,"Victreebel",281667,"Victreebel [Wafting Scent | Spiral Drain]",92172,"Victreebel","3/111"],
 [4,"Heracross-EX",281668,"Heracross EX [Guard Press | Giga Power]",92173,"Heracross EX","4/111"],
 [5,"M Heracross-EX",281669,"MHeracross EX [Big Bang Horn]",92174,"M Heracross EX","5/111"],
 [6,"Shroomish",281670,"Shroomish [Tackle]",92175,"Shroomish","6/111"],
 [7,"Leafeon",281671,"Leafeon [Soothing Scent | Magical Leaf]",92176,"Leafeon","7/111"],
 [8,"Shelmet",281672,"Shelmet [Jump On]",92177,"Shelmet","8/111"],
 [9,"Accelgor",281673,"Accelgor [Raid | Afterimage Strike]",92178,"Accelgor","9/111"],
 [10,"Magmar",281674,"Magmar [Ram | Ember]",92179,"Magmar","10/111"],
 [11,"Magmortar",281675,"Magmortar [Flame Charge | Twin Bursts]",92182,"Magmortar","11/111"],
 [12,"Torchic",281676,"Torchic [Quick Attack]",92184,"Torchic","12/111"],
 [13,"Combusken",281677,"Combusken [Slash | Midair Strike]",92185,"Combusken","13/111"],
 [14,"Blaziken",281678,"Blaziken [Clutch | Burning Shot]",92186,"Blaziken","14/111"],
 [15,"Poliwag",281679,"Poliwag [Rain Splash | Spiral Current]",92187,"Poliwag","15/111"],
 [16,"Poliwhirl",281680,"Poliwhirl [Rain Splash | Finishing Blow]",92190,"Poliwhirl","16/111"],
 [17,"Poliwrath",281681,"Poliwrath [Steamroll | Submission]",92192,"Poliwrath","17/111"],
 [18,"Politoed",281682,"Politoed [King's Song | Hyper Voice]",92193,"Politoed","18/111"],
 [19,"Glaceon",281683,"Glaceon [Blizzard | Ice Edge]",92194,"Glaceon","19/111"],
 [20,"Seismitoad-EX",281684,"Seismitoad EX [Quaking Punch | Grenade Hammer]",92195,"Seismitoad EX","20/111"],
 [21,"Cubchoo",281685,"Cubchoo [Fury Swipes | Frost Breath]",92196,"Cubchoo","21/111"],
 [22,"Beartic",281686,"Beartic [Igloo Hold | Mountain Drop]",92197,"Beartic","22/111"],
 [23,"Clauncher",281687,"Clauncher [Bubble | Crabhammer]",92198,"Clauncher","23/111"],
 [24,"Clawitzer",281688,"Clawitzer [Reverse Thrust | Splash Cannon]",92199,"Clawitzer","24/111"],
 [25,"Amaura",281689,"Amaura [Stampede | Aurora Beam]",92200,"Amaura","25/111"],
 [26,"Aurorus",281690,"Aurorus [Ice Shield | Icy Wind]",92201,"Aurorus","26/111"],
 [27,"Pikachu",281691,"Pikachu [Thunder Shock]",92202,"Pikachu","27/111"],
 [28,"Raichu",281692,"Raichu [Thunder Shock | Electro Ball]",92203,"Raichu","28/111"],
 [29,"Electabuzz",281693,"Electabuzz [Light Punch | Ambush]",92204,"Electabuzz","29/111"],
 [30,"Electivire",281694,"Electivire [Tag Team Spark | Gigavolt]",92205,"Electivire","30/111"],
 [31,"Plusle",281695,"Plusle [Positive Hand | Electric Tail]",92206,"Plusle","31/111"],
 [32,"Minun",281696,"Minun [Negative Discard | Static Shock]",92207,"Minun","32/111"],
 [33,"Thundurus",281697,"Thundurus [Raging Thunder Punch | Lightning Slam]",92208,"Thundurus","33/111"],
 [34,"Dedenne",281698,"Dedenne [Entrainment | Energy Short]",92209,"Dedenne","34/111"],
 [35,"Drowzee",281699,"Drowzee [Sinister Suggestion | Psyshot]",92210,"Drowzee","35/111"],
 [36,"Hypno",281700,"Hypno [Hand Control | Hypnoblast]",92211,"Hypno","36/111"],
 [37,"Jynx",281701,"Jynx [Victory Kiss | Hug]",92212,"Jynx","37/111"],
 [38,"Skorupi",281702,"Skorupi [Poison Sting | Pierce]",92213,"Skorupi","38/111"],
 [39,"Gothita",281703,"Gothita [Slap | Psy Bolt]",92214,"Gothita","39/111"],
 [40,"Gothorita",281704,"Gothorita [Fortunate Eye | Smack]",92215,"Gothorita","40/111"],
 [41,"Gothitelle",281705,"Gothitelle [Teleport Room | Psy Report]",92216,"Gothitelle","41/111"],
 [42,"Golett",281706,"Golett [Pound | Rock Smash]",92219,"Golett","42/111"],
 [43,"Golurk",281707,"Golurk [Wreck | Golurk Hammer]",92220,"Golurk","43/111"],
 [44,"Machop",281708,"Machop [Knuckle Punch]",92221,"Machop","44/111"],
 [45,"Machoke",281709,"Machoke [Beatdown]",92222,"Machoke","45/111"],
 [46,"Machamp",281710,"Machamp [Fighting Fury | Machamp Crush]",92223,"Machamp","46/111"],
 [47,"Hitmonlee",281711,"Hitmonlee [Stretch Kick | Spiral Kick]",92224,"Hitmonlee","47/111"],
 [48,"Hitmonchan",281712,"Hitmonchan [Bullet Punch | Mach Cross]",92225,"Hitmonchan","48/111"],
 [49,"Hitmontop",281713,"Hitmontop [Quick Draw | Helicoptero]",92226,"Hitmontop","49/111"],
 [50,"Breloom",281714,"Breloom [Giga Drain | Sky Uppercut]",92227,"Breloom","50/111"],
 [51,"Makuhita",281715,"Makuhita [Punch | Strength]",92228,"Makuhita","51/111"],
 [52,"Hariyama",281716,"Hariyama [Thick Fat | Rocket Slap]",92229,"Hariyama","52/111"],
 [53,"Trapinch",281717,"Trapinch [Mountain Munch | Mud-Slap]",92230,"Trapinch","53/111"],
 [54,"Lucario-EX",281718,"Lucario EX [Missile Jab | Corkscrew Smash | Somersault Kick]",92231,"Lucario EX","54/111"],
 [55,"M Lucario-EX",281719,"MLucario EX [Rising Fist]",92232,"M Lucario EX","55/111"],
 [56,"Mienfoo",281720,"Mienfoo [Flop | Lunge]",92233,"Mienfoo","56/111"],
 [57,"Mienshao",281721,"Mienshao [Aero Turn | High Jump Kick]",92234,"Mienshao","57/111"],
 [58,"Landorus",281722,"Landorus [Shout of Power | Sky Lariat]",92235,"Landorus","58/111"],
 [59,"Pancham",281723,"Pancham [Bad-Influence Evolution | Confront]",92236,"Pancham (59)","59/111"],
 [60,"Pancham",281724,"Pancham [Comet Punch]",92237,"Pancham (60)","60/111"],
 [61,"Tyrunt",281725,"Tyrunt [Gnaw | Crunch]",92238,"Tyrunt","61/111"],
 [62,"Tyrantrum",281726,"Tyrantrum [Chew Up | Giga Impact]",92239,"Tyrantrum","62/111"],
 [63,"Hawlucha",281727,"Hawlucha [Shining Spirit | Flying Press]",92240,"Hawlucha","63/111"],
 [64,"Hawlucha-EX",281728,"Hawlucha EX [Counterattack | Moonsault Stomp]",92241,"Hawlucha EX","64/111"],
 [65,"Drapion",281729,"Drapion [Venoshock | Venomous Fang]",92242,"Drapion","65/111"],
 [66,"Scraggy",281730,"Scraggy [Corkscrew Punch]",92243,"Scraggy","66/111"],
 [67,"Scrafty",281731,"Scrafty [Low Kick | Machine Gun Headbutt]",92244,"Scrafty","67/111"],
 [68,"Pangoro",281732,"Pangoro [Clobber | Hammer Arm]",92245,"Pangoro","68/111"],
 [69,"Clefairy",281733,"Clefairy [Moonlight | Pound]",92247,"Clefairy (69)","69/111"],
 [70,"Clefairy",281734,"Clefairy [Moonblast]",92248,"Clefairy (70)","70/111"],
 [71,"Clefable",281735,"Clefable [Follow Me | Moonblast]",92249,"Clefable","71/111"],
 [72,"Sylveon",281736,"Sylveon [Curly Ribbon | Echoed Voice]",92250,"Sylveon","72/111"],
 [73,"Klefki",281737,"Klefki [Secret Key | Fairy Lock]",92252,"Klefki","73/111"],
 [74,"Dragonite-EX",281738,"Dragonite EX [Bust In | Jet Sonic]",92253,"Dragonite EX","74/111"],
 [75,"Vibrava",281739,"Vibrava [Charge Energy | Vibration]",92255,"Vibrava","75/111"],
 [76,"Flygon",281740,"Flygon [Rainbow Shower | Sand Sweep]",92256,"Flygon","76/111"],
 [77,"Noivern",281741,"Noivern [Echolocation | Boomburst]",92257,"Noivern","77/111"],
 [78,"Lickitung",281742,"Lickitung [Lunge]",92258,"Lickitung","78/111"],
 [79,"Lickilicky",281743,"Lickilicky [Knock Off | Lickichop]",92259,"Lickilicky","79/111"],
 [80,"Eevee",281744,"Eevee [Energy Evolution | Gnaw]",92260,"Eevee","80/111"],
 [81,"Slakoth",281745,"Slakoth [Big Yawn]",92261,"Slakoth","81/111"],
 [82,"Vigoroth",281746,"Vigoroth [Scratch | Reckless Charge]",92262,"Vigoroth","82/111"],
 [83,"Slaking",281747,"Slaking [Amnesia | Knuckle Sandwich]",92263,"Slaking","83/111"],
 [84,"Patrat",281748,"Patrat [Safety Check]",92264,"Patrat","84/111"],
 [85,"Watchog",281749,"Watchog [Held-Item Inspection | Thorough Crunch]",92265,"Watchog","85/111"],
 [86,"Tornadus",281750,"Tornadus [Push Down | Twister Throw]",92266,"Tornadus","86/111"],
 [87,"Noibat",281751,"Noibat [Tackle | Gust]",92267,"Noibat","87/111"],
 [88,"Battle Reporter",281752,"Battle Reporter",92268,"Battle Reporter","88/111"],
 [89,"Energy Switch",281753,"Energy Switch",92270,"Energy Switch","89/111"],
 [90,"Fighting Stadium",281754,"Fighting Stadium",92271,"Fighting Stadium","90/111"],
 [91,"Focus Sash",281755,"Focus Sash",92272,"Focus Sash","91/111"],
 [92,"Fossil Researcher",281756,"Fossil Researcher",92273,"Fossil Researcher","92/111"],
 [93,"Full Heal",281757,"Full Heal",92275,"Full Heal","93/111"],
 [94,"Jaw Fossil",281758,"Jaw Fossil",92276,"Jaw Fossil","94/111"],
 [95,"Korrina",281759,"Korrina",92277,"Korrina","95/111"],
 [96,"Maintenance",281760,"Maintenance",92279,"Maintenance","96/111"],
 [97,"Mountain Ring",281761,"Mountain Ring",92280,"Mountain Ring","97/111"],
 [98,"Sail Fossil",281762,"Sail Fossil",92281,"Sail Fossil","98/111"],
 [99,"Sparkling Robe",281763,"Sparkling Robe",92282,"Sparkling Robe","99/111"],
 [100,"Super Scoop Up",281764,"Super Scoop Up",92283,"Super Scoop Up","100/111"],
 [101,"Tool Retriever",281765,"Tool Retriever",92284,"Tool Retriever","101/111"],
 [102,"Training Center",281766,"Training Center",92285,"Training Center","102/111"],
 [103,"Herbal Energy",281767,"Herbal Energy",92286,"Herbal Energy","103/111"],
 [104,"Strong Energy",281768,"Strong Energy",92287,"Strong Energy","104/111"],
 [105,"Heracross-EX",281769,"Heracross EX [Guard Press | Giga Power]",92288,"Heracross EX (105 Full Art)","105/111"],
 [106,"Seismitoad-EX",281770,"Seismitoad EX [Quaking Punch | Grenade Hammer]",92289,"Seismitoad EX (106 Full Art)","106/111"],
 [107,"Lucario-EX",281771,"Lucario EX [Missile Jab | Corkscrew Smash | Somersault Kick]",92290,"Lucario EX (107 Full Art)","107/111"],
 [108,"Dragonite-EX",281772,"Dragonite EX [Bust In | Jet Sonic]",92254,"Dragonite EX (108 Full Art)","108/111"],
 [109,"Battle Reporter",281773,"Battle Reporter",92269,"Battle Reporter (109 Full Art)","109/111"],
 [110,"Fossil Researcher",281774,"Fossil Researcher",92274,"Fossil Researcher (110 Full Art)","110/111"],
 [111,"Korrina",281775,"Korrina",92278,"Korrina (111 Full Art)","111/111"],
 [112,"M Heracross-EX",281776,"MHeracross EX [Big Bang Horn]",92291,"M Heracross EX (Secret)","112/111"],
 [113,"M Lucario-EX",281777,"MLucario EX [Rising Fist]",92292,"M Lucario EX (Secret)","113/111"],
];
const extras={
 "3":[["normal","",[],1840,131325,"Victreebel - 3/111 (XY Furious Fists)","003/111","Normal","",0,""]],
 "8":[["holo","crosshatch",["play-pokemon"],1539,126194,"Shelmet - 8/111 (Pokemon League) [1st Place]","008/111","Reverse Holofoil","league-challenge-1st-place",450358,"Shelmet [Jump On]"],["holo","crosshatch",["play-pokemon"],1539,126195,"Shelmet - 8/111 (Pokemon League) [2nd Place]","008/111","Reverse Holofoil","league-challenge-2nd-place",450363,"Shelmet [Jump On]"],["holo","crosshatch",["play-pokemon"],1539,126196,"Shelmet - 8/111 (Pokemon League) [3rd Place]","008/111","Reverse Holofoil","league-challenge-3rd-place",450368,"Shelmet [Jump On]"],["holo","crosshatch",["play-pokemon"],1539,126197,"Shelmet - 8/111 (Pokemon League) [4th Place]","008/111","Reverse Holofoil","league-challenge-4th-place",450373,"Shelmet [Jump On]"]],
 "12":[["holo","crosshatch",[],1539,163855,"Torchic - 12/111 (City Championships)","012/111","Reverse Holofoil","ffi-city",449208,"Torchic [Quick Attack]"]],
 "14":[["holo","crosshatch",[],1539,209542,"Blaziken - 14/111 (National Championships)","014/111","Reverse Holofoil","ffi-national",449298,"Blaziken [Clutch | Burning Shot]"]],
 "18":[["holo","cosmos",[],2374,148383,"Politoed - 18/111 (Cosmos Holo)","018/111","Holofoil","",0,""]],
 "25":[["holo","cosmos",[],2374,210201,"Amaura - 25/111 (Cosmos Holo)","025/111","Holofoil","",0,""]],
 "26":[["holo","cosmos",[],2374,210202,"Aurorus - 26/111 (Cosmos Holo)","026/111","Holofoil","",0,""]],
 "61":[["holo","cosmos",[],2374,210203,"Tyrunt - 61/111 (Cosmos Holo)","061/111","Holofoil","",0,""]],
 "62":[["holo","cosmos",[],2374,210204,"Tyrantrum - 62/111 (Cosmos Holo)","062/111","Holofoil","",0,""]],
 "92":[["holo","cosmos",[],2374,210205,"Fossil Researcher - 92/111 (Cosmos Holo)","092/111","Holofoil","",0,""]],
 "46":[["normal","",[],1840,131324,"Machamp - 46/111 (XY Furious Fists)","046/111","Normal","",0,""]],
 "58":[["normal","",[],1840,233375,"Landorus - 58/111","058/111","Normal","",0,""]],
 "68":[["holo","cracked-ice",[],1840,92246,"Pangoro - 68/111 (Cracked Ice Holo)","068/111","Holofoil","",0,""]],
 "72":[["holo","cracked-ice",[],1840,92251,"Sylveon - 72/111 (Cracked Ice Holo)","072/111","Holofoil","",0,""]],
 "88":[["holo","crosshatch",["play-pokemon"],1539,133418,"Battle Reporter - 88/111 (Pokemon League)","088/111","Reverse Holofoil","",371604,"Battle Reporter"]],
 "102":[["holo","crosshatch",["play-pokemon"],1539,153311,"Training Center - 102/111 (Pokemon League)","102/111","Reverse Holofoil","",371606,"Training Center"]],
};
const via='verified Furious Fists printing via TCGCSV';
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
function conflictingMarketIdentity(source,now,id,expansion,title){
 const entry=fresh(source?.updated,now)&&source.catalogue?.get(id);
 return Boolean(entry&&(entry.idProduct!==id||entry.idExpansion!==expansion||entry.name!==title));
}
function conflictingTcgIdentity(feeds,now,group,id,title,number){
 const feed=feeds?.[group];
 if(!fresh(feed?.updated,now)||!Array.isArray(feed.products))return false;
 const matches=feed.products.filter(row=>row.productId===id), p=matches[0], nums=p?.extendedData?.filter(f=>f.name==='Number')||[];
 return matches.length>1||Boolean(p&&(p.categoryId!==3||p.groupId!==group||p.name!==title||nums.length!==1||nums[0].value!==number));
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
 .replace(/[’‘]/g,"'").replace(/[-–](?=EX\b)/ig,' ').replace(/\s+/g,' ').trim();

export function applyFuriousFistsPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={furiousFistsPrices:0,furiousFistsReverses:0,furiousFistsExtras:0,furiousFistsExtrasUnpriced:0};
 const holos=new Set([3, 4, 5, 14, 17, 20, 24, 46, 54, 55, 58, 63, 64, 74, 77, 83, 105, 106, 107, 108, 109, 110, 111, 112, 113]);
 const noParallel=new Set([4, 5, 20, 54, 55, 64, 74, 105, 106, 107, 108, 109, 110, 111, 112, 113]);
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed] of cards){
  const id='xy3-'+number;
  const card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='xy3'&&keyName(c.name)===keyName(name)&&String(c.number)===String(number);
  if(!exact(card))continue;
  const history=exact(old)&&old.printingQuotesVersion===275?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket)=>{
   const current=(marketId?cm(direct,now,marketId,1584,listing,suffix):null)||
     (product?tcg(feeds,now,group,product,title,printedNumber,bucket):null);
   if(current)return current;
   if(!marketId&&!product)return null;
   const conflictEUR=marketId&&conflictingMarketIdentity(direct,now,marketId,1584,listing);
   const conflictUSD=product&&conflictingTcgIdentity(feeds,now,group,product,title,printedNumber);
   for(const source of [history,card.printingQuotesVersion===275?card.printingQuotes||[]:[]]){
    const matches=source.filter(row=>signature(row.printing)===signature(p)&&!(row.quote?.currency==='EUR'?conflictEUR:conflictUSD)&&retain(row.quote,now,marketId,suffix,product,bucket));
    if(matches.length===1)return matches[0].quote;
   }
   return null;
  };
  const rows=[];
  const add=(printing,quote)=>{rows.push({printing,quote,reason:quote?null:'verified_printing_quote_unavailable'});return Boolean(quote);};
  const baseFinish=holos.has(number)?'holo':'normal';
  const bucket=baseFinish==='holo'?'Holofoil':'Normal';
  const quote=resolve(printing(baseFinish),cmId,cmTitle,'',1481,tcgId,tcgTitle,printed,bucket);
  if(add(printing(baseFinish),quote))stats.furiousFistsPrices++;
  if(!noParallel.has(number)&&add(printing('reverse'),resolve(printing('reverse'),cmId,cmTitle,'-holo',1481,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.furiousFistsReverses++;
  for(const [type,foil,stamp,group,product,title,printedNumber,finish,subtype,marketId,marketName] of extras[number]||[]){
   const variant=printing(type,foil,stamp,subtype);
   if(add(variant,resolve(variant,marketId,marketName,'',group,product,title,printedNumber,finish)))stats.furiousFistsExtras++;
   else stats.furiousFistsExtrasUnpriced++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:275,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
