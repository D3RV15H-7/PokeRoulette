import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// #1–95 have a booster Reverse; #96–103 and SH1–SH3 each have one booster foil.
// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/DP7_Cardlist_Lo.pdf
// https://www.pokemon.com/uk/pokemon-tcg/stormfront?section=theme-decks
// Confirmed UK distribution of the non-Staff Prerelease at Chimera:
// https://chimeraccg.blogspot.com/2008/10/pokemon-stormfront-pre-release-event.html
const cards = [
 ["1","Dusknoir",278299,"Dusknoir Lv.48 [Shadow Command | Damage Even | Night Spin]",85037,"Dusknoir (1)","1/100"],
 ["2","Empoleon",278300,"Empoleon Lv.52 [Emperor Aura | Steel Wing | Whirlpool]",85199,"Empoleon","2/100"],
 ["3","Infernape",278301,"Infernape Lv.49 [Blaze Dance | Close Combat | Spreading Fire]",86276,"Infernape","3/100"],
 ["4","Lumineon",278302,"Lumineon Lv.38 [Fin Luster | Quick Swim | Elegant Swim]",86922,"Lumineon","4/100"],
 ["5","Magnezone",278303,"Magnezone Lv.44 [Magnetic Search | Speed Shot | Crush Volt]",87114,"Magnezone (5)","5/100"],
 ["6","Magnezone",278304,"Magnezone Lv.46 [Super Connectivity | Gyro Ball]",87115,"Magnezone (6)","6/100"],
 ["7","Mismagius",278305,"Mismagius Lv.33 [Crash Chant | Horror Chant]",87515,"Mismagius","7/100"],
 ["8","Raichu",278306,"Raichu Lv.45 [Slice | Split Ball | Burst Ball]",88513,"Raichu","8/100"],
 ["9","Regigigas",278307,"Regigigas Lv.47 [Regi Form | Mega Punch | Giga Power]",88663,"Regigigas","9/100"],
 ["10","Sceptile",278308,"Sceptile Lv.56 [Energy Trans | Poison Leaf | Slice Drain]",88950,"Sceptile","10/100"],
 ["11","Torterra",278309,"Torterra Lv.47 [Sunshine Song | Crash Impact | Land Shake]",89985,"Torterra","11/100"],
 ["12","Abomasnow",278310,"Abomasnow Lv.42 [Snow Veil | Snow Play | Below Zero]",83441,"Abomasnow","12/100"],
 ["13","Bronzong",278311,"Bronzong Lv.46 [Cycler | Strange Spin | Heavy Potential]",83994,"Bronzong","13/100"],
 ["14","Cherrim",278312,"Cherrim Lv.30 [Sunny Day | Salty-sweet Pollen | Solarbeam]",84252,"Cherrim","14/100"],
 ["15","Drapion",278313,"Drapion Lv.44 [Scorpion Grapple | Cross Poison | Derail]",84923,"Drapion","15/100"],
 ["16","Drifblim",278314,"Drifblim Lv.48 [Delivery | Lifting | Ominous Wind]",84945,"Drifblim","16/100"],
 ["17","Dusknoir",278315,"Dusknoir Lv.47 [Spirit Pulse | Darkness Mist]",85038,"Dusknoir (17)","17/100"],
 ["18","Gengar",278316,"Gengar Lv.43 [Fainting Spell | Shadow Room | Poltergeist]",85676,"Gengar","18/100"],
 ["19","Gyarados",278317,"Gyarados Lv.52 [Tail Revenge | Wreak Havoc | Dragon Beat]",85994,"Gyarados","19/100"],
 ["20","Machamp",278318,"Machamp Lv.62 [Take Out | Hurricane Punch | Rage]",86966,"Machamp","20/100"],
 ["21","Mamoswine",278319,"Mamoswine Lv.56 [Ramming Strike | Parade]",87139,"Mamoswine","21/100"],
 ["22","Rapidash",278320,"Rapidash Lv.43 [Burning Mane | Rear Kick | Shooting Fire]",88584,"Rapidash","22/100"],
 ["23","Roserade",278321,"Roserade Lv.40 [Hidden Poison | Bowed Whip | Deep Poison]",88828,"Roserade","23/100"],
 ["24","Salamence",278322,"Salamence Lv.66 [Battle Rush | Combustion | Steam Twister]",88898,"Salamence","24/100"],
 ["25","Scizor",278323,"Scizor Lv.47 [Honeycomb Defender | Accelerate | Pound Down]",88962,"Scizor","25/100"],
 ["26","Skuntank",278324,"Skuntank Lv.40 [Evolutionary Gas | Poison Claws | Plunder]",89280,"Skuntank","26/100"],
 ["27","Staraptor",278325,"Staraptor Lv.64 [Protect Wing | Strong Breeze | Clutch]",89509,"Staraptor","27/100"],
 ["28","Steelix",278326,"Steelix Lv.63 [Outbreak Power | Iron Tail]",89562,"Steelix","28/100"],
 ["29","Tangrowth",278327,"Tangrowth Lv.41 [Green Renewal | Green Acid | Reaching Vine]",89752,"Tangrowth","29/100"],
 ["30","Tyranitar",278328,"Tyranitar Lv.61 [Darkness Drive | Grind | Spinning Tail]",90120,"Tyranitar","30/100"],
 ["31","Vespiquen",278329,"Vespiquen Lv.44 [Green Dignity | Bee Drain | Bee Powder]",90328,"Vespiquen","31/100"],
 ["32","Bibarel",278330,"Bibarel Lv.29 [Unaware | Amnesia | Surf]",83818,"Bibarel","32/100"],
 ["33","Budew",278331,"Budew Lv.8 [Poison Enzyme | Baby Evolution | Buddy-buddy]",84011,"Budew","33/100"],
 ["34","Dusclops",278332,"Dusclops Lv.41 [Dark One-eye | Ambush]",85029,"Dusclops (34)","34/100"],
 ["35","Dusclops",278333,"Dusclops Lv.40 [Confuse Ray | Trick Room]",85030,"Dusclops (35)","35/100"],
 ["36","Electrode",278334,"Electrode Lv.46 [Radiance | Low Current | Swift]",85157,"Electrode (36)","36/100"],
 ["37","Electrode",278335,"Electrode Lv.45 [Flash | Electro Diffusion]",85158,"Electrode (37)","37/100"],
 ["38","Farfetch'd",278336,"Farfetch'd Lv.29 [Go and Collect | Fury Cutter]",85387,"Farfetch'd","38/100"],
 ["39","Grovyle",278337,"Grovyle Lv.23 [Tail Shake | Slam]",85942,"Grovyle","39/100"],
 ["40","Haunter",278338,"Haunter Lv.35 [Smog | Hoodwink]",86028,"Haunter","40/100"],
 ["41","Machoke",278339,"Machoke Lv.41 [Steady Punch | Brick Break]",86983,"Machoke","41/100"],
 ["42","Magneton",278340,"Magneton Lv.40 [Magnetic Resonance | Magnetic Release]",87108,"Magneton (42)","42/100"],
 ["43","Magneton",278341,"Magneton Lv.38 [Thunder Wave | Removal Pulse]",87109,"Magneton (43)","43/100"],
 ["44","Miltank",278342,"Miltank Lv.27 [Collect | Energy Milk | Stomp]",87465,"Miltank","44/100"],
 ["45","Pichu",278343,"Pichu Lv.8 [Baby Evolution | Electric Circuit]",88019,"Pichu","45/100"],
 ["46","Piloswine",278344,"Piloswine Lv.34 [Rouse | Overrun]",88119,"Piloswine","46/100"],
 ["47","Pupitar",278345,"Pupitar Lv.33 [Energy Protection | Rock Smash]",88452,"Pupitar","47/100"],
 ["48","Sableye",278346,"Sableye Lv.31 [Overeager | Impersonate | Overconfident]",88853,"Sableye","48/100"],
 ["49","Scyther",278347,"Scyther Lv.11 [Swords Dance | Slashing Strike]",89001,"Scyther","49/100"],
 ["50","Shelgon",278348,"Shelgon Lv.35 [Body Slam | Rollout]",89128,"Shelgon","50/100"],
 ["51","Skarmory",278349,"Skarmory Lv.34 [Quick Attack | Mach Blade]",89241,"Skarmory","51/100"],
 ["52","Staravia",278350,"Staravia Lv.18 [Wing Attack | Shot Air]",89516,"Staravia","52/100"],
 ["53","Bagon",278351,"Bagon Lv.13 [Scary Face | Headbutt]",83698,"Bagon","53/100"],
 ["54","Bidoof",278352,"Bidoof Lv.13 [Yawn | Self-abandonment]",83827,"Bidoof","54/100"],
 ["55","Bronzor",278353,"Bronzor Lv.14 [Gyro Swap | Psyshock]",84003,"Bronzor","55/100"],
 ["56","Cherubi",278354,"Cherubi Lv.9 [Nap | Bullet Seed]",84261,"Cherubi","56/100"],
 ["57","Combee",278355,"Combee Lv.12 [Honey | Alert]",84394,"Combee","57/100"],
 ["58","Drifloon",278356,"Drifloon Lv.15 [Constrict | Linear Attack]",84957,"Drifloon","58/100"],
 ["59","Duskull",278357,"Duskull Lv.12 [Silhouette | Will-o'-the-wisp]",85052,"Duskull (59)","59/100"],
 ["60","Duskull",278358,"Duskull Lv.10 [Tackle | Surprise Attack]",85053,"Duskull (60)","60/100"],
 ["61","Finneon",278359,"Finneon Lv.16 [Aqua Liner | Mouth Pump]",85450,"Finneon","61/100"],
 ["62","Gastly",278360,"Gastly Lv.14 [Pitch-Dark | Trick Gas]",85653,"Gastly","62/100"],
 ["63","Larvitar",278361,"Larvitar Lv.19 [Bite | Rock Slide]",86643,"Larvitar","63/100"],
 ["64","Machop",278362,"Machop Lv.18 [Kick | Knock Back]",86997,"Machop","64/100"],
 ["65","Magikarp",278363,"Magikarp Lv.10 [Sea Spray | Splash]",87030,"Magikarp","65/100"],
 ["66","Magnemite",278364,"Magnemite Lv.15 [Magnet | Magnetic Bomb]",87082,"Magnemite (66)","66/100"],
 ["67","Magnemite",278365,"Magnemite Lv.13 [Ram | Random Spark]",87083,"Magnemite (67)","67/100"],
 ["68","Misdreavus",278366,"Misdreavus Lv.19 [Lullaby | Nightmare Feast]",87508,"Misdreavus","68/100"],
 ["69","Onix",278367,"Onix Lv.25 [Harden | Bind]",87883,"Onix","69/100"],
 ["70","Pikachu",278368,"Pikachu Lv.20 [Pika Punch | Speed Bolt]",88090,"Pikachu","70/100"],
 ["71","Ponyta",278369,"Ponyta Lv.11 [Smash Kick | Agility]",88288,"Ponyta","71/100"],
 ["72","Roselia",278370,"Roselia Lv.27 [Headbutt | Petal Spikes]",88821,"Roselia","72/100"],
 ["73","Skorupi",278371,"Skorupi Lv.11 [Stalk | Dangerous Claw]",89274,"Skorupi","73/100"],
 ["74","Snover",278372,"Snover Lv.17 [Hide | Powder Snow]",89406,"Snover","74/100"],
 ["75","Starly",278373,"Starly Lv.7 [Sand Attack | Double Stab]",89524,"Starly","75/100"],
 ["76","Stunky",278374,"Stunky Lv.18 [Gnaw and Run | Double Scratch]",89586,"Stunky","76/100"],
 ["77","Swinub",278375,"Swinub Lv.12 [Freezing Breath | Take Down]",89704,"Swinub","77/100"],
 ["78","Tangela",278376,"Tangela Lv.10 [Ingrain | Tickle]",89745,"Tangela","78/100"],
 ["79","Treecko",278377,"Treecko Lv.11 [Call for Friends | Poison Breath]",90040,"Treecko","79/100"],
 ["80","Voltorb",278378,"Voltorb Lv.28 [Screech | Double Spin]",90419,"Voltorb (80)","80/100"],
 ["81","Voltorb",278379,"Voltorb Lv.31 [Outlet | Bouncing Ball]",90420,"Voltorb (81)","81/100"],
 ["82","Conductive Quarry",278380,"Conductive Quarry",84417,"Conductive Quarry","82/100"],
 ["83","Energy Link",278381,"Energy Link",85214,"Energy Link","83/100"],
 ["84","Energy Switch",278382,"Energy Switch",85258,"Energy Switch","84/100"],
 ["85","Great Ball",278383,"Great Ball",85898,"Great Ball","85/100"],
 ["86","Luxury Ball",278384,"Luxury Ball",86953,"Luxury Ball","86/100"],
 ["87","Marley's Request",278385,"Marley's Request",87223,"Marley's Request","87/100"],
 ["88","Poké Blower +",278386,"Poké Blower +",88195,"Poke Blower +","88/100"],
 ["89","Poké Drawer +",278387,"Poké Drawer +",88196,"Poke Drawer +","89/100"],
 ["90","Poké Healer +",278388,"Poké Healer +",88197,"Poke Healer +","90/100"],
 ["91","Premier Ball",278389,"Premier Ball",88357,"Premier Ball","91/100"],
 ["92","Potion",278390,"Potion",88346,"Potion","92/100"],
 ["93","Switch",278391,"Switch",89717,"Switch","93/100"],
 ["94","Cyclone Energy",278392,"Cyclone Energy",84542,"Cyclone Energy","94/100"],
 ["95","Warp Energy",278393,"Warp Energy",90475,"Warp Energy","95/100"],
 ["96","Dusknoir LV.X",278394,"Dusknoir LV.X [Ectoplasm]",85043,"Dusknoir LV.X","96/100"],
 ["97","Heatran LV.X",278395,"Heatran LV.X [Heat Metal | Heat Wave]",86054,"Heatran LV.X","97/100"],
 ["98","Machamp LV.X",278396,"Machamp LV.X [No Guard | Strong-Willed]",86973,"Machamp LV.X","98/100"],
 ["99","Raichu LV.X",278397,"Raichu LV.X [Link Lightning | Voltage Shoot]",88528,"Raichu LV.X","99/100"],
 ["100","Regigigas LV.X",278398,"Regigigas LV.X [Sacrifice | Giga Blaster]",88669,"Regigigas LV.X","100/100"],
 ["101","Charmander",278399,"Charmander Lv.10 [Scratch | Ember]",84216,"Charmander","101/100"],
 ["102","Charmeleon",278400,"Charmeleon Lv.32 [Slash | Flamethrower]",84232,"Charmeleon","102/100"],
 ["103","Charizard",278401,"Charizard Lv.76 [Energy Burn | Fire Spin]",84190,"Charizard","103/100"],
 ["SH1","Drifloon",278297,"Drifloon Lv.16 [Unburden | Tackle | Big Explosion]",84958,"Drifloon (Shiny)","SH1"],
 ["SH2","Duskull",278298,"Duskull Lv.18 [Counting Song | Ram | Night Bind]",85054,"Duskull (Shiny)","SH2"],
 ["SH3","Voltorb",278296,"Voltorb Lv.33 [Fast Ball | Charge Beam | Thundershock]",90421,"Voltorb (Shiny)","SH3"],
];
const extras={"10":["normal","",[],1840,123628,"Sceptile - 10/100 (DP Stormfront)","010/100","Normal"],"19":["holo","pixel-cosmos",[],1840,123196,"Gyarados - 19/100 (DP Stormfront)","019/100","Holofoil"],"30":["holo","pixel-cosmos",[],1840,125079,"Tyranitar - 30/100 (DP Stormfront)","030/100","Holofoil"],"46":["normal","",["pre-release"],1423,213015,"Piloswine - 46/100 (Prerelease)","46/100","Normal"]};
const via='verified Stormfront printing via TCGCSV';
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
 // The #103 trend can drop well below both longer averages. Use a backed
 // weekly figure in that case rather than displaying a lone low trend.
 const charizardDip=id===278401&&!suffix&&positive(t)&&positive(w)&&positive(m)&&t*2<w&&w<m;
 const field=!charizardDip&&!thinSpike&&!trendProblem(t,w,m,l)?'trend':usableWeekly(w,m,d,l)?'avg7':rollingAverageFallbackField(get);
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
export function applyStormfrontPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={stormfrontBasePrices:0,stormfrontReverses:0,stormfrontExtras:0};
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed] of cards){
  const id='dp7-'+number, card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='dp7'&&keyName(c.name)===keyName(name)&&String(c.number).toUpperCase()===number;
  if(!exact(card))continue;
  const history=exact(old)?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket)=>{
   const current=(marketId?cm(direct,now,marketId,1561,listing,suffix):null)||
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
  const baseFinish=shiny?'reverse':n<=11||n>=96?'holo':'normal';
  const bucket=shiny?'Reverse Holofoil':baseFinish==='holo'?'Holofoil':'Normal';
  // These deck and stamped versions share ambiguous Cardmarket categories.
  // Prefer the exact TCGplayer finish on affected rows over mixed quotes.
  const quote=resolve(printing(baseFinish),n===10?0:cmId,cmTitle,shiny?'-holo':'',1369,tcgId,tcgTitle,printed,bucket);
  if(add(printing(baseFinish),quote))stats.stormfrontBasePrices++;
  if(n<=95 && add(printing('reverse'),resolve(printing('reverse'),[19,30,45].includes(n)?0:cmId,cmTitle,'-holo',1369,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.stormfrontReverses++;
  const extra=extras[number];
  if(extra){
   const [type,foil,stamp,group,product,title,printedNumber,finish]=extra;
   const variant=printing(type,foil,stamp);
   if(add(variant,resolve(variant,0,'','',group,product,title,printedNumber,finish)))stats.stormfrontExtras++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:253,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
