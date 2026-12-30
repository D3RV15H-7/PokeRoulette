import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// #1–87 have an ordinary Reverse. #88–95 are single foil basics; SL1–SL11 are single shiny holos.
// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/COL1_Cardlist_Lo.pdf
// The Cardmarket IDs for same-named shiny and regular versions are NOT interchangeable.
// For example: https://www.cardmarket.com/en/Pokemon/Products/Singles/Call-of-Legends/Lugia-CLSL07
// Retort / Recon are UK retail releases. Stamped Player Rewards are not UK-confirmed.
// https://totalcards.net/products/call-of-legends-theme-decks-retort
// https://totalcards.net/products/call-of-legends-theme-decks-recon
const cards = [
 ["1","Clefable",279644,"Clefable [Fairy Power | Moon Impact]",84348,"Clefable","1/95"],
 ["2","Deoxys",279645,"Deoxys [Cell Storm]",84757,"Deoxys","2/95"],
 ["3","Dialga",279646,"Dialga [Time Rewind]",84806,"Dialga","3/95"],
 ["4","Espeon",279647,"Espeon [Solar Suggestion | Psybeam]",85324,"Espeon","4/95"],
 ["5","Forretress",279648,"Forretress [Mirror Shot | Everyone Explode Now]",85553,"Forretress","5/95"],
 ["6","Groudon",279649,"Groudon [Volcano Stomp]",85925,"Groudon","6/95"],
 ["7","Gyarados",279650,"Gyarados [Hydro Splash | Hyper Beam]",85999,"Gyarados","7/95"],
 ["8","Hitmontop",279651,"Hitmontop [Triple Kick | Close Combat]",86117,"Hitmontop","8/95"],
 ["9","Ho-Oh",279652,"Ho-Oh [Combustion | Scorching Wing]",86126,"Ho-Oh","9/95"],
 ["10","Houndoom",279653,"Houndoom [Fire Counterattack | Dark Roar]",86211,"Houndoom","10/95"],
 ["11","Jirachi",279654,"Jirachi [Stardust Song | Time Hollow]",86331,"Jirachi","11/95"],
 ["12","Kyogre",279655,"Kyogre [Destructive Tsunami]",86550,"Kyogre","12/95"],
 ["13","Leafeon",279656,"Leafeon [Miasma Wind | Soothing Scent]",86681,"Leafeon","13/95"],
 ["14","Lucario",279657,"Lucario [Dimension Sphere | Sky Uppercut]",86881,"Lucario","14/95"],
 ["15","Lugia",279658,"Lugia [Linear Attack | Hydro Splash]",86910,"Lugia","15/95"],
 ["16","Magmortar",279659,"Magmortar [Hard Crush | Mantle Bazooka]",87061,"Magmortar","16/95"],
 ["17","Ninetales",279660,"Ninetales [Roast Reveal | Will-o'-the-wisp]",87777,"Ninetales","17/95"],
 ["18","Pachirisu",279661,"Pachirisu [Self-Generation | Shocking Bolt]",87904,"Pachirisu","18/95"],
 ["19","Palkia",279662,"Palkia [Wormhole]",87911,"Palkia","19/95"],
 ["20","Rayquaza",279663,"Rayquaza [Inferno Spear]",88628,"Rayquaza","20/95"],
 ["21","Smeargle",279664,"Smeargle [Portrait | Tail Rap]",89357,"Smeargle","21/95"],
 ["22","Umbreon",279665,"Umbreon [Moonlight Fang | Quick Blow]",90147,"Umbreon","22/95"],
 ["23","Ampharos",279666,"Ampharos [Acceleration Bolt | Thunder]",83546,"Ampharos","23/95"],
 ["24","Cleffa",279667,"Cleffa [Sweet Sleeping Face | Eeeeeeek]",84369,"Cleffa","24/95"],
 ["25","Feraligatr",279668,"Feraligatr [Spinning Tail | Surf]",85422,"Feraligatr","25/95"],
 ["26","Granbull",279669,"Granbull [Timid Tackle | Chomp]",85866,"Granbull","26/95"],
 ["27","Meganium",279670,"Meganium [Sleep Powder | Giant Bloom]",87296,"Meganium","27/95"],
 ["28","Mismagius",279671,"Mismagius [Sleeping Spell | Poltergeist]",87519,"Mismagius","28/95"],
 ["29","Mr. Mime",279672,"Mr. Mime [Trick Reveal | Juggling]",87594,"Mr. Mime","29/95"],
 ["30","Pidgeot",279673,"Pidgeot [Headwind | Quick Attack]",88035,"Pidgeot","30/95"],
 ["31","Skarmory",279674,"Skarmory [Steel Coat | Razor Wing]",89243,"Skarmory","31/95"],
 ["32","Slowking",279675,"Slowking [Second Sight | Psyshock]",89319,"Slowking","32/95"],
 ["33","Snorlax",279676,"Snorlax [Layabout | Clomp Clomp Clobber]",89392,"Snorlax","33/95"],
 ["34","Tangrowth",279677,"Tangrowth [Grind | Plow Over]",89754,"Tangrowth","34/95"],
 ["35","Typhlosion",279678,"Typhlosion [Magma Punch | Fire Spin]",90109,"Typhlosion","35/95"],
 ["36","Tyrogue",279679,"Tyrogue [Sweet Sleeping Face | Mischievous Punch]",90132,"Tyrogue","36/95"],
 ["37","Ursaring",279680,"Ursaring [Confront | Cross Chop]",90256,"Ursaring","37/95"],
 ["38","Weezing",279681,"Weezing [Super Poison Breath | Super Explosion]",90565,"Weezing","38/95"],
 ["39","Zangoose",279682,"Zangoose [Swords Dance | Lost Claw]",90708,"Zangoose","39/95"],
 ["40","Bayleef",279683,"Bayleef [Hammer In | Razor Leaf]",83749,"Bayleef","40/95"],
 ["41","Croconaw",279684,"Croconaw [Wave Splash | Big Bite]",84503,"Croconaw","41/95"],
 ["42","Donphan",279685,"Donphan [Rock Hurl | Double Spin]",84879,"Donphan","42/95"],
 ["43","Flaaffy",279686,"Flaaffy [Thunder Spear | Thundershock]",85485,"Flaaffy","43/95"],
 ["44","Flareon",279687,"Flareon [Flame Tail | Flamethrower]",85499,"Flareon","44/95"],
 ["45","Jolteon",279688,"Jolteon [Agility | Mach Bolt]",86346,"Jolteon","45/95"],
 ["46","Magby",279689,"Magby [Sweet Sleeping Face | Play with Fire]",87007,"Magby","46/95"],
 ["47","Mime Jr.",279690,"Mime Jr. [Sweet Sleeping Face | Sleepy Lost]",87472,"Mime Jr.","47/95"],
 ["48","Pidgeotto",279691,"Pidgeotto [Gust | Twister]",88043,"Pidgeotto","48/95"],
 ["49","Quilava",279692,"Quilava [Flare | Flamethrower]",88487,"Quilava","49/95"],
 ["50","Riolu",279693,"Riolu [Tumble Over]",88758,"Riolu","50/95"],
 ["51","Seviper",279694,"Seviper [Poison Buildup | Poison Effect]",89088,"Seviper","51/95"],
 ["52","Vaporeon",279695,"Vaporeon [Spiral Drain | Dual Splash]",90287,"Vaporeon","52/95"],
 ["53","Chikorita",279696,"Chikorita [Nap | Reckless Charge]",84280,"Chikorita","53/95"],
 ["54","Clefairy",279697,"Clefairy [Minimize | Slap]",84359,"Clefairy","54/95"],
 ["55","Cyndaquil",279698,"Cyndaquil [Fireworks]",84553,"Cyndaquil","55/95"],
 ["56","Eevee",279699,"Eevee [Tackle | Bite]",85089,"Eevee","56/95"],
 ["57","Hitmonchan",279700,"Hitmonchan [Detect | Sky Uppercut]",86096,"Hitmonchan","57/95"],
 ["58","Hitmonlee",279701,"Hitmonlee [Kick | High Jump Kick]",86108,"Hitmonlee","58/95"],
 ["59","Houndour",279702,"Houndour [Jump On]",86232,"Houndour","59/95"],
 ["60","Koffing",279703,"Koffing [Smokescreen | Suffocating Gas]",86499,"Koffing","60/95"],
 ["61","Magikarp",279704,"Magikarp [Splash | CL]",87035,"Magikarp","61/95"],
 ["62","Magmar",279705,"Magmar [Live Coal | Magma Punch]",87052,"Magmar","62/95"],
 ["63","Mareep",279706,"Mareep [Static Shock | HGSS]",87207,"Mareep","63/95"],
 ["64","Mawile",279707,"Mawile [Selfish Draw | Destructive Jaw]",87264,"Mawile","64/95"],
 ["65","Misdreavus",279708,"Misdreavus [Mumble | Dual Draw]",87512,"Misdreavus","65/95"],
 ["66","Phanpy",279709,"Phanpy [Ultra-Thick Skin | Rock Smash]",88004,"Phanpy","66/95"],
 ["67","Pidgey",279710,"Pidgey [Messenger | Glide]",88052,"Pidgey","67/95"],
 ["68","Pineco",279711,"Pineco [Focus Energy | Surprise Attack]",88131,"Pineco","68/95"],
 ["69","Relicanth",279712,"Relicanth [Prehistoric Wisdom | Granite Head]",88690,"Relicanth","69/95"],
 ["70","Slowpoke",279713,"Slowpoke [Whimsy Tackle]",89334,"Slowpoke","70/95"],
 ["71","Snubbull",279714,"Snubbull [Roar | Sharp Fang]",89417,"Snubbull","71/95"],
 ["72","Tangela",279715,"Tangela [Nutritional Support | Poisonpowder]",89748,"Tangela","72/95"],
 ["73","Teddiursa",279716,"Teddiursa [Fake Tears]",89860,"Teddiursa","73/95"],
 ["74","Totodile",279717,"Totodile [Aqua Tail]",90003,"Totodile","74/95"],
 ["75","Vulpix",279718,"Vulpix [Singe | Ember]",90446,"Vulpix","75/95"],
 ["76","Cheerleader's Cheer",279719,"Cheerleader's Cheer",84247,"Cheerleader's Cheer","76/95"],
 ["77","Copycat",279720,"Copycat",84428,"Copycat","77/95"],
 ["78","Dual Ball",279721,"Dual Ball",84989,"Dual Ball","78/95"],
 ["79","Interviewer's Questions",279722,"Interviewer's Questions",86287,"Interviewer's Questions","79/95"],
 ["80","Lost Remover",279723,"Lost Remover",86829,"Lost Remover","80/95"],
 ["81","Lost World",279724,"Lost World",86830,"Lost World","81/95"],
 ["82","Professor Elm's Training Method",279725,"Professor Elm's Training Method",88394,"Professor Elm's Training Method","82/95"],
 ["83","Professor Oak's New Theory",279726,"Professor Oak's New Theory",88401,"Professor Oak's New Theory","83/95"],
 ["84","Research Record",279727,"Research Record",88703,"Research Record","84/95"],
 ["85","Sage's Training",279728,"Sage's Training",88894,"Sage's Training","85/95"],
 ["86","Darkness Energy",279729,"Darkness Energy [Special]",84694,"Darkness Energy (Special)","86/95"],
 ["87","Metal Energy",279730,"Metal Energy [Special]",87367,"Metal Energy (Special)","87/95"],
 ["88","Grass Energy",279731,"Grass Energy",85880,"Grass Energy","88/95"],
 ["89","Fire Energy",279732,"Fire Energy",85465,"Fire Energy","89/95"],
 ["90","Water Energy",279733,"Water Energy",90525,"Water Energy","90/95"],
 ["91","Lightning Energy",279734,"Lightning Energy",86781,"Lightning Energy","91/95"],
 ["92","Psychic Energy",279735,"Psychic Energy",88425,"Psychic Energy","92/95"],
 ["93","Fighting Energy",279736,"Fighting Energy",85445,"Fighting Energy","93/95"],
 ["94","Darkness Energy",279737,"Darkness Energy",84678,"Darkness Energy (Basic)","94/95"],
 ["95","Metal Energy",279738,"Metal Energy",87351,"Metal Energy (Basic)","95/95"],
 ["SL1","Deoxys",279639,"Deoxys [Cell Storm]",84758,"Deoxys (Shiny)","SL1"],
 ["SL2","Dialga",279640,"Dialga [Time Rewind]",84807,"Dialga (Shiny)","SL2"],
 ["SL3","Entei",279641,"Entei [Extreme Speed | Wild Blaze]",85274,"Entei (Shiny)","SL3"],
 ["SL4","Groudon",279643,"Groudon [Volcano Stomp]",85926,"Groudon (Shiny)","SL4"],
 ["SL5","Ho-Oh",279642,"Ho-Oh [Combustion | Scorching Wing]",86127,"Ho-Oh (Shiny)","SL5"],
 ["SL6","Kyogre",279638,"Kyogre [Destructive Tsunami]",86551,"Kyogre (Shiny)","SL6"],
 ["SL7","Lugia",279637,"Lugia [Linear Attack | Hydro Splash]",86911,"Lugia (Shiny)","SL7"],
 ["SL8","Palkia",279633,"Palkia [Wormhole]",87912,"Palkia (Shiny)","SL8"],
 ["SL9","Raikou",279634,"Raikou [Extreme Speed | Raging Thunder]",88536,"Raikou (Shiny)","SL9"],
 ["SL10","Rayquaza",279635,"Rayquaza [Inferno Spear]",88629,"Rayquaza (Shiny)","SL10"],
 ["SL11","Suicune",279636,"Suicune [Extreme Speed | Tsunami]",89606,"Suicune (Shiny)","SL11"]
];
const extras={"6":[["normal","",[],1840,125060,"Groudon - 6/95 (Call of Legends)","006/095","Normal","",0,""]],"8":[["normal","",[],1840,125061,"Hitmontop - 8/95 (Non-Holo)","008/095","Normal","",0,""]],"14":[["holo","cracked-ice",[],1840,125059,"Lucario - 14/95 (Cracked Ice Holo)","014/095","Holofoil","",0,""],["normal","",[],1840,91655,"Lucario - 14/95 (Call of Legends)","014/095","Normal","",0,""]],"16":[["normal","",[],1840,125063,"Magmortar - 16/95 (Call of Legends)","016/95","Normal","",0,""]],"17":[["normal","",[],1840,125062,"Ninetales - 17/95 (Call of Legends)","017/095","Normal","",0,""]],"33":[["holo","",["pre-release"],1423,213021,"Snorlax - 33/95 (Prerelease)","33/95","Holofoil","",882916,"Snorlax [Layabout | Clomp Clomp Clobber]"]],"34":[["holo","cracked-ice",[],1840,125064,"Tangrowth - 34/95 (Call of Legends)","034/095","Holofoil","",0,""]]};
const via='verified Call of Legends printing via TCGCSV';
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
 const field=!sparseSpike&&!highSpike&&!thinSpike&&!trendProblem(t,w,m,l)?'trend':usableWeekly(w,m,d,l)?'avg7':rollingAverageFallbackField(get);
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

export function applyCallOfLegendsPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={callOfLegendsBasePrices:0,callOfLegendsReverses:0,callOfLegendsExtras:0};
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed] of cards){
  const id='col1-'+number;
  const card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='col1'&&keyName(c.name)===keyName(name)&&String(c.number).toUpperCase()===number;
  if(!exact(card))continue;
  const history=exact(old)?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket)=>{
   const current=(marketId?cm(direct,now,marketId,1570,listing,suffix):null)||
     tcg(feeds,now,group,product,title,printedNumber,bucket);
   if(current)return current;
   for(const source of [history,card.printingQuotes||[]]){
    const matches=source.filter(row=>signature(row.printing)===signature(p)&&retain(row.quote,now,marketId,suffix,product,bucket));
    if(matches.length===1)return matches[0].quote;
   }
   return null;
  };
  const rows=[];
  const add=(printing,quote)=>{rows.push({printing,quote,reason:quote?null:'verified_printing_quote_unavailable'});return Boolean(quote);};
  const n=Number(number), energy=n>=88, shiny=number.startsWith('SL');
  const baseFinish=n<=22||energy||shiny?'holo':'normal';
  const bucket=baseFinish==='holo'?'Holofoil':'Normal';
  // Mixed Cardmarket base buckets can't distinguish these deck and booster copies.
  const hasDeckCopy=[6,8,14,16,17,34].includes(n);
  // The only booster basic Energy printing is foil; use the exact card's foil field.
  const quote=resolve(printing(baseFinish),hasDeckCopy?0:cmId,cmTitle,energy?'-holo':'',1415,tcgId,tcgTitle,printed,bucket);
  if(add(printing(baseFinish),quote))stats.callOfLegendsBasePrices++;
  if(n<=87&&add(printing('reverse'),resolve(printing('reverse'),cmId,cmTitle,'-holo',1415,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.callOfLegendsReverses++;
  for(const [type,foil,stamp,group,product,title,printedNumber,finish,subtype,marketId,marketName] of extras[number]||[]){
   const variant=printing(type,foil,stamp,subtype);
   if(add(variant,resolve(variant,marketId,marketName,'',group,product,title,printedNumber,finish)))stats.callOfLegendsExtras++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:260,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
