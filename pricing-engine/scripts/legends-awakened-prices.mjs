import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';


// Official checklist: https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/DP6_Cardlist_Lo.pdf
// #1–17 are booster Holos, #1–139 have a regular Reverse, #140–146 are LV.X Holos only.
// Theme decks: https://www.pokemon.com/uk/pokemon-tcg/legends-awakened?section=theme-decks
// The 2008–09 National Championships promotion includes the documented 2009 UK event:
// https://ptcgarchive.com/2009-events/
const cards = [
 ["Deoxys Normal Forme","Deoxys Normal Forme Lv.50 [Form Change | Energy Crush]",84778,"Deoxys Normal Forme","1/146"],
 ["Dragonite","Dragonite Lv.61 [Hyper Beam | Draco Meteor]",84913,"Dragonite","2/146"],
 ["Froslass","Froslass Lv.46 [Destiny Bond | Icy Breath]",85572,"Froslass","3/146"],
 ["Giratina","Giratina Lv.52 [Shadow Force | Brutal Edge]",85733,"Giratina","4/146"],
 ["Gliscor","Gliscor Lv.42 [Burning Poison | Pester]",85771,"Gliscor (5)","5/146"],
 ["Heatran","Heatran Lv.47 [Flash Fire | Magma Storm]",86047,"Heatran (6)","6/146"],
 ["Kingdra","Kingdra Lv.52 [Aqua Stream | Dragon Pump]",86446,"Kingdra","7/146"],
 ["Luxray","Luxray Lv.51 [Rivalry | Plasma | Shock Bolt]",86947,"Luxray","8/146"],
 ["Mamoswine","Mamoswine Lv.54 [Ice Fang | Charge Through]",87138,"Mamoswine","9/146"],
 ["Metagross","Metagross Lv.58 [Magnetic Reversal | Extra Comet Punch]",87338,"Metagross","10/146"],
 ["Mewtwo","Mewtwo Lv.42 [Hypnoblast | Psychic]",87422,"Mewtwo","11/146"],
 ["Politoed","Politoed Lv.49 [Enthusiasm | Frog Hop]",88250,"Politoed","12/146"],
 ["Probopass","Probopass Lv.46 [Steel Coating | Metal Bomber]",88375,"Probopass","13/146"],
 ["Rayquaza","Rayquaza Lv.56 [Speed Gain | Sky Judgement]",88627,"Rayquaza","14/146"],
 ["Regigigas","Regigigas Lv.52 [Slow Start | Crush Grip]",88661,"Regigigas (15)","15/146"],
 ["Spiritomb","Spiritomb Lv.44 [Curse Breath | Transfer Pain]",89465,"Spiritomb","16/146"],
 ["Yanmega","Yanmega Lv.47 [Sonic Wave | Pursue and Turn]",90690,"Yanmega","17/146"],
 ["Armaldo","Armaldo Lv.52 [Fossil Armor | Crush Claw]",83621,"Armaldo","18/146"],
 ["Azelf","Azelf Lv.55 [Time Walk | Lock Up]",83675,"Azelf","19/146"],
 ["Bellossom","Bellossom Lv.38 [Parallel Gain | Blend Pollen]",83800,"Bellossom","20/146"],
 ["Cradily","Cradily Lv.49 [Drain Down | Acid]",84454,"Cradily","21/146"],
 ["Crawdaunt","Crawdaunt Lv.32 [Gripthrow | Prop-up Pinchers]",84464,"Crawdaunt","22/146"],
 ["Delcatty","Delcatty Lv.46 [Attracting Body | Energy Assist]",84740,"Delcatty","23/146"],
 ["Deoxys Attack Forme","Deoxys Attack Forme Lv.50 [Form Change | Psychic Boost]",84768,"Deoxys Attack Forme","24/146"],
 ["Deoxys Defense Forme","Deoxys Defense Forme Lv.50 [Form Change | Psychic Defense]",84769,"Deoxys Defense Forme","25/146"],
 ["Deoxys Speed Forme","Deoxys Speed Forme Lv.50 [Form Change | Speed Shot]",84779,"Deoxys Speed Forme","26/146"],
 ["Ditto","Ditto Lv.33 [Ditto DNA]",84843,"Ditto","27/146"],
 ["Forretress","Forretress Lv.43 [Iron Shell | Explosion]",85550,"Forretress","28/146"],
 ["Groudon","Groudon Lv.45 [Drought | Major Earthquake]",85924,"Groudon","29/146"],
 ["Heatran","Heatran Lv.45 [Smelt | Heavy Metal]",86048,"Heatran (30)","30/146"],
 ["Jirachi","Jirachi Lv.42 [One Desire | Doom Desire]",86328,"Jirachi","31/146"],
 ["Kyogre","Kyogre Lv.47 [Drizzle | High Tide]",86549,"Kyogre","032/146"],
 ["Lopunny","Lopunny Lv.37 [Healing Tail | Collect | Cross-Cut]",86824,"Lopunny","33/146"],
 ["Mesprit","Mesprit Lv.55 [Psychic Bind | Extrasensory]",87332,"Mesprit","34/146"],
 ["Poliwrath","Poliwrath Lv.46 [Focus Punch | Submission]",88278,"Poliwrath","35/146"],
 ["Regice","Regice Lv.43 [Regi Move | Ice Reflect]",88657,"Regice","36/146"],
 ["Regigigas","Regigigas Lv.48 [Recover Mechanism | Giga Punch]",88662,"Regigigas (37)","37/146"],
 ["Regirock","Regirock Lv.51 [Regi Cycle | Stone Edge]",88672,"Regirock","38/146"],
 ["Registeel","Registeel Lv.50 [Regi Heal | Rotating Claws]",88677,"Registeel","39/146"],
 ["Shedinja","Shedinja Lv.34 [Resent | Curse and Deceive]",89119,"Shedinja","40/146"],
 ["Torkoal","Torkoal Lv.32 [White Smoke | Black Soot]",89970,"Torkoal","41/146"],
 ["Unown !","Unown [!] Lv.16 [! | Hidden Power]",90194,"Unown (!)","42/146"],
 ["Uxie","Uxie Lv.55 [Set Up | Psychic Restore]",90260,"Uxie","43/146"],
 ["Victreebel","Victreebel Lv.40 [Burning Scent | Energy Dissolve]",90364,"Victreebel","44/146"],
 ["Vileplume","Vileplume Lv.41 [Energy Reaction | Disturbing Pollen]",90380,"Vileplume","45/146"],
 ["Anorith","Anorith Lv.29 [Guard Claw | X-Scissor]",83561,"Anorith","46/146"],
 ["Camerupt","Camerupt Lv.41 [Eruption | Take Down]",84093,"Camerupt","47/146"],
 ["Castform","Castform Lv.35 [Temperament | Weather Ball]",84128,"Castform","48/146"],
 ["Castform Rain Form","Castform Rain Form Lv.35 [Temperament | Water Pulse]",84129,"Castform Rain Form","49/146"],
 ["Castform Snow-cloud Form","Castform Snow-Cloud Form Lv.35 [Temperament | Hail]",84130,"Castform Snow-Cloud Form","50/146"],
 ["Castform Sunny Form","Castform Sunny Form Lv.35 [Temperament | Ember]",84131,"Castform Sunny Form","51/146"],
 ["Dragonair","Dragonair Lv.31 [Wrap | Rising Lunge]",84900,"Dragonair","52/146"],
 ["Drifblim","Drifblim Lv.43 [Expand | Whirlwind]",84944,"Drifblim","53/146"],
 ["Exeggutor","Exeggutor Lv.43 [Psychic Strategy | Super Eggsplosion]",85361,"Exeggutor","54/146"],
 ["Gliscor","Gliscor Lv.44 [Poison Jab | Sharp Tail]",85772,"Gliscor (55)","55/146"],
 ["Grumpig","Grumpig Lv.36 [Magical Step | Grind]",85970,"Grumpig","56/146"],
 ["Houndoom","Houndoom Lv.45 [Revenge Fang | Burning Sensation | Bright Flame]",86208,"Houndoom","57/146"],
 ["Lanturn","Lanturn Lv.39 [Rushing Water | Confuse Ray]",86608,"Lanturn (58)","58/146"],
 ["Lanturn","Lanturn Lv.43 [Energy Split | Aqua Bolt]",86609,"Lanturn (59)","59/146"],
 ["Ledian","Ledian Lv.39 [Comet Punch | Baton Pass]",86694,"Ledian","60/146"],
 ["Lucario","Lucario Lv.35 [Focus Blast | Spike Lariat]",86876,"Lucario","61/146"],
 ["Luxio","Luxio Lv.23 [Spark | Thunderous Claw]",86940,"Luxio","62/146"],
 ["Marowak","Marowak Lv.30 [Heavy Bone | Bone Rush]",87227,"Marowak","63/146"],
 ["Metang","Metang Lv.24 [Agility | Metal Claw]",87378,"Metang (64)","64/146"],
 ["Metang","Metang Lv.22 [Psyshock | Bullet Punch]",87379,"Metang (65)","65/146"],
 ["Mightyena","Mightyena Lv.42 [Bite On | Harrass]",87447,"Mightyena","66/146"],
 ["Ninjask","Ninjask Lv.42 [Cast-off Shell | Chip Off]",87786,"Ninjask","67/146"],
 ["Persian","Persian Lv.32 [Feint Attack | Fasten Claws]",87986,"Persian","68/146"],
 ["Piloswine","Piloswine Lv.35 [Charge Dash | Icy Wind]",88118,"Piloswine","69/146"],
 ["Seadra","Seadra Lv.35 [Aqua Pump | Waterfall]",89015,"Seadra","70/146"],
 ["Starmie","Starmie Lv.39 [Star Boomerang | Core Flash]",89534,"Starmie","71/146"],
 ["Swalot","Swalot Lv.35 [Swallow Up | Gunk Shot]",89673,"Swalot","72/146"],
 ["Swellow","Swellow Lv.30 [Big Wing | Mach Descent]",89694,"Swellow","73/146"],
 ["Tauros","Tauros Lv.26 [Head Charge | Thrash]",89764,"Tauros","74/146"],
 ["Tentacruel","Tentacruel Lv.37 [Tentacle Strike | Dangerous Poison]",89877,"Tentacruel","75/146"],
 ["Unown J","Unown [J] Lv.12 [JUNK | Hidden Power]",90216,"Unown (J)","76/146"],
 ["Unown R","Unown [R] Lv.16 [RETIRE | Hidden Power]",90231,"Unown (R)","77/146"],
 ["Unown U","Unown [U] Lv.15 [UNSEEN | Hidden Power]",90237,"Unown (U)","78/146"],
 ["Unown V","Unown [V] Lv.17 [VACATION | Hidden Power]",90239,"Unown (V)","79/146"],
 ["Unown W","Unown [W] Lv.21 [WALL | Hidden Power]",90241,"Unown (W)","80/146"],
 ["Unown Y","Unown [Y] Lv.15 [YAWN | Hidden Power]",90245,"Unown (Y)","81/146"],
 ["Unown ?","Unown [?] Lv.18 [? | Hidden Power]",90195,"Unown (?)","82/146"],
 ["Beldum","Beldum Lv.9 [Metal Chain | Take Down]",83788,"Beldum (83)","83/146"],
 ["Beldum","Beldum Lv.7 [Allure | Tackle]",83789,"Beldum (84)","84/146"],
 ["Bellsprout","Bellsprout Lv.5 [Vine Bind | Careless Tackle]",83809,"Bellsprout","85/146"],
 ["Buneary","Buneary Lv.10 [Rest | Double Kick]",84040,"Buneary","86/146"],
 ["Chinchou","Chinchou Lv.15 [Supersonic | Wave Splash]",84308,"Chinchou (87)","87/146"],
 ["Chinchou","Chinchou Lv.13 [Razor Fin | Aqua Spark]",84309,"Chinchou (88)","88/146"],
 ["Corphish","Corphish Lv.6 [Knock Off | Irongrip]",84435,"Corphish","89/146"],
 ["Cubone","Cubone Lv.16 [Headbutt | Bonemerang]",84534,"Cubone","90/146"],
 ["Dratini","Dratini Lv.8 [Tail Slap | Slam]",84935,"Dratini","91/146"],
 ["Drifloon","Drifloon Lv.14 [Mind Bend | Gust]",84956,"Drifloon","92/146"],
 ["Exeggcute","Exeggcute Lv.11 [Call for Family | Hypnosis]",85348,"Exeggcute","93/146"],
 ["Gligar","Gligar Lv.19 [Light Poison | Jump On]",85766,"Gligar (94)","94/146"],
 ["Gligar","Gligar Lv.14 [Poison Sting | Slash]",85767,"Gligar (95)","95/146"],
 ["Gloom","Gloom Lv.22 [Sleep Powder | Frustration]",85784,"Gloom (96)","96/146"],
 ["Gloom","Gloom Lv.24 [Space Out | Stinky Nectar]",85785,"Gloom (97)","97/146"],
 ["Gulpin","Gulpin Lv.17 [Amnesia | Gastro Acid]",85977,"Gulpin","98/146"],
 ["Hitmonchan","Hitmonchan Lv.27 [Counter Punch | Gut Strike]",86093,"Hitmonchan","99/146"],
 ["Hitmonlee","Hitmonlee Lv.24 [Gut Kick | Mega Kick]",86106,"Hitmonlee","100/146"],
 ["Hitmontop","Hitmontop Lv.25 [Triple Kick | Gut Spin]",86116,"Hitmontop","101/146"],
 ["Horsea","Horsea Lv.8 [Smokescreen | Reverse Thrust]",86191,"Horsea","102/146"],
 ["Houndour","Houndour Lv.12 [Roar | Bite]",86229,"Houndour","103/146"],
 ["Ledyba","Ledyba Lv.12 [Supersonic | Double-edge]",86704,"Ledyba","104/146"],
 ["Lileep","Lileep Lv.27 [Astonish | Absorb]",86789,"Lileep","105/146"],
 ["Meowth","Meowth Lv.13 [Pay Day | Fury Swipes]",87320,"Meowth","106/146"],
 ["Misdreavus","Misdreavus Lv.18 [Show Off | Payback]",87507,"Misdreavus","107/146"],
 ["Nincada","Nincada Lv.10 [Scratch | Big Bite]",87760,"Nincada","108/146"],
 ["Nosepass","Nosepass Lv.15 [Sharpen | Nose Poke]",87801,"Nosepass","109/146"],
 ["Numel","Numel Lv.16 [Rollout | Singe]",87814,"Numel","110/146"],
 ["Oddish","Oddish Lv.6 [Stun Spore | Blot]",87843,"Oddish (111)","111/146"],
 ["Oddish","Oddish Lv.7 [Poisonpowder | Ram]",87844,"Oddish (112)","112/146"],
 ["Pineco","Pineco Lv.11 [Tackle | Selfdestruct]",88128,"Pineco","113/146"],
 ["Poliwag","Poliwag Lv.5 [Tackle | Twiddle]",88259,"Poliwag","114/146"],
 ["Poliwhirl","Poliwhirl Lv.28 [Light Punch | Bubblebeam]",88267,"Poliwhirl","115/146"],
 ["Poochyena","Poochyena Lv.17 [Corner | Ambush]",88300,"Poochyena","116/146"],
 ["Riolu","Riolu Lv.11 [Punch | Low Kick]",88754,"Riolu","117/146"],
 ["Shinx","Shinx Lv.6 [Recharge | Double Kick]",89174,"Shinx","118/146"],
 ["Skitty","Skitty Lv.14 [Growl | Scratch]",89267,"Skitty","119/146"],
 ["Sneasel","Sneasel Lv.23 [Rob | Slash]",89370,"Sneasel","120/146"],
 ["Spoink","Spoink Lv.10 [Psybeam | Bounce]",89477,"Spoink","121/146"],
 ["Staryu","Staryu Lv.14 [Recover | Spinning Attack]",89550,"Staryu","122/146"],
 ["Swinub","Swinub Lv.13 [Sniff Out | Lunge Out]",89703,"Swinub","123/146"],
 ["Taillow","Taillow Lv.12 [Focus Energy | Peck]",89735,"Taillow","124/146"],
 ["Tentacool","Tentacool Lv.16 [Crystal Barrier | Mysterious Beam]",89868,"Tentacool","125/146"],
 ["Tyrogue","Tyrogue Lv.10 [Baby Evolution | Gut Blow]",90130,"Tyrogue","126/146"],
 ["Weepinbell","Weepinbell Lv.23 [Poisonpowder | Razor Leaf]",90554,"Weepinbell","127/146"],
 ["Yanma","Yanma Lv.13 [U-turn | Agility]",90685,"Yanma","128/146"],
 ["Bubble Coat","Bubble Coat",84008,"Bubble Coat","129/146"],
 ["Buck's Training","Buck's Training",84009,"Buck's Training","130/146"],
 ["Cynthia's Feelings","Cynthia's Feelings",84555,"Cynthia's Feelings","131/146"],
 ["Energy Pickup","Energy Pickup",85215,"Energy Pickup","132/146"],
 ["Poké Radar","Poké Radar",88198,"Poke Radar","133/146"],
 ["Snowpoint Temple","Snowpoint Temple",89410,"Snowpoint Temple","134/146"],
 ["Stark Mountain","Stark Mountain",89519,"Stark Mountain","135/146"],
 ["Technical Machine TS-1","Technical Machine TS-1",89853,"Technical Machine TS-1","136/146"],
 ["Technical Machine TS-2","Technical Machine TS-2",89854,"Technical Machine TS-2","137/146"],
 ["Claw Fossil","Claw Fossil [Jagged Stone]",84327,"Claw Fossil","138/146"],
 ["Root Fossil","Root Fossil [Spongy Stone]",88809,"Root Fossil","139/146"],
 ["Azelf","Azelf LV.X [Psychic Aura | Deep Balance]",83677,"Azelf LV.X","140/146"],
 ["Gliscor","Gliscor LV.X [Shoot Poison | Night Slash]",85777,"Gliscor LV.X","141/146"],
 ["Magnezone","Magnezone LV.X [Electric Trans | Cyber Shock]",87121,"Magnezone LV.X","142/146"],
 ["Mesprit","Mesprit LV.X [Healing Look | Supreme Blast]",87334,"Mesprit LV.X","143/146"],
 ["Mewtwo","Mewtwo LV.X [Psybarrier | Giga Burn]",87433,"Mewtwo LV.X","144/146"],
 ["Rhyperior","Rhyperior LV.X [Hard Crush | Upthrow]",88749,"Rhyperior LV.X","145/146"],
 ["Uxie","Uxie LV.X [Trade Off | Zen Blade]",90262,"Uxie LV.X","146/146"],
];
const extras={"2":["normal","",["la-uk-nationals"],1539,221173,"Dragonite - 2/146 (National Championships)","002/146",0,0,"","Normal"],"5":["normal","",[],1840,123630,"Gliscor - 5/146 (DP Legends Awakened)","005/146",0,0,"","Normal"],"9":["normal","",[],1840,92415,"Mamoswine - 9/146 (DP Legends Awakened)","009/146",0,0,"","Normal"],"10":["normal","",[],1840,92416,"Metagross - 10/146 (DP Legends Awakened)","010/146",0,0,"","Normal"],"17":["normal","",[],1840,93183,"Yanmega - 17/146 (DP Legends Awakened)","017/146",0,0,"","Normal"],"19":["reverse","league",[],1539,162456,"Azelf - 19/146 (League Promo)","019/146",0,0,"","Reverse Holofoil"],"30":["holo","cosmos",[],1840,125067,"Heatran - 30/146 (DP Legends Awakened)","030/146",0,0,"","Holofoil"],"37":["holo","cosmos",[],1840,123629,"Regigigas - 37/146 (DP Legends Awakened)","037/146",0,0,"","Holofoil"],"43":["reverse","league",[],1539,145871,"Uxie - 43/146 (League Promo)","043/146",0,0,"","Reverse Holofoil"]};
const via='verified Legends Awakened printing via TCGCSV';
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
 const field=!thinSpike&&!trendProblem(t,w,m,l)?'trend':usableWeekly(w,m,d,l)?'avg7':rollingAverageFallbackField(get);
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
const namesMatch=(v,name,n)=>v===name || (n===50&&v==='Castform Snow-Cloud Form') || (n>=140&&n<=146&&v===name+' LV.X') ||
 ([42,76,77,78,79,80,81,82].includes(n)&&String(v).replace(/[\[\]]/g,'')===name);
export function applyLegendsAwakenedPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={legendsAwakenedBasePrices:0,legendsAwakenedReverses:0,legendsAwakenedExtras:0};
 for(const [index,[name,cmTitle,tcgId,tcgTitle,number]] of cards.entries()){
  const n=index+1,id='dp6-'+n,card=snapshot.cards[id],old=previous?.cards?.[id];
  const exact=c=>c?.setId==='dp6'&&namesMatch(c.name,name,n)&&String(c.number)===String(n);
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
  const baseFinish=n<=17||n>=140?'holo':'normal', base=printing(baseFinish), cmId=278149+n;
  const quote=resolve(base,[5,9,10,17,30,37].includes(n)?0:cmId,1560,cmTitle,'',1417,tcgId,tcgTitle,number,baseFinish==='holo'?'Holofoil':'Normal');
  if(add(base,quote))stats.legendsAwakenedBasePrices++;
  if(n<=139){
   const reverse=printing('reverse');
   if(add(reverse,resolve(reverse,cmId,1560,cmTitle,'-holo',1417,tcgId,tcgTitle,number,'Reverse Holofoil')))stats.legendsAwakenedReverses++;
  }

  const extra=extras[n];
  if(extra){
   const [type,foil,stamp,group,product,title,printed,marketId,expansion,listing,bucket]=extra;
   const variant=printing(type,foil,stamp);
   const value=resolve(variant,marketId,expansion,listing,'',group,product,title,printed,bucket);
   if(add(variant,value))stats.legendsAwakenedExtras++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:253,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
