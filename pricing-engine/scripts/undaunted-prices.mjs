import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// Official checklist: #1–80 have ordinary Reverses; #81–90 are single foil.
// THREE is the separately printed Alph Lithograph, not a Reverse Holo.
// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/HGSS3_Cardlist_Lo.pdf
// UK deck release and the announced non-Staff Prerelease print:
// https://www.pokemon.com/uk/pokemon-tcg/hs-undaunted
// https://chimeraccg.blogspot.com/2010/08/pokemon-hgss-undaunted-released.html
// https://www.pokebeach.com/2010/07/hs-undaunted-card-images-prerelease-promo-prerelease-sleeves
const cards = [
 ["1","Bellossom",279254,"Bellossom [Hustle Step | Dance 'til Dawn]",83801,"Bellossom","1/90"],
 ["2","Espeon",279255,"Espeon [Solar Suggestion | Psybeam]",85322,"Espeon","2/90"],
 ["3","Forretress",279256,"Forretress [Mirror Shot | Everyone Explode Now]",85551,"Forretress (3)","3/90"],
 ["4","Gliscor",279257,"Gliscor [Ninja Fang | Poison Jab]",85774,"Gliscor","4/90"],
 ["5","Houndoom",279258,"Houndoom [Fire Counterattack | Dark Roar]",86209,"Houndoom","5/90"],
 ["6","Magcargo",279259,"Magcargo [Searing Flame | Lava Flow]",87017,"Magcargo","6/90"],
 ["7","Scizor",279260,"Scizor [Cut | Metal Claw]",88963,"Scizor","7/90"],
 ["8","Smeargle",279261,"Smeargle [Portrait | Tail Rap]",89356,"Smeargle","8/90"],
 ["9","Togekiss",279262,"Togekiss [Blessed Wings | Air Cutter]",89924,"Togekiss","9/90"],
 ["10","Umbreon",279263,"Umbreon [Moonlight Fang | Quick Blow]",90145,"Umbreon","10/90"],
 ["11","Dodrio",279264,"Dodrio [Retreat Aid | Incessant Peck]",84854,"Dodrio","11/90"],
 ["12","Drifblim",279265,"Drifblim [Baloon Tackle | Take Away]",84948,"Drifblim","12/90"],
 ["13","Forretress",279266,"Forretress [Spike Spread | Gyro Ball]",85552,"Forretress (13)","13/90"],
 ["14","Hariyama",279267,"Hariyama [Hammer In | Backward Belt Throw]",86016,"Hariyama","14/90"],
 ["15","Honchkrow",279268,"Honchkrow [Whirlwind | Blindside]",86161,"Honchkrow (15)","15/90"],
 ["16","Honchkrow",279269,"Honchkrow [Shadow Bind | Vengeance]",86162,"Honchkrow (16)","16/90"],
 ["17","Leafeon",279270,"Leafeon [Miasma Wind | Soothing Scent]",86680,"Leafeon","17/90"],
 ["18","Metagross",279271,"Metagross [Strength | Quad Smash]",87341,"Metagross","18/90"],
 ["19","Mismagius",279272,"Mismagius [Sleeping Spell | Poltergeist]",87518,"Mismagius","19/90"],
 ["20","Rotom",279273,"Rotom [Mischievous Trick | Plasma Arrow]",88839,"Rotom","20/90"],
 ["21","Skarmory",279274,"Skarmory [Steel Coat | Razor Wing]",89242,"Skarmory","21/90"],
 ["22","Tropius",279275,"Tropius [Fresh-Picked Fruit | Razor Leaf]",90062,"Tropius","22/90"],
 ["23","Vespiquen",279276,"Vespiquen [Defense Sign | Mach Wind]",90329,"Vespiquen","23/90"],
 ["24","Vileplume",279277,"Vileplume [Allergy Flower | Dazzling Pollen]",90381,"Vileplume","24/90"],
 ["25","Weavile",279278,"Weavile [Claw Snag | Feint Attack]",90533,"Weavile","25/90"],
 ["26","Flareon",279279,"Flareon [Flame Tail | Flamethrower]",85498,"Flareon","26/90"],
 ["27","Gloom",279280,"Gloom [Miracle Powder]",85786,"Gloom","27/90"],
 ["28","Jolteon",279281,"Jolteon [Agility | Mach Bolt]",86345,"Jolteon","28/90"],
 ["29","Lairon",279282,"Lairon [Scrap Attack | Tackle]",86582,"Lairon","29/90"],
 ["30","Metang",279283,"Metang [Hammer In | Double Smash]",87382,"Metang","30/90"],
 ["31","Muk",279284,"Muk [Sludge Drag | Pester]",87625,"Muk","31/90"],
 ["32","Pinsir",279285,"Pinsir [Charging Horn | Guillotine]",88139,"Pinsir","32/90"],
 ["33","Raichu",279286,"Raichu [Pain-full Punch | Spark]",88518,"Raichu","33/90"],
 ["34","Raticate",279287,"Raticate [Razor-Sharp Incisors | Gnaw Up]",88606,"Raticate","34/90"],
 ["35","Sableye",279288,"Sableye [Pull Out | Dark Hand]",88854,"Sableye","35/90"],
 ["36","Scyther",279289,"Scyther [Afterimage Strike]",89003,"Scyther (36)","36/90"],
 ["37","Skuntank",279290,"Skuntank [Stun Gas | Fury Swipes]",89282,"Skuntank","37/90"],
 ["38","Slowbro",279291,"Slowbro [Full-Belly Refresh | Startling Trip]",89308,"Slowbro","38/90"],
 ["39","Togetic",279292,"Togetic [Chase Up | Fly]",89944,"Togetic","39/90"],
 ["40","Unown",279293,"Unown [DARK | Hidden Power]",90164,"Unown","40/90"],
 ["41","Vaporeon",279294,"Vaporeon [Spiral Drain | Dual Splash]",90286,"Vaporeon","41/90"],
 ["42","Aron",279295,"Aron [Metal Sound | Headbutt]",83638,"Aron","42/90"],
 ["43","Beldum",279296,"Beldum [Lunge Out | Single Smash]",83792,"Beldum","43/90"],
 ["44","Combee",279297,"Combee [Enraged Assault]",84397,"Combee","44/90"],
 ["45","Doduo",279298,"Doduo [Peck | Double Headstrike]",84865,"Doduo","45/90"],
 ["46","Drifloon",279299,"Drifloon [Minimize | Pull]",84960,"Drifloon","46/90"],
 ["47","Eevee",279300,"Eevee [Tackle | Bite]",85087,"Eevee (47)","47/90"],
 ["48","Eevee",279301,"Eevee [Call for Family | Tickle]",85088,"Eevee (48)","48/90"],
 ["49","Gligar",279302,"Gligar [Stun Poison | UD]",85768,"Gligar","49/90"],
 ["50","Grimer",279303,"Grimer [Sticky Liquid | Sludge Toss]",85913,"Grimer","50/90"],
 ["51","Hitmonchan",279304,"Hitmonchan [Detect | Sky Uppercut]",86095,"Hitmonchan","51/90"],
 ["52","Hitmonlee",279305,"Hitmonlee [Kick | High Jump Kick]",86107,"Hitmonlee","52/90"],
 ["53","Houndour",279306,"Houndour [Sharp Fang]",86230,"Houndour (53)","53/90"],
 ["54","Houndour",279307,"Houndour [Jump On]",86231,"Houndour (54)","54/90"],
 ["55","Makuhita",279308,"Makuhita [Slap Down | Slap Push]",87133,"Makuhita","55/90"],
 ["56","Mawile",279309,"Mawile [Selfish Draw | Destructive Jaw]",87263,"Mawile","56/90"],
 ["57","Misdreavus",279310,"Misdreavus [Mumble | Dual Draw]",87511,"Misdreavus","57/90"],
 ["58","Murkrow",279311,"Murkrow [Astonish | UD]",87655,"Murkrow (58)","58/90"],
 ["59","Murkrow",279312,"Murkrow [Glide | Dark Cutter]",87656,"Murkrow (59)","59/90"],
 ["60","Oddish",279313,"Oddish [Ram | Find a Friend]",87845,"Oddish","60/90"],
 ["61","Pikachu",279314,"Pikachu [Slam]",88097,"Pikachu","61/90"],
 ["62","Pineco",279315,"Pineco [Rollout]",88129,"Pineco (62)","62/90"],
 ["63","Pineco",279316,"Pineco [Focus Energy | Surprise Attack]",88130,"Pineco (63)","63/90"],
 ["64","Rattata",279317,"Rattata [Gnaw | UD]",88621,"Rattata","64/90"],
 ["65","Scyther",279318,"Scyther [Cut | Slashing Strike]",89004,"Scyther (65)","65/90"],
 ["66","Slowpoke",279319,"Slowpoke [Rambunctious Party | Rain Splash]",89333,"Slowpoke","66/90"],
 ["67","Slugma",279320,"Slugma [Active Volcano | Combustion]",89346,"Slugma","67/90"],
 ["68","Sneasel",279321,"Sneasel [Fury Swipes | Beat Up]",89371,"Sneasel","68/90"],
 ["69","Stunky",279322,"Stunky [Double Scratch]",89587,"Stunky","69/90"],
 ["70","Togepi",279323,"Togepi [Plead]",89935,"Togepi","70/90"],
 ["71","Burned Tower",279324,"Burned Tower",84058,"Burned Tower","71/90"],
 ["72","Defender",279325,"Defender",84727,"Defender","72/90"],
 ["73","Energy Exchanger",279326,"Energy Exchanger",85212,"Energy Exchanger","73/90"],
 ["74","Flower Shop Lady",279327,"Flower Shop Lady",85519,"Flower Shop Lady","74/90"],
 ["75","Legend Box",279328,"Legend Box",86709,"Legend Box","75/90"],
 ["76","Ruins of Alph",279329,"Ruins of Alph",88846,"Ruins Of Alph","76/90"],
 ["77","Sage's Training",279330,"Sage's Training",88893,"Sage's Training","77/90"],
 ["78","Team Rocket's Trickery",279331,"Team Rocket's Trickery",89852,"Team Rocket's Trickery","78/90"],
 ["79","Darkness Energy",279332,"Darkness Energy [Special]",84693,"Darkness Energy (Special)","79/90"],
 ["80","Metal Energy",279333,"Metal Energy [Special]",87366,"Metal Energy (Special)","80/90"],
 ["81","Espeon",279334,"Espeon [Evolution Memories | Solar Ray | Prime]",85323,"Espeon (Prime)","81/90"],
 ["82","Houndoom",279335,"Houndoom [Fire Breath | Dark Clamp | Prime]",86210,"Houndoom (Prime)","82/90"],
 ["83","Raichu",279336,"Raichu [Voltage Increase | Mega Thunderbolt | Prime]",88519,"Raichu (Prime)","83/90"],
 ["84","Scizor",279337,"Scizor [Red Armor | Metal Scissors | Prime]",88964,"Scizor (Prime)","84/90"],
 ["85","Slowking",279338,"Slowking [Opponent's Choice | Super Psy Bolt | Prime]",89318,"Slowking (Prime)","85/90"],
 ["86","Umbreon",279339,"Umbreon [Cloud-Covered Moon | Evoblast | Prime]",90146,"Umbreon (Prime)","86/90"],
 ["87","Kyogre & Groudon LEGEND",279340,"Kyogre & Groudon LEGEND [Top]",86554,"Kyogre & Groudon Legend (Top)","87/90"],
 ["88","Kyogre & Groudon LEGEND",279341,"Kyogre & Groudon LEGEND [Mega Tidal Wave | Massive Eruption | Bottom]",86553,"Kyogre & Groudon Legend (Bottom)","88/90"],
 ["89","Rayquaza & Deoxys LEGEND",279342,"Rayquaza & Deoxys LEGEND [Top]",88638,"Rayquaza & Deoxys Legend (Top)","89/90"],
 ["90","Rayquaza & Deoxys LEGEND",279343,"Rayquaza & Deoxys LEGEND [Ozone Buster | Space Virus | Bottom]",88637,"Rayquaza & Deoxys Legend (Bottom)","90/90"],
 ["THREE","Alph Lithograph",279253,"Alph Lithograph",83511,"Alph Lithograph","THREE"],
];
const extras={"1":[["normal","",[],1840,125047,"Bellossom - 1/90 (HGSS Undaunted)","001/090","Normal","",0,""]],"2":[["holo","cracked-ice",[],1840,125042,"Espeon - 2/90 (HGSS Undaunted - Cracked Ice Holo)","002/090","Holofoil","",0,""],["normal","",[],1840,125043,"Espeon - 2/90 (HGSS Undaunted)","002/090","Normal","",0,""]],"5":[["reverse","league",[],1539,153259,"Houndoom - 5/90 (League Promo)","005/090","Reverse Holofoil","",371567,"Houndoom [Fire Counterattack | Dark Roar]"]],"9":[["normal","",[],1840,125046,"Togekiss - 9/90 (HGSS Undaunted)","009/090","Normal","",0,""]],"10":[["holo","cracked-ice",[],1840,125044,"Umbreon - 10/90 (Cracked Ice Holo)","010/090","Holofoil","",0,""],["normal","",[],1840,125045,"Umbreon - 10/90","010/090","Normal","",0,""]],"17":[["normal","",["pre-release"],0,0,"","","","",882914,"Leafeon [Miasma Wind | Soothing Scent]"]],"79":[["reverse","league",[],1539,163857,"Darkness Energy (Special) - 79/90 (League Promo)","079/090","Reverse Holofoil","",371568,"Darkness Energy [Special]"]],"80":[["reverse","league",[],1539,153266,"Metal Energy (Special) - 80/90 (League Promo)","080/090","Reverse Holofoil","",371566,"Metal Energy [Special]"]]};
const via='verified HS—Undaunted printing via TCGCSV';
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
export function applyUndauntedPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={undauntedBasePrices:0,undauntedReverses:0,undauntedExtras:0};
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed] of cards){
  const id='hgss3-'+number, card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='hgss3'&&keyName(c.name)===keyName(name)&&String(c.number).toUpperCase()===number;
  if(!exact(card))continue;
  const history=exact(old)?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket)=>{
   const current=(marketId?cm(direct,now,marketId,1568,listing,suffix):null)||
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
  const n=Number(number), lithograph=number==='THREE';
  const baseFinish=n<=10||n>=81?'holo':'normal';
  // THREE is a single secret card. TCGplayer calls its only bucket Holofoil.
  const bucket=lithograph||baseFinish==='holo'?'Holofoil':'Normal';
  // These card numbers have deck copies which can contaminate the generic Cardmarket base bucket.
  const quote=resolve(printing(baseFinish),[1,2,9,10].includes(n)?0:cmId,cmTitle,'',1403,tcgId,tcgTitle,printed,bucket);
  if(add(printing(baseFinish),quote))stats.undauntedBasePrices++;
  if(n<=80 && add(printing('reverse'),resolve(printing('reverse'),cmId,cmTitle,'-holo',1403,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.undauntedReverses++;
  for(const extra of extras[number]||[]){
   const [type,foil,stamp,group,product,title,printedNumber,finish,subtype,marketId,marketName]=extra;
   const variant=printing(type,foil,stamp,subtype);
   if(add(variant,resolve(variant,marketId,marketName,'',group,product,title,printedNumber,finish)))stats.undauntedExtras++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:259,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
