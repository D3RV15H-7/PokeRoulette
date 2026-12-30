import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// Pokémon checklist / English collection: base #1–102; Energy Foil #1–92.
// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/hiddenlegends_checklist.pdf
const cards = [
 ["Banette","Banette [Shadow Steal | Darkness Chant]",83719,"Banette","1/101"],
 ["Claydol","Claydol [Primal Pull | Muddy Eye]",84332,"Claydol - 2/101","2/101"],
 ["Crobat","Crobat [Flutter Trick | Triple Poison]",84486,"Crobat","3/101"],
 ["Dark Celebi","Dark Celebi [Dark Provide | Leaf Poison]",84571,"Dark Celebi","4/101"],
 ["Electrode","Electrode [Swift | Mass Destruction]",85153,"Electrode","5/101"],
 ["Exploud","Exploud [Breaking Sound | Bass Control | Thunderous Roar | Hyper Voice]",85370,"Exploud","6/101"],
 ["Heracross","Heracross [Extra Draw | Sonicboom]",86062,"Heracross","7/101"],
 ["Jirachi","Jirachi [Make a Wish | Iron Bend]",86325,"Jirachi","8/101"],
 ["Machamp","Machamp [Overzealous | Brick Smash | Cross Chop]",86971,"Machamp","9/101"],
 ["Medicham","Medicham [Meditate | Chakra Points]",87271,"Medicham - 10/101","10/101"],
 ["Metagross","Metagross [Metal Juncture | Squared Attack]",87335,"Metagross","11/101"],
 ["Milotic","Milotic [Healing Shower | Wave Splash | Distorted Wave]",87452,"Milotic","12/101"],
 ["Pinsir","Pinsir [Crust | Sonicboom]",88135,"Pinsir","13/101"],
 ["Shiftry","Shiftry [Push Aside | Supernatural Power]",89154,"Shiftry","14/101"],
 ["Walrein","Walrein [Crush Draw | Sheer Cold]",90466,"Walrein","15/101"],
 ["Bellossom","Bellossom [Heal Dance | Miracle Powder | Solarbeam]",83798,"Bellossom","16/101"],
 ["Chimecho","Chimecho [Chime | Psychic Boom]",84292,"Chimecho","17/101"],
 ["Gorebyss","Gorebyss [Stun Needle | Mystic Water]",85842,"Gorebyss","18/101"],
 ["Huntail","Huntail [Bite | Dark Splash]",86236,"Huntail","19/101"],
 ["Masquerain","Masquerain [Whirlwind | Silver Wind]",87244,"Masquerain","20/101"],
 ["Metang","Metang [Metal Load | Metal Claw]",87371,"Metang - 21/101","21/101"],
 ["Ninetales","Ninetales [Safeguard | Quick Attack | Will-o'-the-wisp]",87769,"Ninetales","22/101"],
 ["Rain Castform","Rain Castform [Temperamental Weather | Scattered Shower | Rainy Day Blues]",88543,"Rain Castform","23/101"],
 ["Relicanth","Relicanth [Deep Sleep | Yawn]",88684,"Relicanth","24/101"],
 ["Snow-cloud Castform","Snow-cloud Castform [Temperamental Weather | Flurries | White Snow]",89408,"Snow-cloud Castform","25/101"],
 ["Sunny Castform","Sunny Castform [Temperamental Weather | Sunshine | Sunburn]",89623,"Sunny Castform","26/101"],
 ["Tropius","Tropius [Fruition | Gust]",90057,"Tropius","27/101"],
 ["Beldum","Beldum [Levitate | Tackle]",83781,"Beldum - 28/101","28/101"],
 ["Beldum","Beldum [Magnetic Call | Metal Charge]",83782,"Beldum - 29/101","29/101"],
 ["Castform","Castform [Temperamental Weather | Forecast | Extra Ball]",84126,"Castform","30/101"],
 ["Claydol","Claydol [Hyper Beam | Ram]",84333,"Claydol - 31/101","31/101"],
 ["Corsola","Corsola [Coral Glow | Surf]",84439,"Corsola","32/101"],
 ["Dodrio","Dodrio [Fast Feet | Retaliate | Slashing Strike]",84849,"Dodrio","33/101"],
 ["Glalie","Glalie [Ice Wall | Heavy Blizzard]",85752,"Glalie","34/101"],
 ["Gloom","Gloom [Cling | Double Razor Leaf]",85782,"Gloom","35/101"],
 ["Golbat","Golbat [Supersonic | Sharp Fang]",85793,"Golbat","36/101"],
 ["Igglybuff","Igglybuff [Baby Evolution | Set Song]",86260,"Igglybuff","37/101"],
 ["Lanturn","Lanturn [Energy Grounding | Lightning Strike]",86604,"Lanturn","38/101"],
 ["Loudred","Loudred [Cracking Voice | Light Punch]",86840,"Loudred","39/101"],
 ["Luvdisc","Luvdisc [Loving Draw | Sweet Temptation]",86932,"Luvdisc","40/101"],
 ["Machoke","Machoke [Strikes Back | Low Kick]",86978,"Machoke","41/101"],
 ["Medicham","Medicham [Steady Punch | Power Heal]",87272,"Medicham - 42/101","42/101"],
 ["Metang","Metang [Psyshock | Metal Ball]",87372,"Metang - 43/101","43/101"],
 ["Metang","Metang [Levitate | Tackle]",87373,"Metang - 44/101","44/101"],
 ["Nuzleaf","Nuzleaf [Upper Hand | Feint Attack]",87820,"Nuzleaf","45/101"],
 ["Rhydon","Rhydon [Power Diffusion | Horn Drill | Hyper Tail]",88732,"Rhydon","46/101"],
 ["Sealeo","Sealeo [Super Icy Wind | Skull Bash]",89029,"Sealeo","47/101"],
 ["Spinda","Spinda [The Hula-la | Flail]",89459,"Spinda","48/101"],
 ["Starmie","Starmie [Water Arrow | Rainbow Star]",89532,"Starmie","49/101"],
 ["Swalot","Swalot [Amnesia | Swallow Up]",89670,"Swalot","50/101"],
 ["Tentacruel","Tentacruel [Long Tentacle | Toxic]",89875,"Tentacruel","51/101"],
 ["Baltoy","Baltoy [Psyshock]",83710,"Baltoy - 52/101","52/101"],
 ["Baltoy","Baltoy [Headbutt | Mud Slap]",83711,"Baltoy - 53/101","53/101"],
 ["Beldum","Beldum [Call for Family | Metal Ball]",83783,"Beldum - 54/101","54/101"],
 ["Chikorita","Chikorita [Poisonpowder]",84276,"Chikorita","55/101"],
 ["Chinchou","Chinchou [Pound | Spark]",84303,"Chinchou - 56/101","56/101"],
 ["Chinchou","Chinchou [Random Spark | Lightning Ball]",84304,"Chinchou - 57/101","57/101"],
 ["Clamperl","Clamperl [Exoskeleton | Bubble]",84323,"Clamperl","58/101"],
 ["Cyndaquil","Cyndaquil [Swift | Rage]",84549,"Cyndaquil","59/101"],
 ["Doduo","Doduo [Drill Peck]",84860,"Doduo","60/101"],
 ["Feebas","Feebas [Tackle | Ascension]",85401,"Feebas","61/101"],
 ["Gulpin","Gulpin [Yawn | Spit Poison]",85974,"Gulpin","62/101"],
 ["Jigglypuff","Jigglypuff [Rollout | Sleepy Song]",86315,"Jigglypuff","63/101"],
 ["Machop","Machop [Knuckle Punch | Karate Chop]",86992,"Machop","64/101"],
 ["Meditite","Meditite [Double Chop | Calm Mind]",87279,"Meditite - 65/101","65/101"],
 ["Meditite","Meditite [Jab | Steady Punch]",87280,"Meditite - 66/101","66/101"],
 ["Minun","Minun [Minus Energy | Thundershock]",87482,"Minun","67/101"],
 ["Oddish","Oddish [Poisonpowder | Razor Leaf]",87841,"Oddish","68/101"],
 ["Plusle","Plusle [Plus Energy | Dazzle Blast]",88162,"Plusle","69/101"],
 ["Rhyhorn","Rhyhorn [Double Stab | Take Down]",88740,"Rhyhorn","70/101"],
 ["Seedot","Seedot [Growth Spurt | Trip Over]",89038,"Seedot","71/101"],
 ["Shuppet","Shuppet [Shadow Crush]",89196,"Shuppet","72/101"],
 ["Snorunt","Snorunt [Ice Breath | Tackle]",89399,"Snorunt","73/101"],
 ["Spheal","Spheal [Freezing Breath]",89445,"Spheal","74/101"],
 ["Staryu","Staryu [Core Guard | Pound]",89546,"Staryu","75/101"],
 ["Surskit","Surskit [Splash About]",89646,"Surskit","76/101"],
 ["Tentacool","Tentacool [Freefloating | Wrap]",89866,"Tentacool","77/101"],
 ["Togepi","Togepi [Sleepy Song]",89932,"Togepi","78/101"],
 ["Totodile","Totodile [Flail | Bite]",89996,"Totodile","79/101"],
 ["Voltorb","Voltorb [Recharge | Rolling Attack]",90413,"Voltorb","80/101"],
 ["Vulpix","Vulpix [Scratch | Ascension]",90437,"Vulpix","81/101"],
 ["Whismur","Whismur [Wail]",90580,"Whismur","82/101"],
 ["Zubat","Zubat [Quick Turn | Surprise]",90770,"Zubat","83/101"],
 ["Ancient Technical Machine [Ice]","Ancient Technical Machine [Ice]",83553,"Ancient Technical Machine [Ice]","84/101"],
 ["Ancient Technical Machine [Rock]","Ancient Technical Machine [Rock]",83554,"Ancient Technical Machine [Rock]","85/101"],
 ["Ancient Technical Machine [Steel]","Ancient Technical Machine [Steel]",83555,"Ancient Technical Machine [Steel]","86/101"],
 ["Ancient Tomb","Ancient Tomb",83556,"Ancient Tomb","87/101"],
 ["Desert Ruins","Desert Ruins",84781,"Desert Ruins","88/101"],
 ["Island Cave","Island Cave",86290,"Island Cave","89/101"],
 ["Life Herb","Life Herb",86730,"Life Herb","90/101"],
 ["Magnetic Storm","Magnetic Storm",87088,"Magnetic Storm","91/101"],
 ["Steven's Advice","Steven's Advice",89569,"Steven's Advice","92/101"],
 ["Groudon ex","Groudon ex [Mark of Antiquity | Rock Tumble | Crushing Mantle]",85929,"Groudon ex","93/101"],
 ["Kyogre ex","Kyogre ex [Mark of Antiquity | Water Arrow | Super Tidal Wave]",86556,"Kyogre ex","94/101"],
 ["Metagross ex","Metagross ex [Metal Reversal | Extra Comet Punch]",87346,"Metagross ex","95/101"],
 ["Ninetales ex","Ninetales ex [Intense Glare | Fire Blast]",87782,"Ninetales ex","96/101"],
 ["Regice ex","Regice ex [Crystal Body | Freeze Lock]",88659,"Regice ex","97/101"],
 ["Regirock ex","Regirock ex [Healing Stone | Tonnage]",88674,"Regirock ex","98/101"],
 ["Registeel ex","Registeel ex [Exoskeleton | Steel Wave]",88679,"Registeel ex","99/101"],
 ["Vileplume ex","Vileplume ex [Block Dust | Special Formula]",90384,"Vileplume ex","100/101"],
 ["Wigglytuff ex","Wigglytuff ex [Sleepy Song | Do the Wave]",90603,"Wigglytuff ex","101/101"],
 ["Groudon","Groudon [Mud Shot | Earthquake]",85921,"Groudon","102/101"],
];
const PROMOS={
 9:['em-uk-national',449903,1539,251241,'Machamp - 9/101 (National Championships)', '009/101'],
 64:['em-uk-city',449913,1539,209566,'Machop - 64/101 (City Championships)', '064/101'],
};
const via='verified EX Hidden Legends printing via TCGCSV';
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
export function applyHiddenLegendsPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={hiddenLegendsBasePrices:0,hiddenLegendsEnergyReverses:0,hiddenLegendsStampedPrices:0,hiddenLegendsDeckPrices:0};
 for(const [index,[name,cmTitle,tcgId,tcgTitle,number]] of cards.entries()){
  const n=index+1,id='ex5-'+n,card=snapshot.cards[id],old=previous?.cards?.[id];
  const exact=c=>c?.setId==='ex5'&&c.name===name&&String(c.number)===String(n);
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
  const baseFinish=n<=15||n>=93?'holo':'normal', base=printing(baseFinish), cmId=276074+n;
  const quote=resolve(base,cmId,1543,cmTitle,'',1416,tcgId,tcgTitle,number,baseFinish==='holo'?'Holofoil':'Normal');
  if(add(base,quote))stats.hiddenLegendsBasePrices++;
  if(n<=92){
   const reverse=printing('reverse','energy');
   if(add(reverse,resolve(reverse,cmId,1543,cmTitle,'-holo',1416,tcgId,tcgTitle,number,'Reverse Holofoil')))stats.hiddenLegendsEnergyReverses++;
  }

  // UK Nationals and City events used the same logos as international copies.
  // State and Gym Challenge were not documented as distributed in the UK.
  const promo=PROMOS[n];
  if(promo){
   const [mark,cmProduct,group,tcgProduct,title,printed]=promo;
   const p=printing('normal','',[mark]);
   if(add(p,resolve(p,cmProduct,1543,cmTitle,'',group,tcgProduct,title,printed,'Normal')))stats.hiddenLegendsStampedPrices++;
  }
  if(n===11){
   const deck=printing('normal');
   if(add(deck,resolve(deck,0,0,'','',1840,125058,'Metagross - 11/101 (EX Hidden Legends)','011/101','Normal')))stats.hiddenLegendsDeckPrices++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:253,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
