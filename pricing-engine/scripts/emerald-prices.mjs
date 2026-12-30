import {trendProblem,usableWeekly,rollingAverageFallbackField} from "./weekly-market-policy.mjs";

// Official checklist: the 89 stamped booster reverses are #1–89 only.
// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/emerald_checklist.pdf
const EMERALD = {
 1:["Blaziken",276512,"Blaziken [Blaze | Searing Flame | Damage Burn]",83906,"Blaziken","1/106"],
 2:["Deoxys",276513,"Deoxys [Form Change | Swift]",84766,"Deoxys (Speed Forme)","2/106"],
 3:["Exploud",276514,"Exploud [Collect | Body Slam | Hyper Voice | Mega Throw]",85371,"Exploud","3/106"],
 4:["Gardevoir",276515,"Gardevoir [Heal Dance | Psypunch | Mind Shock]",85633,"Gardevoir","4/106"],
 5:["Groudon",276516,"Groudon [Slash | Rock Tumble]",85922,"Groudon - 005/106","5/106"],
 6:["Kyogre",276517,"Kyogre [Ram | Aqua Sonic]",86547,"Kyogre - 006/106","6/106"],
 7:["Manectric",276518,"Manectric [Swift | Tail Shock]",87156,"Manectric - 007/106","7/106"],
 8:["Milotic",276519,"Milotic [Surf | Super Hypno Wave]",87453,"Milotic","8/106"],
 9:["Rayquaza",276520,"Rayquaza [Dragon Dance | Dragon Claw]",88626,"Rayquaza","9/106"],
 10:["Sceptile",276521,"Sceptile [Green Essence | Razor Leaf | Swift]",97730,"Sceptile","10/106"],
 11:["Swampert",276522,"Swampert [Water Cyclone | Spinning Tail | Aqua Sonic]",97731,"Swampert","11/106"],
 12:["Chimecho",276523,"Chimecho [Collect | Warp Sounds]",84294,"Chimecho","12/106"],
 13:["Glalie",276524,"Glalie [Hailstone | Super Slash]",85753,"Glalie","13/106"],
 14:["Groudon",276525,"Groudon [Slash | Eruption]",85923,"Groudon - 014/106","14/106"],
 15:["Kyogre",276526,"Kyogre [Scary Face | Hydro Pump]",86548,"Kyogre - 015/106","15/106"],
 16:["Manectric",276527,"Manectric [Dazzle Blast | Zap Kick]",87157,"Manectric - 016/106","16/106"],
 17:["Nosepass",276528,"Nosepass [Collect | Wide Laser]",87799,"Nosepass","17/106"],
 18:["Relicanth",276529,"Relicanth [Sharp Fin | Hypno Splash]",88685,"Relicanth","18/106"],
 19:["Rhydon",276530,"Rhydon [Horn Attack | Rock Tumble]",88733,"Rhydon","19/106"],
 20:["Seviper",276531,"Seviper [Pierce | Bite Off]",89083,"Seviper","20/106"],
 21:["Zangoose",276532,"Zangoose [Extra Claws | Quick Attack]",90703,"Zangoose","21/106"],
 22:["Breloom",276533,"Breloom [Power Blow | Body Slam]",83956,"Breloom","22/106"],
 23:["Camerupt",276534,"Camerupt [Extra Flame | Super Singe]",84090,"Camerupt","23/106"],
 24:["Claydol",276535,"Claydol [Levitate | Rock Smash]",84335,"Claydol","24/106"],
 25:["Combusken",276536,"Combusken [Lava Burn | Sharp Claws]",84404,"Combusken","25/106"],
 26:["Dodrio",276537,"Dodrio [Smash Kick | Smash Turn]",84851,"Dodrio","26/106"],
 27:["Electrode",276538,"Electrode [Thundershock | Speed Ball]",85154,"Electrode","27/106"],
 28:["Grovyle",276539,"Grovyle [Tail Shake | Razor Leaf]",85938,"Grovyle","28/106"],
 29:["Grumpig",276540,"Grumpig [Psyshock | Teleport Blast]",85966,"Grumpig - 029/106","29/106"],
 30:["Grumpig",276541,"Grumpig [Snap Tail | Psypunch]",85967,"Grumpig - 030/106","30/106"],
 31:["Hariyama",276542,"Hariyama [Cross-Cut | Shove]",86012,"Hariyama","31/106"],
 32:["Illumise",276543,"Illumise [Collect | Tackle]",86265,"Illumise","32/106"],
 33:["Kirlia",276544,"Kirlia [Psypunch | Mind Shock]",86462,"Kirlia","33/106"],
 34:["Linoone",276545,"Linoone [Body Slam | Claw Swipe]",86806,"Linoone","34/106"],
 35:["Loudred",276546,"Loudred [Body Slam | Double-edge]",86841,"Loudred","35/106"],
 36:["Marshtomp",276547,"Marshtomp [Super Hypno Wave | Surf]",87235,"Marshtomp","36/106"],
 37:["Minun",276548,"Minun [Electro-guard | Quick Attack]",87485,"Minun","37/106"],
 38:["Ninetales",276549,"Ninetales [Confuse Ray | Searing Flame]",87770,"Ninetales","38/106"],
 39:["Plusle",276550,"Plusle [Collect | Thundershock]",88165,"Plusle","39/106"],
 40:["Swalot",276551,"Swalot [Blot | Poison Breath]",89671,"Swalot","40/106"],
 41:["Swellow",276552,"Swellow [Peck | Skill Dive]",89692,"Swellow","41/106"],
 42:["Volbeat",276553,"Volbeat [Confuse Ray | Double-edge]",90397,"Volbeat","42/106"],
 43:["Baltoy",276554,"Baltoy [Slap | Pierce]",83713,"Baltoy","43/106"],
 44:["Cacnea",276555,"Cacnea [Spike Cannon]",84071,"Cacnea","44/106"],
 45:["Doduo",276556,"Doduo [Paralyzing Gaze]",84862,"Doduo","45/106"],
 46:["Duskull",276557,"Duskull [Pound]",85047,"Duskull","46/106"],
 47:["Electrike",276558,"Electrike [Double Kick]",85134,"Electrike - 047/106","47/106"],
 48:["Electrike",276559,"Electrike [Rear Kick | Skull Bash]",85135,"Electrike - 048/106","48/106"],
 49:["Feebas",276560,"Feebas [Submerge | Lunge]",85402,"Feebas - 049/106","49/106"],
 50:["Feebas",276561,"Feebas [Water Arrow]",85403,"Feebas - 050/106","50/106"],
 51:["Gulpin",276562,"Gulpin [Headbutt | Drool]",85975,"Gulpin","51/106"],
 52:["Larvitar",276563,"Larvitar [Dig Under]",86639,"Larvitar","52/106"],
 53:["Luvdisc",276564,"Luvdisc [Call for Friend | Strange Scale]",86933,"Luvdisc","53/106"],
 54:["Makuhita",276565,"Makuhita [Cross Chop]",87129,"Makuhita","54/106"],
 55:["Meditite",276566,"Meditite [High Jump Kick | Fake Out]",87281,"Meditite","55/106"],
 56:["Mudkip",276567,"Mudkip [Tail Strike]",87610,"Mudkip","56/106"],
 57:["Numel",276568,"Numel [Collect | Lunge]",87810,"Numel - 057/106","57/106"],
 58:["Numel",276569,"Numel [Stampede | Steady Firebreathing]",87811,"Numel - 058/106","58/106"],
 59:["Pichu",276570,"Pichu [Baby Evolution | Collect]",88016,"Pichu","59/106"],
 60:["Pikachu",276571,"Pikachu [Pika Ball | Thundershock]",88080,"Pikachu","60/106"],
 61:["Ralts",276572,"Ralts [Hypnotic Ray]",88557,"Ralts","61/106"],
 62:["Rhyhorn",276573,"Rhyhorn [Horn Attack | Horn Drill]",88741,"Rhyhorn","62/106"],
 63:["Shroomish",276574,"Shroomish [Ram | Headbutt]",89184,"Shroomish","63/106"],
 64:["Snorunt",276575,"Snorunt [Beat]",89400,"Snorunt","64/106"],
 65:["Spoink",276576,"Spoink [Knock Away]",89473,"Spoink - 065/106","65/106"],
 66:["Spoink",276577,"Spoink [Lunge]",89474,"Spoink - 066/106","66/106"],
 67:["Swablu",276578,"Swablu [Feathery | Razor Wind]",89655,"Swablu","67/106"],
 68:["Taillow",276579,"Taillow [Razor Wind]",89733,"Taillow","68/106"],
 69:["Torchic",276580,"Torchic [Hypnotic Gaze]",89955,"Torchic","69/106"],
 70:["Treecko",276581,"Treecko [Tail Smash]",90037,"Treecko","70/106"],
 71:["Voltorb",276582,"Voltorb [Ram | Speed Ball]",90416,"Voltorb","71/106"],
 72:["Vulpix",276583,"Vulpix [Bite | Firebreathing]",90438,"Vulpix","72/106"],
 73:["Whismur",276584,"Whismur [Tackle | Rollout]",90581,"Whismur","73/106"],
 74:["Zigzagoon",276585,"Zigzagoon [Gnaw | Body Slam]",90747,"Zigzagoon","74/106"],
 75:["Battle Frontier",276586,"Battle Frontier",83740,"Battle Frontier","75/106"],
 76:["Double Full Heal",276587,"Double Full Heal",84888,"Double Full Heal","76/106"],
 77:["Lanette's Net Search",276588,"Lanette's Net Search",86598,"Lanette's Net Search","77/106"],
 78:["Lum Berry",276589,"Lum Berry",86920,"Lum Berry","78/106"],
 79:["Mr. Stone's Project",276590,"Mr. Stone's Project",87600,"Mr. Stone's Project","79/106"],
 80:["Oran Berry",276591,"Oran Berry",87889,"Oran Berry","80/106"],
 81:["PokéNav",276592,"PokéNav",88244,"Pokenav","81/106"],
 82:["Professor Birch",276593,"Professor Birch",88382,"Professor Birch","82/106"],
 83:["Rare Candy",276594,"Rare Candy",88590,"Rare Candy","83/106"],
 84:["Scott",276595,"Scott",88975,"Scott","84/106"],
 85:["Wally's Training",276596,"Wally's Training",90465,"Wally's Training","85/106"],
 86:["Darkness Energy",276597,"Darkness Energy [Special]",84684,"Darkness Energy (Special)","86/106"],
 87:["Double Rainbow Energy",276598,"Double Rainbow Energy",84892,"Double Rainbow Energy","87/106"],
 88:["Metal Energy",276599,"Metal Energy [Special]",87357,"Metal Energy (Special)","88/106"],
 89:["Multi Energy",276600,"Multi Energy",87631,"Multi Energy","89/106"],
};

const group=1410, expansion=1547, via='verified EX Emerald printing via TCGCSV';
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
function cmQuote(direct,now,id,title,suffix='',strictLow=false,set=expansion){
 if(!fresh(direct?.updated,now))return null;
 const p=direct.catalogue?.get(id), g=direct.guide?.get(id);
 if(p?.idProduct!==id||p.idExpansion!==set||p.name!==title||g?.idProduct!==id)return null;
 const get=f=>g[f+suffix];
 // Check verified below-floor base outliers against recent sales.
 const w=get('avg7'),m=get('avg30'),t=get('trend'),low=get('low');
 const lowOutlier=strictLow&&positive(low)&&t<low&&positive(w)&&positive(m)&&t*3<Math.min(w,m);
 const field=!lowOutlier&&!trendProblem(t,w,m,low)?'trend':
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

// UK event records: Cities, Regionals and Nationals participation copies only.
// https://www.elitefourum.com/t/pokemon-organized-play-pop-timeline-2005-2006-pokemon-league-year-7/37539
// https://ptcgarchive.com/2006-uk-nationals/
const events={
 3:{type:'normal',mark:'em-uk-national',former:'national-championships',cm:449503,group:1539,tcg:251243,title:'Exploud - 3/106 (National Championships)',num:'003/109'},
 29:{type:'normal',mark:'pre-release',cm:882855,group:1423,tcg:220759,title:'Grumpig - 29/106 (Prerelease)',num:'29/106'},
 35:{type:'normal',mark:'em-uk-regional',former:'regional-championships',cm:449698},
 73:{type:'normal',mark:'em-uk-city',former:'city-championships',cm:450533,group:1539,tcg:232877,title:'Whismur - 73/106 (City Championships)',num:'073/106'},
 82:{type:'holo',mark:'professor-program',cm:450643,expansion:3108,group:2332,tcg:176630,title:'Professor Birch (2006)',num:'82/106'}
};
const decks={
 1:[97710,'Blaziken - 1/106 (Non-Holo)','001/106'],
 7:[97711,'Manectric - 7/106','007/106'],
 10:[88947,'Sceptile - 10/106(EX Emerald)','010/106'],
 11:[89678,'Swampert - 11/106 (EX Emerald)','011/106']
};

export function applyEmeraldPrices(snapshot,previous,feeds,direct,now){
 const stats={emeraldStampedReverses:0,emeraldEventStamps:0,emeraldDeckPrintings:0,emeraldCorrectedBases:0};
 for(const [n,[name,cmId,cmTitle,tcgId,tcgTitle,number]] of Object.entries(EMERALD)){
  const id='ex9-'+n, card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='ex9'&&c.name===name&&String(c.number)===n&&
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
  const q=cmQuote(direct,now,cmId,cmTitle,'-holo')||
   tcgQuote(feeds,now,group,tcgId,tcgTitle,number,'Reverse Holofoil')||
   saved(isStampedReverse,cmId,tcgId,'Reverse Holofoil','-holo');
  if(put(print('reverse','',['set-logo']),isStampedReverse,q)) stats.emeraldStampedReverses++;
  const ev=events[n];
  if(ev){
   const isEvent=p=>simple(p)&&(
    p.type===ev.type&&p.stamp.join()===ev.mark || ev.former&&p.stamp.join()===ev.former
   );
   const bucket=ev.type==='holo'?'Holofoil':'Normal';
   // Exploud's TCG listing title and front are 3/106; its catalogue's Number
   // field has a known 003/109 typo. Match that exact stamp SKU, not a family.
   const v=cmQuote(direct,now,ev.cm,cmTitle,'',false,ev.expansion||expansion)||
    (ev.tcg&&tcgQuote(feeds,now,ev.group,ev.tcg,ev.title,ev.num,bucket))||
    saved(isEvent,ev.cm,ev.tcg,bucket);
   if(put(print(ev.type,'',[ev.mark]),isEvent,v))stats.emeraldEventStamps++;
  }
  const deck=decks[n];
  if(deck){
   const normal=match('normal'), v=tcgQuote(feeds,now,1840,...deck,'Normal')||
    saved(normal,null,deck[0],'Normal');
   if(put(print('normal'),normal,v))stats.emeraldDeckPrintings++;
  }
  const baseType=n==='2'?'holo':n==='60'?'normal':null;
  let base;
  if(baseType){
   const isBase=match(baseType),bucket=baseType==='holo'?'Holofoil':'Normal';
   base=cmQuote(direct,now,cmId,cmTitle,'',true)||
    tcgQuote(feeds,now,group,tcgId,tcgTitle,number,bucket)||
    saved(isBase,null,tcgId,bucket)||
    prior.find(r=>isBase(r.printing)&&r.quote?.source==='Cardmarket 7-day avg'&&retain(r.quote,now,cmId,tcgId,bucket))?.quote;
   if(put(print(baseType),isBase,base))stats.emeraldCorrectedBases++;
  }
  snapshot.cards[id]={...card,printingQuotes:rows,printingQuotesVersion:252,
   ...(baseType?{baseFinish:baseType,quote:base||null,rejectCachedQuote:true,
    noPriceReason:base?null:'verified_printing_quote_unavailable'}:{})};
 }
 return stats;
}
