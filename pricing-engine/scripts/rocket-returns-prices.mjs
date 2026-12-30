import {trendProblem,usableWeekly,rollingAverageFallbackField} from "./weekly-market-policy.mjs";

// Number, name, attacks, expansion and exact TCG group/number were
// cross-checked against Pokémon's English checklist and provider catalogues.
// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/teamrocket_checklist.pdf
// #1–95 are the only cards with a set-logo stamped booster parallel.
const ROCKET = {
 1:["Azumarill",276293,"Azumarill [Froth | Water Punch]",83682,"Azumarill","1/109"],
 2:["Dark Ampharos",276294,"Dark Ampharos [Darkest Impulse | Ram | Shock Bolt]",84562,"Dark Ampharos","2/109"],
 3:["Dark Crobat",276295,"Dark Crobat [Black Beam | Dark Drain | Skill Dive]",84577,"Dark Crobat","3/109"],
 4:["Dark Electrode",276296,"Dark Electrode [Darkness Navigation | Energy Bomb]",84591,"Dark Electrode","4/109"],
 5:["Dark Houndoom",276297,"Dark Houndoom [Shakedown | Dark Fire]",84611,"Dark Houndoom - 005/109","5/109"],
 6:["Dark Hypno",276298,"Dark Hypno [Dark Link | Black Magic]",84615,"Dark Hypno","6/109"],
 7:["Dark Marowak",276299,"Dark Marowak [Brick Smash | Hard Bone]",84627,"Dark Marowak","7/109"],
 8:["Dark Octillery",276300,"Dark Octillery [Black Suction Cups | Ink Blast]",84633,"Dark Octillery","8/109"],
 9:["Dark Slowking",276301,"Dark Slowking [Cunning | Litter]",84657,"Dark Slowking","9/109"],
 10:["Dark Steelix",276302,"Dark Steelix [Energy Link | Heavy Impact]",84658,"Dark Steelix","10/109"],
 11:["Jumpluff",276303,"Jumpluff [Buffer | Energy Crush]",86365,"Jumpluff","11/109"],
 12:["Kingdra",276304,"Kingdra [Dragon Veil | Hyper Whirlpool | Aqua Sonic]",86445,"Kingdra","12/109"],
 13:["Piloswine",276305,"Piloswine [Sheer Cold | Tonnage]",88117,"Piloswine","13/109"],
 14:["Togetic",276306,"Togetic [Holy Shield | Dive | Rainbow Moves]",89942,"Togetic","14/109"],
 15:["Dark Dragonite",276307,"Dark Dragonite [Dark Trance | Double Wing Attack | Claw Swipe]",84587,"Dark Dragonite","15/109"],
 16:["Dark Muk",276308,"Dark Muk [Sticky Goo | Slimy Water | Acidic Poison]",84631,"Dark Muk","16/109"],
 17:["Dark Raticate",276309,"Dark Raticate [Dark Seed | Spread Poison]",84650,"Dark Raticate","17/109"],
 18:["Dark Sandslash",276310,"Dark Sandslash [Poison Payback | Swift]",84651,"Dark Sandslash","18/109"],
 19:["Dark Tyranitar",276311,"Dark Tyranitar [Grind | Spinning Tail | Bite Off]",84661,"Dark Tyranitar - 019/109","19/109"],
 20:["Dark Tyranitar",276312,"Dark Tyranitar [Sand Damage | Second Strike]",84662,"Dark Tyranitar - 020/109","20/109"],
 21:["Delibird",276313,"Delibird [Gift Exchange | Souvenir]",84747,"Delibird","21/109"],
 22:["Furret",276314,"Furret [Quick Change | Quick Tail Smash]",85591,"Furret","22/109"],
 23:["Ledian",276315,"Ledian [Powder Protection | Split Spiral Punch | Tackle]",86693,"Ledian","23/109"],
 24:["Magby",276316,"Magby [Baby Evolution | Detour]",87003,"Magby","24/109"],
 25:["Misdreavus",276317,"Misdreavus [Dark Spell | Hide in Shadows]",87504,"Misdreavus","25/109"],
 26:["Quagsire",276318,"Quagsire [Saturation | Hyper Pump]",88470,"Quagsire","26/109"],
 27:["Qwilfish",276319,"Qwilfish [Spiny | Stun Poison]",88493,"Qwilfish","27/109"],
 28:["Yanma",276320,"Yanma [Quick Charge | Swift]",90683,"Yanma","28/109"],
 29:["Dark Arbok",276321,"Dark Arbok [Swallow Up | Extra Poison]",84565,"Dark Arbok","29/109"],
 30:["Dark Ariados",276322,"Dark Ariados [Super Poison Breath | Breaking Impact]",84567,"Dark Ariados","30/109"],
 31:["Dark Dragonair",276323,"Dark Dragonair [Evolutionary Light | Dragon Rage]",84582,"Dark Dragonair - 031/109","31/109"],
 32:["Dark Dragonair",276324,"Dark Dragonair [Double Tackle | Crushing Blow]",84583,"Dark Dragonair - 032/109","32/109"],
 33:["Dark Flaaffy",276325,"Dark Flaaffy [Thunder Slash | Headbutt]",84596,"Dark Flaaffy","33/109"],
 34:["Dark Golbat",276326,"Dark Golbat [Night Ambush]",84603,"Dark Golbat","34/109"],
 35:["Dark Golduck",276327,"Dark Golduck [Darkness Shield | Cold Crush]",84605,"Dark Golduck","35/109"],
 36:["Dark Gyarados",276328,"Dark Gyarados [Dark Scale | Sharp Fang | Dark Streak]",84608,"Dark Gyarados","36/109"],
 37:["Dark Houndoom",276329,"Dark Houndoom [Fire Breath | Fire Payback]",84612,"Dark Houndoom - 037/109","37/109"],
 38:["Dark Magcargo",276330,"Dark Magcargo [Energy Press | Linear Attack]",84623,"Dark Magcargo","38/109"],
 39:["Dark Magneton",276331,"Dark Magneton [Magnetic Lines | Poison Pulse]",84626,"Dark Magneton","39/109"],
 40:["Dark Pupitar",276332,"Dark Pupitar [Explosive Evolution | Double Tackle]",84643,"Dark Pupitar - 040/109","40/109"],
 41:["Dark Pupitar",276333,"Dark Pupitar [Dark Streak | Rock Tumble]",84644,"Dark Pupitar - 041/109","41/109"],
 42:["Dark Weezing",276334,"Dark Weezing [Methane Leak | Smog | Darkness Charge]",84673,"Dark Weezing","42/109"],
 43:["Heracross",276335,"Heracross [Crust | Get Even]",86063,"Heracross","43/109"],
 44:["Magmar",276336,"Magmar [Dump and Draw | Flame Tail]",87045,"Magmar","44/109"],
 45:["Mantine",276337,"Mantine [Ripples | Aqua Slash]",87182,"Mantine","45/109"],
 46:["Rocket's Meowth",276338,"Rocket's Meowth [Snatch and Run | Miraculous Comeback]",88775,"Rocket's Meowth","46/109"],
 47:["Rocket's Wobbuffet",276339,"Rocket's Wobbuffet [Dark Aid | Amnesia]",88799,"Rocket's Wobbuffet","47/109"],
 48:["Seadra",276340,"Seadra [Confuse Ray | Aqua Trick]",89014,"Seadra","48/109"],
 49:["Skiploom",276341,"Skiploom [Buffer | Miracle Powder]",89255,"Skiploom","49/109"],
 50:["Togepi",276342,"Togepi [Yawn | Mini-Metronome]",89933,"Togepi","50/109"],
 51:["Cubone",276343,"Cubone [Look for Friends | Bonemerang]",84532,"Cubone","51/109"],
 52:["Dratini",276344,"Dratini [Pound]",84933,"Dratini - 052/109","52/109"],
 53:["Dratini",276345,"Dratini [Dragon Song | Tail Strike]",84934,"Dratini - 053/109","53/109"],
 54:["Drowzee",276346,"Drowzee [Insomnia | Soothing Wave]",84974,"Drowzee","54/109"],
 55:["Ekans",276347,"Ekans [Tail Wrap]",85102,"Ekans","55/109"],
 56:["Grimer",276348,"Grimer [Taunt | Spit Poison]",85909,"Grimer","56/109"],
 57:["Hoppip",276349,"Hoppip [Buffer | Miracle Powder]",86180,"Hoppip","57/109"],
 58:["Horsea",276350,"Horsea [Water Plant | Swift]",86190,"Horsea","58/109"],
 59:["Houndour",276351,"Houndour [Rear Kick | Smokescreen]",86225,"Houndour - 059/109","59/109"],
 60:["Houndour",276352,"Houndour [Dark Lift | Firebreathing]",86226,"Houndour - 060/109","60/109"],
 61:["Koffing",276353,"Koffing [Knockout Gas | Gnaw]",86493,"Koffing","61/109"],
 62:["Larvitar",276354,"Larvitar [Fury Attack]",86637,"Larvitar - 062/109","62/109"],
 63:["Larvitar",276355,"Larvitar [Light Punch | Dig Drain]",86638,"Larvitar - 063/109","63/109"],
 64:["Ledyba",276356,"Ledyba [Call for Family | Beat]",86703,"Ledyba","64/109"],
 65:["Magikarp",276357,"Magikarp [Call for Friends]",87027,"Magikarp","65/109"],
 66:["Magnemite",276358,"Magnemite [Sonicboom]",87077,"Magnemite","66/109"],
 67:["Mareep",276359,"Mareep [Minor Errand-Running | Quick Attack]",87198,"Mareep","67/109"],
 68:["Marill",276360,"Marill [Minor Errand-Running]",87216,"Marill","68/109"],
 69:["Onix",276361,"Onix [Horn Rush | Granite Head]",87880,"Onix","69/109"],
 70:["Psyduck",276362,"Psyduck [Gentle Slap | Headache]",88437,"Psyduck","70/109"],
 71:["Rattata",276363,"Rattata [Scramble | Fury Swipes]",88616,"Rattata - 071/109","71/109"],
 72:["Rattata",276364,"Rattata [Call for Family | Snarl]",88617,"Rattata - 072/109","72/109"],
 73:["Remoraid",276365,"Remoraid [Energy Draw | Razor Fin]",88695,"Remoraid","73/109"],
 74:["Sandshrew",276366,"Sandshrew [Rear Kick | Swift]",88922,"Sandshrew","74/109"],
 75:["Sentret",276367,"Sentret [Friend Search | Surprise Attack]",89064,"Sentret","75/109"],
 76:["Slowpoke",276368,"Slowpoke [Dense | Bite]",89328,"Slowpoke","76/109"],
 77:["Slugma",276369,"Slugma [Singe | Heat Tackle]",89341,"Slugma","77/109"],
 78:["Spinarak",276370,"Spinarak [Collect | Rising Lunge]",89455,"Spinarak","78/109"],
 79:["Swinub",276371,"Swinub [Tackle | Rest]",89702,"Swinub","79/109"],
 80:["Voltorb",276372,"Voltorb [Psycho Waves | Thunder Wave]",90415,"Voltorb","80/109"],
 81:["Wooper",276373,"Wooper [Saturation | Wave Splash]",90634,"Wooper","81/109"],
 82:["Zubat",276374,"Zubat [Dark Streak | Ambush]",90771,"Zubat","82/109"],
 83:["Copycat",276375,"Copycat",84424,"Copycat","83/109"],
 84:["Pokémon Retriever",276376,"Pokémon Retriever",88234,"Pokemon Retriever","84/109"],
 85:["Pow! Hand Extension",276377,"Pow! Hand Extension",88352,"Pow! Hand Extension","85/109"],
 86:["Rocket's Admin.",276378,"Rocket's Admin.",88767,"Rocket's Admin.","86/109"],
 87:["Rocket's Hideout",276379,"Rocket's Hideout",88771,"Rocket's Hideout","87/109"],
 88:["Rocket's Mission",276380,"Rocket's Mission",88780,"Rocket's Mission","88/109"],
 89:["Rocket's Poké Ball",276381,"Rocket's Poké Ball",88784,"Rocket's Poke Ball","89/109"],
 90:["Rocket's Tricky Gym",276382,"Rocket's Tricky Gym",88798,"Rocket's Tricky Gym","90/109"],
 91:["Surprise! Time Machine",276383,"Surprise! Time Machine",89645,"Surprise! Time Machine","91/109"],
 92:["Swoop! Teleporter",276384,"Swoop! Teleporter",89728,"Swoop! Teleporter","92/109"],
 93:["Venture Bomb",276385,"Venture Bomb",90310,"Venture Bomb","93/109"],
 94:["Dark Metal Energy",276386,"Dark Metal Energy",84628,"Dark Metal Energy","94/109"],
 95:["R Energy",276387,"R Energy",88496,"R Energy","95/109"],
 107:["Mudkip ☆",276399,"Mudkip Gold Star [Whirlpool | Spring Back]",87616,"Mudkip Star","107/109"],
 108:["Torchic ☆",276400,"Torchic Gold Star [Fireworks | Spring Back]",89965,"Torchic Star","108/109"],
 109:["Treecko ☆",276401,"Treecko Gold Star [Tackle | Spring Back]",90046,"Treecko Star","109/109"],
};

const group=1428, expansion=1545, via='verified EX Team Rocket Returns printing via TCGCSV';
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
function cmQuote(direct,now,id,title,suffix=''){
 if(!fresh(direct?.updated,now))return null;
 const p=direct.catalogue?.get(id), g=direct.guide?.get(id);
 if(p?.idProduct!==id||p.idExpansion!==expansion||p.name!==title||g?.idProduct!==id)return null;
 const get=f=>g[f+suffix];
 const w=get('avg7'),m=get('avg30'),t=get('trend'),low=get('low');
 const field=!trendProblem(t,w,m,low)?'trend':
  usableWeekly(w,m,get('avg1'),low)?'avg7':rollingAverageFallbackField(get);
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


// The Jessie and James deck copies have their own TCGplayer products, not
// generic Normal/Holofoil rows from the booster product.
const deck={
 1:[125066,'Azumarill - 1/109 (EX Team Rocket Returns)','001/109','Normal'],
 7:[125065,'Dark Marowak - 7/109 (EX Team Rocket Returns)','007/109','Normal'],
 15:[97956,'Dark Dragonite - 15/109 (EX Team Rocket Returns)','015/109','Holofoil'],
 20:[97957,'Dark Tyranitar - 20/109 (EX Team Rocket Returns)','020/109','Holofoil']
};
export function applyRocketReturnsPrices(snapshot,previous,feeds,direct,now){
 const stats={rocketReturnsStampedReverses:0,rocketReturnsGoldStars:0,rocketReturnsDeckPrints:0,rocketReturnsPrerelease:0};
 for(const [n,[name,cmId,cmTitle,tcgId,tcgTitle,number]] of Object.entries(ROCKET)){
  const id='ex7-'+n,card=snapshot.cards[id],old=previous?.cards?.[id];
  const exact=c=>c?.setId==='ex7'&&c.name===name&&String(c.number)===n;
  if(!exact(card)||(+n<=95&&(card.identityStatus==='conflict'||card.noPriceReason==='identity_conflict')))continue;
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
   if(put(print('reverse','',['set-logo']),isStampedReverse,q))stats.rocketReturnsStampedReverses++;
  }
  if(deck[n]){
   const spec=deck[n],holo=spec[3]==='Holofoil',type=holo?'holo':'normal',foil=holo?'cosmos':'';
   const isDeck=p=>match(type,foil)(p)||(holo&&match(type,'pixel-cosmos')(p));
   const q=tcgQuote(feeds,now,1840,...spec)||saved(isDeck,null,spec[0],spec[3]);
   if(put(print(type,foil),isDeck,q))stats.rocketReturnsDeckPrints++;
  }
  if(n==='37'){
   // #37 V2 is the actual Prerelease. Its TCGplayer SKU is filed under
   // Holofoil although the exact product photo shows the flat stamped card.
   const promo=p=>match('normal','','pre-release')(p)||match('holo','','pre-release')(p);
   const q=cmQuote(direct,now,881787,cmTitle)||
    tcgQuote(feeds,now,1423,245913,'Dark Houndoom - 37/109 (Prerelease)','37/109','Holofoil')||
    saved(promo,881787,245913,'Holofoil');
   if(put(print('normal','',['pre-release']),promo,q))stats.rocketReturnsPrerelease++;
  }
  let base=null;
  if(+n>=107){
   // The ordinary Cardmarket price columns are the original Gold Stars.
   // The generic -holo columns must not manufacture a cheaper parallel.
   const holo=match('holo');
   base=cmQuote(direct,now,cmId,cmTitle)||
    tcgQuote(feeds,now,group,tcgId,tcgTitle,number,'Holofoil')||
    saved(holo,cmId,tcgId,'Holofoil');
   if(base){
    put(print('holo'),holo,base);
    stats.rocketReturnsGoldStars++;
   }
  }
  snapshot.cards[id]={...card,printingQuotes:rows,printingQuotesVersion:252,
   ...(base?{baseFinish:'holo',quote:base,noPriceReason:null,rejectCachedQuote:true,
     identityStatus:'verified_numbered_base',marketMatchReason:'exact_numbered_base_review'}:{})};
 }
 return stats;
}
