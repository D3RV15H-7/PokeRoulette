import {trendProblem,usableWeekly,rollingAverageFallbackField} from "./weekly-market-policy.mjs";

// Reviewed against Pokémon's English checklist and exact market listings.
// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/unseenforces_checklist.pdf
const BOOSTER={
 1:["Ampharos",276647,"Ampharos [Energy Connect | Miraculous Thunder]",83540,"Ampharos","1/115"],
 2:["Ariados",276648,"Ariados [Reactive Poison | Spider Trap]",83616,"Ariados","2/115"],
 3:["Bellossom",276649,"Bellossom [Green Dance | Full Bloom]",83799,"Bellossom","3/115"],
 4:["Feraligatr",276650,"Feraligatr [Intimidating Fang | Pull Away | Tonnage]",85417,"Feraligatr","4/115"],
 5:["Flareon",276651,"Flareon [Fire Dance | Multi Burn]",85494,"Flareon","5/115"],
 6:["Forretress",276652,"Forretress [Spiky Shell | Pop]",85548,"Forretress","6/115"],
 7:["Houndoom",276653,"Houndoom [Lonesome | Tight Jaw | Flamethrower]",86206,"Houndoom","7/115"],
 8:["Jolteon",276654,"Jolteon [Attract Current | Multi Pulse]",86341,"Jolteon","8/115"],
 9:["Meganium",276655,"Meganium [Healing Aroma | Bouncy Move]",87291,"Meganium","9/115"],
 10:["Octillery",276656,"Octillery [Super Suction Cups | Standing By | Pulse Blast]",87831,"Octillery","10/115"],
 11:["Poliwrath",276657,"Poliwrath [Spiral Swirl | Beatdown | Hyper Splash]",88277,"Poliwrath","11/115"],
 12:["Porygon2",276658,"Porygon2 [3-D Reset | Data Retrieval | Scramble Trip]",88324,"Porygon2","12/115"],
 13:["Slowbro",276659,"Slowbro [Dual Armor | Parallel Gain | Rolling Tackle]",89305,"Slowbro","13/115"],
 14:["Slowking",276660,"Slowking [Item Search | Aftermath]",89314,"Slowking","14/115"],
 15:["Sudowoodo",276661,"Sudowoodo [Copy | Karate Chop]",89593,"Sudowoodo","15/115"],
 16:["Sunflora",276662,"Sunflora [Dazzle Dance | Green Blast]",89614,"Sunflora","16/115"],
 17:["Typhlosion",276663,"Typhlosion [Burning Aura | Flickering Flames | Rage]",90103,"Typhlosion","17/115"],
 18:["Ursaring",276664,"Ursaring [Intimidating Ring | Drag Off | Rock Smash]",90252,"Ursaring","18/115"],
 19:["Vaporeon",276665,"Vaporeon [Aqua Supply | Multi Bubble]",90282,"Vaporeon","19/115"],
 20:["Chansey",276666,"Chansey [Hyper Healing | Double Tackle]",84174,"Chansey","20/115"],
 21:["Cleffa",276667,"Cleffa [Baby Evolution | Eeeeeeek]",84365,"Cleffa","21/115"],
 22:["Electabuzz",276668,"Electabuzz [Stages of Evolution | Double Shock | Luster Blast]",85113,"Electabuzz","22/115"],
 23:["Elekid",276669,"Elekid [Baby Evolution | Magnetic Trip]",85170,"Elekid","23/115"],
 24:["Hitmonchan",276670,"Hitmonchan [Stages of Evolution | Heavy Punch | Speedy Uppercut]",86092,"Hitmonchan","24/115"],
 25:["Hitmonlee",276671,"Hitmonlee [Stages of Evolution | Stretch Kick | Mega Kick]",86105,"Hitmonlee","25/115"],
 26:["Hitmontop",276672,"Hitmontop [Stages of Evolution | Upward Kick | Spiral Kick]",86114,"Hitmontop","26/115"],
 27:["Ho-Oh",276673,"Ho-Oh [Gust | Sacred Fire]",86122,"Ho-Oh","27/115"],
 28:["Jynx",276674,"Jynx [Stages of Evolution | Freeze Light | Pure Power]",86375,"Jynx","28/115"],
 29:["Lugia",276675,"Lugia [Aeroblast | PCG]",86906,"Lugia","29/115"],
 30:["Murkrow",276676,"Murkrow [Night Song | Plunder]",87651,"Murkrow","30/115"],
 31:["Smoochum",276677,"Smoochum [Baby Evolution | Blown Kiss]",89361,"Smoochum","31/115"],
 32:["Stantler",276678,"Stantler [Screechy Voice | Push Away]",89503,"Stantler","32/115"],
 33:["Tyrogue",276679,"Tyrogue [Baby Evolution | Desperate Punch]",90129,"Tyrogue","33/115"],
 34:["Aipom",276680,"Aipom [Snappy Move | Snap Tail]",83488,"Aipom","34/115"],
 35:["Bayleef",276681,"Bayleef [Soothing Scent | Razor Leaf]",83746,"Bayleef","35/115"],
 36:["Clefable",276682,"Clefable [Shining Fingers | Extra Comet Punch]",84345,"Clefable","36/115"],
 37:["Corsola",276683,"Corsola [Cry for Help | Double Attack]",84440,"Corsola","37/115"],
 38:["Croconaw",276684,"Croconaw [Bite | Aqua Sonic]",84498,"Croconaw","38/115"],
 39:["Granbull",276685,"Granbull [Intimidating Fang | Crushing Blow | Double Lariat]",85863,"Granbull","39/115"],
 40:["Lanturn",276686,"Lanturn [Energy Stream | Take Down]",86605,"Lanturn","40/115"],
 41:["Magcargo",276687,"Magcargo [Dual Armor | Smokescreen | Extra Flame]",87015,"Magcargo","41/115"],
 42:["Miltank",276688,"Miltank [Thick Fat | Healing Milk | Body Slam]",87463,"Miltank","42/115"],
 43:["Noctowl",276689,"Noctowl [Spearhead | Surprise]",87792,"Noctowl","43/115"],
 44:["Quagsire",276690,"Quagsire [Dense | Mud Shot | Rock Hurl]",88471,"Quagsire","44/115"],
 45:["Quilava",276691,"Quilava [Smokescreen | Tackle]",88484,"Quilava","45/115"],
 46:["Scyther",276692,"Scyther [Twin Play | Agility]",88999,"Scyther","46/115"],
 47:["Shuckle",276693,"Shuckle [Extra-tight | Toxic]",89190,"Shuckle","47/115"],
 48:["Smeargle",276694,"Smeargle [Makeover | Split Spiral Punch]",89354,"Smeargle","48/115"],
 49:["Xatu",276695,"Xatu [Telekinesis | Psyshock]",90664,"Xatu","49/115"],
 50:["Yanma",276696,"Yanma [Grand Loop | Spinning Tail]",90684,"Yanma","50/115"],
 51:["Chikorita",276697,"Chikorita [Headbutt | Razor Leaf]",84277,"Chikorita","51/115"],
 52:["Chinchou",276698,"Chinchou [Thunder Wave | Razor Fin]",84305,"Chinchou","52/115"],
 53:["Clefairy",276699,"Clefairy [Pound | Lullaby]",84355,"Clefairy","53/115"],
 54:["Cyndaquil",276700,"Cyndaquil [Paralyzing Gaze | Fireworks]",84550,"Cyndaquil","54/115"],
 55:["Eevee",276701,"Eevee [Energy Evolution | Tail Whap]",85081,"Eevee","55/115"],
 56:["Flaaffy",276702,"Flaaffy [Thunder Wave | Thunder]",85478,"Flaaffy","56/115"],
 57:["Gligar",276703,"Gligar [Free Flight | Toxic Grip]",85765,"Gligar","57/115"],
 58:["Gloom",276704,"Gloom [Poisonpowder]",85783,"Gloom","58/115"],
 59:["Hoothoot",276705,"Hoothoot [Confuse Ray | Peck]",86171,"Hoothoot","59/115"],
 60:["Houndour",276706,"Houndour [Smog]",86227,"Houndour","60/115"],
 61:["Larvitar",276707,"Larvitar [Retaliate | Tackle]",86640,"Larvitar","61/115"],
 62:["Mareep",276708,"Mareep [Tackle]",87199,"Mareep","62/115"],
 63:["Natu",276709,"Natu [Telekinesis]",87685,"Natu","63/115"],
 64:["Oddish",276710,"Oddish [Stun Spore]",87842,"Oddish","64/115"],
 65:["Onix",276711,"Onix [Dig Deep | Mud Slap]",87881,"Onix","65/115"],
 66:["Pineco",276712,"Pineco [Ram | UF]",88127,"Pineco","66/115"],
 67:["Poliwag",276713,"Poliwag [Hypnosis | Wave Splash]",88258,"Poliwag","67/115"],
 68:["Poliwhirl",276714,"Poliwhirl [Energy Ball]",88266,"Poliwhirl","68/115"],
 69:["Porygon",276715,"Porygon [3-D Attack]",88309,"Porygon","69/115"],
 70:["Pupitar",276716,"Pupitar [Slash | Rock Throw]",88449,"Pupitar","70/115"],
 71:["Remoraid",276717,"Remoraid [Call for Family | Splash]",88696,"Remoraid","71/115"],
 72:["Slowpoke",276718,"Slowpoke [Fishing Tail | Trip Over]",89329,"Slowpoke","72/115"],
 73:["Slugma",276719,"Slugma [Yawn | Headbutt]",89344,"Slugma","73/115"],
 74:["Snubbull",276720,"Snubbull [Lick]",89414,"Snubbull","74/115"],
 75:["Spinarak",276721,"Spinarak [Stun Poison | Pierce]",89456,"Spinarak","75/115"],
 76:["Sunkern",276722,"Sunkern [Minor Errand-Running | Rollout]",89620,"Sunkern","76/115"],
 77:["Teddiursa",276723,"Teddiursa [Teary Eyes | Scratch]",89857,"Teddiursa","77/115"],
 78:["Totodile",276724,"Totodile [Splatter]",89997,"Totodile","78/115"],
 79:["Wooper",276725,"Wooper [Mud Shot | Tail Whap]",90635,"Wooper","79/115"],
 80:["Curse Powder",276726,"Curse Powder",84537,"Curse Powder","80/115"],
 81:["Energy Recycle System",276727,"Energy Recycle System",85217,"Energy Recycle System","81/115"],
 82:["Energy Removal 2",276728,"Energy Removal 2",85223,"Energy Removal 2","82/115"],
 83:["Energy Root",276729,"Energy Root",85235,"Energy Root","83/115"],
 84:["Energy Switch",276730,"Energy Switch",85255,"Energy Switch","84/115"],
 85:["Fluffy Berry",276731,"Fluffy Berry",85520,"Fluffy Berry","85/115"],
 86:["Mary's Request",276732,"Mary's Request",87243,"Mary's Request","86/115"],
 87:["Poké Ball",276733,"Poké Ball",88184,"Poke Ball","87/115"],
 88:["Pokémon Reversal",276734,"Pokémon Reversal",88235,"Pokemon Reversal","88/115"],
 89:["Professor Elm's Training Method",276735,"Professor Elm's Training Method",88390,"Professor Elm's Training Method","89/115"],
 90:["Protective Orb",276736,"Protective Orb",88411,"Protective Orb","90/115"],
 91:["Sitrus Berry",276737,"Sitrus Berry",89231,"Sitrus Berry","91/115"],
 92:["Solid Rage",276738,"Solid Rage",89419,"Solid Rage","92/115"],
 93:["Warp Point",276739,"Warp Point",90479,"Warp Point","93/115"],
 94:["Energy Search",276740,"Energy Search",85241,"Energy Search","94/115"],
 95:["Potion",276741,"Potion",88337,"Potion","95/115"],
 96:["Darkness Energy",276742,"Darkness Energy [Special]",84685,"Darkness Energy (Special)","96/115"],
 97:["Metal Energy",276743,"Metal Energy [Special]",87358,"Metal Energy (Special)","97/115"],
 98:["Boost Energy",276744,"Boost Energy",83939,"Boost Energy","98/115"],
 99:["Cyclone Energy",276745,"Cyclone Energy",84540,"Cyclone Energy","99/115"],
 100:["Warp Energy",276746,"Warp Energy",90473,"Warp Energy","100/115"],
 113:["Entei ☆",276759,"Entei Gold Star [Burning Turn | Detonation]",85275,"Entei Star","113/115"],
 114:["Raikou ☆",276760,"Raikou Gold Star [Lightning Turn | Meta Voltage]",88537,"Raikou Star","114/115"],
 115:["Suicune ☆",276761,"Suicune Gold Star [Splashing Turn | Cross Wind]",89608,"Suicune Star","115/115"],
};
// Cardmarket IDs are not in alphabetical order. The price and scan are
// bound to the printed letter, including !/28 and ?/28, not to "Unown".
const UNOWN={
 "!":[276638,90166],
 "?":[276646,90167],
 "A":[276620,90168],
 "B":[276619,90169],
 "C":[276625,90170],
 "D":[276628,90171],
 "E":[276627,90172],
 "F":[276629,90173],
 "G":[276630,90174],
 "H":[276632,90175],
 "I":[276631,90176],
 "J":[276626,90177],
 "K":[276621,90178],
 "L":[276634,90179],
 "M":[276622,90180],
 "N":[276624,90181],
 "O":[276623,90182],
 "P":[276633,90183],
 "Q":[276641,90184],
 "R":[276643,90185],
 "S":[276644,90186],
 "T":[276645,90187],
 "U":[276642,90188],
 "V":[276636,90189],
 "W":[276635,90190],
 "X":[276637,90191],
 "Y":[276640,90192],
 "Z":[276639,90193],
};

const group=1398, expansion=1548, via='verified EX Unseen Forces printing via TCGCSV';
const positive=v=>typeof v==='number'&&Number.isFinite(v)&&v>0;
const fresh=(date,now)=>{
 const age=Date.parse(now)-Date.parse(date);
 return age>=-3600000&&age<=7*86400000;
};
const print=(type,foil='',stamp=[])=>({type,foil,subtype:'',size:'standard',stamp});
const simple=p=>p?.size==='standard'&&!p.foil&&!p.subtype&&Array.isArray(p.stamp);
const isStampedReverse=p=>simple(p)&&(
 p.type==='reverse'&&!p.stamp.length||
 ['normal','holo','reverse'].includes(p.type)&&p.stamp.join()==='set-logo');
const match=(type,foil='',stamp='')=>p=>p?.type===type&&p.size==='standard'&&
 (p.foil||'')===foil&&!p.subtype&&p.stamp?.join()===stamp;
function cmQuote(direct,now,id,title,suffix='',review=''){
 if(!fresh(direct?.updated,now))return null;
 const p=direct.catalogue?.get(id), g=direct.guide?.get(id);
 if(p?.idProduct!==id||p.idExpansion!==expansion||p.name!==title||g?.idProduct!==id)return null;
 const get=f=>g[f+suffix];
 const w=get('avg7'),m=get('avg30'),t=get('trend'),low=get('low');
 const day=get('avg1');
 // A thin sale spiked Unown A's Trend while the latest day and week
 // agreed. Recheck the same corroboration every refresh.
 const spike=review==='unown-a'&&positive(w)&&positive(day)&&Math.max(w,day)<=1.5*Math.min(w,day)&&t>3*Math.max(w,day);
 // Isolated 2p/4p readings on these reviewed booster cards are not
 // market estimates when the weekly, monthly and latest sale are higher.
 const nominal=review==='nominal-base'&&positive(t)&&t<=0.05&&
   [day,w,m].every(v=>positive(v)&&v>=5*t);
 const field=!nominal&&!spike&&!trendProblem(t,w,m,low)?'trend':
  usableWeekly(w,m,day,low)?'avg7':rollingAverageFallbackField(get);
 return field&&positive(get(field))?{amount:get(field),currency:'EUR',
  source:field==='trend'?'Cardmarket trend':field==='avg30'?'Cardmarket 30-day avg':'Cardmarket 7-day avg',productId:id,field,fieldSuffix:suffix,
  updated:direct.updated,via:'Cardmarket daily extract'}:null;
}
function tcgQuote(feeds,now,g,id,title,number,bucket){
 const data=feeds?.[g];
 if(!fresh(data?.updated,now)||!Array.isArray(data.products)||!Array.isArray(data.prices))return null;
 const products=data.products.filter(p=>p.productId===id);
 const p=products[0],nums=p?.extendedData?.filter(f=>f.name==='Number')||[];
 if(products.length!==1||p.categoryId!==3||p.groupId!==g||p.name!==title||
    nums.length!==1||nums[0].value!==number)return null;
 const rows=data.prices.filter(q=>q.productId===id&&q.subTypeName===bucket);
 return rows.length===1&&positive(rows[0].marketPrice)?{amount:rows[0].marketPrice,currency:'USD',
  productId:id,source:'TCGplayer market',updated:data.updated,finishBucket:bucket,via}:null;
}
function retain(q,now,cm,tcg,bucket,suffix=''){
 return positive(q?.amount)&&fresh(q.updated,now)&&(
  q.currency==='EUR'&&q.productId===cm&&(q.fieldSuffix||'')===suffix&&
  ['Cardmarket 30-day avg','Cardmarket 7-day avg','Cardmarket trend'].includes(q.source)||
  q.currency==='USD'&&q.productId===tcg&&q.finishBucket===bucket&&q.via===via)?q:null;
}


const deck={
 4:[557368,"Feraligatr - 4/115","4/115","Normal"],
 9:[125051,"Meganium - 9/115 (EX Unseen Forces)","009/115","Normal"],
 13:[557367,"Slowbro - 13/115","13/115","Normal"],
 17:[97709,"Typhlosion - 17/115 (EX Unseen Forces)","017/115","Normal"],
 27:[181559,"Ho-Oh - 27/115 (Cosmos Holo)","027/115","Holofoil"],
 29:[97708,"Lugia - 29/115 (EX Unseen Forces)","029/115","Holofoil"],
};

const promo=match('normal','','pre-release');
const baseHolo=match('holo');
const symbol=value=>String(value||'').toUpperCase().replace(/%3F/g,'?');
function replaceQuote(rows,printing,isRow,quote){
 return [...rows.filter(r=>!isRow(r.printing)),{printing,quote,reason:quote?null:'verified_printing_quote_unavailable'}];
}
function retainRow(rows,isRow,now,...args){
 const matches=rows.filter(r=>isRow(r.printing)&&retain(r.quote,now,...args));
 return matches.length===1?matches[0].quote:null;
}
function baseResult(card,rows,q){
 return {...card,baseFinish:'holo',quote:q,printingQuotes:replaceQuote(rows,print('holo'),baseHolo,q),
   printingQuotesVersion:252,noFreshQuote:!q,rejectCachedQuote:true,
   ...(q?{identityStatus:'verified_numbered_base',noPriceReason:null,
      marketMatchReason:'exact_numbered_base_review'}:{noPriceReason:'verified_printing_quote_unavailable'})};
}
export function applyUnseenForcesPrices(snapshot,previous,feeds,direct,now){
 const stats={unseenForcesStampedReverses:0,unseenForcesGoldStars:0,unseenForcesNominalBases:0,unseenForcesDeckPrints:0,unseenForcesPrerelease:0,unseenForcesUnown:0};
 for(const [n,[name,cmId,cmTitle,tcgId,tcgTitle,number]] of Object.entries(BOOSTER)){
  const id='ex10-'+n,card=snapshot.cards[id],old=previous?.cards?.[id];
  const exact=c=>c?.setId==='ex10'&&c.name===name&&String(c.number)===n;
  if(!exact(card)||(+n<=100&&(card.identityStatus==='conflict'||card.noPriceReason==='identity_conflict')))continue;
  let rows=card.printingQuotes||[];
  const saved=(isRow,...args)=>retainRow(rows,isRow,now,...args)||
   (exact(old)?retainRow(old.printingQuotes||[],isRow,now,...args):null);
  if(+n>=113){
   const q=cmQuote(direct,now,cmId,cmTitle)||
    tcgQuote(feeds,now,group,tcgId,tcgTitle,number,'Holofoil')||saved(baseHolo,cmId,tcgId,'Holofoil');
   snapshot.cards[id]=baseResult(card,rows,q);
   if(q)stats.unseenForcesGoldStars++;
   continue;
  }
  const reverse=cmQuote(direct,now,cmId,cmTitle,'-holo')||
   tcgQuote(feeds,now,group,tcgId,tcgTitle,number,'Reverse Holofoil')||saved(isStampedReverse,cmId,tcgId,'Reverse Holofoil','-holo');
  rows=replaceQuote(rows,print('reverse','',['set-logo']),isStampedReverse,reverse);
  if(reverse)stats.unseenForcesStampedReverses++;
  let basePatch=null;
  if(['27','52','79'].includes(n)){
   const isBase=match('normal');
   const q=cmQuote(direct,now,cmId,cmTitle,'','nominal-base')||
    tcgQuote(feeds,now,group,tcgId,tcgTitle,number,'Normal')||saved(isBase,cmId,tcgId,'Normal');
   if(q){
    rows=replaceQuote(rows,print('normal'),isBase,q);
    basePatch={quote:q,baseFinish:'normal',rejectCachedQuote:true,noFreshQuote:false,noPriceReason:null};
    stats.unseenForcesNominalBases++;
   }
  }
  if(deck[n]){
   const spec=deck[n],type=spec[3]==='Holofoil'?'holo':'normal',foil=type==='holo'?'cosmos':'';
   const isDeck=p=>match(type,foil)(p)||(type==='holo'&&match(type,'pixel-cosmos')(p));
   const q=tcgQuote(feeds,now,1840,...spec)||saved(isDeck,null,spec[0],spec[3]);
   rows=replaceQuote(rows,print(type,foil),isDeck,q);
   if(q)stats.unseenForcesDeckPrints++;
  }
  if(n==='35'){
   const q=cmQuote(direct,now,882856,cmTitle)||
    tcgQuote(feeds,now,1423,232876,'Bayleef - 35/115 (Prerelease)','35/115','Normal')||saved(promo,882856,232876,'Normal');
   rows=replaceQuote(rows,print('normal','',['pre-release']),promo,q);
   if(q)stats.unseenForcesPrerelease++;
  }
  // Pokémon Rocks America was distributed at US events; the deck Holo
  // and both booster versions are separate and remain available.
  if(n==='29')rows=rows.filter(r=>!r.printing?.stamp?.includes('pokemon-rocks-america'));
  snapshot.cards[id]={...card,...basePatch,printingQuotes:rows,printingQuotesVersion:252};
 }
 for (const [letter,[cmId,tcgId]] of Object.entries(UNOWN)){
  const id='exu-'+(letter==='?'?'%3F':letter),card=snapshot.cards[id],old=previous?.cards?.[id];
  const exact=c=>c?.setId==='exu'&&c.name==='Unown'&&symbol(c.number)===letter;
  if(!exact(card))continue;
  const rows=card.printingQuotes||[];
  const q=cmQuote(direct,now,cmId,'Unown ['+letter+'] [Shuffle | Hidden Power]','',letter==='A'?'unown-a':'')||
   tcgQuote(feeds,now,group,tcgId,'Unown ('+letter+')',letter+'/28','Holofoil')||
   retainRow(rows,baseHolo,now,cmId,tcgId,'Holofoil')||
   (exact(old)?retainRow(old.printingQuotes||[],baseHolo,now,cmId,tcgId,'Holofoil'):null);
  // Never retain an unidentified TCGdex rollup or a different letter's
  // copied quote. These are single-printing cards.
  snapshot.cards[id]=baseResult(card,[],q);
  if(q)stats.unseenForcesUnown++;
 }
 return stats;
}
