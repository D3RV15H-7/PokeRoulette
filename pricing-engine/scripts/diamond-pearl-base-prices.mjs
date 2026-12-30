import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';


// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/DP1_Cardlist_HI.pdf
// #1–119 have both booster finishes; LV.X and basic Energies do not.
// Stamped Burger King reprints are tracked under the separate bkc08 set.
const cards = [
 ["Dialga","Dialga Lv.68 [Time Bellow | Flash Cannon]",84798,"Dialga","1/130"],
 ["Dusknoir","Dusknoir Lv.42 [Dark Palm | Hard Feelings]",85036,"Dusknoir","2/130"],
 ["Electivire","Electivire Lv.46 [Intense Voltage | Giga Impact]",85121,"Electivire","3/130"],
 ["Empoleon","Empoleon Lv.42 [Ice Blade | Aqua Jet]",85197,"Empoleon","4/130"],
 ["Infernape","Infernape Lv.40 [Meteor Punch | Flare Blitz]",86274,"Infernape","5/130"],
 ["Lucario","Lucario Lv.30 [Feint | Aura Sphere]",86873,"Lucario","6/130"],
 ["Luxray","Luxray Lv.48 [Gleam Eyes | Lightning Star]",86946,"Luxray","7/130"],
 ["Magnezone","Magnezone Lv.48 [Magnetize | Metal Blast]",87113,"Magnezone","8/130"],
 ["Manaphy","Manaphy Lv.20 [Call for Family | Aqua Ring]",87143,"Manaphy","9/130"],
 ["Mismagius","Mismagius Lv.37 [Avenge | Psywave]",87514,"Mismagius","10/130"],
 ["Palkia","Palkia Lv.67 [Spacial Rend | Transback]",87906,"Palkia","11/130"],
 ["Rhyperior","Rhyperior Lv.61 [Earth Fissure | Rock Wrecker]",88745,"Rhyperior","12/130"],
 ["Roserade","Roserade Lv.33 [Poison Sting | Spike Whip]",88826,"Roserade","13/130"],
 ["Shiftry","Shiftry Lv.48 [Darkness Fan | Spirit Dance]",89157,"Shiftry","14/130"],
 ["Skuntank","Skuntank Lv.36 [Frustration | Toxic Cloud]",89279,"Skuntank","15/130"],
 ["Staraptor","Staraptor Lv.54 [Accelerative Dive | Brave Heart]",89508,"Staraptor","16/130"],
 ["Torterra","Torterra Lv.45 [Body Slam | Leaf Storm]",89983,"Torterra","17/130"],
 ["Azumarill","Azumarill Lv.35 [Defense Curl | Bubble Pump]",83684,"Azumarill","18/130"],
 ["Beautifly","Beautifly Lv.29 [Whirlwind | Giga Drain]",83758,"Beautifly","19/130"],
 ["Bibarel","Bibarel Lv.26 [Rest | Take Down]",83817,"Bibarel","20/130"],
 ["Carnivine","Carnivine Lv.32 [Swallow Up | Wring Out]",84099,"Carnivine","21/130"],
 ["Clefable","Clefable Lv.37 [Double Slap | Metronome]",84347,"Clefable","22/130"],
 ["Drapion","Drapion Lv.41 [Stomp | Poison Claws]",84922,"Drapion","23/130"],
 ["Drifblim","Drifblim Lv.40 [Wind Wave | Explosive Smoke]",84943,"Drifblim","24/130"],
 ["Dustox","Dustox Lv.34 [Stun Spore | Toxic Dust]",85057,"Dustox","25/130"],
 ["Floatzel","Floatzel Lv.29 [Screw Tail | Water Gun]",85511,"Floatzel","26/130"],
 ["Gengar","Gengar Lv.39 [Life Drain | Shadow Dance]",85675,"Gengar","27/130"],
 ["Heracross","Heracross Lv.29 [Pitch | Horn Slash]",86064,"Heracross","28/130"],
 ["Hippowdon","Hippowdon Lv.45 [Vacuum Up | Sand Eject]",86083,"Hippowdon","29/130"],
 ["Lopunny","Lopunny Lv.33 [Healing Wish | Flop]",86823,"Lopunny","30/130"],
 ["Machamp","Machamp Lv.59 [Revenge | Dynamic Punch]",86965,"Machamp","31/130"],
 ["Medicham","Medicham Lv.42 [Force Palm | Spinning Kick]",87275,"Medicham","32/130"],
 ["Munchlax","Munchlax Lv.8 [Baby Evolution | Heave]",87637,"Munchlax","33/130"],
 ["Noctowl","Noctowl Lv.40 [See Beyond | Extrasensory]",87793,"Noctowl","34/130"],
 ["Pachirisu","Pachirisu Lv.23 [Minor Errand-Running | Thunder Jolt]",87897,"Pachirisu","35/130"],
 ["Purugly","Purugly Lv.44 [High Hat | Body Slam]",88464,"Purugly","36/130"],
 ["Snorlax","Snorlax Lv.35 [Block | Ease Up]",89389,"Snorlax","37/130"],
 ["Steelix","Steelix Lv.50 [Slam | Metal Slash]",89561,"Steelix","38/130"],
 ["Vespiquen","Vespiquen Lv.40 [Leaf Honey | Attack Order]",90327,"Vespiquen","39/130"],
 ["Weavile","Weavile Lv.37 [Nasty Plot | Dark Pulse]",90531,"Weavile","40/130"],
 ["Wobbuffet","Wobbuffet Lv.25 [Countercharge]",90620,"Wobbuffet","41/130"],
 ["Wynaut","Wynaut Lv.6 [Baby Evolution | Astonish]",90657,"Wynaut","42/130"],
 ["Budew","Budew Lv.6 [Baby Evolution | Errand-Running]",84010,"Budew","43/130"],
 ["Cascoon","Cascoon Lv.8 [Harden | Gooey Thread]",84121,"Cascoon","44/130"],
 ["Cherrim","Cherrim Lv.26 [Worry Seed | Magical Leaf]",84251,"Cherrim","45/130"],
 ["Drifloon","Drifloon Lv.17 [Blowing Wind | Ominous Wind]",84953,"Drifloon","46/130"],
 ["Dusclops","Dusclops Lv.38 [Roam | Gravity Wave]",85028,"Dusclops","47/130"],
 ["Elekid","Elekid Lv.6 [Baby Evolution | Outlet]",85171,"Elekid","48/130"],
 ["Grotle","Grotle Lv.21 [Synthesis | Cut]",85916,"Grotle","49/130"],
 ["Haunter","Haunter Lv.32 [Hypnosis | Dream Eater]",86027,"Haunter","50/130"],
 ["Hippopotas","Hippopotas Lv.23 [Yawn | Sand Attack]",86078,"Hippopotas","51/130"],
 ["Luxio","Luxio Lv.19 [Fasten Claws | Thunder Fang]",86939,"Luxio","52/130"],
 ["Machoke","Machoke Lv.39 [Karate Chop | Seismic Toss]",86981,"Machoke","53/130"],
 ["Magneton","Magneton Lv.35 [Tri Attack | Magnetic Ray]",87107,"Magneton","54/130"],
 ["Mantyke","Mantyke Lv.6 [Baby Evolution | Call for Friends]",87186,"Mantyke","55/130"],
 ["Monferno","Monferno Lv.18 [Flame Dance | Fury Swipes]",87570,"Monferno","56/130"],
 ["Nuzleaf","Nuzleaf Lv.28 [Dirty Trick | Razor Wind]",87825,"Nuzleaf","57/130"],
 ["Prinplup","Prinplup Lv.20 [Aqua Shower | Brine]",88368,"Prinplup","58/130"],
 ["Rapidash","Rapidash Lv.34 [Overrun | Blaze Up]",88583,"Rapidash","59/130"],
 ["Rhydon","Rhydon Lv.43 [Storm Up | Crash Impact]",88734,"Rhydon","60/130"],
 ["Riolu","Riolu Lv.7 [Wild Kick]",88751,"Riolu","61/130"],
 ["Seaking","Seaking Lv.41 [Flail | Horn Drill]",89026,"Seaking","62/130"],
 ["Silcoon","Silcoon Lv.8 [Harden | Entangling String]",89212,"Silcoon","63/130"],
 ["Staravia","Staravia Lv.21 [Whirlwind | Clutch]",89513,"Staravia","64/130"],
 ["Unown A","Unown [A] Lv.15 [ANALYZE | Hidden Power]",90198,"Unown [A]","65/130"],
 ["Unown B","Unown [B] Lv.12 [BOUNCE | Hidden Power]",90200,"Unown [B]","66/130"],
 ["Unown C","Unown [C] Lv.18 [CALL | Hidden Power]",90202,"Unown [C]","67/130"],
 ["Unown D","Unown [D] Lv.14 [DRAW | Hidden Power]",90204,"Unown [D]","68/130"],
 ["Azurill","Azurill Lv.6 [Baby Evolution | Delivery]",83690,"Azurill","69/130"],
 ["Bidoof","Bidoof Lv.10 [Amnesia | Scavenge]",83824,"Bidoof","70/130"],
 ["Bonsly","Bonsly Lv.6 [Baby Evolution | Fake Tears]",83936,"Bonsly","71/130"],
 ["Buizel","Buizel Lv.10 [Splash About]",84015,"Buizel","72/130"],
 ["Buneary","Buneary Lv.11 [Splash | Jump Kick]",84037,"Buneary","73/130"],
 ["Chatot","Chatot Lv.27 [Me First | Tone-Deaf]",84239,"Chatot","74/130"],
 ["Cherubi","Cherubi Lv.7 [Sleep Powder | Leech Seed]",84259,"Cherubi","75/130"],
 ["Chimchar","Chimchar Lv.8 [Scratch | Ember]",84282,"Chimchar","76/130"],
 ["Clefairy","Clefairy Lv.18 [Sing | Moon Impact]",84356,"Clefairy","77/130"],
 ["Cleffa","Cleffa Lv.5 [Baby Evolution | Eeek]",84366,"Cleffa","78/130"],
 ["Combee","Combee Lv.8 [Soliciting Nectar | Gust]",84392,"Combee","79/130"],
 ["Duskull","Duskull Lv.15 [Disable | Night Shade]",85050,"Duskull","80/130"],
 ["Electabuzz","Electabuzz Lv.29 [Thunderpunch | Shock Wave]",85114,"Electabuzz","81/130"],
 ["Gastly","Gastly Lv.12 [Pain Payback]",85652,"Gastly","82/130"],
 ["Glameow","Glameow Lv.12 [Charm | Pose]",85758,"Glameow","83/130"],
 ["Goldeen","Goldeen Lv.14 [Horn Attack | Take Down]",85807,"Goldeen","84/130"],
 ["Hoothoot","Hoothoot Lv.7 [Hypnosis | Kick Shot]",86172,"Hoothoot","85/130"],
 ["Machop","Machop Lv.20 [Low Kick]",86995,"Machop","86/130"],
 ["Magnemite","Magnemite Lv.10 [Metal Sound | Resonance]",87081,"Magnemite","87/130"],
 ["Marill","Marill Lv.12 [Rollout | Splashing Turn]",87218,"Marill","88/130"],
 ["Meditite","Meditite Lv.19 [Detect | Meditate]",87284,"Meditite","89/130"],
 ["Mime Jr.","Mime Jr. Lv.5 [Baby Evolution | Mime]",87469,"Mime Jr.","90/130"],
 ["Misdreavus","Misdreavus Lv.16 [Astonish | Confuse Ray]",87506,"Misdreavus","91/130"],
 ["Onix","Onix Lv.22 [Tunneling | Headbutt]",87882,"Onix","92/130"],
 ["Piplup","Piplup Lv.9 [Peck | Water Splash]",88142,"Piplup","93/130"],
 ["Ponyta","Ponyta Lv.12 [Tackle | Flame Tail]",88287,"Ponyta","94/130"],
 ["Rhyhorn","Rhyhorn Lv.19 [Horn Attack | Take Down]",88742,"Rhyhorn","95/130"],
 ["Roselia","Roselia Lv.31 [Toxic Spikes | Sweet Spike]",88819,"Roselia","96/130"],
 ["Seedot","Seedot Lv.9 [Bide | Rollout]",89043,"Seedot","97/130"],
 ["Shinx","Shinx Lv.7 [Spark]",89172,"Shinx","98/130"],
 ["Skorupi","Skorupi Lv.9 [Poison Sting | Pin Missile]",89273,"Skorupi","99/130"],
 ["Sneasel","Sneasel Lv.21 [Double Slap | Feint Attack]",89369,"Sneasel","100/130"],
 ["Starly","Starly Lv.8 [Gust | Quick Attack]",89520,"Starly","101/130"],
 ["Stunky","Stunky Lv.17 [Scratch | Severe Gas]",89584,"Stunky","102/130"],
 ["Turtwig","Turtwig Lv.10 [Tackle | Razor Leaf]",90071,"Turtwig","103/130"],
 ["Wurmple","Wurmple Lv.7 [Needling Sting | String Shot]",90651,"Wurmple","104/130"],
 ["Double Full Heal","Double Full Heal",84890,"Double Full Heal","105/130"],
 ["Energy Restore","Energy Restore",85227,"Energy Restore","106/130"],
 ["Energy Switch","Energy Switch",85257,"Energy Switch","107/130"],
 ["Night Pokémon Center","Night Pokémon Center",87753,"Night Pokemon Center","108/130"],
 ["PlusPower","PlusPower",88176,"PlusPower","109/130"],
 ["Poké Ball","Poké Ball",88186,"Poke Ball","110/130"],
 ["Pokédex HANDY910is","Pokédex HANDY910is",88202,"Pokedex (HANDY910is)","111/130"],
 ["Professor Rowan","Professor Rowan",88407,"Professor Rowan","112/130"],
 ["Rival","Rival",88764,"Rival","113/130"],
 ["Speed Stadium","Speed Stadium",89443,"Speed Stadium","114/130"],
 ["Super Scoop Up","Super Scoop Up",89638,"Super Scoop Up","115/130"],
 ["Warp Point","Warp Point",90481,"Warp Point","116/130"],
 ["Energy Search","Energy Search",85245,"Energy Search","117/130"],
 ["Potion","Potion",88342,"Potion","118/130"],
 ["Switch","Switch",89715,"Switch","119/130"],
 ["Empoleon","Empoleon LV.X [Supreme Command | Hydro Impact]",85206,"Empoleon LV.X","120/130"],
 ["Infernape","Infernape LV.X [Burning Head | Flare Up]",86281,"Infernape LV.X","121/130"],
 ["Torterra","Torterra LV.X [Forest Murmurs | Vigorous Dash]",89989,"Torterra LV.X","122/130"],
 ["Grass Energy","Grass Energy",85878,"Grass Energy","123/130"],
 ["Fire Energy","Fire Energy",85463,"Fire Energy","124/130"],
 ["Water Energy","Water Energy",90510,"Water Energy","125/130"],
 ["Lightning Energy","Lightning Energy",86767,"Lightning Energy","126/130"],
 ["Psychic Energy","Psychic Energy",88423,"Psychic Energy","127/130"],
 ["Fighting Energy","Fighting Energy",85442,"Fighting Energy","128/130"],
 ["Darkness Energy","Darkness Energy",84676,"Darkness Energy","129/130"],
 ["Metal Energy","Metal Energy",87349,"Metal Energy","130/130"],
];
const extras={"7":["em-uk-national",1539,228815,"Luxray - 7/130 (National Championships)","007/130",0,0,""],"112":["professor-program",2332,176634,"Professor Rowan (2007)","112/130",450658,3108,"Professor Rowan"]};
const via='verified Diamond & Pearl Base Set printing via TCGCSV';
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
const namesMatch=(v,name,n)=>v===name || (n>=120&&n<=122&&v===name+' LV.X') ||
 (n>=65&&n<=68&&String(v).replace(/[\[\]]/g,'')===name);
export function applyDiamondPearlBasePrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={diamondPearlBaseBasePrices:0,diamondPearlBaseReverses:0,diamondPearlBaseExtras:0};
 for(const [index,[name,cmTitle,tcgId,tcgTitle,number]] of cards.entries()){
  const n=index+1,id='dp1-'+n,card=snapshot.cards[id],old=previous?.cards?.[id];
  const exact=c=>c?.setId==='dp1'&&namesMatch(c.name,name,n)&&String(c.number)===String(n);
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
  const baseFinish=n<=17||(n>=120&&n<=122)?'holo':'normal', base=printing(baseFinish), cmId=277499+n;
  const quote=resolve(base,cmId,1555,cmTitle,'',1430,tcgId,tcgTitle,number,baseFinish==='holo'?'Holofoil':'Normal');
  if(add(base,quote))stats.diamondPearlBaseBasePrices++;
  if(n<=119){
   const reverse=printing('reverse');
   if(add(reverse,resolve(reverse,cmId,1555,cmTitle,'-holo',1430,tcgId,tcgTitle,number,'Reverse Holofoil')))stats.diamondPearlBaseReverses++;
  }

  const extra=extras[n];
  if(extra){
   const [tag,group,product,title,printed,cmId,expansion,listing]=extra;
   const variant=printing('normal','',[tag]);
   const value=resolve(variant,cmId,expansion,listing,'',group,product,title,printed,'Normal');
   if(add(variant,value))stats.diamondPearlBaseExtras++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:253,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
