import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';


// Pokémon checklist: https://assets.pokemon.com/assets/cms-fr-fr/pdf/tcg/checklists/DP5_Cardlist_Lo.pdf
// #1–14 are booster Holos; #1–96 have a regular Reverse; #97–100 are LV.X Holos only.
// Decks: https://www.pokemon.com/uk/pokemon-tcg/majestic-dawn?section=theme-decks
const cards = [
 ["Articuno","Articuno Lv.46 [Freezing Screech | Blizzard]",83649,"Articuno","1/100"],
 ["Cresselia","Cresselia Lv.43 [Future Sight | Healing Light]",84468,"Cresselia","2/100"],
 ["Darkrai","Darkrai Lv.48 [Darkness Shade | Dark Slumber | Dark Resolve]",84700,"Darkrai","3/100"],
 ["Dialga","Dialga Lv.63 [Adamant Orb | Time Shift | Diamond Blast]",84800,"Dialga","4/100"],
 ["Glaceon","Glaceon Lv.44 [Snow Cloak | Speed Slide]",85744,"Glaceon (5)","5/100"],
 ["Kabutops","Kabutops Lv.56 [Primal Shell | Chop Up]",86399,"Kabutops","6/100"],
 ["Leafeon","Leafeon Lv.42 [Bind Down | Leaf Guard]",86677,"Leafeon (7)","7/100"],
 ["Manaphy","Manaphy Lv.32 [Aqua Skin | Chase Up | Fountain]",87146,"Manaphy","8/100"],
 ["Mewtwo","Mewtwo Lv.51 [Energy Absorption | Recover | Psyburn]",87421,"Mewtwo","9/100"],
 ["Moltres","Moltres Lv.47 [Flame Charge | Scorching Wing]",87561,"Moltres","10/100"],
 ["Palkia","Palkia Lv.62 [Lustrous Orb | Zone Shift | Pearl Blast]",87908,"Palkia","11/100"],
 ["Phione","Phione Lv.23 [Evolution Wish | Water Pulse]",88007,"Phione (12)","12/100"],
 ["Rotom","Rotom Lv.37 [Dual Trans | Reflect Energy]",88836,"Rotom","13/100"],
 ["Zapdos","Zapdos Lv.45 [Sheet Lightning | Raging Thunder]",90717,"Zapdos","14/100"],
 ["Aerodactyl","Aerodactyl Lv.44 [Primal Claw | Supersonic]",83469,"Aerodactyl","15/100"],
 ["Bronzong","Bronzong Lv.44 [Cursed Alloy | Pain Amplifier | Coating]",83993,"Bronzong","16/100"],
 ["Empoleon","Empoleon Lv.49 [Dual Splash | Surf Together]",85198,"Empoleon","17/100"],
 ["Espeon","Espeon Lv.44 [Sunlight Veil | Moonlight Sun]",85321,"Espeon","18/100"],
 ["Flareon","Flareon Lv.43 [Fire Fang | Kindle]",85496,"Flareon","19/100"],
 ["Glaceon","Glaceon Lv.46 [Ice Shot | Icy Wind]",85745,"Glaceon (20)","20/100"],
 ["Hippowdon","Hippowdon Lv.44 [Vacuum Sand | Sand Impact]",86084,"Hippowdon","21/100"],
 ["Infernape","Infernape Lv.46 [Mach Punch | Mega Bravo]",86275,"Infernape","22/100"],
 ["Jolteon","Jolteon Lv.39 [Thunder Fang | Lightning Strike]",86343,"Jolteon","23/100"],
 ["Leafeon","Leafeon Lv.40 [Spiral Drain | Leaf Blade]",86678,"Leafeon (24)","24/100"],
 ["Minun","Minun Lv.24 [Pound | +Spark]",87489,"Minun","25/100"],
 ["Omastar","Omastar Lv.53 [Primal Swirl | Send Back]",87870,"Omastar","26/100"],
 ["Phione","Phione Lv.20 [Charm | Whirlpool]",88008,"Phione (27)","27/100"],
 ["Plusle","Plusle Lv.27 [Call for Family | -Boost]",88169,"Plusle","28/100"],
 ["Scizor","Scizor Lv.42 [Special Blow | X-Scissor]",88961,"Scizor","29/100"],
 ["Torterra","Torterra Lv.51 [Earthquake | Frenzy Plant]",89984,"Torterra","30/100"],
 ["Toxicroak","Toxicroak Lv.32 [Paralyze Poison | Slash]",90008,"Toxicroak","31/100"],
 ["Umbreon","Umbreon Lv.43 [Moonlight Veil | Confuse Ray]",90144,"Umbreon","32/100"],
 ["Unown P","Unown [P] Lv.17 [PUT | Hidden Power]",90228,"Unown [P]","33/100"],
 ["Vaporeon","Vaporeon Lv.45 [Cleanse Away | Hyper Whirlpool]",90284,"Vaporeon","34/100"],
 ["Ambipom","Ambipom Lv.34 [Astonish | Hang High]",83527,"Ambipom","35/100"],
 ["Fearow","Fearow Lv.29 [Fury Attack | Drill Peck]",85398,"Fearow","36/100"],
 ["Grotle","Grotle Lv.23 [Planting | Body Slam]",85917,"Grotle","37/100"],
 ["Kangaskhan","Kangaskhan Lv.28 [Bite | Comet Punch]",86422,"Kangaskhan","38/100"],
 ["Lickitung","Lickitung Lv.23 [Lap Up | Slam]",86721,"Lickitung","39/100"],
 ["Manectric","Manectric Lv.34 [Thunder Wave | Volt Crush]",87161,"Manectric","40/100"],
 ["Monferno","Monferno Lv.20 [Fire Fang | Mid-air Strike]",87571,"Monferno","41/100"],
 ["Mothim","Mothim Lv.41 [Disturbance Scales | Get Help | Quick Touch]",87582,"Mothim","42/100"],
 ["Pachirisu","Pachirisu Lv.25 [Trans Tail | Thundershock]",87900,"Pachirisu","43/100"],
 ["Prinplup","Prinplup Lv.24 [Ice Blade | Wash Over]",88370,"Prinplup","44/100"],
 ["Raichu","Raichu Lv.37 [Agility | Thunderbolt]",88511,"Raichu","45/100"],
 ["Scyther","Scyther Lv.12 [Slash | Fury Cutter]",89000,"Scyther","46/100"],
 ["Staravia","Staravia Lv.23 [Quick Attack | Drill Peck]",89515,"Staravia","47/100"],
 ["Sudowoodo","Sudowoodo Lv.25 [Flail | Wood Hammer]",89595,"Sudowoodo","48/100"],
 ["Unown Q","Unown [Q] Lv.15 [QUICK | Hidden Power]",90230,"Unown [Q]","49/100"],
 ["Aipom","Aipom Lv.16 [Collect | Hand Trick]",83490,"Aipom (50)","50/100"],
 ["Aipom","Aipom Lv.15 [Scratch | Last Resort]",83491,"Aipom (51)","51/100"],
 ["Bronzor","Bronzor Lv.11 [Hypnosis | Confuse Ray]",84002,"Bronzor","52/100"],
 ["Buneary","Buneary Lv.13 [Drawup Power | Extend Ears]",84039,"Buneary","53/100"],
 ["Burmy Sandy Cloak","Burmy Sandy Cloak Lv.12 [Iron Defense | Tackle]",84054,"Burmy Sandy Cloak","54/100"],
 ["Chatot","Chatot Lv.30 [Mimic | Chatter]",84240,"Chatot","55/100"],
 ["Chimchar","Chimchar Lv.6 [Flare | Lunge]",84284,"Chimchar (56)","56/100"],
 ["Chimchar","Chimchar Lv.7 [Cheri Berry | Fury Swipes]",84285,"Chimchar (57)","57/100"],
 ["Chingling","Chingling Lv.5 [Baby Evolution | Uproar]",84314,"Chingling","58/100"],
 ["Combee","Combee Lv.6 [Honey Scent | Flitter]",84393,"Combee","59/100"],
 ["Croagunk","Croagunk Lv.13 [Light Punch | Poison Sting]",84474,"Croagunk","60/100"],
 ["Drifloon","Drifloon Lv.18 [Delivery | Reaction]",84955,"Drifloon","61/100"],
 ["Eevee","Eevee Lv.14 [Call for Family | Lunge]",85084,"Eevee (62)","62/100"],
 ["Eevee","Eevee Lv.12 [Gnaw | Sand Attack]",85085,"Eevee (63)","63/100"],
 ["Electrike","Electrike Lv.18 [Random Spark | Tackle]",85140,"Electrike","64/100"],
 ["Glameow","Glameow Lv.15 [Call for Family | Rip Claw]",85760,"Glameow","65/100"],
 ["Hippopotas","Hippopotas Lv.25 [Grainy Sand | Double-edge]",86079,"Hippopotas","66/100"],
 ["Kabuto","Kabuto Lv.38 [Ancient Guidance | Shell Attack]",86386,"Kabuto","67/100"],
 ["Munchlax","Munchlax Lv.7 [Baby Evolution | Lick]",87638,"Munchlax","68/100"],
 ["Omanyte","Omanyte Lv.37 [Call Up | Wash Over]",87860,"Omanyte","69/100"],
 ["Pikachu","Pikachu Lv.12 [Quick Attack | Volt Tackle]",88088,"Pikachu","70/100"],
 ["Piplup","Piplup Lv.10 [Water Splash | Headbutt]",88145,"Piplup (71)","71/100"],
 ["Piplup","Piplup Lv.8 [Pecha Berry | Splatter]",88146,"Piplup (72)","72/100"],
 ["Shellos East Sea","Shellos East Sea Lv.19 [Surf | Muddy Water]",89142,"Shellos East Sea","73/100"],
 ["Spearow","Spearow Lv.10 [Wing Attack | Claw]",89441,"Spearow","74/100"],
 ["Starly","Starly Lv.10 [Whirlwind | Flap]",89523,"Starly","75/100"],
 ["Stunky","Stunky Lv.14 [Poison Gas | Slash]",89585,"Stunky","76/100"],
 ["Turtwig","Turtwig Lv.11 [Rollout | Razor Leaf]",90073,"Turtwig (77)","77/100"],
 ["Turtwig","Turtwig Lv.9 [Persim Berry | Bite]",90074,"Turtwig (78)","78/100"],
 ["Dawn Stadium","Dawn Stadium",84723,"Dawn Stadium","79/100"],
 ["Dusk Ball","Dusk Ball",85035,"Dusk Ball","80/100"],
 ["Energy Restore","Energy Restore",85228,"Energy Restore","81/100"],
 ["Fossil Excavator","Fossil Excavator",85557,"Fossil Excavator","82/100"],
 ["Mom's Kindness","Mom's Kindness",87569,"Mom's Kindness","83/100"],
 ["Old Amber","Old Amber [Hard Amber]",87848,"Old Amber","84/100"],
 ["Poké Ball","Poké Ball",88187,"Poke Ball","85/100"],
 ["Quick Ball","Quick Ball",88479,"Quick Ball","86/100"],
 ["Super Scoop Up","Super Scoop Up",89639,"Super Scoop Up","87/100"],
 ["Warp Point","Warp Point",90482,"Warp Point","88/100"],
 ["Dome Fossil","Dome Fossil [Rock Reaction]",84868,"Dome Fossil","89/100"],
 ["Energy Search","Energy Search",85248,"Energy Search","90/100"],
 ["Helix Fossil","Helix Fossil [Aqua Reaction]",86057,"Helix Fossil","91/100"],
 ["Call Energy","Call Energy",84086,"Call Energy","92/100"],
 ["Darkness Energy","Darkness Energy [Special]",84691,"Darkness Energy","93/100"],
 ["Health Energy","Health Energy",86042,"Health Energy","94/100"],
 ["Metal Energy","Metal Energy [Special]",87364,"Metal Energy","95/100"],
 ["Recover Energy","Recover Energy",88651,"Recover Energy","96/100"],
 ["Garchomp","Garchomp LV.X [Dragon Pulse | Restore]",85631,"Garchomp LV.X","97/100"],
 ["Glaceon","Glaceon LV.X [Chilly Breath | Avalanche]",85750,"Glaceon LV.X","98/100"],
 ["Leafeon","Leafeon LV.X [Energy Forcing | Verdant Dance]",86684,"Leafeon LV.X","99/100"],
 ["Porygon-Z","Porygon-Z LV.X [Mode Crash | Decode]",88321,"Porygon-Z LV.X","100/100"],
];
const extras={"20":["holo","cosmos",[],1840,93312,"Glaceon - 20/100 (DP Majestic Dawn)","020/100",0,0,"","Holofoil"],"24":["holo","cosmos",[],1840,93313,"Leafeon - 24/100 (DP Majestic Dawn)","024/100",0,0,"","Holofoil"],"88":["reverse","league",[],1539,164286,"Warp Point - 88/100 (League Promo)","088/100",0,0,"","Reverse Holofoil"],"92":["reverse","league",["player-rewards-program"],1539,215635,"Call Energy - 92/100 (League Promo)","092/100",0,0,"","Reverse Holofoil"]};
const via='verified Majestic Dawn printing via TCGCSV';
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
 // Leafeon LV.X's weekly, monthly and daily averages corroborate each other.
 const weakLeafeon=id===278148&&!suffix&&[t,w,m,d].every(positive)&&t*2<Math.min(w,m,d)&&Math.max(w,m,d)<=2*Math.min(w,m,d);
 const field=!weakLeafeon&&!thinSpike&&!trendProblem(t,w,m,l)?'trend':usableWeekly(w,m,d,l)?'avg7':rollingAverageFallbackField(get);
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
const namesMatch=(v,name,n)=>v===name || (n>=97&&n<=100&&v===name+' LV.X') ||
 ([33,49].includes(n)&&String(v).replace(/[\[\]]/g,'')===name);
export function applyMajesticDawnPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={majesticDawnBasePrices:0,majesticDawnReverses:0,majesticDawnExtras:0};
 for(const [index,[name,cmTitle,tcgId,tcgTitle,number]] of cards.entries()){
  const n=index+1,id='dp5-'+n,card=snapshot.cards[id],old=previous?.cards?.[id];
  const exact=c=>c?.setId==='dp5'&&namesMatch(c.name,name,n)&&String(c.number)===String(n);
  if(!exact(card))continue;
  const history=exact(old)?old.printingQuotes||[]:[];
  const resolve=(p,cmId,expansion,listing,suffix,group,product,title,printed,bucket)=>{
   const current=cm(direct,now,cmId,expansion,listing,suffix)||tcg(feeds,now,group,product,title,printed,bucket);
   if(current)return current;
   for(const source of [history,card.printingQuotes||[]]){
    const matches=source.filter(row=>signature(row.printing)===signature(p)&&retain(row.quote,now,cmId,suffix,product,bucket));
    if(matches.length===1)return matches[0].quote;
   }
   return null;
  };
  const rows=[];
  const add=(printing,quote)=>{ rows.push({printing,quote,reason:quote?null:'verified_printing_quote_unavailable'}); return Boolean(quote); };
  const baseFinish=n<=14||n>=97?'holo':'normal', base=printing(baseFinish), cmId=278049+n;
  const quote=resolve(base,cmId,1559,cmTitle,'',1390,tcgId,tcgTitle,number,baseFinish==='holo'?'Holofoil':'Normal');
  if(add(base,quote))stats.majesticDawnBasePrices++;
  if(n<=96){
   const reverse=printing('reverse');
   if(add(reverse,resolve(reverse,[20,92].includes(n)?0:cmId,1559,cmTitle,'-holo',1390,tcgId,tcgTitle,number,'Reverse Holofoil')))stats.majesticDawnReverses++;
  }

  const extra=extras[n];
  if(extra){
   const [type,foil,stamp,group,product,title,printed,marketId,expansion,listing,bucket]=extra;
   const variant=printing(type,foil,stamp);
   const value=resolve(variant,marketId,expansion,listing,'',group,product,title,printed,bucket);
   if(add(variant,value))stats.majesticDawnExtras++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:253,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
