import {trendProblem,usableWeekly,rollingAverageFallbackField} from "./weekly-market-policy.mjs";

// Official checklist: #1–82 have one stamped booster parallel; #83–92
// and the separately released #93 box topper do not have booster reverses.
// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/legendmaker_checklist.pdf
const LEGEND_MAKER = {
 1:["Aerodactyl",276878,"Aerodactyl [Power Blow | Speed Stroke]",83468,"Aerodactyl","1/92"],
 2:["Aggron",276879,"Aggron [Heavy Blow | Bound Crush]",83476,"Aggron","2/92"],
 3:["Cradily",276880,"Cradily [Devolution Wave | Linear Attack | Mud Shot]",84452,"Cradily","3/92"],
 4:["Delcatty",276881,"Delcatty [Reactive Shift | Energy Link | Tail Whap]",84738,"Delcatty","4/92"],
 5:["Gengar",276882,"Gengar [Shadow Curse | Cursed Reaction | Super Psy Bolt]",85674,"Gengar","5/92"],
 6:["Golem",276883,"Golem [Mend | Enraged Linear Attack | Rock Tumble]",85827,"Golem","6/92"],
 7:["Kabutops",276884,"Kabutops [Ancient Shell | Energy Stream | Extra Claws]",86397,"Kabutops","7/92"],
 8:["Lapras",276885,"Lapras [Support Navigation | Surf]",86617,"Lapras","8/92"],
 9:["Machamp",276886,"Machamp [Derail | Swift Blow]",86963,"Machamp","9/92"],
 10:["Mew",276887,"Mew [Type Change | Link Blast]",87399,"Mew","10/92"],
 11:["Muk",276888,"Muk [Stench | Poison Ring | Sludge Toss]",87622,"Muk","11/92"],
 12:["Shiftry",276889,"Shiftry [Evolutionary Fan | Reactive Beating | Cross-Cut]",89156,"Shiftry","12/92"],
 13:["Victreebel",276890,"Victreebel [Nectar Pod | Sleep Poison | Sharp Leaf]",90363,"Victreebel","13/92"],
 14:["Wailord",276891,"Wailord [Reactive Lift | Hypno Slash | Rely on Friends]",90458,"Wailord","14/92"],
 15:["Absol",276892,"Absol [Shining Horn | Extra Call | Feint Attack]",83451,"Absol","15/92"],
 16:["Girafarig",276893,"Girafarig [Rear Sensor | Foresight | Disorder]",85730,"Girafarig","16/92"],
 17:["Gorebyss",276894,"Gorebyss [Reactive Booster | Hydro Pump]",85843,"Gorebyss","17/92"],
 18:["Huntail",276895,"Huntail [Reactive Generator | Bite Off]",86237,"Huntail","18/92"],
 19:["Lanturn",276896,"Lanturn [Dual Armor | Razor Fin | Water Gun]",86606,"Lanturn","19/92"],
 20:["Lunatone",276897,"Lunatone [Sol Shade | Moon Guidance | Psyshock]",86925,"Lunatone","20/92"],
 21:["Magmar",276898,"Magmar [Stages of Evolution | Linear Attack | Burning Sensation]",87046,"Magmar","21/92"],
 22:["Magneton",276899,"Magneton [Reactive Recharge | Multiple Force | Magnetic Blast]",87105,"Magneton","22/92"],
 23:["Omastar",276900,"Omastar [Ancient Fang | Drag Off | Hydro Splash]",87868,"Omastar","23/92"],
 24:["Pinsir",276901,"Pinsir [Shining Horn | Cry for Help | Overhead Toss]",88136,"Pinsir","24/92"],
 25:["Solrock",276902,"Solrock [Luna Shade | Call for Family | Hyper Beam]",89427,"Solrock","25/92"],
 26:["Spinda",276903,"Spinda [Pattern Distraction | Whimsy Draw | Double-edge]",89460,"Spinda","26/92"],
 27:["Torkoal",276904,"Torkoal [Cry for Help | Fireworks]",89968,"Torkoal","27/92"],
 28:["Wobbuffet",276905,"Wobbuffet [Stages of Evolution | Grind | Shadow Tag]",90616,"Wobbuffet","28/92"],
 29:["Anorith",276906,"Anorith [Influence | Stretch Claws]",83559,"Anorith","29/92"],
 30:["Cascoon",276907,"Cascoon [Emerge | Tackle]",84120,"Cascoon","30/92"],
 31:["Dunsparce",276908,"Dunsparce [Deadlock | Down Draw | Tripping Turn]",85009,"Dunsparce","31/92"],
 32:["Electrode",276909,"Electrode [Supersonic | Tumbling Attack]",85155,"Electrode","32/92"],
 33:["Furret",276910,"Furret [Body Slam | Do the Wave]",85592,"Furret","33/92"],
 34:["Graveler",276911,"Graveler [Exoskeleton | Rock Slide]",85891,"Graveler","34/92"],
 35:["Haunter",276912,"Haunter [Time Spiral | Haunt]",86026,"Haunter","35/92"],
 36:["Kabuto",276913,"Kabuto [Ancient Protection | Granite Head]",86384,"Kabuto","36/92"],
 37:["Kecleon",276914,"Kecleon [Reactive Colors | Tongue Whip | Quick Attack]",86429,"Kecleon","37/92"],
 38:["Lairon",276915,"Lairon [Rest | Body Slam]",86576,"Lairon","38/92"],
 39:["Machoke",276916,"Machoke [Paranoid | Split Kick | Magnum Punch]",86979,"Machoke","39/92"],
 40:["Misdreavus",276917,"Misdreavus [Deep Sleep | Return Trance | Dream Eater]",87505,"Misdreavus","40/92"],
 41:["Nuzleaf",276918,"Nuzleaf [Pound | Plunder]",87822,"Nuzleaf","41/92"],
 42:["Roselia",276919,"Roselia [Reactive Aroma | Flick Poison]",88818,"Roselia","42/92"],
 43:["Sealeo",276920,"Sealeo [Power Circulation | Lunge Out]",89030,"Sealeo","43/92"],
 44:["Tangela",276921,"Tangela [Reactive Healing | Entangling Vines | Gentle Wrap]",89743,"Tangela","44/92"],
 45:["Tentacruel",276922,"Tentacruel [Reactive Shield | Water Arrow | Fury Strikes]",89876,"Tentacruel","45/92"],
 46:["Vibrava",276923,"Vibrava [Supersonic | Bi-Blast]",90335,"Vibrava","46/92"],
 47:["Weepinbell",276924,"Weepinbell [Sleep Seed | Vine Whip]",90553,"Weepinbell","47/92"],
 48:["Aron",276925,"Aron [Self Charge | Headbutt]",83632,"Aron","48/92"],
 49:["Bellsprout",276926,"Bellsprout [Sleep Powder]",83808,"Bellsprout","49/92"],
 50:["Chinchou",276927,"Chinchou [Random Spark | Lightning Ball]",84306,"Chinchou","50/92"],
 51:["Clamperl",276928,"Clamperl [Iron Defense | Clamp Splash]",84324,"Clamperl","51/92"],
 52:["Gastly",276929,"Gastly [Lick | Smog]",85651,"Gastly","52/92"],
 53:["Geodude",276930,"Geodude [Selfdestruct]",85689,"Geodude","53/92"],
 54:["Grimer",276931,"Grimer [Ascension | Sludge Toss]",85910,"Grimer","54/92"],
 55:["Growlithe",276932,"Growlithe [Body Slam | Firebreathing]",85955,"Growlithe","55/92"],
 56:["Lileep",276933,"Lileep [Tender Tentacles | Confuse Ray]",86787,"Lileep","56/92"],
 57:["Machop",276934,"Machop [Mach Punch]",86993,"Machop","57/92"],
 58:["Magby",276935,"Magby [Baby Evolution | Ignite]",87004,"Magby","58/92"],
 59:["Magnemite",276936,"Magnemite [Magnetic Swirl]",87079,"Magnemite","59/92"],
 60:["Omanyte",276937,"Omanyte [Ancient Tentacles | Rising Lunge]",87858,"Omanyte","60/92"],
 61:["Seedot",276938,"Seedot [Drawup Power | Continuous Tumble]",89040,"Seedot","61/92"],
 62:["Sentret",276939,"Sentret [Scratch | Quick Attack]",89065,"Sentret","62/92"],
 63:["Shuppet",276940,"Shuppet [Headbutt | Will-o'-the-wisp]",89197,"Shuppet","63/92"],
 64:["Skitty",276941,"Skitty [Important Errands | Jump On]",89264,"Skitty","64/92"],
 65:["Spheal",276942,"Spheal [Ram | LM]",89446,"Spheal","65/92"],
 66:["Tentacool",276943,"Tentacool [Poison Sting]",89867,"Tentacool","66/92"],
 67:["Trapinch",276944,"Trapinch [Pebble Throw | Double Pinchers]",90021,"Trapinch","67/92"],
 68:["Voltorb",276945,"Voltorb [Thunder Wave | Bouncing Ball]",90417,"Voltorb","68/92"],
 69:["Wailmer",276946,"Wailmer [Double Tackle | Whirlpool]",90452,"Wailmer","69/92"],
 70:["Wurmple",276947,"Wurmple [Poison Payback | String Pull]",90650,"Wurmple","70/92"],
 71:["Wynaut",276948,"Wynaut [Baby Evolution | Confusion Wave]",90655,"Wynaut","71/92"],
 72:["Cursed Stone",276949,"Cursed Stone",84538,"Cursed Stone","72/92"],
 73:["Fieldworker",276950,"Fieldworker",85431,"Fieldworker","73/92"],
 74:["Full Flame",276951,"Full Flame",85579,"Full Flame","74/92"],
 75:["Giant Stump",276952,"Giant Stump",85697,"Giant Stump","75/92"],
 76:["Power Tree",276953,"Power Tree",88355,"Power Tree","76/92"],
 77:["Strange Cave",276954,"Strange Cave",89574,"Strange Cave","77/92"],
 78:["Claw Fossil",276955,"Claw Fossil [Jagged Stone]",84329,"Claw Fossil","78/92"],
 79:["Mysterious Fossil",276956,"Mysterious Fossil",87663,"Mysterious Fossil","79/92"],
 80:["Root Fossil",276957,"Root Fossil [Spongy Stone]",88811,"Root Fossil","80/92"],
 81:["Rainbow Energy",276958,"Rainbow Energy",88546,"Rainbow Energy","81/92"],
 82:["React Energy",276959,"React Energy",88649,"React Energy","82/92"],
 90:["Regice ☆",276967,"Regice Gold Star [Ice Barrier | Final Blizzard]",88658,"Regice Star","90/92"],
 91:["Regirock ☆",276968,"Regirock Gold Star [Dig Drain | Final Blast]",88673,"Regirock Star","91/92"],
 92:["Registeel ☆",276969,"Registeel Gold Star [Barrier Attack | Final Laser]",88678,"Registeel Star","92/92"],
 93:["Pikachu δ",276970,"Pikachu δ Delta Species [Thunder Wave | Iron Tail]",88107,"Pikachu (Delta Species)","93/92"],
};

const group=1378, expansion=1550, via='verified Legend Maker printing via TCGCSV';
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
function cmQuote(direct,now,id,title,suffix='',strictLow=0){
 if(!fresh(direct?.updated,now))return null;
 const p=direct.catalogue?.get(id), g=direct.guide?.get(id);
 if(p?.idProduct!==id||p.idExpansion!==expansion||p.name!==title||g?.idProduct!==id)return null;
 const get=f=>g[f+suffix];
 // These two audited outliers are below the listing floor and recent sales.
 // For the box topper, the 7-day figure must also agree with the 30-day figure.
 const w=get('avg7'),m=get('avg30'),t=get('trend'),low=get('low');
 const lowOutlier=strictLow&&positive(low)&&t<low&&positive(w)&&positive(m)&&t*3<Math.min(w,m);
 const weeklyAgrees=strictLow!==2||!lowOutlier||(positive(w)&&positive(m)&&Math.max(w,m)<=2.5*Math.min(w,m));
 const field=!lowOutlier&&!trendProblem(t,w,m,low)?'trend':
  weeklyAgrees&&usableWeekly(w,m,get('avg1'),low)?'avg7':rollingAverageFallbackField(get);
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

export function applyLegendMakerPrices(snapshot,previous,feeds,direct,now){
 const stats={legendMakerStampedReverses:0,legendMakerGoldStars:0,legendMakerPromoStamps:0,legendMakerAuditedBases:0};
 for(const [n,[name,cmId,cmTitle,tcgId,tcgTitle,number]] of Object.entries(LEGEND_MAKER)){
  const id='ex12-'+n, card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='ex12'&&c.name===name&&String(c.number)===n&&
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
  if(+n<=82){
   const q=cmQuote(direct,now,cmId,cmTitle,'-holo')||
    tcgQuote(feeds,now,group,tcgId,tcgTitle,number,'Reverse Holofoil')||
    saved(isStampedReverse,cmId,tcgId,'Reverse Holofoil','-holo');
   if(put(print('reverse','',['set-logo']),isStampedReverse,q)) stats.legendMakerStampedReverses++;
  }
  if(n==='45'||n==='64'){
   // Separate Cardmarket products, not the ordinary or stamped reverse guides.
   const stamp=n==='45'?'pre-release':'kraze-club', sku=n==='45'?882858:679290;
   const isPromo=match('normal','',stamp);
   const q=cmQuote(direct,now,sku,cmTitle)||
    (n==='45'&&tcgQuote(feeds,now,1423,186572,'Tentacruel - 45/92 (Prerelease)','45/92','Normal'))||
    saved(isPromo,sku,n==='45'?186572:null,'Normal');
   if(put(print('normal','',[stamp]),isPromo,q)) stats.legendMakerPromoStamps++;
  }
  const auditedBase=n==='1'||+n>=90;
  let base;
  if(auditedBase){
   const holo=match('holo'), stricter=n==='93'?2:n==='1'?1:0;
   base=cmQuote(direct,now,cmId,cmTitle,'',stricter)||
    tcgQuote(feeds,now,group,tcgId,tcgTitle,number,'Holofoil')||
    // Don't re-use a generic legacy trend that this targeted audit rejected.
    (stricter?saved(holo,null,tcgId,'Holofoil')||prior.find(r=>holo(r.printing)&&
      r.quote?.source==='Cardmarket 7-day avg'&&retain(r.quote,now,cmId,tcgId,'Holofoil'))?.quote:
      saved(holo,cmId,tcgId,'Holofoil'));
   if(put(print('holo'),holo,base)){
    stats.legendMakerAuditedBases++;
    if(+n>=90&&+n<=92)stats.legendMakerGoldStars++;
   }
  }
  snapshot.cards[id]={...card,printingQuotes:rows,printingQuotesVersion:252,
   ...(auditedBase?{baseFinish:'holo',quote:base||null,rejectCachedQuote:true,
    noPriceReason:base?null:'verified_printing_quote_unavailable'}:{})};
 }
 return stats;
}
