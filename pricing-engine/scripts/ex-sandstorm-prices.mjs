import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';


// Pokémon's numbered English checklist: #1–93 have Mirror Foil Reverses;
// #94–100 are Holo ex only.
// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/sandstorm_checklist.pdf
// No UK release record confirmed for the Armaldo prerelease or e-League Multi Energy.
// e-Reader serial-code differences and personal autographs are not separate price listings.
const cards = [
 ["Armaldo","Armaldo [Primal Veil | Blade Arms]",83619,"Armaldo","1/100"],
 ["Cacturne","Cacturne [Poison Payback | Feint Attack]",84078,"Cacturne","2/100"],
 ["Cradily","Cradily [Super Suction Cups | Lure Poison | Spiral Drain]",84451,"Cradily","3/100"],
 ["Dusclops","Dusclops [Judgement | Random Curse]",85024,"Dusclops","4/100"],
 ["Flareon","Flareon [Super Singe | Flamethrower]",85489,"Flareon","5/100"],
 ["Jolteon","Jolteon [Double Kick | Lightning Strike]",86336,"Jolteon","6/100"],
 ["Ludicolo","Ludicolo [Rain Dish | Hydro Punch]",86895,"Ludicolo","7/100"],
 ["Lunatone","Lunatone [Lunar Eclipse | Cosmic Draw | Lunar Blast]",86923,"Lunatone","8/100"],
 ["Mawile","Mawile [Scam | Metal Hook]",87257,"Mawile","9/100"],
 ["Sableye","Sableye [Supernatural | Dark Bind]",88847,"Sableye","10/100"],
 ["Seviper","Seviper [Deadly Poison | Extra Poison]",89082,"Seviper","11/100"],
 ["Shiftry","Shiftry [Fan Away | Light Touch Throw]",89152,"Shiftry - 12/100","12/100"],
 ["Solrock","Solrock [Solar Eclipse | Cosmic Draw | Solar Blast]",89425,"Solrock","13/100"],
 ["Zangoose","Zangoose [Poison Resistance | Target Slash | Super Slash]",90702,"Zangoose","14/100"],
 ["Arcanine","Arcanine [Fire Veil | Burn Up]",83579,"Arcanine","15/100"],
 ["Espeon","Espeon [Confuse Ray | Energy Crush]",85319,"Espeon","16/100"],
 ["Golduck","Golduck [Chaos Flash | Special Blow]",85810,"Golduck","17/100"],
 ["Kecleon","Kecleon [Energy Variation | Double Scratch]",86428,"Kecleon","18/100"],
 ["Omastar","Omastar [Pull Down | Hydrocannon]",87863,"Omastar","19/100"],
 ["Pichu","Pichu [Baby Evolution | Energy Retrieval]",88012,"Pichu","20/100"],
 ["Sandslash","Sandslash [Sand Swirl | Earthquake]",88928,"Sandslash","21/100"],
 ["Shiftry","Shiftry [Feint Attack | Slash]",89153,"Shiftry - 22/100","22/100"],
 ["Steelix","Steelix [Rage | Spinning Tail]",89556,"Steelix","23/100"],
 ["Umbreon","Umbreon [Confuse Ray | Moon Impact]",90138,"Umbreon","24/100"],
 ["Vaporeon","Vaporeon [Aurora Beam | Aqua Sonic]",90278,"Vaporeon","25/100"],
 ["Wobbuffet","Wobbuffet [Safeguard | Flip Over]",90613,"Wobbuffet","26/100"],
 ["Anorith","Anorith [Fast Evolution | Pierce]",83557,"Anorith - 27/100","27/100"],
 ["Anorith","Anorith [Slash | Double Scratch]",83558,"Anorith - 28/100","28/100"],
 ["Arbok","Arbok [Intimidating Fang | Toxic]",83567,"Arbok","29/100"],
 ["Azumarill","Azumarill [Drizzle | Max Bubbles]",83679,"Azumarill","30/100"],
 ["Azurill","Azurill [Baby Evolution | Jump Catch]",83688,"Azurill","31/100"],
 ["Baltoy","Baltoy [Rapid Spin | SS]",83709,"Baltoy","32/100"],
 ["Breloom","Breloom [Super Poison Breath | Sky Uppercut]",83954,"Breloom","33/100"],
 ["Delcatty","Delcatty [Scratch | Ultra Energy Source]",84736,"Delcatty","34/100"],
 ["Electabuzz","Electabuzz [Plasma | Thunder Spear]",85110,"Electabuzz","35/100"],
 ["Elekid","Elekid [Baby Evolution | Gather Energy]",85169,"Elekid","36/100"],
 ["Fearow","Fearow [Double Wing Attack | Rend]",85394,"Fearow","37/100"],
 ["Illumise","Illumise [Glowing Screen | Chaotic Noise | Pester]",86264,"Illumise","38/100"],
 ["Kabuto","Kabuto [Exoskeleton | Team Assembly | Pierce]",86380,"Kabuto","39/100"],
 ["Kirlia","Kirlia [Psyshock | Link Blast]",86461,"Kirlia","40/100"],
 ["Lairon","Lairon [Iron Defense | Headbutt]",86575,"Lairon","41/100"],
 ["Lileep","Lileep [Influence | Time Spiral]",86785,"Lileep - 42/100","42/100"],
 ["Lileep","Lileep [Amnesia | Headbutt]",86786,"Lileep - 43/100","43/100"],
 ["Linoone","Linoone [Sniff Out | Fury Swipes]",86804,"Linoone","44/100"],
 ["Lombre","Lombre [Rain Dish | Double Scratch]",86814,"Lombre - 45/100","45/100"],
 ["Lombre","Lombre [Surprise | Fury Swipes]",86815,"Lombre - 46/100","46/100"],
 ["Murkrow","Murkrow [Surprise | Dark Mind]",87648,"Murkrow","47/100"],
 ["Nuzleaf","Nuzleaf [Steady Punch | Razor Leaf]",87818,"Nuzleaf - 48/100","48/100"],
 ["Nuzleaf","Nuzleaf [Stun Spore | Razor Wind]",87819,"Nuzleaf - 49/100","49/100"],
 ["Pelipper","Pelipper [Water Gun]",87975,"Pelipper","50/100"],
 ["Quilava","Quilava [Slash | Burning Claw]",88482,"Quilava","51/100"],
 ["Vigoroth","Vigoroth [Focus Energy | Slash]",90367,"Vigoroth","52/100"],
 ["Volbeat","Volbeat [Uplifting Glow | Toxic Vibration | Pester]",90396,"Volbeat","53/100"],
 ["Wynaut","Wynaut [Baby Evolution | Alluring Smile]",90654,"Wynaut","54/100"],
 ["Xatu","Xatu [Healing Wind | Psyimpact]",90662,"Xatu","55/100"],
 ["Aron","Aron [Steel Headbutt]",83631,"Aron","56/100"],
 ["Cacnea","Cacnea [Poison Payback | Light Punch]",84069,"Cacnea - 57/100","57/100"],
 ["Cacnea","Cacnea [Poison Sting | SS]",84070,"Cacnea - 58/100","58/100"],
 ["Cyndaquil","Cyndaquil [Tackle | Singe]",84545,"Cyndaquil","59/100"],
 ["Dunsparce","Dunsparce [Strike and Run | Sudden Flash]",85008,"Dunsparce","60/100"],
 ["Duskull","Duskull [Surprise | Confuse Ray]",85044,"Duskull - 61/100","61/100"],
 ["Duskull","Duskull [Haunt | Dark Mind]",85045,"Duskull - 62/100","62/100"],
 ["Eevee","Eevee [Signs of Evolution | Quick Attack]",85073,"Eevee","63/100"],
 ["Ekans","Ekans [Bind]",85100,"Ekans","64/100"],
 ["Growlithe","Growlithe [Fire Veil | Flare]",85951,"Growlithe","65/100"],
 ["Lotad","Lotad [Rain Dish | Ram]",86831,"Lotad - 66/100","66/100"],
 ["Lotad","Lotad [Tackle | Blot]",86832,"Lotad - 67/100","67/100"],
 ["Marill","Marill [Double Bubble]",87214,"Marill","68/100"],
 ["Natu","Natu [Peck | Soothing Wave]",87682,"Natu","69/100"],
 ["Omanyte","Omanyte [Team Assembly | Bind]",87857,"Omanyte","70/100"],
 ["Onix","Onix [Bind | Rage]",87876,"Onix","71/100"],
 ["Pikachu","Pikachu [Scratch | Pika Bolt]",88073,"Pikachu","72/100"],
 ["Psyduck","Psyduck [Confusion Wave | SS]",88432,"Psyduck","73/100"],
 ["Ralts","Ralts [Hypnosis | Psychic Boom]",88553,"Ralts","74/100"],
 ["Sandshrew","Sandshrew [Poison Needle]",88919,"Sandshrew","75/100"],
 ["Seedot","Seedot [Surprise Attack]",89036,"Seedot - 76/100","76/100"],
 ["Seedot","Seedot [Tackle]",89037,"Seedot - 77/100","77/100"],
 ["Shroomish","Shroomish [Growth Spurt | Poisonpowder]",89182,"Shroomish","78/100"],
 ["Skitty","Skitty [Energy Catch | Double-edge]",89262,"Skitty","79/100"],
 ["Slakoth","Slakoth [Lazy Punch]",89294,"Slakoth","80/100"],
 ["Spearow","Spearow [Super Speed | Peck]",89436,"Spearow","81/100"],
 ["Trapinch","Trapinch [Sand Pit | Irongrip]",90018,"Trapinch","82/100"],
 ["Wailmer","Wailmer [Rollout | Super Hypno Wave]",90451,"Wailmer","83/100"],
 ["Wingull","Wingull [Supersonic]",90606,"Wingull","84/100"],
 ["Zigzagoon","Zigzagoon [Collect | Headbutt]",90745,"Zigzagoon","85/100"],
 ["Double Full Heal","Double Full Heal",84887,"Double Full Heal","86/100"],
 ["Lanette's Net Search","Lanette's Net Search",86597,"Lanette's Net Search","87/100"],
 ["Rare Candy","Rare Candy",88589,"Rare Candy","88/100"],
 ["Wally's Training","Wally's Training",90464,"Wally's Training","89/100"],
 ["Claw Fossil","Claw Fossil [Jagged Stone]",84328,"Claw Fossil","90/100"],
 ["Mysterious Fossil","Mysterious Fossil",87667,"Mysterious Fossil","91/100"],
 ["Root Fossil","Root Fossil [Spongy Stone]",88810,"Root Fossil","92/100"],
 ["Multi Energy","Multi Energy",87629,"Multi Energy","93/100"],
 ["Aerodactyl ex","Aerodactyl ex [Primal Lock | Supersonic | Wing Attack]",83473,"Aerodactyl ex","94/100"],
 ["Aggron ex","Aggron ex [Rend | Metal Surge]",83483,"Aggron ex","95/100"],
 ["Gardevoir ex","Gardevoir ex [Feedback | Psystorm]",85641,"Gardevoir ex","96/100"],
 ["Kabutops ex","Kabutops ex [Hydrocutter | Spiral Drain]",86402,"Kabutops ex","97/100"],
 ["Raichu ex","Raichu ex [Dazzle Blast | Mega Thunderbolt]",88525,"Raichu ex","98/100"],
 ["Typhlosion ex","Typhlosion ex [Ring of Fire | Split Blast]",90111,"Typhlosion ex","99/100"],
 ["Wailord ex","Wailord ex [Super Deep Dive | Dwindling Wave]",90463,"Wailord ex","100/100"],
];
const via='verified EX Sandstorm printing via TCGCSV';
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
 // Sandstorm's Gardevoir ex and Typhlosion ex Trends fell well below
 // all three rolling averages. Prefer the exact listing's recent sales.
 const contradictedBase=[275873,275876].includes(id)&&suffix===''&&
    [t,w,m,d].every(positive)&&t*4<Math.min(w,m,d)&&Math.max(w,m,d)<=2.5*Math.min(w,m,d);
 const thinSpike=positive(t)&&positive(w)&&positive(m)&&positive(d)&&t*3<Math.min(w,m,d)&&Math.max(w,m,d)<=2*Math.min(w,m,d);
 const field=!contradictedBase&&!thinSpike&&!trendProblem(t,w,m,l)?'trend':usableWeekly(w,m,d,l)?'avg7':rollingAverageFallbackField(get);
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
export function applyExSandstormPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={exSandstormBasePrices:0,exSandstormMirrorReverses:0};
 for(const [index,[name,cmTitle,tcgId,tcgTitle,number]] of cards.entries()){
  const n=index+1,id='ex2-'+n,card=snapshot.cards[id],old=previous?.cards?.[id];
  const exact=c=>c?.setId==='ex2'&&c.name===name&&String(c.number)===String(n);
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
  const baseFinish=n<=14||n>=94?'holo':'normal', base=printing(baseFinish), cmId=275777+n;
  const quote=resolve(base,cmId,1540,cmTitle,'',1392,tcgId,tcgTitle,number,baseFinish==='holo'?'Holofoil':'Normal');
  if(add(base,quote))stats.exSandstormBasePrices++;
  if(n<=93){
   const reverse=printing('reverse');
   if(add(reverse,resolve(reverse,cmId,1540,cmTitle,'-holo',1392,tcgId,tcgTitle,number,'Reverse Holofoil')))stats.exSandstormMirrorReverses++;
  }

  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:253,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
