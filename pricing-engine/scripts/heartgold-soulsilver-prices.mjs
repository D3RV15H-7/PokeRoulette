import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/HGSS1_Cardlist_Lo.pdf
// #1–104 and #123 have ordinary Reverses. #105–114 are single foil,
// #115–122 are non-foil only, and the separately labelled ONE is glossy.
// https://www.pokebeach.com/2010/01/almost-all-heartgold-soulsilver-scans
// Product provenance for Cracked Ice and the exact Ninetales symbol error:
// https://bulbanews.bulbagarden.net/wiki/More_HS_era_merchandise_available
// https://bulbapedia.bulbagarden.net/wiki/Ninetales_(HeartGold_%26_SoulSilver_7)
// Contemporaneous prerelease coverage and the print identity:
// https://www.pojo.com/COTD/2010/Feb/16.shtml
// https://pokumon.com/card/pichu-28-123-heartgold-soulsilver-prerelease-special-print/
const cards = [
 ["1","Arcanine",278973,"Arcanine [Sharp Fang | Fire Mane]",83586,"Arcanine","1/123"],
 ["2","Azumarill",278974,"Azumarill [Waterfall | Bubblebeam]",83685,"Azumarill","2/123"],
 ["3","Clefable",278975,"Clefable [Fairy Power | Moon Impact]",84346,"Clefable","3/123"],
 ["4","Gyarados",278976,"Gyarados [Hydro Splash | Hyper Beam]",85992,"Gyarados","4/123"],
 ["5","Hitmontop",278977,"Hitmontop [Triple Kick | Close Combat]",86115,"Hitmontop","5/123"],
 ["6","Jumpluff",278978,"Jumpluff [Mass Attack | Leaf Guard]",86367,"Jumpluff","6/123"],
 ["7","Ninetales",278979,"Ninetales [Roast Reveal | Will-o'-the-wisp]",87774,"Ninetales","7/123"],
 ["8","Noctowl",278980,"Noctowl [Night Sight | Extrasensory]",87794,"Noctowl","8/123"],
 ["9","Quagsire",278981,"Quagsire [Muddy Water | Mud Shot]",88473,"Quagsire","9/123"],
 ["10","Raichu",278982,"Raichu [Iron Tail | Thunderbolt]",88517,"Raichu","10/123"],
 ["11","Shuckle",278983,"Shuckle [Shell Barricade | Poison Jab]",89192,"Shuckle","11/123"],
 ["12","Slowking",278984,"Slowking [Second Sight | Psyshock]",89317,"Slowking","12/123"],
 ["13","Wobbuffet",278985,"Wobbuffet [Double Return]",90621,"Wobbuffet","13/123"],
 ["14","Ampharos",278986,"Ampharos [Acceleration Bolt | Thunder]",83544,"Ampharos","14/123"],
 ["15","Ariados",278987,"Ariados [Leech Life | Poisonous Saliva]",83618,"Ariados","15/123"],
 ["16","Butterfree",278988,"Butterfree [Cure Powder | Whirlwind]",84067,"Butterfree","16/123"],
 ["17","Cleffa",278989,"Cleffa [Sweet Sleeping Face | Eeeeeeek]",84367,"Cleffa","17/123"],
 ["18","Exeggutor",278990,"Exeggutor [Energy Absorption | Big Eggsplosion]",85362,"Exeggutor","18/123"],
 ["19","Farfetch'd",278991,"Farfetch'd [Collect | Spin Turn]",85388,"Farfetch'd","19/123"],
 ["20","Feraligatr",278992,"Feraligatr [Spinning Tail | Surf]",85419,"Feraligatr","20/123"],
 ["21","Furret",278993,"Furret [Find a Friend | Quick Blow]",85594,"Furret","21/123"],
 ["22","Granbull",278994,"Granbull [Timid Tackle | Chomp]",85865,"Granbull","22/123"],
 ["23","Hypno",278995,"Hypno [Sleep Pendulum | Psychic Shot]",86255,"Hypno","23/123"],
 ["24","Lapras",278996,"Lapras [Ice Beam | Ice Blade]",86620,"Lapras","24/123"],
 ["25","Ledian",278997,"Ledian [Quick Draw | Swift]",86695,"Ledian","25/123"],
 ["26","Meganium",278998,"Meganium [Sleep Powder | Giant Bloom]",87293,"Meganium","26/123"],
 ["27","Persian",278999,"Persian [Sharpen Claws | Sneaky Attack]",87987,"Persian","27/123"],
 ["28","Pichu",279000,"Pichu [Sweet Sleeping Face | Playground]",88022,"Pichu","28/123"],
 ["29","Sandslash",279001,"Sandslash [Poison Sting | Fury Swipes]",88934,"Sandslash","29/123"],
 ["30","Smoochum",279002,"Smoochum [Sweet Sleeping Face | Energy Antics]",89363,"Smoochum","30/123"],
 ["31","Sunflora",279003,"Sunflora [Sunshine Grace | Blade Arms]",89616,"Sunflora","31/123"],
 ["32","Typhlosion",279004,"Typhlosion [Magma Punch | Fire Spin]",90106,"Typhlosion","32/123"],
 ["33","Tyrogue",279005,"Tyrogue [Sweet Sleeping Face | Mischievous Punch]",90131,"Tyrogue","33/123"],
 ["34","Weezing",279006,"Weezing [Super Poison Breath | Super Explosion]",90564,"Weezing","34/123"],
 ["35","Bayleef",279007,"Bayleef [Hammer In | Razor Leaf]",83748,"Bayleef","35/123"],
 ["36","Blissey",279008,"Blissey [Energy Link | Double-edge]",83923,"Blissey","36/123"],
 ["37","Corsola",279009,"Corsola [Recover | Hyper Cannon]",84443,"Corsola","37/123"],
 ["38","Croconaw",279010,"Croconaw [Wave Splash | Big Bite]",84500,"Croconaw","38/123"],
 ["39","Delibird",279011,"Delibird [Snowy Present | Hail]",84750,"Delibird","39/123"],
 ["40","Donphan",279012,"Donphan [Rock Hurl | Double Spin]",84877,"Donphan","40/123"],
 ["41","Dunsparce",279013,"Dunsparce [Glare | Fade Out]",85012,"Dunsparce","41/123"],
 ["42","Flaaffy",279014,"Flaaffy [Thunder Spear | Thundershock]",85482,"Flaaffy","42/123"],
 ["43","Heracross",279015,"Heracross [Green Draw | Double Headbutt]",86065,"Heracross","43/123"],
 ["44","Igglybuff",279016,"Igglybuff [Sweet Sleeping Face | Graffiti]",86263,"Igglybuff","44/123"],
 ["45","Mantine",279017,"Mantine [Group Swim | Aqua Slash]",87184,"Mantine","45/123"],
 ["46","Metapod",279018,"Metapod [Green Shield | Sharpen]",87391,"Metapod","46/123"],
 ["47","Miltank",279019,"Miltank [Moomoo Squeeze | Body Slam]",87466,"Miltank","47/123"],
 ["48","Parasect",279020,"Parasect [Sleep Drain | Slash]",87960,"Parasect","48/123"],
 ["49","Quilava",279021,"Quilava [Flare | Flamethrower]",88486,"Quilava","49/123"],
 ["50","Qwilfish",279022,"Qwilfish [Offensive Needle]",88495,"Qwilfish","50/123"],
 ["51","Skiploom",279023,"Skiploom [Knock Away]",89257,"Skiploom","51/123"],
 ["52","Slowbro",279024,"Slowbro [Big Yawn | Madkinesis]",89307,"Slowbro","52/123"],
 ["53","Starmie",279025,"Starmie [Cosmic Cyclone]",89536,"Starmie","53/123"],
 ["54","Unown",279026,"Unown [RETURN | Hidden Power]",90162,"Unown (54)","54/123"],
 ["55","Unown",279027,"Unown [FLASH | Hidden Power]",90163,"Unown (55)","55/123"],
 ["56","Wigglytuff",279028,"Wigglytuff [Double Slap | Expand]",90599,"Wigglytuff","56/123"],
 ["57","Caterpie",279029,"Caterpie [Tackle | HS]",84138,"Caterpie","57/123"],
 ["58","Chansey",279030,"Chansey [Pound | Happy Punch]",84177,"Chansey","58/123"],
 ["59","Chikorita",279031,"Chikorita [Tackle | Razor Leaf]",84279,"Chikorita","59/123"],
 ["60","Clefairy",279032,"Clefairy [Minimize | Slap]",84358,"Clefairy","60/123"],
 ["61","Cyndaquil",279033,"Cyndaquil [Beat | Flare]",84552,"Cyndaquil","61/123"],
 ["62","Drowzee",279034,"Drowzee [Sleep Inducer | Gentle Slap]",84977,"Drowzee","62/123"],
 ["63","Exeggcute",279035,"Exeggcute [Continuous Eggsplosion | HS]",85349,"Exeggcute","63/123"],
 ["64","Girafarig",279036,"Girafarig [Show Off | Psyshot]",85732,"Girafarig","64/123"],
 ["65","Growlithe",279037,"Growlithe [Bite | Combustion]",85960,"Growlithe","65/123"],
 ["66","Hoothoot",279038,"Hoothoot [Hypnosis | Tackle]",86173,"Hoothoot","66/123"],
 ["67","Hoppip",279039,"Hoppip [Bounce]",86182,"Hoppip","67/123"],
 ["68","Jigglypuff",279040,"Jigglypuff [Hypnoblast]",86319,"Jigglypuff","68/123"],
 ["69","Jynx",279041,"Jynx [Mimic | Lick]",86377,"Jynx","69/123"],
 ["70","Koffing",279042,"Koffing [Smokescreen | Suffocating Gas]",86498,"Koffing","70/123"],
 ["71","Ledyba",279043,"Ledyba [Ram | Comet Punch]",86705,"Ledyba","71/123"],
 ["72","Magikarp",279044,"Magikarp [Splash | CL]",87032,"Magikarp","72/123"],
 ["73","Mareep",279045,"Mareep [Static Electricity | Ram]",87204,"Mareep","73/123"],
 ["74","Marill",279046,"Marill [Water Splash | Tail Slap]",87219,"Marill","74/123"],
 ["75","Meowth",279047,"Meowth [Pay Day | Dig Claws]",87322,"Meowth","75/123"],
 ["76","Paras",279048,"Paras [Scratch | Double-edge Claw]",87953,"Paras","76/123"],
 ["77","Phanpy",279049,"Phanpy [Flail]",88003,"Phanpy","77/123"],
 ["78","Pikachu",279050,"Pikachu [Tail Slap | Quick Attack]",88095,"Pikachu","78/123"],
 ["79","Sandshrew",279051,"Sandshrew [Defense Curl | Rollout]",88926,"Sandshrew","79/123"],
 ["80","Sentret",279052,"Sentret [Scout | Scratch]",89068,"Sentret","80/123"],
 ["81","Slowpoke",279053,"Slowpoke [Whimsy Tackle]",89332,"Slowpoke","81/123"],
 ["82","Snubbull",279054,"Snubbull [Roar | Sharp Fang]",89416,"Snubbull","82/123"],
 ["83","Spinarak",279055,"Spinarak [Hang Down | Spider Web]",89458,"Spinarak","83/123"],
 ["84","Staryu",279056,"Staryu [Spinning Attack | HS]",89552,"Staryu","84/123"],
 ["85","Sunkern",279057,"Sunkern [Cure Kernels | Seed Bomb]",89622,"Sunkern","85/123"],
 ["86","Totodile",279058,"Totodile [Gnaw | Wave Splash]",90000,"Totodile","86/123"],
 ["87","Vulpix",279059,"Vulpix [Singe | Ember]",90444,"Vulpix","87/123"],
 ["88","Wooper",279060,"Wooper [Tail Whip | Watering]",90637,"Wooper","88/123"],
 ["89","Bill",279061,"Bill",83832,"Bill","89/123"],
 ["90","Copycat",279062,"Copycat",84426,"Copycat","90/123"],
 ["91","Energy Switch",279063,"Energy Switch",85259,"Energy Switch","91/123"],
 ["92","Fisherman",279064,"Fisherman",85472,"Fisherman","92/123"],
 ["93","Full Heal",279065,"Full Heal",85583,"Full Heal","93/123"],
 ["94","Moomoo Milk",279066,"Moomoo Milk",87576,"Moomoo Milk","94/123"],
 ["95","Poké Ball",279067,"Poké Ball",88189,"Poke Ball","95/123"],
 ["96","Pokégear 3.0",279068,"Pokégear 3.0",88205,"Pokegear 3.0","96/123"],
 ["97","Pokémon Collector",279069,"Pokémon Collector",88217,"Pokemon Collector","97/123"],
 ["98","Pokémon Communication",279070,"Pokémon Communication",88220,"Pokemon Communication","98/123"],
 ["99","Pokémon Reversal",279071,"Pokémon Reversal",88236,"Pokemon Reversal","99/123"],
 ["100","Professor Elm's Training Method",279072,"Professor Elm's Training Method",88392,"Professor Elm's Training Method","100/123"],
 ["101","Professor Oak's New Theory",279073,"Professor Oak's New Theory",88400,"Professor Oak's New Theory","101/123"],
 ["102","Switch",279074,"Switch",89718,"Switch","102/123"],
 ["103","Double Colorless Energy",279075,"Double Colorless Energy",84883,"Double Colorless Energy","103/123"],
 ["104","Rainbow Energy",279076,"Rainbow Energy",88548,"Rainbow Energy","104/123"],
 ["105","Ampharos",279077,"Ampharos [Conductivity | Lightning Crush | Prime]",83545,"Ampharos (Prime)","105/123"],
 ["106","Blissey",279078,"Blissey [Blissful Nurse | Strength | Prime]",83924,"Blissey (Prime)","106/123"],
 ["107","Donphan",279079,"Donphan [Exoskeleton | Earthquake | Heavy Impact | Prime]",84878,"Donphan (Prime)","107/123"],
 ["108","Feraligatr",279080,"Feraligatr [Rain Dance | Hydro Crunch | Prime]",85420,"Feraligatr (Prime)","108/123"],
 ["109","Meganium",279081,"Meganium [Leaf Trans | Solarbeam | Prime]",87294,"Meganium (Prime)","109/123"],
 ["110","Typhlosion",279082,"Typhlosion [Afterburner | Flare Destroy | Prime]",90107,"Typhlosion (Prime)","110/123"],
 ["111","Ho-Oh LEGEND",279083,"Ho-Oh LEGEND [Top]",86133,"Ho-Oh Legend (Top)","111/123"],
 ["112","Ho-Oh LEGEND",279084,"Ho-Oh LEGEND [Sacred Rainbow | Bright Wing | Bottom]",86132,"Ho-Oh Legend (Bottom)","112/123"],
 ["113","Lugia LEGEND",279085,"Lugia LEGEND [Top]",86918,"Lugia Legend (Top)","113/123"],
 ["114","Lugia LEGEND",279086,"Lugia LEGEND [Ocean Grow | Elemental Blast | Bottom]",86917,"Lugia Legend (Bottom)","114/123"],
 ["115","Grass Energy",279087,"Grass Energy",85879,"Grass Energy","115/123"],
 ["116","Fire Energy",279088,"Fire Energy",85464,"Fire Energy","116/123"],
 ["117","Water Energy",279089,"Water Energy",90512,"Water Energy","117/123"],
 ["118","Lightning Energy",279090,"Lightning Energy",86768,"Lightning Energy","118/123"],
 ["119","Psychic Energy",279091,"Psychic Energy",88424,"Psychic Energy","119/123"],
 ["120","Fighting Energy",279092,"Fighting Energy",85444,"Fighting Energy","120/123"],
 ["121","Darkness Energy",279093,"Darkness Energy",84677,"Darkness Energy (Basic)","121/123"],
 ["122","Metal Energy",279094,"Metal Energy",87350,"Metal Energy (Basic)","122/123"],
 ["123","Gyarados",279095,"Gyarados [Thrash | Heavy Storm]",85995,"Gyarados (Red)","123/123"],
 ["ONE","Alph Lithograph",278972,"Alph Lithograph",83509,"Alph Lithograph","ONE"],
];
const extras={"1":[["normal","",[],1840,125039,"Arcanine - 1/123 (HeartGold & SoulSilver)","001/123","Normal",""]],"4":[["holo","cracked-ice",[],2374,226912,"Gyarados - 4/123 (Cracked Ice Holo)","004/123","Holofoil",""]],"7":[["holo","cracked-ice",[],2289,264837,"Ninetales - 7/123 (Cracked Ice)","007/123","Holofoil","undaunted-expansion-symbol-error"]],"8":[["normal","",[],1840,125037,"Noctowl - 8/123 (HeartGold & SoulSilver)","008/123","Normal",""]],"10":[["holo","cracked-ice",[],1840,213011,"Raichu - 10/123 (Cracked Ice Holo)","010/123","Holofoil",""]],"20":[["holo","pixel-cosmos",[],1840,125040,"Feraligatr - 20/123 (Cosmos Holo)","020/123","Holofoil",""],["holo","cracked-ice",[],1840,153258,"Feraligatr - 20/123 (Cracked Ice Holo)","020/123","Holofoil",""]],"26":[["holo","pixel-cosmos",[],1840,125041,"Meganium - 26/123 (Cosmos Holo)","026/123","Holofoil",""],["holo","cracked-ice",[],1840,153261,"Meganium - 26/123 (Cracked Ice Holo)","026/123","Holofoil",""]],"32":[["holo","pixel-cosmos",[],1840,125038,"Typhlosion - 32/123 (Cosmos Holo)","032/123","Holofoil",""],["holo","cracked-ice",[],1840,153262,"Typhlosion - 32/123 (Cracked Ice Holo)","032/123","Holofoil",""]],"28":[["normal","",["pre-release"],1423,213013,"Pichu - 28/123 (Prerelease)","28/123","Holofoil",""]],"39":[["reverse","league",[],1539,177131,"Delibird - 39/123 (League Promo)","039/123","Reverse Holofoil",""]],"40":[["reverse","league",[],1539,186826,"Donphan - 40/123 (League Promo)","040/123","Reverse Holofoil",""]],"90":[["reverse","league",[],1539,123191,"Copycat - 90/123 (League Promo)","090/123","Reverse Holofoil",""]],"97":[["reverse","league",[],1539,220369,"Pokemon Collector - 97/123 (League Promo)","097/123","Reverse Holofoil",""]],"98":[["reverse","league",[],1539,123184,"Pokemon Communication - 98/123 (League Promo)","098/123","Reverse Holofoil",""]],"103":[["reverse","league",[],1539,137281,"Double Colorless Energy - 103/123 (League Promo)","103/123","Reverse Holofoil",""]],"104":[["reverse","league",[],1539,193683,"Rainbow Energy - 104/123 (League Promo)","104/123","Reverse Holofoil",""]],"100":[["holo","professor-program",[],1539,123187,"Professor Elm's Training Method - 100/123 (League Promo)","100/123","Reverse Holofoil",""]],"101":[["holo","professor-program",[],1539,123185,"Professor Oak's New Theory - 101/123 (League Promo)","101/123","Reverse Holofoil",""]]};
const via='verified HeartGold & SoulSilver printing via TCGCSV';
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
 const field=!highSpike&&!thinSpike&&!trendProblem(t,w,m,l)?'trend':usableWeekly(w,m,d,l)?'avg7':rollingAverageFallbackField(get);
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
export function applyHeartGoldSoulSilverPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={heartGoldSoulSilverBasePrices:0,heartGoldSoulSilverReverses:0,heartGoldSoulSilverExtras:0};
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed] of cards){
  const id='hgss1-'+number, card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='hgss1'&&keyName(c.name)===keyName(name)&&String(c.number).toUpperCase()===number;
  if(!exact(card))continue;
  const history=exact(old)?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket)=>{
   const current=(marketId?cm(direct,now,marketId,1566,listing,suffix):null)||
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
  const n=Number(number), glossy=number==='ONE';
  const baseFinish=n<=13||n>=105&&n<=114||n===123?'holo':'normal';
  // Exact ONE is its sole glossy print (marketplace bucket is Holofoil).
  const bucket=glossy||baseFinish==='holo'?'Holofoil':'Normal';
  // #1 and #8 Cardmarket base listings can blend non-holo deck copies.
  const quote=resolve(printing(baseFinish),[1,8].includes(n)?0:cmId,cmTitle,'',1402,tcgId,tcgTitle,printed,bucket);
  if(add(printing(baseFinish),quote))stats.heartGoldSoulSilverBasePrices++;
  if((n<=104||n===123) && add(printing('reverse'),resolve(printing('reverse'),cmId,cmTitle,'-holo',1402,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.heartGoldSoulSilverReverses++;
  for(const extra of extras[number]||[]){
   const [type,foil,stamp,group,product,title,printedNumber,finish,subtype]=extra;
   const variant=printing(type,foil,stamp,subtype);
   if(add(variant,resolve(variant,0,'','',group,product,title,printedNumber,finish)))stats.heartGoldSoulSilverExtras++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:257,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
