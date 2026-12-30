import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';


// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/DP3_Cardlist_Lo.pdf
// Booster Reverses are #1–130. LV.X #131–132 have a single booster foil.
// Ampharos and Venusaur each have a separate non-Holo deck print.
const cards = [
 ["Ampharos","Ampharos Lv.52 [Jamming | Cluster Bolt]",83541,"Ampharos","1/132"],
 ["Blastoise","Blastoise Lv.52 [Waterlog | Hydro Pump]",83893,"Blastoise","2/132"],
 ["Charizard","Charizard Lv.55 [Fury Blaze | Blast Burn]",84189,"Charizard","3/132"],
 ["Entei","Entei Lv.43 [Burning Coat | Blaze Roar]",85272,"Entei","4/132"],
 ["Flygon","Flygon Lv.60 [Irritating Buzz | Sand Sonic]",85525,"Flygon","5/132"],
 ["Gallade","Gallade Lv.55 [Sonic Blade | Psychic Cut]",85604,"Gallade","6/132"],
 ["Gardevoir","Gardevoir Lv.55 [Telepass | Psychic Lock]",85635,"Gardevoir","7/132"],
 ["Gastrodon East Sea","Gastrodon East Sea Lv.43 [Osmotic Pressure | Dwindling Wave]",85657,"Gastrodon East Sea","8/132"],
 ["Gastrodon West Sea","Gastrodon West Sea Lv.44 [Raging Flood | Wild Waves]",85659,"Gastrodon West Sea","9/132"],
 ["Ho-Oh","Ho-Oh Lv.45 [Phoenix Turn | Rainbow Wing]",86124,"Ho-Oh","10/132"],
 ["Jumpluff","Jumpluff Lv.42 [Cotton Spore | Cottonweed Punch]",86366,"Jumpluff","11/132"],
 ["Lickilicky","Lickilicky Lv.46 [Tongue Reel | Boundless Power]",86712,"Lickilicky","12/132"],
 ["Ludicolo","Ludicolo Lv.47 [Rain Dish | Nature Power]",86899,"Ludicolo","13/132"],
 ["Lugia","Lugia Lv.43 [Silver Wing | Psychic Destruction]",86908,"Lugia","14/132"],
 ["Mew","Mew Lv.40 [Psychic Balance | Re-creation]",87403,"Mew","15/132"],
 ["Raikou","Raikou Lv.42 [Thunder Rumble | Thunder Climb]",88534,"Raikou","16/132"],
 ["Roserade","Roserade Lv.37 [Sleep Poison | Magical Leaf]",88827,"Roserade","17/132"],
 ["Salamence","Salamence Lv.62 [Direct Hit | Dragon Finish]",88897,"Salamence","18/132"],
 ["Suicune","Suicune Lv.44 [Aqua Recover | Cure Stream]",89604,"Suicune","19/132"],
 ["Venusaur","Venusaur Lv.51 [Miracle Aroma | Giant Bloom]",90319,"Venusaur","20/132"],
 ["Absol","Absol Lv.31 [Baleful Wind | Raid]",83453,"Absol","21/132"],
 ["Arcanine","Arcanine Lv.48 [Flame Dash | Inferno Onrush]",83584,"Arcanine","22/132"],
 ["Banette","Banette Lv.42 [Ghost Head | Spiteful Pain]",83722,"Banette","23/132"],
 ["Dugtrio","Dugtrio Lv.46 [Dig Trap | Pit Trap]",85002,"Dugtrio","24/132"],
 ["Electivire","Electivire Lv.50 [Motor Drive | Discharge]",85122,"Electivire","25/132"],
 ["Electrode","Electrode Lv.42 [Energy Shift | Ion Blast]",85156,"Electrode","26/132"],
 ["Furret","Furret Lv.35 [Keen Eye | Baton Pass]",85593,"Furret","27/132"],
 ["Golduck","Golduck Lv.39 [Encore | Break Beam]",85815,"Golduck","28/132"],
 ["Golem","Golem Lv.52 [Double Throw | Megaton Rock]",85828,"Golem","29/132"],
 ["Jynx","Jynx Lv.30 [Icy Kiss | Lovely Kiss]",86376,"Jynx","30/132"],
 ["Magmortar","Magmortar Lv.52 [Flame Body | Flame Blast | Fireball Bazooka]",87056,"Magmortar","31/132"],
 ["Minun","Minun Lv.30 [Minus Charge | Tag Play -]",87488,"Minun","32/132"],
 ["Mothim","Mothim Lv.39 [Silver Wind | Raging Scales]",87580,"Mothim","33/132"],
 ["Nidoking","Nidoking Lv.55 [Poison Rub | Pride Attack]",87697,"Nidoking","34/132"],
 ["Pidgeot","Pidgeot Lv.50 [Mirror Move | Whirlwind]",88033,"Pidgeot","35/132"],
 ["Plusle","Plusle Lv.30 [Plus Charge | Tag Play +]",88168,"Plusle","36/132"],
 ["Sharpedo","Sharpedo Lv.39 [Rough Skin | Strike Wound]",89099,"Sharpedo","37/132"],
 ["Sunflora","Sunflora Lv.35 [Grass Whistle | Petal Dance]",89615,"Sunflora","38/132"],
 ["Unown S","Unown [S] Lv.18 [SET | Hidden Power]",90233,"Unown [S]","39/132"],
 ["Weavile","Weavile Lv.30 [Dark Engage | Shadow Charge | Chip Off]",90532,"Weavile","40/132"],
 ["Wormadam Plant Cloak","Wormadam Plant Cloak Lv.36 [Plant Cloak | Leaf Hurricane]",90640,"Wormadam Plant Cloak","41/132"],
 ["Wormadam Sandy Cloak","Wormadam Sandy Cloak Lv.37 [Sandy Cloak | Push Over]",90642,"Wormadam Sandy Cloak","42/132"],
 ["Wormadam Trash Cloak","Wormadam Trash Cloak Lv.38 [Trash Cloak | Iron Tackle]",90645,"Wormadam Trash Cloak","43/132"],
 ["Xatu","Xatu Lv.44 [Psychic Shift | Energy Singe]",90665,"Xatu","44/132"],
 ["Breloom","Breloom Lv.40 [Drain Punch | Homing Uppercut]",83957,"Breloom","45/132"],
 ["Charmeleon","Charmeleon Lv.29 [Fire Fang | Flare Tail]",84231,"Charmeleon","46/132"],
 ["Cloyster","Cloyster Lv.40 [Withdraw | Spine Missile]",84374,"Cloyster","47/132"],
 ["Donphan","Donphan Lv.48 [Rapid Spin | Bash In]",84876,"Donphan","48/132"],
 ["Farfetch'd","Farfetch'd Lv.26 [Swords Dance | Leek Slap]",85386,"Farfetch'd","49/132"],
 ["Flaaffy","Flaaffy Lv.26 [Attract Current | Electromagnetic Kick]",85479,"Flaaffy","50/132"],
 ["Ivysaur","Ivysaur Lv.24 [Leech Seed | Razor Leaf]",86302,"Ivysaur","51/132"],
 ["Kecleon","Kecleon Lv.28 [Camouflage | Blind Scratch]",86430,"Kecleon","52/132"],
 ["Kirlia","Kirlia Lv.28 [Psychic Research | Telekinesis]",86466,"Kirlia","53/132"],
 ["Lombre","Lombre Lv.26 [Torment | Absorb]",86819,"Lombre","54/132"],
 ["Miltank","Miltank Lv.32 [Healing Milk | Continuous Tumble]",87464,"Miltank","55/132"],
 ["Muk","Muk Lv.43 [Toxic Sludge | Panic Liquid]",87623,"Muk","56/132"],
 ["Nidorino","Nidorino Lv.28 [Spirited Drill | Poison Horn]",87745,"Nidorino","57/132"],
 ["Pidgeotto","Pidgeotto Lv.21 [Wing Attack | Quick Attack]",88041,"Pidgeotto","58/132"],
 ["Pinsir","Pinsir Lv.30 [Grip and Squeeze | Power Guillotine]",88137,"Pinsir","59/132"],
 ["Quagsire","Quagsire Lv.38 [Aqua Healing | Muddy Water]",88472,"Quagsire","60/132"],
 ["Raticate","Raticate Lv.29 [Gnaw Off | Sneaky Attack]",88604,"Raticate","61/132"],
 ["Roselia","Roselia Lv.32 [Sleep Powder | Razor Leaf]",88820,"Roselia","62/132"],
 ["Sableye","Sableye Lv.26 [Rummage | Shadow Sneak]",88852,"Sableye","63/132"],
 ["Shelgon","Shelgon Lv.32 [Focus Energy | Protect Charge]",89127,"Shelgon","64/132"],
 ["Skiploom","Skiploom Lv.20 [Cotton Balloon | U-turn]",89256,"Skiploom","65/132"],
 ["Smeargle","Smeargle Lv.31 [Color Pick | Trace]",89355,"Smeargle","66/132"],
 ["Smoochum","Smoochum Lv.6 [Baby Evolution | Psykiss]",89362,"Smoochum","67/132"],
 ["Unown K","Unown [K] Lv.15 [KIND | Hidden Power]",90218,"Unown [K]","68/132"],
 ["Unown N","Unown [N] Lv.16 [NOD | Hidden Power]",90224,"Unown [N]","69/132"],
 ["Unown O","Unown [O] Lv.12 [ONE | Hidden Power]",90226,"Unown [O]","70/132"],
 ["Unown X","Unown [X] Lv.11 [X-RAY | Hidden Power]",90243,"Unown [X]","71/132"],
 ["Unown Z","Unown [Z] Lv.16 [ZERO | Hidden Power]",90247,"Unown [Z]","72/132"],
 ["Venomoth","Venomoth Lv.42 [Dangerous Scales | Disturbance Dive]",90302,"Venomoth","73/132"],
 ["Vibrava","Vibrava Lv.37 [Sand Wind | Hyper Beam]",90337,"Vibrava","74/132"],
 ["Wartortle","Wartortle Lv.28 [Giant Wave | Shell Attack]",90489,"Wartortle","75/132"],
 ["Bagon","Bagon Lv.11 [Bite | Rage]",83697,"Bagon","76/132"],
 ["Bulbasaur","Bulbasaur Lv.14 [Shake Vine | Bullet Seed]",84034,"Bulbasaur","77/132"],
 ["Burmy Plant Cloak","Burmy Plant Cloak Lv.10 [Wear Cloak | Plant Cloak Tackle]",84049,"Burmy Plant Cloak","78/132"],
 ["Burmy Sandy Cloak","Burmy Sandy Cloak Lv.10 [Wear Cloak | Sandy Cloak Tackle]",84052,"Burmy Sandy Cloak","79/132"],
 ["Burmy Trash Cloak","Burmy Trash Cloak Lv.10 [Wear Cloak | Trash Cloak Tackle]",84056,"Burmy Trash Cloak","80/132"],
 ["Carvanha","Carvanha Lv.18 [Slash | Bite Away]",84114,"Carvanha","81/132"],
 ["Charmander","Charmander Lv.8 [Gnaw | Lava Burn]",84215,"Charmander","82/132"],
 ["Clefairy","Clefairy Lv.17 [Moon Stone | Double Slap]",84357,"Clefairy","83/132"],
 ["Corsola","Corsola Lv.32 [Rally | Hook]",84441,"Corsola","84/132"],
 ["Diglett","Diglett Lv.10 [Down Draw | Mud Spatter]",84823,"Diglett","85/132"],
 ["Duskull","Duskull Lv.11 [Reaper Cloth | Astonish]",85051,"Duskull","86/132"],
 ["Electabuzz","Electabuzz Lv.32 [Thundershock | Thunder]",85115,"Electabuzz","87/132"],
 ["Grimer","Grimer Lv.15 [Mud Bomb | Gunky]",85911,"Grimer","88/132"],
 ["Growlithe","Growlithe Lv.20 [Roar | Dig Claws]",85957,"Growlithe","89/132"],
 ["Hoppip","Hoppip Lv.7 [Cottonweed | Hover Heal]",86181,"Hoppip","90/132"],
 ["Lickitung","Lickitung Lv.27 [Lick | Stomp]",86720,"Lickitung","91/132"],
 ["Lotad","Lotad Lv.13 [Water Sport | Ram]",86836,"Lotad","92/132"],
 ["Magmar","Magmar Lv.27 [Fire Punch | Smog]",87048,"Magmar","93/132"],
 ["Mareep","Mareep Lv.11 [Thundershock | Static Shock]",87201,"Mareep","94/132"],
 ["Murkrow","Murkrow Lv.10 [Dusk Stone | Feint Attack]",87653,"Murkrow","95/132"],
 ["Natu","Natu Lv.9 [Bothering Wave | Future Sight]",87686,"Natu","96/132"],
 ["Nidoran♂","Nidoran [M] Lv.13 [Collect | Poison Skin]",87727,"Nidoran M","97/132"],
 ["Phanpy","Phanpy Lv.14 [Flail | Take Down]",88002,"Phanpy","98/132"],
 ["Pidgey","Pidgey Lv.8 [Growl | Peck]",88050,"Pidgey","99/132"],
 ["Psyduck","Psyduck Lv.15 [Delusion | Migraine]",88438,"Psyduck","100/132"],
 ["Qwilfish","Qwilfish Lv.31 [Balloon Sting | Nerve Shot]",88494,"Qwilfish","101/132"],
 ["Ralts","Ralts Lv.13 [Smack | Confuse Ray]",88561,"Ralts","102/132"],
 ["Rattata","Rattata Lv.10 [Tail Whip | Bite]",88618,"Rattata","103/132"],
 ["Sentret","Sentret Lv.11 [Grope | Scratch]",89066,"Sentret","104/132"],
 ["Shellder","Shellder Lv.10 [Shell Rest | Tongue Slap]",89138,"Shellder","105/132"],
 ["Shellos East Sea","Shellos East Sea Lv.23 [Shell Hunting | Sprinkle Water]",89141,"Shellos East Sea","106/132"],
 ["Shellos West Sea","Shellos West Sea Lv.25 [Mud Spatter | Recover]",89144,"Shellos West Sea","107/132"],
 ["Shroomish","Shroomish Lv.10 [Headbutt | Toxic Spore]",89185,"Shroomish","108/132"],
 ["Shuckle","Shuckle Lv.25 [Pot Shell | Ferment Poison]",89191,"Shuckle","109/132"],
 ["Shuppet","Shuppet Lv.13 [Gossip | Hang Down]",89200,"Shuppet","110/132"],
 ["Spinda","Spinda Lv.25 [Dish Out | Synchro Punch]",89461,"Spinda","111/132"],
 ["Squirtle","Squirtle Lv.15 [Bubble | Aqua Tail]",89494,"Squirtle","112/132"],
 ["Stantler","Stantler Lv.28 [Lead | Frighten Horn]",89504,"Stantler","113/132"],
 ["Sunkern","Sunkern Lv.10 [Sun Soak | Seed Bomb]",89621,"Sunkern","114/132"],
 ["Trapinch","Trapinch Lv.9 [Inviting Trap | Sand Tomb]",90023,"Trapinch","115/132"],
 ["Venonat","Venonat Lv.25 [Stun Spore | Signal Beam]",90308,"Venonat","116/132"],
 ["Voltorb","Voltorb Lv.29 [Speed Ball | Big Explosion]",90418,"Voltorb","117/132"],
 ["Wooper","Wooper Lv.11 [Yawn | Splatter]",90636,"Wooper","118/132"],
 ["Bebe's Search","Bebe's Search",83762,"Bebe's Search","119/132"],
 ["Night Maintenance","Night Maintenance",87751,"Night Maintenance","120/132"],
 ["PlusPower","PlusPower",88177,"PlusPower","121/132"],
 ["Professor Oak's Visit","Professor Oak's Visit",88405,"Professor Oak's Visit","122/132"],
 ["Professor Rowan","Professor Rowan",88408,"Professor Rowan","123/132"],
 ["Rival","Rival",88765,"Rival","124/132"],
 ["Roseanne's Research","Roseanne's Research",88815,"Roseanne's Research","125/132"],
 ["Team Galactic's Mars","Team Galactic's Mars",89810,"Team Galactic's Mars","126/132"],
 ["Potion","Potion",88343,"Potion","127/132"],
 ["Switch","Switch",89716,"Switch","128/132"],
 ["Darkness Energy","Darkness Energy [Special]",84690,"Darkness Energy","129/132"],
 ["Metal Energy","Metal Energy [Special]",87363,"Metal Energy","130/132"],
 ["Gardevoir","Gardevoir LV.X [Teleportation | Bring Down]",85643,"Gardevoir LV.X","131/132"],
 ["Honchkrow","Honchkrow LV.X [Feint Attack | Darkness Wing]",86165,"Honchkrow LV.X","132/132"],
];
const extras={"1":["normal","",[],1840,168357,"Ampharos - 1/132 (DP Secret Wonders)","001/132",0,0,"","Normal"],"4":["holo","cracked-ice",[],2374,153236,"Entei - 4/132 (Cracked Ice Holo)","004/132",0,0,"","Holofoil"],"16":["holo","cracked-ice",[],2374,153238,"Raikou - 16/132 (Cracked Ice Holo)","016/132",0,0,"","Holofoil"],"19":["holo","cracked-ice",[],2374,153235,"Suicune - 19/132 (Cracked Ice Holo)","019/132",0,0,"","Holofoil"],"20":["normal","",[],1840,123444,"Venusaur (Secret Wonders)","020/132",0,0,"","Normal"],"25":["holo","cosmos",[],1840,117600,"Electivire - 25/132 (Cosmos Holo)","025/132",0,0,"","Holofoil"],"31":["holo","cosmos",[],1840,219028,"Magmortar - 31/132 (Secret Wonders)","031/132",0,0,"","Holofoil"],"122":["normal","",["professor-program"],2332,176631,"Professor Oak's Visit (2008-2009)","122/132",450638,3108,"Professor Oak's Visit","Normal"],"125":["reverse","league",[],1539,178011,"Roseanne's Research - 125/132 (League Promo)","125/132",0,0,"","Reverse Holofoil"]};
const via='verified Secret Wonders printing via TCGCSV';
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
 // UK raw comps support moving Charizard Reverse to its more representative weekly average
 // when both rolling averages substantially exceed a low Trend.
 const weakCharizard=id===277756&&suffix==='-holo'&&[t,w,m].every(positive)&&t*2<w&&w<m&&m<3*w;
 const field=!weakCharizard&&!thinSpike&&!trendProblem(t,w,m,l)?'trend':usableWeekly(w,m,d,l)?'avg7':rollingAverageFallbackField(get);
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
const namesMatch=(v,name,n)=>v===name || (n>=131&&n<=132&&v===name+' LV.X') ||
 ([39,68,69,70,71,72].includes(n)&&String(v).replace(/[\[\]]/g,'')===name) || (n===97&&v==='Nidoran ♂');
export function applySecretWondersPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={secretWondersBasePrices:0,secretWondersReverses:0,secretWondersExtras:0};
 for(const [index,[name,cmTitle,tcgId,tcgTitle,number]] of cards.entries()){
  const n=index+1,id='dp3-'+n,card=snapshot.cards[id],old=previous?.cards?.[id];
  const exact=c=>c?.setId==='dp3'&&namesMatch(c.name,name,n)&&String(c.number)===String(n);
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
  const baseFinish=n<=20||n>=131?'holo':'normal', base=printing(baseFinish), cmId=277753+n;
  const quote=resolve(base,[1,20].includes(n)?0:cmId,1557,cmTitle,'',1380,tcgId,tcgTitle,number,baseFinish==='holo'?'Holofoil':'Normal');
  if(add(base,quote))stats.secretWondersBasePrices++;
  if(n<=130){
   const reverse=printing('reverse');
   if(add(reverse,resolve(reverse,cmId,1557,cmTitle,'-holo',1380,tcgId,tcgTitle,number,'Reverse Holofoil')))stats.secretWondersReverses++;
  }

  const extra=extras[n];
  if(extra){
   const [type,foil,stamp,group,product,title,printed,marketId,expansion,listing,bucket]=extra;
   const variant=printing(type,foil,stamp);
   const value=resolve(variant,marketId,expansion,listing,'',group,product,title,printed,bucket);
   if(add(variant,value))stats.secretWondersExtras++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:253,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
