import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';


// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/DP2_Checklist_Lo.pdf
// #1–120 have both booster finishes; #121–123 are LV.X and #124 is the Holo secret rare.
// Separate Cosmos deck printings must not borrow a booster price.
const cards = [
 ["Aggron","Aggron Lv.49 [Heap Up | Hard Metal]",83478,"Aggron","1/123"],
 ["Alakazam","Alakazam Lv.47 [Power Cancel | Psychic Guard]",83501,"Alakazam","2/123"],
 ["Ambipom","Ambipom Lv.36 [Tail Influence | Charity Tail]",83526,"Ambipom","3/123"],
 ["Azelf","Azelf Lv.50 [Downer Material | Mind Pulse]",83674,"Azelf","4/123"],
 ["Blissey","Blissey Lv.44 [Kind Egg | Happy Chance]",83921,"Blissey","5/123"],
 ["Bronzong","Bronzong Lv.40 [Miracle Oracle | Shady Stamp]",83992,"Bronzong","6/123"],
 ["Celebi","Celebi Lv.39 [Sprouting | Leaf Tornado]",84146,"Celebi","7/123"],
 ["Feraligatr","Feraligatr Lv.53 [Energy Cyclone | Breaking Tail]",85418,"Feraligatr","8/123"],
 ["Garchomp","Garchomp Lv.66 [Rainbow Scale | Dragon Fang]",85621,"Garchomp","9/123"],
 ["Honchkrow","Honchkrow Lv.42 [Dark Genes | Dark Wing Flaps]",86159,"Honchkrow","10/123"],
 ["Lumineon","Lumineon Lv.34 [Lure Ring | Reverse Stream]",86921,"Lumineon","11/123"],
 ["Magmortar","Magmortar Lv.48 [Smoke Bomb | Flare Drum]",87055,"Magmortar","12/123"],
 ["Meganium","Meganium Lv.48 [Ultra Powder | Fire Counterattack]",87292,"Meganium","13/123"],
 ["Mesprit","Mesprit Lv.50 [Upper Material | Teleportation Burst]",87331,"Mesprit","14/123"],
 ["Raichu","Raichu Lv.40 [Electromagnetic Induction | Explosive Thunder]",88510,"Raichu","15/123"],
 ["Typhlosion","Typhlosion Lv.46 [Firestarter | Evaporating Heat]",90105,"Typhlosion","16/123"],
 ["Tyranitar","Tyranitar Lv.57 [Payback | Ground Burn]",90119,"Tyranitar","17/123"],
 ["Uxie","Uxie Lv.50 [Memory Out | Mind Off]",90259,"Uxie","18/123"],
 ["Abomasnow","Abomasnow Lv.40 [Glacier Snow | Heavy Blizzard]",83440,"Abomasnow","19/123"],
 ["Ariados","Ariados Lv.32 [Sticky | Offensive Needle]",83617,"Ariados","20/123"],
 ["Bastiodon","Bastiodon Lv.51 [Protective Wall | Anger Revenge]",93321,"Bastiodon","21/123"],
 ["Chimecho","Chimecho Lv.21 [Call In | Strange Bell]",84295,"Chimecho","22/123"],
 ["Crobat","Crobat Lv.45 [Evolutionary Toxic | Strike and Fade]",84487,"Crobat","23/123"],
 ["Exeggutor","Exeggutor Lv.46 [String Bomb | Nutritional Support]",85360,"Exeggutor","24/123"],
 ["Glalie","Glalie Lv.43 [Craggy Face | Intimidation Pebble]",85755,"Glalie","25/123"],
 ["Gyarados","Gyarados Lv.49 [Dragon DNA | Enrage]",85993,"Gyarados","26/123"],
 ["Kricketune","Kricketune Lv.38 [Sore Performance | Concerto]",86532,"Kricketune","27/123"],
 ["Manectric","Manectric Lv.38 [Lightning Twister | Chain Lightning]",87160,"Manectric","28/123"],
 ["Mantine","Mantine Lv.25 [Jumbo Fin | Giant Wave]",87183,"Mantine","29/123"],
 ["Mr. Mime","Mr. Mime Lv.33 [Airy Wall | Trick Play]",87592,"Mr. Mime","30/123"],
 ["Nidoqueen","Nidoqueen Lv.50 [Mother Feromone | Give Aid]",87708,"Nidoqueen","31/123"],
 ["Ninetales","Ninetales Lv.37 [Color Shift | Fire Blast]",87772,"Ninetales","32/123"],
 ["Rampardos","Rampardos Lv.48 [Assurance | Hasty Headbutt]",88569,"Rampardos","33/123"],
 ["Slaking","Slaking Lv.56 [Energetic Impulse | Lazy Blow]",89291,"Slaking","34/123"],
 ["Sudowoodo","Sudowoodo Lv.22 [Sidestep | Persuade]",89594,"Sudowoodo","35/123"],
 ["Toxicroak","Toxicroak Lv.39 [Poison Sacs | Knuckle Claws]",90007,"Toxicroak","36/123"],
 ["Unown I","Unown [I] Lv.16 [ITEM | Hidden Power]",90214,"Unown [I]","37/123"],
 ["Ursaring","Ursaring Lv.38 [Bad Temper | Defensive Claw]",90253,"Ursaring","38/123"],
 ["Walrein","Walrein Lv.51 [Freeze-up | Ice Bind]",90467,"Walrein","39/123"],
 ["Whiscash","Whiscash Lv.41 [Fury | Magnitude]",90577,"Whiscash","40/123"],
 ["Bayleef","Bayleef Lv.28 [Evolution Impulse | Leaf Boomerang]",83747,"Bayleef","41/123"],
 ["Chingling","Chingling Lv.6 [Baby Evolution | Inviting Bell]",84313,"Chingling","42/123"],
 ["Cranidos","Cranidos Lv.24 [Headbutt | Steamroll]",84458,"Cranidos","43/123"],
 ["Croconaw","Croconaw Lv.27 [Evolutionary Vitality | Hover Over]",84499,"Croconaw","44/123"],
 ["Dewgong","Dewgong Lv.36 [Cold Fat | Collapse]",84790,"Dewgong","45/123"],
 ["Dodrio","Dodrio Lv.34 [Fury Attack | Triple Pick]",84852,"Dodrio","46/123"],
 ["Dunsparce","Dunsparce Lv.21 [Snake Hook | Bite and Run]",85010,"Dunsparce","47/123"],
 ["Gabite","Gabite Lv.32 [Gather Up | Marvelous Shine]",85597,"Gabite","48/123"],
 ["Girafarig","Girafarig Lv.27 [Crane Neck | Psybeam]",85731,"Girafarig","49/123"],
 ["Golbat","Golbat Lv.22 [Pulse Search]",85796,"Golbat","50/123"],
 ["Graveler","Graveler Lv.34 [Rock Cannon | Rock Slide]",85892,"Graveler","51/123"],
 ["Happiny","Happiny Lv.8 [Baby Evolution | Lively]",86006,"Happiny","52/123"],
 ["Lairon","Lairon Lv.32 [Mend | Confront]",86580,"Lairon","53/123"],
 ["Magmar","Magmar Lv.30 [Flare | Flamethrower]",87047,"Magmar","54/123"],
 ["Masquerain","Masquerain Lv.32 [Centrifugal Force | Swirling Ripple]",87248,"Masquerain","55/123"],
 ["Nidorina","Nidorina Lv.25 [Rescue | Scratch]",87736,"Nidorina","56/123"],
 ["Octillery","Octillery Lv.32 [Crash Bomber | Aqua Liner]",87832,"Octillery","57/123"],
 ["Parasect","Parasect Lv.36 [Wild Spores | Extend Fungus]",87958,"Parasect","58/123"],
 ["Pupitar","Pupitar Lv.31 [Pressurized Gas | Rocket Tackle]",88451,"Pupitar","59/123"],
 ["Quilava","Quilava Lv.25 [Fireworks]",88485,"Quilava","60/123"],
 ["Sandslash","Sandslash Lv.37 [Spike Armor | Poison Spike]",88932,"Sandslash","61/123"],
 ["Sealeo","Sealeo Lv.27 [Ice Rider]",89032,"Sealeo","62/123"],
 ["Shieldon","Shieldon Lv.26 [Hard Face | Shield Attack]",89149,"Shieldon","63/123"],
 ["Tropius","Tropius Lv.28 [Bonus Leaf | Whirlwind]",90059,"Tropius","64/123"],
 ["Unown E","Unown [E] Lv.18 [EQUIP | Hidden Power]",90206,"Unown [E]","65/123"],
 ["Unown M","Unown [M] Lv.15 [MAGNET | Hidden Power]",90222,"Unown [M]","66/123"],
 ["Unown T","Unown [T] Lv.14 [THROW | Hidden Power]",90235,"Unown [T]","67/123"],
 ["Vigoroth","Vigoroth Lv.24 [Wake-up Punch | Fury Swipes]",90370,"Vigoroth","68/123"],
 ["Abra","Abra Lv.8 [Play Search | Ultra Evolution]",83448,"Abra","69/123"],
 ["Aipom","Aipom Lv.17 [Tail Whap | Throw Off]",83489,"Aipom","70/123"],
 ["Aron","Aron Lv.15 [Steel Tackle]",83636,"Aron","71/123"],
 ["Barboach","Barboach Lv.12 [Mud Spit]",83729,"Barboach","72/123"],
 ["Bidoof","Bidoof Lv.11 [Wacan Berry | Tackle]",83825,"Bidoof","73/123"],
 ["Bronzor","Bronzor Lv.8 [Dull Light]",84001,"Bronzor","74/123"],
 ["Buizel","Buizel Lv.12 [Chesto Berry | Quick Attack]",84016,"Buizel","75/123"],
 ["Chansey","Chansey Lv.31 [Scrunch | Double-edge]",84175,"Chansey","76/123"],
 ["Chikorita","Chikorita Lv.10 [Sleep Scent | Jump On]",84278,"Chikorita","77/123"],
 ["Croagunk","Croagunk Lv.17 [Ghastly Sound | Finger Poke]",84473,"Croagunk","78/123"],
 ["Cyndaquil","Cyndaquil Lv.12 [Tackle | Live Coal]",84551,"Cyndaquil","79/123"],
 ["Doduo","Doduo Lv.18 [Double Stab | Accelerating Stab]",84863,"Doduo","80/123"],
 ["Electrike","Electrike Lv.16 [Electromagnetic Jam]",85139,"Electrike","81/123"],
 ["Exeggcute","Exeggcute Lv.12 [Direct-hit Bomb]",85347,"Exeggcute","82/123"],
 ["Finneon","Finneon Lv.12 [Elegant Swim | Tackle]",85449,"Finneon","83/123"],
 ["Geodude","Geodude Lv.12 [Stone Throw]",85690,"Geodude","84/123"],
 ["Gible","Gible Lv.9 [Push Down]",85698,"Gible","85/123"],
 ["Kricketot","Kricketot Lv.9 [Call for Family | Sling]",86527,"Kricketot","86/123"],
 ["Larvitar","Larvitar Lv.18 [Mountain Bite | Hammer In]",86642,"Larvitar","87/123"],
 ["Magby","Magby Lv.5 [Baby Evolution | Scorch]",87005,"Magby","88/123"],
 ["Magikarp","Magikarp Lv.13 [Flail | Dragon Rage]",87029,"Magikarp","89/123"],
 ["Murkrow","Murkrow Lv.20 [Swarm | Hide Crowd]",87652,"Murkrow","90/123"],
 ["Nidoran♀","Nidoran [F] Lv.12 [Call for Family | Poison Sting]",87718,"Nidoran F","91/123"],
 ["Paras","Paras Lv.16 [Scratch | Mushroom Tackle]",87951,"Paras","92/123"],
 ["Pichu","Pichu Lv.6 [Baby Evolution | Chupi]",88018,"Pichu","93/123"],
 ["Pikachu","Pikachu Lv.15 [Electro Recycle | BikaBika]",88086,"Pikachu","94/123"],
 ["Remoraid","Remoraid Lv.15 [Sharpshooting | Numbing Water]",88697,"Remoraid","95/123"],
 ["Sandshrew","Sandshrew Lv.16 [Sand Attack | Ram]",88924,"Sandshrew","96/123"],
 ["Seel","Seel Lv.18 [Freezing Headbutt]",89053,"Seel","97/123"],
 ["Shinx","Shinx Lv.9 [Rawst Berry | Plasma]",89173,"Shinx","98/123"],
 ["Slakoth","Slakoth Lv.7 [Drowsy]",89298,"Slakoth","99/123"],
 ["Snorunt","Snorunt Lv.14 [Collect | Snowball]",89402,"Snorunt","100/123"],
 ["Snover","Snover Lv.20 [Curiosity | Snowball Fight]",89405,"Snover","101/123"],
 ["Spheal","Spheal Lv.17 [Rollout | Willpower]",89448,"Spheal","102/123"],
 ["Spinarak","Spinarak Lv.18 [Impound | Double Scratch]",89457,"Spinarak","103/123"],
 ["Surskit","Surskit Lv.14 [Sleep Inducer]",89650,"Surskit","104/123"],
 ["Teddiursa","Teddiursa Lv.20 [Rest | Sweet Palm]",89858,"Teddiursa","105/123"],
 ["Totodile","Totodile Lv.15 [Bite | Shining Fang]",89998,"Totodile","106/123"],
 ["Vulpix","Vulpix Lv.16 [Fire Soul]",90441,"Vulpix","107/123"],
 ["Zubat","Zubat Lv.8 [Supersonic | Bite]",90774,"Zubat","108/123"],
 ["Bebe's Search","Bebe's Search",83761,"Bebe's Search","109/123"],
 ["Dusk Ball","Dusk Ball",85033,"Dusk Ball","110/123"],
 ["Fossil Excavator","Fossil Excavator",85556,"Fossil Excavator","111/123"],
 ["Lake Boundary","Lake Boundary",86586,"Lake Boundary","112/123"],
 ["Night Maintenance","Night Maintenance",87750,"Night Maintenance","113/123"],
 ["Quick Ball","Quick Ball",88477,"Quick Ball","114/123"],
 ["Team Galactic's Wager","Team Galactic's Wager",89811,"Team Galactic's Wager","115/123"],
 ["Armor Fossil","Armor Fossil [Armor Stone]",83625,"Armor Fossil","116/123"],
 ["Skull Fossil","Skull Fossil [Skull Stone]",89277,"Skull Fossil","117/123"],
 ["Multi Energy","Multi Energy",87634,"Multi Energy","118/123"],
 ["Darkness Energy","Darkness Energy [Special]",84689,"Darkness Energy","119/123"],
 ["Metal Energy","Metal Energy [Special]",87362,"Metal Energy","120/123"],
 ["Electivire","Electivire LV.X [Shocking Tail | Pulse Barrier]",85127,"Electivire LV.X","121/123"],
 ["Lucario","Lucario LV.X [Stance | Close Combat]",86889,"Lucario LV.X","122/123"],
 ["Magmortar","Magmortar LV.X [Torrid Wave | Flame Buster]",87063,"Magmortar Lv.X","123/123"],
 ["Time-Space Distortion","Time-Space Distortion",89920,"Time-Space Distortion","124/123"],
];
const extras={"21":[83734,"Bastiodon - 21/123 (DP Mysterious Treasures)","021/123"],"33":[218608,"Rampardos - 33/123 (Cosmos Holo)","033/123"]};
const via='verified Mysterious Treasures printing via TCGCSV';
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
 // Alakazam's remarkably low Trend was contradicted by all three sales averages.
 const extremeAlakazam=id===277631&&suffix===''&&[t,w,m,d].every(positive)&&t*4<Math.min(w,m,d)&&Math.max(w,m,d)<=4*Math.min(w,m,d);
 const field=!extremeAlakazam&&!thinSpike&&!trendProblem(t,w,m,l)?'trend':usableWeekly(w,m,d,l)?'avg7':rollingAverageFallbackField(get);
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
const namesMatch=(v,name,n)=>v===name || (n>=121&&n<=123&&v===name+' LV.X') ||
 ([37,65,66,67].includes(n)&&String(v).replace(/[\[\]]/g,'')===name) || (n===91&&v==='Nidoran ♀');
export function applyMysteriousTreasuresPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={mysteriousTreasuresBasePrices:0,mysteriousTreasuresReverses:0,mysteriousTreasuresExtras:0};
 for(const [index,[name,cmTitle,tcgId,tcgTitle,number]] of cards.entries()){
  const n=index+1,id='dp2-'+n,card=snapshot.cards[id],old=previous?.cards?.[id];
  const exact=c=>c?.setId==='dp2'&&namesMatch(c.name,name,n)&&String(c.number)===String(n);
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
  const baseFinish=n<=18||n>=121?'holo':'normal', base=printing(baseFinish), cmId=277629+n;
  const quote=resolve(base,cmId,1556,cmTitle,'',1368,tcgId,tcgTitle,number,baseFinish==='holo'?'Holofoil':'Normal');
  if(add(base,quote))stats.mysteriousTreasuresBasePrices++;
  if(n<=120){
   const reverse=printing('reverse');
   if(add(reverse,resolve(reverse,cmId,1556,cmTitle,'-holo',1368,tcgId,tcgTitle,number,'Reverse Holofoil')))stats.mysteriousTreasuresReverses++;
  }

  const extra=extras[n];
  if(extra){
   const [product,title,printed]=extra;
   const variant=printing('holo','cosmos');
   const value=resolve(variant,0,0,'','',1840,product,title,printed,'Holofoil');
   if(add(variant,value))stats.mysteriousTreasuresExtras++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:253,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
