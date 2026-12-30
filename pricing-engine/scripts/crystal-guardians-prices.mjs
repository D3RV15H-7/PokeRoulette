import {trendProblem,usableWeekly,rollingAverageFallbackField} from "./weekly-market-policy.mjs";

// Official checklist: https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/crystalguardians_checklist.pdf
// #1–88 only. Each listing is pinned to its number, name, set, and finish.
export const CRYSTAL_GUARDIANS = {
 1:["Banette",277082,"Banette [Safeguard | Night Murmurs]",83720,"Banette","1/100"],
 2:["Blastoise δ",277083,"Blastoise δ Delta Species [Shield Veil | Enraged Linear Attack | Skull Bash]",83899,"Blastoise (Delta Species)","2/100"],
 3:["Camerupt",277084,"Camerupt [Delta Protection | Linear Attack | Combustion]",84092,"Camerupt","3/100"],
 4:["Charizard δ",277085,"Charizard δ Delta Species [Peal of Thunder | Metal Burn]",84195,"Charizard (Delta Species)","4/100"],
 5:["Dugtrio",277086,"Dugtrio [Sand Veil | Dig Under | Double-edge]",85001,"Dugtrio","5/100"],
 6:["Ludicolo δ",277087,"Ludicolo δ Delta Species [Overzealous | Knock Off | Fire Punch]",86902,"Ludicolo (Delta Species)","6/100"],
 7:["Luvdisc",277088,"Luvdisc [Even Game | Stadium Play]",86935,"Luvdisc","7/100"],
 8:["Manectric",277089,"Manectric [Kick Away | Strong Current]",87159,"Manectric","8/100"],
 9:["Mawile",277090,"Mawile [Mining | Bite Off]",87259,"Mawile","9/100"],
 10:["Sableye",277091,"Sableye [Excavate | Disable]",88850,"Sableye","10/100"],
 11:["Swalot",277092,"Swalot [Pick and Choose | Reactive Poison]",89672,"Swalot","11/100"],
 12:["Tauros",277093,"Tauros [Crush Chance | Call for Family | Horn Attack]",89763,"Tauros","12/100"],
 13:["Wigglytuff",277094,"Wigglytuff [Fluffy Fur | Collect | Pester]",90597,"Wigglytuff","13/100"],
 14:["Blastoise",277095,"Blastoise [Water Pressure | Hydro Pump]",83892,"Blastoise","14/100"],
 15:["Cacturne δ",277096,"Cacturne δ Delta Species [Spike Storm | Triple Needle | Light Punch]",84083,"Cacturne (Delta Species)","15/100"],
 16:["Combusken",277097,"Combusken [Focus Energy | High Jump Kick]",84407,"Combusken - 016/100","16/100"],
 17:["Dusclops",277098,"Dusclops [Cursed Glare | Will-o'-the-wisp | Psychic Shield]",85026,"Dusclops","17/100"],
 18:["Fearow δ",277099,"Fearow δ Delta Species [Delta Sign | Pierce]",85400,"Fearow (Delta Species)","18/100"],
 19:["Grovyle δ",277100,"Grovyle δ Delta Species [Scratch | Agility]",85946,"Grovyle (Delta Species)","19/100"],
 20:["Grumpig",277101,"Grumpig [Thick Fat | Circular Steps]",85969,"Grumpig","20/100"],
 21:["Igglybuff",277102,"Igglybuff [Hover Lift | Baby Evolution]",86261,"Igglybuff","21/100"],
 22:["Kingler δ",277103,"Kingler δ Delta Species [Body Slam | Prop-up Pinchers]",86458,"Kingler (Delta Species)","22/100"],
 23:["Loudred",277104,"Loudred [Surprise | Bass Control]",86842,"Loudred","23/100"],
 24:["Marshtomp",277105,"Marshtomp [Rain Splash | Mud Splash]",87237,"Marshtomp - 024/100","24/100"],
 25:["Medicham",277106,"Medicham [Dual Armor | Psyshock | Sky Uppercut]",87273,"Medicham","25/100"],
 26:["Pelipper δ",277107,"Pelipper δ Delta Species [Delta Transport | Supersonic | Wing Attack]",87980,"Pelipper (Delta Species)","26/100"],
 27:["Swampert",277108,"Swampert [Echo Draw | Rock Hurl]",89679,"Swampert","27/100"],
 28:["Venusaur",277109,"Venusaur [Chlorophyll | Green Blast | Toxic Sleep]",90318,"Venusaur","28/100"],
 29:["Charmeleon",277110,"Charmeleon [Rage | Flamethrower]",84229,"Charmeleon","29/100"],
 30:["Charmeleon δ",277111,"Charmeleon δ Delta Species [Slash | Thunder Jolt]",84236,"Charmeleon (Delta Species)","30/100"],
 31:["Combusken",277112,"Combusken [Searing Flame | Firebreathing]",84408,"Combusken - 031/100","31/100"],
 32:["Grovyle",277113,"Grovyle [Detect | Smash Kick]",85939,"Grovyle","32/100"],
 33:["Gulpin",277114,"Gulpin [Amnesia | Sludge Toss]",85976,"Gulpin","33/100"],
 34:["Ivysaur",277115,"Ivysaur [Sleep Powder | Vine Whip]",86300,"Ivysaur - 034/100","34/100"],
 35:["Ivysaur",277116,"Ivysaur [Stretch Vine | Sharp Leaf]",86301,"Ivysaur - 035/100","35/100"],
 36:["Lairon",277117,"Lairon [Roar | Metal Charge]",86578,"Lairon","36/100"],
 37:["Lombre",277118,"Lombre [Plunder | Wave Splash]",86818,"Lombre","37/100"],
 38:["Marshtomp",277119,"Marshtomp [Hug | Mud Shot]",87238,"Marshtomp - 038/100","38/100"],
 39:["Nuzleaf",277120,"Nuzleaf [Self Charge | Corkscrew Punch]",87823,"Nuzleaf","39/100"],
 40:["Shuppet",277121,"Shuppet [Ascension | Tackle]",89198,"Shuppet","40/100"],
 41:["Skitty",277122,"Skitty [Tail Whap | Feint Attack]",89265,"Skitty","41/100"],
 42:["Wartortle",277123,"Wartortle [Bubble | Tackle]",90487,"Wartortle - 042/100","42/100"],
 43:["Wartortle",277124,"Wartortle [Tail Whip | Bite]",90488,"Wartortle - 043/100","43/100"],
 44:["Aron",277125,"Aron [Flail]",83634,"Aron","44/100"],
 45:["Bulbasaur",277126,"Bulbasaur [Tackle | Poisonpowder]",84032,"Bulbasaur - 045/100","45/100"],
 46:["Bulbasaur",277127,"Bulbasaur [Growth | Vine Whip]",84033,"Bulbasaur - 046/100","46/100"],
 47:["Cacnea",277128,"Cacnea [Call for Family | Rising Lunge]",84073,"Cacnea","47/100"],
 48:["Charmander",277129,"Charmander [Retaliate | Flame Tail]",84213,"Charmander","48/100"],
 49:["Charmander δ",277130,"Charmander δ Delta Species [Scratch | Bite]",84220,"Charmander (Delta Species)","49/100"],
 50:["Diglett",277131,"Diglett [Mud Slap | Sand Pit]",84822,"Diglett","50/100"],
 51:["Duskull",277132,"Duskull [Collect | Super Psy Bolt]",85048,"Duskull","51/100"],
 52:["Electrike",277133,"Electrike [Sniff Out | Quick Blow]",85138,"Electrike","52/100"],
 53:["Jigglypuff",277134,"Jigglypuff [Hypnoblast | CG]",86317,"Jigglypuff","53/100"],
 54:["Krabby",277135,"Krabby [Vital Pinchers]",86525,"Krabby","54/100"],
 55:["Lotad",277136,"Lotad [Aqua Lift | Rolling Tackle]",86835,"Lotad","55/100"],
 56:["Meditite",277137,"Meditite [Kick | Pure Power]",87282,"Meditite","56/100"],
 57:["Mudkip",277138,"Mudkip [Submerge | Mud Slap]",87611,"Mudkip - 057/100","57/100"],
 58:["Mudkip",277139,"Mudkip [Nap | Waterfall]",87612,"Mudkip - 058/100","58/100"],
 59:["Numel",277140,"Numel [Take Down]",87813,"Numel","59/100"],
 60:["Seedot",277141,"Seedot [Headbutt]",89041,"Seedot","60/100"],
 61:["Spearow",277142,"Spearow [Spearhead]",89440,"Spearow","61/100"],
 62:["Spoink",277143,"Spoink [Psywave | Ram]",89476,"Spoink","62/100"],
 63:["Squirtle",277144,"Squirtle [Bite | Skull Bash]",89491,"Squirtle - 063/100","63/100"],
 64:["Squirtle",277145,"Squirtle [Solid Shell | Bubblebeam]",89492,"Squirtle - 064/100","64/100"],
 65:["Torchic",277146,"Torchic [Claw]",89957,"Torchic - 065/100","65/100"],
 66:["Torchic",277147,"Torchic [Sand Attack]",89958,"Torchic - 066/100","66/100"],
 67:["Treecko",277148,"Treecko [Paralyzing Gaze | Scratch]",90038,"Treecko","67/100"],
 68:["Treecko δ",277149,"Treecko δ Delta Species [Pound | Shining Claws]",90044,"Treecko (Delta Species)","68/100"],
 69:["Whismur",277150,"Whismur [Supersonic | Hyper Voice]",90582,"Whismur","69/100"],
 70:["Wingull",277151,"Wingull [Wing Attack]",90608,"Wingull","70/100"],
 71:["Bill's Maintenance",277152,"Bill's Maintenance",83839,"Bill's Maintenance","71/100"],
 72:["Castaway",277153,"Castaway",84125,"Castaway","72/100"],
 73:["Celio's Network",277154,"Celio's Network",84156,"Celio's Network","73/100"],
 74:["Cessation Crystal",277155,"Cessation Crystal",84158,"Cessation Crystal","74/100"],
 75:["Crystal Beach",277156,"Crystal Beach",84516,"Crystal Beach","75/100"],
 76:["Crystal Shard",277157,"Crystal Shard",84521,"Crystal Shard","76/100"],
 77:["Double Full Heal",277158,"Double Full Heal",84889,"Double Full Heal","77/100"],
 78:["Dual Ball",277159,"Dual Ball",84987,"Dual Ball","78/100"],
 79:["Holon Circle",277160,"Holon Circle",86135,"Holon Circle","79/100"],
 80:["Memory Berry",277161,"Memory Berry",87308,"Memory Berry","80/100"],
 81:["Mysterious Shard",277162,"Mysterious Shard",87669,"Mysterious Shard","81/100"],
 82:["Poké Ball",277163,"Poké Ball",88185,"Poke Ball","82/100"],
 83:["PokéNav",277164,"PokéNav",88245,"Pokenav","83/100"],
 84:["Warp Point",277165,"Warp Point",90480,"Warp Point","84/100"],
 85:["Windstorm",277166,"Windstorm",90604,"Windstorm","85/100"],
 86:["Energy Search",277167,"Energy Search",85244,"Energy Search","86/100"],
 87:["Potion",277168,"Potion",88341,"Potion","87/100"],
 88:["Double Rainbow Energy",277169,"Double Rainbow Energy",84893,"Double Rainbow Energy","88/100"],
};

const group=1395, expansion=1552, via='verified Crystal Guardians printing via TCGCSV';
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
function cmQuote(direct,now,id,title,suffix='',guardLow=false){
 if(!fresh(direct?.updated,now))return null;
 const p=direct.catalogue?.get(id), g=direct.guide?.get(id);
 if(p?.idProduct!==id||p.idExpansion!==expansion||p.name!==title||g?.idProduct!==id)return null;
 const get=f=>g[f+suffix];
 // Charizard #4's exact ordinary Holo quote fell below the listing floor
 // while both recent averages agreed it was several times higher. Scope
 // the stricter low-trend check to this audited product's ordinary bucket.
 const lowOutlier=guardLow&&get('trend')<get('low')&&
  positive(get('avg7'))&&positive(get('avg30'))&&
  Math.max(get('avg7'),get('avg30'))<=3*Math.min(get('avg7'),get('avg30'))&&
  get('trend')*3<Math.min(get('avg7'),get('avg30'));
 const field=!lowOutlier&&!trendProblem(get('trend'),get('avg7'),get('avg30'),get('low'))?'trend':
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

const deckHolo = new Map([[14,174489],[27,177124],[28,177125]]);
export function applyCrystalGuardiansPrices(snapshot,previous,feeds,direct,now){
 const stats={crystalGuardiansStampedReverses:0,crystalGuardiansSpecialPrints:0,crystalGuardiansDeckBases:0,crystalGuardiansCharizardBase:0};
 for(const [n,[name,cmId,cmTitle,tcgId,tcgTitle,number]] of Object.entries(CRYSTAL_GUARDIANS)){
  const id='ex14-'+n, card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='ex14'&&c.name===name&&String(c.number)===n;
  if(!exact(card)||card.identityStatus==='conflict'||card.noPriceReason==='identity_conflict')continue;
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
  if(put(print('reverse','',['set-logo']),isStampedReverse,reverse))stats.crystalGuardiansStampedReverses++;
  let base;
  if(n==='4'){
   const holo=match('holo');
   base=cmQuote(direct,now,cmId,cmTitle,'',true)||
    tcgQuote(feeds,now,group,tcgId,tcgTitle,number,'Holofoil')||
    (saved(holo,cmId,tcgId,'Holofoil')?.source==='Cardmarket 7-day avg'
     ?saved(holo,cmId,tcgId,'Holofoil'):saved(holo,null,tcgId,'Holofoil'));
   if(put(print('holo'),holo,base))stats.crystalGuardiansCharizardBase++;
  }
  if(n==='5'){
   const holo=match('holo'),normal=match('normal'),deck=177126;
   // Preserve the existing Non Holo green ownership key. The reused Cardmarket
   // regular bucket is not a verified quote for the Earth Shower deck copy.
   base=tcgQuote(feeds,now,1840,deck,'Dugtrio - 5/100 (EX Crystal Guardians)','005/100','Normal')||
    saved(normal,null,deck,'Normal')||retain(card.quote,now,null,deck,'Normal');
   if(put(print('normal'),normal,base))stats.crystalGuardiansDeckBases++;
   const q=tcgQuote(feeds,now,group,tcgId,tcgTitle,number,'Holofoil')||saved(holo,null,tcgId,'Holofoil');
   if(put(print('holo'),holo,q))stats.crystalGuardiansSpecialPrints++;
  }
  if(deckHolo.has(+n)){
   const cosmos=match('holo','cosmos'),deck=deckHolo.get(+n);
   const q=tcgQuote(feeds,now,1840,deck,name+' - '+n+'/100 (EX Crystal Guardians)','0'+n+'/100','Holofoil')||
    saved(cosmos,null,deck,'Holofoil');
   if(put(print('holo','cosmos'),cosmos,q))stats.crystalGuardiansSpecialPrints++;
  }
  if(n==='35'){
   const prerelease=match('normal','','pre-release');
   const q=cmQuote(direct,now,882878,cmTitle)||saved(prerelease,882878,null,'Normal');
   if(put(print('normal','',['pre-release']),prerelease,q))stats.crystalGuardiansSpecialPrints++;
  }
  snapshot.cards[id]={...card,printingQuotes:rows,printingQuotesVersion:252,
    ...(['4','5'].includes(n)?{baseFinish:n==='4'?'holo':'normal',quote:base||null,rejectCachedQuote:true,
      noPriceReason:base?null:'verified_printing_quote_unavailable'}:{} )};
 }
 return stats;
}
