import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';


// Numbered English booster printings: #1–88 have Mirror Foil Reverses;
// #89–97 and secret #98–100 are Holo only.
// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/dragon_checklist.pdf
// Early event promos are not in the UK checklist without UK release evidence.
// e-Reader serial-code variations do not have distinct marketplace price fields.
const cards = [
 ["Absol","Absol [Bad News | Prize Count]",83449,"Absol","1/97"],
 ["Altaria","Altaria [Dragon Dance | Dragon Song]",83513,"Altaria","2/97"],
 ["Crawdaunt","Crawdaunt [Power Pinchers | Guillotine]",84461,"Crawdaunt - 3/97","3/97"],
 ["Flygon","Flygon [Energy Shower | Rainbow Burn]",85521,"Flygon - 4/97","4/97"],
 ["Golem","Golem [Rock Vengeance | Rock Slide]",85826,"Golem","5/97"],
 ["Grumpig","Grumpig [Psychic Boom | Mind Trip]",85964,"Grumpig","6/97"],
 ["Minun","Minun [Chain of Events | Cheer On | Special Circuit]",87481,"Minun","7/97"],
 ["Plusle","Plusle [Chain of Events | Cheer On | Extra Circuit]",88161,"Plusle","8/97"],
 ["Roselia","Roselia [Thick Skin | Speed Growth | Sleep Powder]",88817,"Roselia","9/97"],
 ["Salamence","Salamence [Dragon Wind | Agility | Dragon Claw]",88895,"Salamence - 10/97","10/97"],
 ["Shedinja","Shedinja [Wonder Guard | Damage Curse]",89117,"Shedinja","11/97"],
 ["Torkoal","Torkoal [Power Generation | Scorching Smoke]",89966,"Torkoal","12/97"],
 ["Crawdaunt","Crawdaunt [Poison Claws | Rend]",84462,"Crawdaunt - 13/97","13/97"],
 ["Dragonair","Dragonair [Dazzle Blast | Healing Wave]",84899,"Dragonair - 14/97","14/97"],
 ["Flygon","Flygon [Sand Guard | Air Slash]",85522,"Flygon - 15/97","15/97"],
 ["Girafarig","Girafarig [Synchronized Search | Breaking Impact]",85729,"Girafarig","16/97"],
 ["Magneton","Magneton [Magnetic Field | Magnetic Force]",87100,"Magneton - 17/97","17/97"],
 ["Ninjask","Ninjask [Loose Shell | Quick Touch]",87783,"Ninjask - 18/97","18/97"],
 ["Salamence","Salamence [Intimidating Fang | Dragon Flame]",88896,"Salamence - 19/97","19/97"],
 ["Shelgon","Shelgon [Scrunch | Rolling Attack]",89122,"Shelgon - 20/97","20/97"],
 ["Skarmory","Skarmory [Pick On | Power Count]",89237,"Skarmory","21/97"],
 ["Vibrava","Vibrava [Quick Charge | Dragon Spark]",90332,"Vibrava - 22/97","22/97"],
 ["Bagon","Bagon [Paralyzing Gaze | Combustion]",83691,"Bagon - 23/97","23/97"],
 ["Camerupt","Camerupt [Super Singe | Ram]",84088,"Camerupt","24/97"],
 ["Combusken","Combusken [Quick Attack | Combustion]",84402,"Combusken","25/97"],
 ["Dratini","Dratini [Dragon Dew | Tail Slap]",84932,"Dratini","26/97"],
 ["Flaaffy","Flaaffy [Energy Recall | Lightning Ball]",85476,"Flaaffy","27/97"],
 ["Forretress","Forretress [Double Metal Ball | Backspin]",85547,"Forretress","28/97"],
 ["Graveler","Graveler [Grind | Big Explosion]",85889,"Graveler - 29/97","29/97"],
 ["Graveler","Graveler [Magnitude | Rollout]",85890,"Graveler - 30/97","30/97"],
 ["Grovyle","Grovyle [Fury Cutter]",85937,"Grovyle","31/97"],
 ["Gyarados","Gyarados [Dragon Crush | Aqua Sonic]",85990,"Gyarados","32/97"],
 ["Horsea","Horsea [Retaliate | Smokescreen]",86188,"Horsea - 33/97","33/97"],
 ["Houndoom","Houndoom [Feint Attack | Flamethrower]",86205,"Houndoom","34/97"],
 ["Magneton","Magneton [Ram | Triple Smash]",87101,"Magneton - 35/97","35/97"],
 ["Marshtomp","Marshtomp [Mud Splash]",87234,"Marshtomp","36/97"],
 ["Meditite","Meditite [Punch | Meditate]",87278,"Meditite","37/97"],
 ["Ninjask","Ninjask [Supersonic | Sonic Wing]",87784,"Ninjask - 38/97","38/97"],
 ["Seadra","Seadra [Energy Cannon | Water Arrow]",89012,"Seadra - 39/97","39/97"],
 ["Seadra","Seadra [Agility | Waterfall]",89013,"Seadra - 40/97","40/97"],
 ["Shelgon","Shelgon [Energy Guard | Rollout]",89123,"Shelgon - 41/97","41/97"],
 ["Shelgon","Shelgon [Granite Head | Flare]",89124,"Shelgon - 42/97","42/97"],
 ["Shuppet","Shuppet [Hypnosis | Night Attack]",89195,"Shuppet","43/97"],
 ["Snorunt","Snorunt [Powder Snow]",89398,"Snorunt","44/97"],
 ["Swellow","Swellow [Clutch | Quick Dive]",89689,"Swellow","45/97"],
 ["Vibrava","Vibrava [Levitate | Razor Wing]",90333,"Vibrava - 46/97","46/97"],
 ["Vibrava","Vibrava [Dive | Quick Turn]",90334,"Vibrava - 47/97","47/97"],
 ["Whiscash","Whiscash [Submerge | Surf | Magnitude]",90574,"Whiscash","48/97"],
 ["Bagon","Bagon [Headbutt | Flare]",83692,"Bagon - 49/97","49/97"],
 ["Bagon","Bagon [Risky Kick | Dragon Eye]",83693,"Bagon - 50/97","50/97"],
 ["Barboach","Barboach [Splash | Mud Slap]",83726,"Barboach","51/97"],
 ["Corphish","Corphish [Poison Claws | Bubble]",84429,"Corphish - 52/97","52/97"],
 ["Corphish","Corphish [Irongrip | Slash]",84430,"Corphish - 53/97","53/97"],
 ["Corphish","Corphish [Beat | Toxic Grip]",84431,"Corphish - 54/97","54/97"],
 ["Geodude","Geodude [Light Punch | Pebble Throw]",85687,"Geodude - 55/97","55/97"],
 ["Geodude","Geodude [Steady Punch]",85688,"Geodude - 56/97","56/97"],
 ["Grimer","Grimer [Pound | Poison Spurt]",85908,"Grimer","57/97"],
 ["Horsea","Horsea [Paralyzing Gaze | Wave Splash]",86189,"Horsea - 58/97","58/97"],
 ["Houndour","Houndour [Roar | Bite]",86224,"Houndour","59/97"],
 ["Magikarp","Magikarp [Call for Family | Tackle]",87025,"Magikarp","60/97"],
 ["Magnemite","Magnemite [Rollout | Hook]",87072,"Magnemite - 61/97","61/97"],
 ["Magnemite","Magnemite [Random Spark]",87073,"Magnemite - 62/97","62/97"],
 ["Magnemite","Magnemite [Thundershock]",87074,"Magnemite - 63/97","63/97"],
 ["Mareep","Mareep [Jolt]",87197,"Mareep","64/97"],
 ["Mudkip","Mudkip [Water Gun]",87607,"Mudkip","65/97"],
 ["Nincada","Nincada [Poison Breath]",87756,"Nincada - 66/97","66/97"],
 ["Nincada","Nincada [Bite | Double Scratch]",87757,"Nincada - 67/97","67/97"],
 ["Nincada","Nincada [Leech Life]",87758,"Nincada - 68/97","68/97"],
 ["Numel","Numel [Firebreathing | Tackle]",87806,"Numel - 69/97","69/97"],
 ["Numel","Numel [Rollout | Kindle]",87807,"Numel","70/97"],
 ["Pineco","Pineco [Exoskeleton | Tackle]",88126,"Pineco","71/97"],
 ["Slugma","Slugma [Ram | Luring Flame]",89340,"Slugma","72/97"],
 ["Spoink","Spoink [Bounce | DR]",89470,"Spoink - 73/97","73/97"],
 ["Spoink","Spoink [Hop | Psybeam]",89471,"Spoink - 74/97","74/97"],
 ["Swablu","Swablu [Lullaby | Stifling Fluff]",89653,"Swablu","75/97"],
 ["Taillow","Taillow [Whirlwind]",89731,"Taillow","76/97"],
 ["Torchic","Torchic [Firebreathing]",89951,"Torchic","77/97"],
 ["Trapinch","Trapinch [Dig | DR]",90019,"Trapinch - 78/97","78/97"],
 ["Trapinch","Trapinch [Bind | Rock Smash]",90020,"Trapinch - 79/97","79/97"],
 ["Treecko","Treecko [Quick Attack | DR]",90034,"Treecko","80/97"],
 ["Wurmple","Wurmple [Call for Friends | String Shot]",90648,"Wurmple","81/97"],
 ["Balloon Berry","Balloon Berry",83708,"Balloon Berry","82/97"],
 ["Buffer Piece","Buffer Piece",84012,"Buffer Piece","83/97"],
 ["Energy Recycle System","Energy Recycle System",85216,"Energy Recycle System","84/97"],
 ["High Pressure System","High Pressure System",86076,"High Pressure System","85/97"],
 ["Low Pressure System","Low Pressure System",86846,"Low Pressure System","86/97"],
 ["Mr. Briney's Compassion","Mr. Briney's Compassion",87585,"Mr. Briney's Compassion","87/97"],
 ["TV Reporter","TV Reporter",90083,"TV Reporter","88/97"],
 ["Ampharos ex","Ampharos ex [Conductivity | Gigavolt]",83550,"Ampharos ex","89/97"],
 ["Dragonite ex","Dragonite ex [Call for Power | Dragon Wave | Giant Tail]",84918,"Dragonite ex","90/97"],
 ["Golem ex","Golem ex [Magnitude | Double-edge]",85831,"Golem ex","91/97"],
 ["Kingdra ex","Kingdra ex [Genetic Memory | Hydrocannon]",86451,"Kingdra ex","92/97"],
 ["Latias ex","Latias ex [Hypnoblast | Mist Ball]",86659,"Latias ex","93/97"],
 ["Latios ex","Latios ex [Energy Stream | Luster Purge]",86673,"Latios ex","94/97"],
 ["Magcargo ex","Magcargo ex [Melting Mountain | Lava Flow]",87019,"Magcargo ex","95/97"],
 ["Muk ex","Muk ex [Toxic Gas | Poison Breath | Slimy Water]",87628,"Muk ex","96/97"],
 ["Rayquaza ex","Rayquaza ex [Spiral Growth | Dragon Burst]",88642,"Rayquaza ex","97/97"],
 ["Charmander","Charmander [Flare | Rage]",84208,"Charmander","98/97"],
 ["Charmeleon","Charmeleon [Smokescreen | Fireworks]",84225,"Charmeleon","99/97"],
 ["Charizard","Charizard [Collect Fire | Flame Pillar]",84187,"Charizard","100/97"],
];
const via='verified EX Dragon printing via TCGCSV';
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
export function applyExDragonPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={exDragonBasePrices:0,exDragonMirrorReverses:0};
 for(const [index,[name,cmTitle,tcgId,tcgTitle,number]] of cards.entries()){
  const n=index+1,id='ex3-'+n,card=snapshot.cards[id],old=previous?.cards?.[id];
  const exact=c=>c?.setId==='ex3'&&c.name===name&&String(c.number)===String(n);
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
  const baseFinish=n<=12||n>=89?'holo':'normal', base=printing(baseFinish), cmId=275877+n;
  const quote=resolve(base,cmId,1541,cmTitle,'',1376,tcgId,tcgTitle,number,baseFinish==='holo'?'Holofoil':'Normal');
  if(add(base,quote))stats.exDragonBasePrices++;
  if(n<=88){
   const reverse=printing('reverse');
   if(add(reverse,resolve(reverse,cmId,1541,cmTitle,'-holo',1376,tcgId,tcgTitle,number,'Reverse Holofoil')))stats.exDragonMirrorReverses++;
  }

  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:253,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
