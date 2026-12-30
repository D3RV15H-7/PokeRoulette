import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// Pokémon's checklist explicitly gives two finishes to #1–103 only.
// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/fireredleafgreen_checklist.pdf
// Match the numbered Cardmarket listing and exact TCGplayer product/bucket.
// The foil features Energy symbols, not the later EX expansion-name stamp.
const cards = [
 ["Beedrill","Beedrill [Poison Sting | Link Needle]",83769,"Beedrill","1/112"],
 ["Butterfree","Butterfree [Sooth Dust | Whirlwind | Gust]",84065,"Butterfree","2/112"],
 ["Dewgong","Dewgong [Safeguard | Cold Breath | Aurora Beam]",84789,"Dewgong","3/112"],
 ["Ditto","Ditto [Form Variation | Energy Ball]",84831,"Ditto","4/112"],
 ["Exeggutor","Exeggutor [Psychic Exchange | Big Eggsplosion]",85359,"Exeggutor","5/112"],
 ["Kangaskhan","Kangaskhan [Fetch | Headbutt | One-Two Punch]",86421,"Kangaskhan","6/112"],
 ["Marowak","Marowak [Linear Attack | Vengeance]",87226,"Marowak","7/112"],
 ["Nidoking","Nidoking [Power Gene | Earth Poison | Bound Crush]",87696,"Nidoking","8/112"],
 ["Nidoqueen","Nidoqueen [Family Bonds | Toxic | Power Lariat]",87707,"Nidoqueen","9/112"],
 ["Pidgeot","Pidgeot [Quick Search | Clutch]",88031,"Pidgeot","10/112"],
 ["Poliwrath","Poliwrath [Spiral | Split Spiral Punch | Mega Throw]",88276,"Poliwrath","11/112"],
 ["Raichu","Raichu [Recharge | Thunder Reflection]",88507,"Raichu","12/112"],
 ["Rapidash","Rapidash [Fiery Aura | Searing Flame | Rear Kick]",88581,"Rapidash","13/112"],
 ["Slowbro","Slowbro [Strange Behavior | Psyshock | FL]",89304,"Slowbro","14/112"],
 ["Snorlax","Snorlax [Rest Up | Collapse | Toss and Turn]",89388,"Snorlax","15/112"],
 ["Tauros","Tauros [Knock Over | Rampage]",89761,"Tauros","16/112"],
 ["Victreebel","Victreebel [Acid Sampler | Acid]",90362,"Victreebel","17/112"],
 ["Arcanine","Arcanine [Flare | Heat Tackle]",83582,"Arcanine","18/112"],
 ["Chansey","Chansey [Sing | Egg Surprise]",84173,"Chansey","19/112"],
 ["Cloyster","Cloyster [Exoskeleton | Double Bubble | Shell Attack]",84373,"Cloyster","20/112"],
 ["Dodrio","Dodrio [Retreat Aid | Tri Attack]",84850,"Dodrio","21/112"],
 ["Dugtrio","Dugtrio [Sonicboom | Rumble]",85000,"Dugtrio","22/112"],
 ["Farfetch'd","Farfetch'd [Hoard | Cross-Cut]",85384,"Farfetch'd","23/112"],
 ["Fearow","Fearow [Free Flight | Shot Air | Drill Peck]",85397,"Fearow","24/112"],
 ["Hypno","Hypno [Eerie Aura | Hypnotic Ray]",86252,"Hypno","25/112"],
 ["Kingler","Kingler [Salt Water | Hyper Pump]",86456,"Kingler","26/112"],
 ["Magneton","Magneton [Thundershock | Speed Shot]",87102,"Magneton","27/112"],
 ["Primeape","Primeape [Toss | Low Kick]",88362,"Primeape","28/112"],
 ["Scyther","Scyther [Leaf Ride | Fury Cutter]",88998,"Scyther","29/112"],
 ["Tangela","Tangela [Vine Tease | Wiggle]",89742,"Tangela","30/112"],
 ["Charmeleon","Charmeleon [Flare | Damage Burn]",84226,"Charmeleon","31/112"],
 ["Drowzee","Drowzee [Hypnosis | Ambush]",84973,"Drowsee","32/112"],
 ["Exeggcute","Exeggcute [Psybeam | Double Spin]",85346,"Exeggcute","33/112"],
 ["Haunter","Haunter [Head Trip | Confuse Ray]",86025,"Haunter","34/112"],
 ["Ivysaur","Ivysaur [Poison Seed | Razor Leaf]",86297,"Ivysaur","35/112"],
 ["Kakuna","Kakuna [Poison Payback | Headbutt]",86411,"Kakuna","36/112"],
 ["Lickitung","Lickitung [Lick | Tongue Whip]",86719,"Lickitung","37/112"],
 ["Mankey","Mankey [Mischief | Light Punch]",87173,"Mankey","38/112"],
 ["Metapod","Metapod [Energy Protection | Sharpen]",87389,"Metapod","39/112"],
 ["Nidorina","Nidorina [Scratch | Fast Evolution]",87735,"Nidorina","40/112"],
 ["Nidorino","Nidorino [Double Stab | Rend]",87744,"Nidorino","41/112"],
 ["Onix","Onix [Rock Throw | Tunneling]",87879,"Onix","42/112"],
 ["Parasect","Parasect [Energy Powder | Toxic Spore]",87957,"Parasect","43/112"],
 ["Persian","Persian [Thick Skin | Poison Claws | Shining Claws]",87984,"Persian","44/112"],
 ["Pidgeotto","Pidgeotto [Clutch | Cutting Wind]",88040,"Pidgeotto","45/112"],
 ["Poliwhirl","Poliwhirl [Energy Stream | Bubble]",88265,"Poliwhirl","46/112"],
 ["Porygon","Porygon [Data Retrieval | Confuse Ray]",88308,"Porygon","47/112"],
 ["Raticate","Raticate [Thick Skin | Pickup | Quick Attack]",88603,"Raticate","48/112"],
 ["Venomoth","Venomoth [Protective Dust | Sleep Poison | Razor Wind]",90301,"Venomoth","49/112"],
 ["Wartortle","Wartortle [Water Gun | Smash Turn]",90486,"Wartortle","50/112"],
 ["Weepinbell","Weepinbell [Razor Leaf | Corrosive Acid]",90552,"Weepinbell","51/112"],
 ["Wigglytuff","Wigglytuff [Assistance | Expand]",90596,"Wigglytuff","52/112"],
 ["Bellsprout","Bellsprout [Vine Whip | FL]",83807,"Bellsprout","53/112"],
 ["Bulbasaur","Bulbasaur [Sleep Poison | Razor Leaf]",84029,"Bulbasaur - 054/112","54/112"],
 ["Bulbasaur","Bulbasaur [Ram | Gouge]",84030,"Bulbasaur - 055/112","55/112"],
 ["Caterpie","Caterpie [Signs of Evolution | String Shot]",84136,"Caterpie","56/112"],
 ["Charmander","Charmander [Singe]",84209,"Charmander - 057/112","57/112"],
 ["Charmander","Charmander [Headbutt | Slash]",84210,"Charmander - 058/112","58/112"],
 ["Clefairy","Clefairy [Gesture | Moon Kick]",84354,"Clefairy","59/112"],
 ["Cubone","Cubone [Beat | Linear Attack]",84531,"Cubone","60/112"],
 ["Diglett","Diglett [Dig Under]",84821,"Diglett","61/112"],
 ["Doduo","Doduo [Run Around | Random Peck]",84861,"Doduo","62/112"],
 ["Gastly","Gastly [Slow Trip Gas]",85650,"Gastly","63/112"],
 ["Growlithe","Growlithe [Bite | Flame Tail]",85954,"Growlithe","64/112"],
 ["Jigglypuff","Jigglypuff [Sleep Inducer | Quick Blow]",86316,"Jigglypuff","65/112"],
 ["Krabby","Krabby [Irongrip | Nap]",86524,"Krabby","66/112"],
 ["Magikarp","Magikarp [Surprise Attack | Ascension]",87026,"Magikarp","67/112"],
 ["Magnemite","Magnemite [Supersonic | Speed Ball]",87075,"Magnemite","68/112"],
 ["Meowth","Meowth [Collect | Cat Kick]",87317,"Meowth","69/112"],
 ["Nidoran♀","Nidoran [F] [Look for Friends | Bite]",87717,"Nidoran F","70/112"],
 ["Nidoran♂","Nidoran [M] [Call for Family | Double Stab]",87726,"Nidoran M","71/112"],
 ["Paras","Paras [Call for Family | Toxic Spore]",87950,"Paras","72/112"],
 ["Pidgey","Pidgey [Corner | Gust]",88048,"Pidgey","73/112"],
 ["Pikachu","Pikachu [Plasma]",88078,"Pikachu","74/112"],
 ["Poliwag","Poliwag [Spiral Attack | Tail Whap]",88257,"Poliwag","75/112"],
 ["Ponyta","Ponyta [Stomp]",88285,"Ponyta","76/112"],
 ["Rattata","Rattata [Collect | Scratch]",88615,"Rattata","77/112"],
 ["Seel","Seel [Horn Hazard]",89052,"Seel","78/112"],
 ["Shellder","Shellder [Minimize | Wave Splash]",89137,"Shellder","79/112"],
 ["Slowpoke","Slowpoke [Confusion Wave]",89327,"Slowpoke","80/112"],
 ["Spearow","Spearow [Claw | Wing Attack]",89439,"Spearow","81/112"],
 ["Squirtle","Squirtle [Sleepy Ball]",89489,"Squirtle - 082/112","82/112"],
 ["Squirtle","Squirtle [Bubble | Smash Turn]",89490,"Squirtle - 083/112","83/112"],
 ["Venonat","Venonat [Psycho Waves | Bite]",90307,"Venonat","84/112"],
 ["Voltorb","Voltorb [Floating Electrons | Thundershock]",90414,"Voltorb","85/112"],
 ["Weedle","Weedle [Call for Family | Poison Spurt]",90542,"Weedle","86/112"],
 ["Bill's Maintenance","Bill's Maintenance",83838,"Bill's Maintenance","87/112"],
 ["Celio's Network","Celio's Network",84154,"Celio's Network","88/112"],
 ["Energy Removal 2","Energy Removal 2",85222,"Energy Removal 2","89/112"],
 ["Energy Switch","Energy Switch",85254,"Energy Switch","90/112"],
 ["EXP. ALL","EXP. ALL",85368,"EXP.ALL","91/112"],
 ["Great Ball","Great Ball",85895,"Great Ball","92/112"],
 ["Life Herb","Life Herb",86731,"Life Herb","93/112"],
 ["Mt. Moon","Mt. Moon",87603,"Mt. Moon","94/112"],
 ["Poké Ball","Poké Ball",88183,"Poke Ball","95/112"],
 ["PokéDex (HANDY909)","PokéDex HANDY909",88201,"PokeDex (HANDY909)","96/112"],
 ["Pokémon Reversal","Pokémon Reversal",88239,"Pokemon Reversal","97/112"],
 ["Prof. Oak's Research","Professor Oak's Research",88403,"Prof. Oak's Research","98/112"],
 ["Super Scoop Up","Super Scoop Up",89636,"Super Scoop Up","99/112"],
 ["VS Seeker","VS Seeker",90426,"VS Seeker","100/112"],
 ["Potion","Potion",88334,"Potion","101/112"],
 ["Switch","Switch",89712,"Switch","102/112"],
 ["Multi Energy","Multi Energy",87630,"Multi Energy","103/112"],
 ["Blastoise ex","Blastoise ex [Energy Rain | Hyper Whirlpool]",83900,"Blastoise ex","104/112"],
 ["Charizard ex","Charizard ex [Energy Flame | Slash | Burn Down]",84199,"Charizard ex","105/112"],
 ["Clefable ex","Clefable ex [Metronome | Moon Impact]",84350,"Clefable ex","106/112"],
 ["Electrode ex","Electrode ex [Extra Energy Bomb | Crush and Burn]",85165,"Electrode ex","107/112"],
 ["Gengar ex","Gengar ex [Poltergeist | Prize Count]",85680,"Gengar ex","108/112"],
 ["Gyarados ex","Gyarados ex [Twister | Dragon Rage]",86004,"Gyarados ex","109/112"],
 ["Mr. Mime ex","Mr. Mime ex [Magic Odds | Breakdown]",87598,"Mr. Mime ex - 110/112","110/112"],
 ["Mr. Mime ex","Mr. Mime ex [Magic Evens | Breakdown]",87599,"Mr. Mime ex - 111/112","111/112"],
 ["Venusaur ex","Venusaur ex [Energy Trans | Pollen Hazard | Solarbeam]",90323,"Venusaur ex","112/112"],
 ["Charmander","Charmander [Flare | Rage]",84211,"Charmander - 113/112","113/112"],
 ["Articuno ex","Articuno ex [Legendary Ascent | Cold Crush]",83654,"Articuno ex","114/112"],
 ["Moltres ex","Moltres ex [Legendary Ascent | Crushing Flames]",87566,"Moltres ex","115/112"],
 ["Zapdos ex","Zapdos ex [Legendary Ascent | Electron Crush]",90723,"Zapdos ex","116/112"],
];
const via='verified EX FireRed & LeafGreen printing via TCGCSV';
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
export function applyFireRedLeafGreenPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={fireRedLeafGreenBasePrices:0,fireRedLeafGreenEnergyReverses:0,fireRedLeafGreenStampedPrices:0};
 for(const [index,[name,cmTitle,tcgId,tcgTitle,number]] of cards.entries()){
  const n=index+1,id='ex6-'+n,card=snapshot.cards[id],old=previous?.cards?.[id];
  const exact=c=>c?.setId==='ex6'&&c.name===name&&String(c.number)===String(n);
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
  const baseFinish=n<=17||n>=104?'holo':'normal', base=printing(baseFinish), cmId=276176+n;
  const quote=resolve(base,cmId,1544,cmTitle,'',1419,tcgId,tcgTitle,number,baseFinish==='holo'?'Holofoil':'Normal');
  if(add(base,quote))stats.fireRedLeafGreenBasePrices++;
  if(n<=103){
   const reverse=printing('reverse','energy');
   if(add(reverse,resolve(reverse,cmId,1544,cmTitle,'-holo',1419,tcgId,tcgTitle,number,'Reverse Holofoil')))stats.fireRedLeafGreenEnergyReverses++;
  }
  if(n===50){
   const pre=printing('normal','',['pre-release']);
   if(add(pre,resolve(pre,881786,1544,cmTitle,'',2374,285695,'Wartortle - 50/112 (Prerelease)','050/112','Normal')))stats.fireRedLeafGreenStampedPrices++;
  }
  if(n===98){
   // FL 98 in the Professor Program catalogue, not booster 276274
   // or the later Play! Pokémon product 871867.
   const prof=printing('normal','',['professor-program']);
   if(add(prof,resolve(prof,450633,3108,"Professor Oak's Research",'',2332,176629,"Prof. Oak's Research (2004-2005)",'98/112','Normal')))stats.fireRedLeafGreenStampedPrices++;
  }
  if(n===63||n===67){
   // The diamond misprint exists in both finishes. No separate verified
   // market feed: never give either the ordinary common print's quote.
   const ordinary={...printing('normal'),subtype:'rarity-error'};
   const error={...printing('reverse','energy'),subtype:'rarity-error'};
   add(ordinary,null); add(error,null);
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:252,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
