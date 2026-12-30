import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// Official checklist: https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/powerkeepers_checklist.pdf
// #1–91 have the booster parallel. Cross-checked printed collector numbers
// and names against TCGplayer group 1383 and the exact Cardmarket listings
// in expansion 1554; deck variants and prerelease have separate products.
export const POWER_KEEPERS = {
 1:["Aggron",277307,"Aggron [Terraforming | Metal Claw | Mix-Up]",83477,"Aggron","1/108"],
 2:["Altaria",277308,"Altaria [Synergy Effect | Surprise | Gust]",83515,"Altaria","2/108"],
 3:["Armaldo",277309,"Armaldo [Rock Blast | Mach Claw]",83620,"Armaldo","3/108"],
 4:["Banette",277310,"Banette [Grudge | Bench Manipulation]",83721,"Banette","4/108"],
 5:["Blaziken",277311,"Blaziken [Fire Starter | Fire Stream]",83908,"Blaziken","5/108"],
 6:["Charizard",277312,"Charizard [Combustion | Bursting Inferno]",84188,"Charizard","6/108"],
 7:["Cradily",277313,"Cradily [Evolutionary Call | Poison Ring]",84453,"Cradily","7/108"],
 8:["Delcatty",277314,"Delcatty [Energy Draw | Max Energy Source]",84739,"Delcatty","8/108"],
 9:["Gardevoir",277315,"Gardevoir [Psy Shadow | Energy Burst]",85634,"Gardevoir","9/108"],
 10:["Kabutops",277316,"Kabutops [Primal Stare | Luring Antenna | Blinding Scythe]",86398,"Kabutops","10/108"],
 11:["Machamp",277317,"Machamp [Overzealous | Brick Smash | Cross Chop]",86964,"Machamp","11/108"],
 12:["Raichu",277318,"Raichu [Plasma | Thunderbolt]",88509,"Raichu","12/108"],
 13:["Slaking",277319,"Slaking [Lazy | Critical Move]",89290,"Slaking","13/108"],
 14:["Dusclops",277320,"Dusclops [Dark Mind | Mysterious Light]",85027,"Dusclops","14/108"],
 15:["Lanturn",277321,"Lanturn [Energy Grouding | Lightning Strike]",86607,"Lanturn","15/108"],
 16:["Magneton",277322,"Magneton [Magnetic Field | Magnetic Force]",87106,"Magneton","16/108"],
 17:["Mawile",277323,"Mawile [Call for Family | Pull Away]",87260,"Mawile","17/108"],
 18:["Mightyena",277324,"Mightyena [Plunder | Dark Burst]",87446,"Mightyena","18/108"],
 19:["Ninetales",277325,"Ninetales [Safeguard | Quick Attack | Will-o'-the-wisp]",87771,"Ninetales","19/108"],
 20:["Omastar",277326,"Omastar [Pull Down | Hydrocannon]",87869,"Omastar","20/108"],
 21:["Pichu",277327,"Pichu [Baby Evolution | Cry for Help]",88017,"Pichu","21/108"],
 22:["Sableye",277328,"Sableye [Synergy Effect | Down Draw | Feint Attack]",88851,"Sableye","22/108"],
 23:["Seviper",277329,"Seviper [Sharp Fang | Toxic]",89085,"Seviper","23/108"],
 24:["Wobbuffet",277330,"Wobbuffet [Safeguard | Flip Over]",90619,"Wobbuffet","24/108"],
 25:["Zangoose",277331,"Zangoose [Thick Skin | Call for Family | Sharp Claws]",90705,"Zangoose","25/108"],
 26:["Anorith",277332,"Anorith [Solid Shell | Fury Cutter]",83560,"Anorith","26/108"],
 27:["Cacturne",277333,"Cacturne [Poison Structure | Pin Missile]",84079,"Cacturne","27/108"],
 28:["Charmeleon",277334,"Charmeleon [Scary Face | Flame Tail]",84230,"Charmeleon","28/108"],
 29:["Combusken",277335,"Combusken [Natural Cure | Lunge]",84410,"Combusken","29/108"],
 30:["Glalie",277336,"Glalie [Synergy Effect | Powder Snow | Double-edge]",85754,"Glalie","30/108"],
 31:["Kirlia",277337,"Kirlia [Hypnosis | Dream Eater]",86465,"Kirlia","31/108"],
 32:["Lairon",277338,"Lairon [Granite Head | Stomp]",86579,"Lairon","32/108"],
 33:["Machoke",277339,"Machoke [Steady Punch | Mega Kick]",86980,"Machoke","33/108"],
 34:["Medicham",277340,"Medicham [Vigorous Aura | Punch | Rolling Kick]",87274,"Medicham","34/108"],
 35:["Metang",277341,"Metang [Clear Body | Extra Comet Punch]",87377,"Metang","35/108"],
 36:["Nuzleaf",277342,"Nuzleaf [Fake Out | Gentle Slap]",87824,"Nuzleaf","36/108"],
 37:["Sealeo",277343,"Sealeo [Ice Beam]",89031,"Sealeo","37/108"],
 38:["Sharpedo",277344,"Sharpedo [Tight Jaw | Darkness Charge]",89098,"Sharpedo","38/108"],
 39:["Shelgon",277345,"Shelgon [Rage | Rolling Tackle]",89126,"Shelgon","39/108"],
 40:["Vibrava",277346,"Vibrava [Ram | Dragonbreath]",90336,"Vibrava","40/108"],
 41:["Vigoroth",277347,"Vigoroth [Strikes Back | Ambush]",90369,"Vigoroth","41/108"],
 42:["Aron",277348,"Aron [Dig Deep | Tackle]",83635,"Aron","42/108"],
 43:["Bagon",277349,"Bagon [Retaliate]",83696,"Bagon","43/108"],
 44:["Baltoy",277350,"Baltoy [Psybeam | Spinning Attack]",83715,"Baltoy","44/108"],
 45:["Beldum",277351,"Beldum [Magnetic Lines]",83787,"Beldum","45/108"],
 46:["Cacnea",277352,"Cacnea [Feint Attack]",84074,"Cacnea","46/108"],
 47:["Carvanha",277353,"Carvanha [Rough Skin | Gnaw]",84113,"Carvanha","47/108"],
 48:["Charmander",277354,"Charmander [Smokescreen]",84214,"Charmander","48/108"],
 49:["Chinchou",277355,"Chinchou [Positive Ion | Negative Ion | PK]",84307,"Chinchou","49/108"],
 50:["Duskull",277356,"Duskull [Surprise Attack]",85049,"Duskull","50/108"],
 51:["Kabuto",277357,"Kabuto [Fast Evolution | Double Scratch]",86385,"Kabuto","51/108"],
 52:["Lileep",277358,"Lileep [Surprise | Acid]",86788,"Lileep","52/108"],
 53:["Machop",277359,"Machop [Smash Punch | Submission]",86994,"Machop","53/108"],
 54:["Magnemite",277360,"Magnemite [Ram | Spark]",87080,"Magnemite","54/108"],
 55:["Meditite",277361,"Meditite [Psyshock | Cross Chop]",87283,"Meditite","55/108"],
 56:["Omanyte",277362,"Omanyte [Influence | Mud Shot]",87859,"Omanyte","56/108"],
 57:["Pikachu",277363,"Pikachu [Charge | Slam]",88084,"Pikachu","57/108"],
 58:["Poochyena",277364,"Poochyena [Double Kick]",88299,"Poochyena","58/108"],
 59:["Ralts",277365,"Ralts [Slap | Teleportation Burst]",88560,"Ralts","59/108"],
 60:["Seedot",277366,"Seedot [Nap | Double Spin]",89042,"Seedot","60/108"],
 61:["Shuppet",277367,"Shuppet [Bad Dream]",89199,"Shuppet","61/108"],
 62:["Skitty",277368,"Skitty [Tail Whip | Tackle]",89266,"Skitty","62/108"],
 63:["Slakoth",277369,"Slakoth [Amnesia | Scratch]",89297,"Slakoth","63/108"],
 64:["Snorunt",277370,"Snorunt [Pebble Throw | Double Headbutt]",89401,"Snorunt","64/108"],
 65:["Spheal",277371,"Spheal [Defense Curl | Aurora Beam]",89447,"Spheal","65/108"],
 66:["Swablu",277372,"Swablu [Fury Attack]",89656,"Swablu","66/108"],
 67:["Torchic",277373,"Torchic [Super Singe]",89959,"Torchic","67/108"],
 68:["Trapinch",277374,"Trapinch [Surprise Attack]",90022,"Trapinch","68/108"],
 69:["Vulpix",277375,"Vulpix [Confuse Ray | Ember]",90440,"Vulpix","69/108"],
 70:["Wynaut",277376,"Wynaut [Baby Evolution | Flail]",90656,"Wynaut","70/108"],
 71:["Battle Frontier",277377,"Battle Frontier",83741,"Battle Frontier","71/108"],
 72:["Drake's Stadium",277378,"Drake's Stadium",84921,"Drake's Stadium","72/108"],
 73:["Energy Recycle System",277379,"Energy Recycle System",85218,"Energy Recycle System","73/108"],
 74:["Energy Removal 2",277380,"Energy Removal 2",85224,"Energy Removal 2","74/108"],
 75:["Energy Switch",277381,"Energy Switch",85256,"Energy Switch","75/108"],
 76:["Glacia's Stadium",277382,"Glacia's Stadium",85751,"Glacia's Stadium","76/108"],
 77:["Great Ball",277383,"Great Ball",85897,"Great Ball","77/108"],
 78:["Master Ball",277384,"Master Ball",87255,"Master Ball","78/108"],
 79:["Phoebe's Stadium",277385,"Phoebe's Stadium",88010,"Phoebe's Stadium","79/108"],
 80:["Professor Birch",277386,"Professor Birch",88383,"Professor Birch","80/108"],
 81:["Scott",277387,"Scott",88976,"Scott","81/108"],
 82:["Sidney's Stadium",277388,"Sidney's Stadium",89203,"Sidney's Stadium","82/108"],
 83:["Steven's Advice",277389,"Steven's Advice",89568,"Steven's Advice","83/108"],
 84:["Claw Fossil",277390,"Claw Fossil [Jagged Stone]",84331,"Claw Fossil","84/108"],
 85:["Mysterious Fossil",277391,"Mysterious Fossil",87665,"Mysterious Fossil","85/108"],
 86:["Root Fossil",277392,"Root Fossil [Spongy Stone]",88813,"Root Fossil","86/108"],
 87:["Darkness Energy",277393,"Darkness Energy [Special]",84688,"Darkness Energy (Special)","87/108"],
 88:["Metal Energy",277394,"Metal Energy [Special]",87361,"Metal Energy (Special)","88/108"],
 89:["Multi Energy",277395,"Multi Energy",87633,"Multi Energy","89/108"],
 90:["Cyclone Energy",277396,"Cyclone Energy",84541,"Cyclone Energy","90/108"],
 91:["Warp Energy",277397,"Warp Energy",90474,"Warp Energy","91/108"],
};

const group=1383, expansion=1554, via='verified Power Keepers printing via TCGCSV';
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
 const field=!trendProblem(get('trend'),get('avg7'),get('avg30'),get('low'))?'trend':
  usableWeekly(get('avg7'),get('avg30'),get('avg1'),get('low'))?'avg7':rollingAverageFallbackField(get);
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
export function applyPowerKeepersPrices(snapshot,previous,feeds,direct,now){
 const stats={powerKeepersStampedReverses:0,powerKeepersSpecialPrints:0,powerKeepersDeckBases:0};
 for(const [n,[name,cmId,cmTitle,tcgId,tcgTitle,number]] of Object.entries(POWER_KEEPERS)){
  const id='ex16-'+n, card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='ex16'&&c.name===name&&String(c.number)===n;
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
   return !!quote;
  };
  const reverse=cmQuote(direct,now,cmId,cmTitle,'-holo')||
   tcgQuote(feeds,now,group,tcgId,tcgTitle,number,'Reverse Holofoil')||
   saved(isStampedReverse,cmId,tcgId,'Reverse Holofoil','-holo');
  if(put(print('reverse','',['set-logo']),isStampedReverse,reverse))stats.powerKeepersStampedReverses++;
  let base=null;
  if(n==='8'||n==='9'){
   const holo=match('holo'), normal=match('normal');
   // The non-holo Dark Blast / Mind Game copies are not in the booster
   // Holofoil price bucket. Keep the original green ownership key.
   const deck=n==='8'?177121:177122;
   base=tcgQuote(feeds,now,1840,deck,name+' - '+n+'/108 (EX Power Keepers)','00'+n+'/108','Normal')||
    saved(normal,null,deck,'Normal')||retain(card.quote,now,null,deck,'Normal');
   if(base&&put(print('normal'),normal,base))stats.powerKeepersDeckBases++;
   const q=tcgQuote(feeds,now,group,tcgId,tcgTitle,number,'Holofoil')||saved(holo,null,tcgId,'Holofoil');
   if(put(print('holo'),holo,q))stats.powerKeepersSpecialPrints++;
  }
  if(n==='14'||n==='18'){
   const cosmos=match('holo','cosmos'), dusclops=n==='14';
   const sku=dusclops?177120:177123;
   const title=dusclops?'Dusclops - 14/108 (EX Power Keepers)':'Mightyena - 18/108 (Cosmos Holo)';
   const q=tcgQuote(feeds,now,1840,sku,title,'0'+n+'/108','Holofoil')||saved(cosmos,null,sku,'Holofoil');
   if(put(print('holo','cosmos'),cosmos,q))stats.powerKeepersSpecialPrints++;
  }
  if(n==='27'){
   const prerelease=match('normal','','pre-release');
   const q=cmQuote(direct,now,882889,cmTitle)||
    tcgQuote(feeds,now,2374,270475,'Cacturne - 27/108 (Prerelease)','027/108','Normal')||
    saved(prerelease,882889,270475,'Normal');
   if(put(print('normal','',['pre-release']),prerelease,q))stats.powerKeepersSpecialPrints++;
  }
  snapshot.cards[id]={...card,printingQuotes:rows,printingQuotesVersion:252,
   ...(base?{baseFinish:'normal',quote:base,rejectCachedQuote:true,noPriceReason:null}:{} )};
 }
 return stats;
}
