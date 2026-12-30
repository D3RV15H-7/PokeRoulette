import {trendProblem,usableWeekly,rollingAverageFallbackField} from "./weekly-market-policy.mjs";

// Pokémon's checklist: #1–89 have a parallel; #90–101 have only one Holo.
// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/dragonfrontiers_checklist.pdf
const DRAGON_FRONTIERS = {
 1:["Ampharos δ",277206,"Ampharos δ Delta Species [Holon Veil | Delta Circle]",83549,"Ampharos (Delta Species)","1/101"],
 2:["Feraligatr δ",277207,"Feraligatr δ Delta Species [Battle Aura | Drag Off | Sharp Fang]",85423,"Feraligatr (Delta Species)","2/101"],
 3:["Heracross δ",277208,"Heracross δ Delta Species [Shining Horn | Dig Deep | Extra Claws]",86067,"Heracross (Delta Species)","3/101"],
 4:["Meganium δ",277209,"Meganium δ Delta Species [Evolutionary Call | Delta Reduction | Mega Impact]",87297,"Meganium (Delta Species)","4/101"],
 5:["Milotic δ",277210,"Milotic δ Delta Species [Sharing | Flare]",87458,"Milotic (Delta Species)","5/101"],
 6:["Nidoking δ",277211,"Nidoking δ Delta Species [Linear Attack | Dark Horn]",87701,"Nidoking (Delta Species)","6/101"],
 7:["Nidoqueen δ",277212,"Nidoqueen δ Delta Species [Invitation | Vengeance]",87712,"Nidoqueen (Delta Species)","7/101"],
 8:["Ninetales δ",277213,"Ninetales δ Delta Species [Volunteer | Trick Tail]",87781,"Ninetales (Delta Species)","8/101"],
 9:["Pinsir δ",277214,"Pinsir δ Delta Species [Armor | Delta Call | Guillotine]",88141,"Pinsir (Delta Species)","9/101"],
 10:["Snorlax δ",277215,"Snorlax δ Delta Species [Bedhead | Dozing]",89395,"Snorlax (Delta Species)","10/101"],
 11:["Togetic δ",277216,"Togetic δ Delta Species [Delta Copy | Wave Splash]",89946,"Togetic (Delta Species)","11/101"],
 12:["Typhlosion δ",277217,"Typhlosion δ Delta Species [Shady Move | Burning Ball]",90110,"Typhlosion (Delta Species)","12/101"],
 13:["Arbok δ",277218,"Arbok δ Delta Species [Burning Venom | Strangle]",83572,"Arbok (Delta Species)","13/101"],
 14:["Cloyster δ",277219,"Cloyster δ Delta Species [Solid Shell | Grind]",84376,"Cloyster (Delta Species)","14/101"],
 15:["Dewgong δ",277220,"Dewgong δ Delta Species [Delta Protection | Ice Beam | Surge]",84792,"Dewgong (Delta Species)","15/101"],
 16:["Gligar δ",277221,"Gligar δ Delta Species [Sting Turn | Tail Sting]",85770,"Gligar (Delta Species)","16/101"],
 17:["Jynx δ",277222,"Jynx δ Delta Species [Stages of Evolution | Fire Punch]",86378,"Jynx (Delta Species)","17/101"],
 18:["Ledian δ",277223,"Ledian δ Delta Species [Prowl | Metal Star]",86697,"Ledian (Delta Species)","18/101"],
 19:["Lickitung δ",277224,"Lickitung δ Delta Species [Lap Up | Delta Mind]",86724,"Lickitung (Delta Species)","19/101"],
 20:["Mantine δ",277225,"Mantine δ Delta Species [Power Circulation | Spiral Drain]",87185,"Mantine (Delta Species)","20/101"],
 21:["Quagsire δ",277226,"Quagsire δ Delta Species [Dig Up | Pump Out]",88475,"Quagsire (Delta Species)","21/101"],
 22:["Seadra δ",277227,"Seadra δ Delta Species [Smokescreen | Razor Wing]",89019,"Seadra - 022/101 (Delta Species)","22/101"],
 23:["Tropius δ",277228,"Tropius δ Delta Species [Tropical Heal | Grind]",90064,"Tropius (Delta Species)","23/101"],
 24:["Vibrava δ",277229,"Vibrava δ Delta Species [Psychic Wing | Quick Blow]",90341,"Vibrava - 024/101 (Delta Species)","24/101"],
 25:["Xatu δ",277230,"Xatu δ Delta Species [Extra Feather | Confuse Ray]",90668,"Xatu (Delta Species)","25/101"],
 26:["Bayleef δ",277231,"Bayleef δ Delta Species [Poisonpowder]",83750,"Bayleef (Delta Species)","26/101"],
 27:["Croconaw δ",277232,"Croconaw δ Delta Species [Scary Face | Slash]",84504,"Croconaw (Delta Species)","27/101"],
 28:["Dragonair δ",277233,"Dragonair δ Delta Species [Wrap | Horn Attack]",84907,"Dragonair (Delta Species)","28/101"],
 29:["Electabuzz δ",277234,"Electabuzz δ Delta Species [Power of Evolution | Swift]",85119,"Electabuzz (Delta Species)","29/101"],
 30:["Flaaffy δ",277235,"Flaaffy δ Delta Species [Thundershock]",85487,"Flaaffy (Delta Species)","30/101"],
 31:["Horsea δ",277236,"Horsea δ Delta Species [Tackle | Reverse Thrust]",86195,"Horsea - 031/101 (Delta Species)","31/101"],
 32:["Kirlia",277237,"Kirlia [Psyshock | Link Blast]",86464,"Kirlia","32/101"],
 33:["Kirlia δ",277238,"Kirlia δ Delta Species [Flickering Flames | Smack]",86473,"Kirlia (Delta Species)","33/101"],
 34:["Nidorina δ",277239,"Nidorina δ Delta Species [Poison Sting | Rear Kick]",87740,"Nidorina (Delta Species)","34/101"],
 35:["Nidorino δ",277240,"Nidorino δ Delta Species [Rage | Horn Drill]",87749,"Nidorino (Delta Species)","35/101"],
 36:["Quilava δ",277241,"Quilava δ Delta Species [Smash Kick | Quick Attack]",88488,"Quilava (Delta Species)","36/101"],
 37:["Seadra δ",277242,"Seadra δ Delta Species [Ram | Extra Ball]",89020,"Seadra - 037/101 (Delta Species)","37/101"],
 38:["Shelgon δ",277243,"Shelgon δ Delta Species [Headbutt | Double-edge]",89134,"Shelgon (Delta Species)","38/101"],
 39:["Smeargle δ",277244,"Smeargle δ Delta Species [Collect | Flickering Tail]",89358,"Smeargle (Delta Species)","39/101"],
 40:["Swellow δ",277245,"Swellow δ Delta Species [Extra Wing | Agility]",89696,"Swellow (Delta Species)","40/101"],
 41:["Togepi δ",277246,"Togepi δ Delta Species [Charm]",89938,"Togepi (Delta Species)","41/101"],
 42:["Vibrava δ",277247,"Vibrava δ Delta Species [Bite | Sonic Noise]",90342,"Vibrava - 042/101 (Delta Species)","42/101"],
 43:["Bagon δ",277248,"Bagon δ Delta Species [Granite Head]",83705,"Bagon (Delta Species)","43/101"],
 44:["Chikorita δ",277249,"Chikorita δ Delta Species [Sleep Powder | Tackle]",84281,"Chikorita (Delta Species)","44/101"],
 45:["Cyndaquil δ",277250,"Cyndaquil δ Delta Species [Swift]",84554,"Cyndaquil (Delta Species)","45/101"],
 46:["Dratini δ",277251,"Dratini δ Delta Species [Ram]",84942,"Dratini (Delta Species)","46/101"],
 47:["Ekans δ",277252,"Ekans δ Delta Species [Bite | Tail Snap]",85105,"Ekans (Delta Species)","47/101"],
 48:["Elekid δ",277253,"Elekid δ Delta Species [Baby Evolution | Thunder Spear]",85173,"Elekid (Delta Species)","48/101"],
 49:["Feebas δ",277254,"Feebas δ Delta Species [Flail]",85407,"Feebas (Delta Species)","49/101"],
 50:["Horsea δ",277255,"Horsea δ Delta Species [Sleepy Ball]",86196,"Horsea - 050/101 (Delta Species)","50/101"],
 51:["Larvitar",277256,"Larvitar [Bite | Mud Slap]",86641,"Larvitar","51/101"],
 52:["Larvitar δ",277257,"Larvitar δ Delta Species [Paralyzing Gaze | Horn Attack]",86647,"Larvitar (Delta Species)","52/101"],
 53:["Ledyba δ",277258,"Ledyba δ Delta Species [Tackle | Supersonic]",86707,"Ledyba (Delta Species)","53/101"],
 54:["Mareep δ",277259,"Mareep δ Delta Species [Tail Whap]",87209,"Mareep (Delta Species)","54/101"],
 55:["Natu δ",277260,"Natu δ Delta Species [Flop]",87689,"Natu (Delta Species)","55/101"],
 56:["Nidoran♀ δ",277261,"Nidoran [F] δ Delta Species [Tail Whip | Scratch]",87722,"Nidoran F (Delta Species)","56/101"],
 57:["Nidoran♂ δ",277262,"Nidoran [M] δ Delta Species [Peck | Poison Horn]",87731,"Nidoran M (Delta Species)","57/101"],
 58:["Pupitar",277263,"Pupitar [Headbutt]",88450,"Pupitar","58/101"],
 59:["Pupitar δ",277264,"Pupitar δ Delta Species [Hyper Beam]",88456,"Pupitar (Delta Species)","59/101"],
 60:["Ralts",277265,"Ralts [Hypnosis | Psychic Boom]",88559,"Ralts","60/101"],
 61:["Ralts δ",277266,"Ralts δ Delta Species [Calm Mind | Will-o'-the-wisp]",88568,"Ralts (Delta Species)","61/101"],
 62:["Seel δ",277267,"Seel δ Delta Species [Pound | Aurora Beam]",89055,"Seel (Delta Species)","62/101"],
 63:["Shellder δ",277268,"Shellder δ Delta Species [Shell Grab]",89140,"Shellder (Delta Species)","63/101"],
 64:["Smoochum δ",277269,"Smoochum δ Delta Species [Baby Evolution | Alluring Kiss]",89365,"Smoochum (Delta Species)","64/101"],
 65:["Swablu δ",277270,"Swablu δ Delta Species [Splash About]",89664,"Swablu (Delta Species)","65/101"],
 66:["Taillow δ",277271,"Taillow δ Delta Species [Quick Attack]",89738,"Taillow (Delta Species)","66/101"],
 67:["Totodile δ",277272,"Totodile δ Delta Species [Scratch | Rage]",90004,"Totodile (Delta Species)","67/101"],
 68:["Trapinch δ",277273,"Trapinch δ Delta Species [Gnaw | Dig]",90027,"Trapinch - 068/101 (Delta Species)","68/101"],
 69:["Trapinch δ",277274,"Trapinch δ Delta Species [Quick Bind]",90028,"Trapinch - 069/101 (Delta Species)","69/101"],
 70:["Vulpix δ",277275,"Vulpix δ Delta Species [Hypnotic Gaze | Will-o'-the-wisp]",90449,"Vulpix (Delta Species)","70/101"],
 71:["Wooper δ",277276,"Wooper δ Delta Species [Amnesia | Tail Slap]",90639,"Wooper (Delta Species)","71/101"],
 72:["Buffer Piece",277277,"Buffer Piece",84013,"Buffer Piece","72/101"],
 73:["Copycat",277278,"Copycat",84425,"Copycat","73/101"],
 74:["Holon Legacy",277279,"Holon Legacy",86146,"Holon Legacy","74/101"],
 75:["Holon Mentor",277280,"Holon Mentor",86148,"Holon Mentor","75/101"],
 76:["Island Hermit",277281,"Island Hermit",86291,"Island Hermit","76/101"],
 77:["Mr. Stone's Project",277282,"Mr. Stone's Project",87602,"Mr. Stone's Project","77/101"],
 78:["Old Rod",277283,"Old Rod",87852,"Old Rod","78/101"],
 79:["Professor Elm's Training Method",277284,"Professor Elm's Training Method",88391,"Professor Elm's Training Method","79/101"],
 80:["Professor Oak's Research",277285,"Professor Oak's Research",88404,"Professor Oak's Research","80/101"],
 81:["Strength Charm",277286,"Strength Charm",89576,"Strength Charm","81/101"],
 82:["TV Reporter",277287,"TV Reporter",90085,"TV Reporter","82/101"],
 83:["Switch",277288,"Switch",89714,"Switch","83/101"],
 84:["Holon Energy FF",277289,"Holon Energy FF",86137,"Holon Energy FF","84/101"],
 85:["Holon Energy GL",277290,"Holon Energy GL",86139,"Holon Energy GL","85/101"],
 86:["Holon Energy WP",277291,"Holon Energy WP",86141,"Holon Energy WP","86/101"],
 87:["Boost Energy",277292,"Boost Energy",83940,"Boost Energy","87/101"],
 88:["δ Rainbow Energy",277293,"Rainbow Energy Delta",84755,"Delta Rainbow Energy","88/101"],
 89:["Scramble Energy",277294,"Scramble Energy",88989,"Scramble Energy","89/101"],
 90:["Altaria ex δ",277295,"Altaria ex δ Delta Species [Extra Boost | Healing Light]",83525,"Altaria ex (Delta Species)","90/101"],
 91:["Dragonite ex δ",277296,"Dragonite ex δ Delta Species [Deafen | Dragon Roar]",84919,"Dragonite ex (Delta Species)","91/101"],
 92:["Flygon ex δ",277297,"Flygon ex δ Delta Species [Sand Damage | Psychic Pulse]",85532,"Flygon ex (Delta Species)","92/101"],
 93:["Gardevoir ex δ",277298,"Gardevoir ex δ Delta Species [Imprison | Flame Ball]",85642,"Gardevoir ex (Delta Species)","93/101"],
 94:["Kingdra ex δ",277299,"Kingdra ex δ Delta Species [Extra Smoke | Energy Link | Protective Swirl]",86452,"Kingdra ex (Delta Species)","94/101"],
 95:["Latias ex δ",277300,"Latias ex δ Delta Species [Fellow Boost | Power Crush]",86661,"Latias ex (Delta Species)","95/101"],
 96:["Latios ex δ",277301,"Latios ex δ Delta Species [Link Wing | Ice Crush | Hydro Splash]",86675,"Latios ex (Delta Species)","96/101"],
 97:["Rayquaza ex δ",277302,"Rayquaza ex δ Delta Species [Rage Aura | Special Circuit | Sky-high Claws]",88647,"Rayquaza ex (Delta Species)","97/101"],
 98:["Salamence ex δ",277303,"Salamence ex δ Delta Species [Type Shift | Claw Swipe | Dual Stream]",88905,"Salamence ex (Delta Species)","98/101"],
 99:["Tyranitar ex δ",277304,"Tyranitar ex δ Delta Species [Electromark | Hyper Claws | Shock-wave]",90126,"Tyranitar ex (Delta Species)","99/101"],
 100:["Charizard ☆ δ",277305,"Charizard Gold Star δ Delta Species [Rotating Claws | Dark Swirl]",84198,"Charizard Star (Delta Species)","100/101"],
 101:["Mew ☆ δ",277306,"Mew Gold Star δ Delta Species [Mimicry | Rainbow Wave]",87408,"Mew Star (Delta Species)","101/101"],
};

const group=1411, expansion=1553, via='verified Dragon Frontiers printing via TCGCSV';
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
function cmQuote(direct,now,id,title,suffix='',set=expansion,preferWeekly=false){
 if(!fresh(direct?.updated,now))return null;
 const p=direct.catalogue?.get(id), g=direct.guide?.get(id);
 if(p?.idProduct!==id||p.idExpansion!==set||p.name!==title||g?.idProduct!==id)return null;
 const get=f=>g[f+suffix];
 // Thinly traded prerelease: prefer corroborated recent sales to a high trend spike.
 const weekly=get('avg7'), monthly=get('avg30'), trend=get('trend');
 const highOutlier=preferWeekly&&positive(weekly)&&positive(monthly)&&
  Math.max(weekly,monthly)<=3*Math.min(weekly,monthly)&&trend>2.5*Math.max(weekly,monthly);
 const field=!highOutlier&&!trendProblem(trend,weekly,monthly,get('low'))?'trend':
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

export function applyDragonFrontiersPrices(snapshot,previous,feeds,direct,now){
 const stats={dragonFrontiersStampedReverses:0,dragonFrontiersGoldStars:0,dragonFrontiersEventStamps:0};
 for(const [n,[name,cmId,cmTitle,tcgId,tcgTitle,number]] of Object.entries(DRAGON_FRONTIERS)){
  const id='ex15-'+n, card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='ex15'&&c.name===name&&String(c.number)===n&&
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
  if(+n<=89){
   const q=cmQuote(direct,now,cmId,cmTitle,'-holo')||
    tcgQuote(feeds,now,group,tcgId,tcgTitle,number,'Reverse Holofoil')||
    saved(isStampedReverse,cmId,tcgId,'Reverse Holofoil','-holo');
   if(put(print('reverse','',['set-logo']),isStampedReverse,q)) stats.dragonFrontiersStampedReverses++;
  }
  if(n==='28'){
   // Cardmarket V2: separately catalogued Prerelease, not the stamped Reverse.
   const isPromo=match('normal','','pre-release'), product=882888;
   const q=cmQuote(direct,now,product,cmTitle,'',expansion,true)||
    saved(isPromo,product,null,'Normal');
   if(put(print('normal','',['pre-release']),isPromo,q))stats.dragonFrontiersEventStamps++;
  }
  if(n==='79'){
   const professor=match('normal','','professor-program'), product=566099;
   const q=cmQuote(direct,now,product,cmTitle,'',4274)||
    saved(professor,product,null,'Normal');
   if(put(print('normal','',['professor-program']),professor,q))stats.dragonFrontiersEventStamps++;
  }
  let base;
  const gold=+n>=100;
  if(gold){
   const holo=match('holo');
   base=cmQuote(direct,now,cmId,cmTitle)||
    tcgQuote(feeds,now,group,tcgId,tcgTitle,number,'Holofoil')||
    saved(holo,cmId,tcgId,'Holofoil');
   if(put(print('holo'),holo,base))stats.dragonFrontiersGoldStars++;
  }
  if(+n<=89||gold)snapshot.cards[id]={...card,printingQuotes:rows,printingQuotesVersion:252,
   ...(gold?{baseFinish:'holo',quote:base||null,rejectCachedQuote:true,
    noPriceReason:base?null:'verified_printing_quote_unavailable'}:{})};
 }
 return stats;
}
