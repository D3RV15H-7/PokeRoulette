import {trendProblem,usableWeekly,rollingAverageFallbackField} from "./weekly-market-policy.mjs";

// #1–95, and only those numbers, have an expansion-stamped booster parallel.
// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/deoxys_checklist.pdf
const DEOXYS = {
 1:["Altaria",276404,"Altaria [Safeguard | Double Wing Attack | Dive]",83514,"Altaria","1/107"],
 2:["Beautifly",276405,"Beautifly [Hunch | Luring Antenna | Cutting Wind]",83757,"Beautifly","2/107"],
 3:["Breloom",276406,"Breloom [Leaf Poison | Hustle Punch]",83955,"Breloom","3/107"],
 4:["Camerupt",276407,"Camerupt [Back Burner | Split Bomb]",97749,"Camerupt","4/107"],
 5:["Claydol",276408,"Claydol [Psychic Trace | Ancient Mantra]",84334,"Claydol","5/107"],
 6:["Crawdaunt",276409,"Crawdaunt [Dark protection | Bubblebeam | Cross-cut]",84463,"Crawdaunt","6/107"],
 7:["Dusclops",276410,"Dusclops [Psychic Removal | Powerful Hand]",85025,"Dusclops","7/107"],
 8:["Gyarados",276411,"Gyarados [Dragon Spark | Full Retaliation | Pulverize]",85991,"Gyarados","8/107"],
 9:["Jirachi",276412,"Jirachi [Wishing Star | Metallic Blow]",86327,"Jirachi","9/107"],
 10:["Ludicolo",276413,"Ludicolo [Swing Dance | Healing Steps | Circular Steps]",86897,"Ludicolo - 010/107","10/107"],
 11:["Metagross",276414,"Metagross [Super Connectivity | Link Blast]",87337,"Metagross","11/107"],
 12:["Mightyena",276415,"Mightyena [Seek Out | Pull Away]",87445,"Mightyena","12/107"],
 13:["Ninjask",276416,"Ninjask [Fast Protection | Swords Dance | Slash]",87785,"Ninjask","13/107"],
 14:["Shedinja",276417,"Shedinja [Empty Shell | Extra Curse]",89118,"Shedinja","14/107"],
 15:["Slaking",276418,"Slaking [Lazy Aura | Amnesia | Lazy Headbutt]",89289,"Slaking","15/107"],
 16:["Deoxys",276419,"Deoxys [Form Change | Link Blast]",84763,"Deoxys (Normal Forme)","16/107"],
 17:["Deoxys",276420,"Deoxys [Form Change | Energy Crush]",84759,"Deoxys (Attack Forme)","17/107"],
 18:["Deoxys",276421,"Deoxys [Form Change | Barrier Attack]",84761,"Deoxys (Defense Forme)","18/107"],
 19:["Ludicolo",276422,"Ludicolo [Happy Dance | Water Punch]",86898,"Ludicolo - 019/107","19/107"],
 20:["Magcargo",276423,"Magcargo [Smooth Over | Knock Over | Combustion]",87013,"Magcargo - 020/107","20/107"],
 21:["Pelipper",276424,"Pelipper [Bay Dance | Aqua Sonic]",87976,"Pelipper","21/107"],
 22:["Rayquaza",276425,"Rayquaza [Dragon Aura | Tumbling Attack]",88625,"Rayquaza","22/107"],
 23:["Sableye",276426,"Sableye [Night Vision | Slash | Limitation]",88848,"Sableye","23/107"],
 24:["Seaking",276427,"Seaking [Triple Breach | Rend]",89025,"Seaking","24/107"],
 25:["Shiftry",276428,"Shiftry [Fan Action | Stadium Power]",89155,"Shiftry","25/107"],
 26:["Skarmory",276429,"Skarmory [Metallic Lift | Spearhead | Heavy Metal]",89238,"Skarmory","26/107"],
 27:["Tropius",276430,"Tropius [Tropical Motion | Miracle Blow | Stomp]",90058,"Tropius","27/107"],
 28:["Whiscash",276431,"Whiscash [Raging Tremble | Dwindling Wave]",90575,"Whiscash","28/107"],
 29:["Xatu",276432,"Xatu [Mirror Coat | Dazzle Dance | Psyloop]",90663,"Xatu","29/107"],
 30:["Donphan",276433,"Donphan [Spinning Horn | Rock Hurl]",84873,"Donphan","30/107"],
 31:["Golbat",276434,"Golbat [Self-control | Spiral Drain]",85794,"Golbat","31/107"],
 32:["Grumpig",276435,"Grumpig [Carefree | Hypnoblast | Extra Ball]",85965,"Grumpig","32/107"],
 33:["Lombre",276436,"Lombre [Aqua Lift | Ambush]",86816,"Lombre - 033/107","33/107"],
 34:["Lombre",276437,"Lombre [Natural Cure | Blot]",86817,"Lombre - 034/107","34/107"],
 35:["Lotad",276438,"Lotad [Surprise]",86833,"Lotad - 035/107","35/107"],
 36:["Lunatone",276439,"Lunatone [Moonglow | Foresight | Target Beam]",86924,"Lunatone","36/107"],
 37:["Magcargo",276440,"Magcargo [Headbutt | Burning Ball]",87014,"Magcargo - 037/107","37/107"],
 38:["Manectric",276441,"Manectric [Thunder Spear | Magnetic Tackle]",87155,"Manectric","38/107"],
 39:["Masquerain",276442,"Masquerain [Intimidating Pattern | Stun Spore]",87246,"Masquerain","39/107"],
 40:["Metang",276443,"Metang [Psychic Boom | Quick Blow]",87375,"Metang","40/107"],
 41:["Minun",276444,"Minun [Sniff Out | Negative Spark]",87484,"Minun","41/107"],
 42:["Nosepass",276445,"Nosepass [Magnetic Reversal | Sharpen]",87798,"Nosepass","42/107"],
 43:["Nuzleaf",276446,"Nuzleaf [Eerie Light | One-Two Strike]",87821,"Nuzleaf","43/107"],
 44:["Plusle",276447,"Plusle [Call for Family | Positive Spark]",88164,"Plusle","44/107"],
 45:["Shelgon",276448,"Shelgon [Hard Protection | Rock Smash]",89125,"Shelgon","45/107"],
 46:["Silcoon",276449,"Silcoon [Ram | Advanced Armor]",89211,"Silcoon","46/107"],
 47:["Solrock",276450,"Solrock [Sunbeam | Scorching Light | Reflected Beam]",89426,"Solrock","47/107"],
 48:["Starmie",276451,"Starmie [Core Guard | Energy Flip | Psychic Boom]",89533,"Starmie","48/107"],
 49:["Swellow",276452,"Swellow [Mid-air Crush | Nosedive]",89691,"Swellow","49/107"],
 50:["Vigoroth",276453,"Vigoroth [Vigorous Aura | Scratch]",90368,"Vigoroth","50/107"],
 51:["Weezing",276454,"Weezing [Liability | Smogscreen]",90560,"Weezing","51/107"],
 52:["Bagon",276455,"Bagon [Singe | Doubleslap]",83695,"Bagon","52/107"],
 53:["Baltoy",276456,"Baltoy [Spinning Attack | Selfdestruct]",83712,"Baltoy","53/107"],
 54:["Barboach",276457,"Barboach [Amnesia | Tackle]",83727,"Barboach","54/107"],
 55:["Beldum",276458,"Beldum [Flip Over]",83785,"Beldum","55/107"],
 56:["Carvanha",276459,"Carvanha [Sharp Fin | Rage]",84112,"Carvanha","56/107"],
 57:["Corphish",276460,"Corphish [Exoskeleton | Double Chop]",84432,"Corphish","57/107"],
 58:["Duskull",276461,"Duskull [Paralyzing Gaze | Will-o'-the-wisp]",85046,"Duskull","58/107"],
 59:["Electrike",276462,"Electrike [High Voltage | Gnaw]",85132,"Electrike - 059/107","59/107"],
 60:["Electrike",276463,"Electrike [Recharge | Quick Attack]",85133,"Electrike - 060/107","60/107"],
 61:["Goldeen",276464,"Goldeen [Supersonic | Waterfall]",85806,"Goldeen","61/107"],
 62:["Koffing",276465,"Koffing [Smog | DX]",86494,"Koffing","62/107"],
 63:["Lotad",276466,"Lotad [Rain Splash | Aqua Wave]",86834,"Lotad - 063/107","63/107"],
 64:["Magikarp",276467,"Magikarp [Leap Out | Rage]",87028,"Magikarp","64/107"],
 65:["Makuhita",276468,"Makuhita [Thrust | Rising Lunge]",87128,"Makuhita","65/107"],
 66:["Natu",276469,"Natu [Mirror Coat | Razor Wind]",87684,"Natu","66/107"],
 67:["Nincada",276470,"Nincada [Dig Under | Scratch]",87759,"Nincada","67/107"],
 68:["Numel",276471,"Numel [Dense | Ram]",87809,"Numel","68/107"],
 69:["Phanpy",276472,"Phanpy [Corkscrew Punch | Double Spin]",87999,"Phanpy","69/107"],
 70:["Poochyena",276473,"Poochyena [Surprise | Sharp Fang]",88296,"Poochyena","70/107"],
 71:["Seedot",276474,"Seedot [Collect | Quick Attack]",89039,"Seedot","71/107"],
 72:["Shroomish",276475,"Shroomish [Stun Spore | Trip Over]",89183,"Shroomish","72/107"],
 73:["Slakoth",276476,"Slakoth [Yawn | Flail]",89296,"Slakoth","73/107"],
 74:["Slugma",276477,"Slugma [Collect | Combustion]",89342,"Slugma - 074/107","74/107"],
 75:["Slugma",276478,"Slugma [Magma Ring | Flare]",89343,"Slugma - 075/107","75/107"],
 76:["Spoink",276479,"Spoink [Hypnotic Gaze | Flop]",89472,"Spoink","76/107"],
 77:["Staryu",276480,"Staryu [Rapid Spin]",89547,"Staryu","77/107"],
 78:["Surskit",276481,"Surskit [Agility | DX]",89648,"Surskit","78/107"],
 79:["Swablu",276482,"Swablu [Fluff | Peck]",89654,"Swablu","79/107"],
 80:["Taillow",276483,"Taillow [Fly]",89732,"Taillow","80/107"],
 81:["Wingull",276484,"Wingull [Quick Attack]",90607,"Wingull","81/107"],
 82:["Wurmple",276485,"Wurmple [Ascension | Miracle Essence]",90649,"Wurmple","82/107"],
 83:["Zubat",276486,"Zubat [Self-control | Bite]",90772,"Zubat","83/107"],
 84:["Balloon Berry",276487,"Balloon Berry",83706,"Balloon Berry","84/107"],
 85:["Crystal Shard",276488,"Crystal Shard",84520,"Crystal Shard","85/107"],
 86:["Energy Charge",276489,"Energy Charge",85211,"Energy Charge","86/107"],
 87:["Lady Outing",276490,"Lady Outing",86572,"Lady Outing","87/107"],
 88:["Master Ball",276491,"Master Ball",87253,"Master Ball","88/107"],
 89:["Meteor Falls",276492,"Meteor Falls",87392,"Meteor Falls","89/107"],
 90:["Professor Cozmo's Discovery",276493,"Professor Cozmo's Discovery",88384,"Professor Cozmo's Discovery","90/107"],
 91:["Space Center",276494,"Space Center",89434,"Space Center","91/107"],
 92:["Strength Charm",276495,"Strength Charm",89575,"Strength Charm","92/107"],
 93:["Boost Energy",276496,"Boost Energy",83938,"Boost Energy","93/107"],
 94:["Heal Energy",276497,"Heal Energy",86037,"Heal Energy","94/107"],
 95:["Scramble Energy",276498,"Scramble Energy",88987,"Scramble Energy","95/107"],
 98:["Deoxys ex",276501,"Deoxys ex [Form Change | Psyburst]",84770,"Deoxys ex (Attack Forme)","98/107"],
 105:["Latias ☆",276508,"Latias Gold Star [Healing Light | Shooting Star]",86658,"Latias Star","105/107"],
 106:["Latios ☆",276509,"Latios Gold Star [Miraculous Light | Shining Star]",86672,"Latios Star","106/107"],
 107:["Rayquaza ☆",276510,"Rayquaza Gold Star [Spiral Rush | Holy Star]",88636,"Rayquaza Star","107/107"],
};

const group=1404, expansion=1546, via='verified EX Deoxys printing via TCGCSV';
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
function cmQuote(direct,now,id,title,suffix='',reviewSpike=false){
 if(!fresh(direct?.updated,now))return null;
 const p=direct.catalogue?.get(id), g=direct.guide?.get(id);
 if(p?.idProduct!==id||p.idExpansion!==expansion||p.name!==title||g?.idProduct!==id)return null;
 const get=f=>g[f+suffix];
 // Manectric Prerelease is thinly traded. When both recent averages agree
 // and Trend is over twice both, use the corroborated 7-day estimate.
 const w=get('avg7'),m=get('avg30'),t=get('trend'),low=get('low');
 const spike=reviewSpike&&positive(w)&&positive(m)&&Math.max(w,m)<=1.5*Math.min(w,m)&&t>2*Math.max(w,m);
 const field=!spike&&!trendProblem(t,w,m,low)?'trend':
  usableWeekly(w,m,get('avg1'),low)?'avg7':rollingAverageFallbackField(get);
 return field&&positive(get(field))?{amount:get(field),currency:'EUR',
  source:field==='trend'?'Cardmarket trend':field==='avg30'?'Cardmarket 30-day avg':'Cardmarket 7-day avg',productId:id,field,fieldSuffix:suffix,
  updated:direct.updated,via:'Cardmarket daily extract'}:null;
}
function tcgQuote(feeds,now,g,id,title,number,bucket){
 const data=feeds?.[g];
 if(!fresh(data?.updated,now))return null;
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
 4:[84089,'Camerupt - 4/107 (EX Deoxys)','004/107','Normal'],
 14:[228156,'Shedinja - 14/107','014/107','Normal'],
 16:[174493,'Deoxys - 16/107 (EX Deoxys)','016/107','Holofoil'],
 22:[43053,'Rayquaza - 22/107','022/107','Holofoil']
};
export function applyDeoxysPrices(snapshot,previous,feeds,direct,now){
 const stats={deoxysStampedReverses:0,deoxysHoloBases:0,deoxysDeckPrints:0,deoxysPrerelease:0};
 for(const [n,[name,cmId,cmTitle,tcgId,tcgTitle,number]] of Object.entries(DEOXYS)){
  const id='ex8-'+n,card=snapshot.cards[id],old=previous?.cards?.[id];
  const exact=c=>c?.setId==='ex8'&&c.name===name&&String(c.number)===n&&
    c.identityStatus!=='conflict'&&c.noPriceReason!=='identity_conflict';
  if(!exact(card))continue;
  const prior=exact(old)?old.printingQuotes||[]:[];
  const rows=[...(card.printingQuotes||[])];
  const saved=(isRow,...args)=>{
   for(const src of [prior,rows]){
    const matches=src.filter(r=>isRow(r.printing)&&retain(r.quote,now,...args));
    if(matches.length===1)return matches[0].quote;
   }
   return null;
  };
  const put=(printing,isRow,quote)=>{
   for(let i=rows.length-1;i>=0;i--)if(isRow(rows[i].printing))rows.splice(i,1);
   rows.push({printing,quote:quote||null,reason:quote?null:'verified_printing_quote_unavailable'});
   return Boolean(quote);
  };
  if(+n<=95){
   const q=cmQuote(direct,now,cmId,cmTitle,'-holo')||
    tcgQuote(feeds,now,group,tcgId,tcgTitle,number,'Reverse Holofoil')||
    saved(isStampedReverse,cmId,tcgId,'Reverse Holofoil','-holo');
   if(put(print('reverse','',['set-logo']),isStampedReverse,q))stats.deoxysStampedReverses++;
  }
  if(deck[n]){
   const spec=deck[n],holo=spec[3]==='Holofoil',type=holo?'holo':'normal',foil=holo?'cosmos':'';
   const isDeck=p=>match(type,foil)(p)||(holo&&match(type,'pixel-cosmos')(p));
   const q=tcgQuote(feeds,now,1840,...spec)||saved(isDeck,null,spec[0],spec[3]);
   if(put(print(type,foil),isDeck,q))stats.deoxysDeckPrints++;
  }
  if(n==='38'){
   const promo=match('normal','','pre-release');
   const q=cmQuote(direct,now,882854,cmTitle,'',true)||
    tcgQuote(feeds,now,1423,153078,'Manectric - 38/107 (Prerelease)','38/107','Normal')||
    saved(promo,882854,153078,'Normal');
   if(put(print('normal','',['pre-release']),promo,q))stats.deoxysPrerelease++;
  }
  let base;
  const fix=+n>=96;
  if(fix){
   const holo=match('holo');
   base=cmQuote(direct,now,cmId,cmTitle)||
    tcgQuote(feeds,now,group,tcgId,tcgTitle,number,'Holofoil')||
    saved(holo,cmId,tcgId,'Holofoil');
   if(put(print('holo'),holo,base))stats.deoxysHoloBases++;
  }
  snapshot.cards[id]={...card,printingQuotes:rows,printingQuotesVersion:252,
   ...(fix?{baseFinish:'holo',quote:base||null,rejectCachedQuote:true,
    noPriceReason:base?null:'verified_printing_quote_unavailable'}:{})};
 }
 return stats;
}
