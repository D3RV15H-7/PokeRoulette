import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';


// Pokémon's checklist distinguishes the two foil patterns for #1–12,
// foil/non-Holo for #13–88, and a single Holo for #89–95.
// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/teammagmavsteamaqua_checklist.pdf
// Absol #96 and Jirachi #97 are secret Holo prints.
const cards = [
 ["Team Aqua's Cacturne","Team Aqua's Cacturne [Dark Bind | Poison Barb]",89775,"Team Aqua's Cacturne","1/95"],
 ["Team Aqua's Crawdaunt","Team Aqua's Crawdaunt [Aqua Reverse | Deep Impact]",89783,"Team Aqua's Crawdaunt - 2/95","2/95"],
 ["Team Aqua's Kyogre","Team Aqua's Kyogre [Power Saver | Aqua Trip | Aqua Smash]",89788,"Team Aqua's Kyogre","3/95"],
 ["Team Aqua's Manectric","Team Aqua's Manectric [Power Shift | Thunderspark]",89790,"Team Aqua's Manectric - 4/95","4/95"],
 ["Team Aqua's Sharpedo","Team Aqua's Sharpedo [Rage | Aqua Slash]",89799,"Team Aqua's Sharpedo - 5/95","5/95"],
 ["Team Aqua's Walrein","Team Aqua's Walrein [Power Blow | Hydro Reverse]",89803,"Team Aqua's Walrein","6/95"],
 ["Team Magma's Aggron","Team Magma's Aggron [Crush | Land Stream]",89818,"Team Magma's Aggron","7/95"],
 ["Team Magma's Claydol","Team Magma's Claydol [Magma Switch | Dark Hand]",89825,"Team Magma's Claydol - 8/95","8/95"],
 ["Team Magma's Groudon","Team Magma's Groudon [Power Saver | Linear Attack | Pulverize]",89827,"Team Magma's Groudon","9/95"],
 ["Team Magma's Houndoom","Team Magma's Houndoom [Roasting Heat | Magma Spurt]",89828,"Team Magma's Houndoom - 10/95","10/95"],
 ["Team Magma's Rhydon","Team Magma's Rhydon [Magma Jab | Shoot Down]",89840,"Team Magma's Rhydon - 11/95","11/95"],
 ["Team Magma's Torkoal","Team Magma's Torkoal [Magma Burn | Hot Air]",89845,"Team Magma's Torkoal","12/95"],
 ["Raichu","Raichu [Spark | Kerzap]",88506,"Raichu","13/95"],
 ["Team Aqua's Crawdaunt","Team Aqua's Crawdaunt [Poison Reaction | Double Claw]",89784,"Team Aqua's Crawdaunt - 14/95","14/95"],
 ["Team Aqua's Mightyena","Team Aqua's Mightyena [Bite | Mystic Fang]",89792,"Team Aqua's Mightyena - 15/95","15/95"],
 ["Team Aqua's Sealeo","Team Aqua's Sealeo [Aqua Trance | Super Hypnoblast]",89796,"Team Aqua's Sealeo - 16/95","16/95"],
 ["Team Aqua's Seviper","Team Aqua's Seviper [Call for Family | Thick Poison]",89798,"Team Aqua's Seviper","17/95"],
 ["Team Aqua's Sharpedo","Team Aqua's Sharpedo [Slow-Acting Poison | Aqua Smash]",89800,"Team Aqua's Sharpedo - 18/95","18/95"],
 ["Team Magma's Camerupt","Team Magma's Camerupt [Overheat | Flame Ball]",89824,"Team Magma's Camerupt","19/95"],
 ["Team Magma's Lairon","Team Magma's Lairon [Body Slam | Tackle]",89833,"Team Magma's Lairon - 20/95","20/95"],
 ["Team Magma's Mightyena","Team Magma's Mightyena [Overrun | Bite Off]",89835,"Team Magma's Mightyena - 21/95","21/95"],
 ["Team Magma's Rhydon","Team Magma's Rhydon [Second Strike | Land Crush]",89841,"Team Magma's Rhydon - 22/95","22/95"],
 ["Team Magma's Zangoose","Team Magma's Zangoose [Call for Family | Team Play]",89846,"Team Magma's Zangoose","23/95"],
 ["Team Aqua's Cacnea","Team Aqua's Cacnea [Paralyzing Gaze | Pin Missile]",89774,"Team Aqua's Cacnea - 24/95","24/95"],
 ["Team Aqua's Carvanha","Team Aqua's Carvanha [Dark Lift | Slow-Acting Poison]",89776,"Team Aqua's Carvanha - 25/95","25/95"],
 ["Team Aqua's Corphish","Team Aqua's Corphish [Double Pinchers | Dark Poison]",89780,"Team Aqua's Corphish - 26/95","26/95"],
 ["Team Aqua's Electrike","Team Aqua's Electrike [Random Spark | Plasma]",89785,"Team Aqua's Electrike - 27/95","27/95"],
 ["Team Aqua's Lanturn","Team Aqua's Lanturn [Auxiliary Light | Lightning Ball]",89789,"Team Aqua's Lanturn","28/95"],
 ["Team Aqua's Manectric","Team Aqua's Manectric [Aqua Beam | Chaos Crush]",89791,"Team Aqua's Manectric - 29/95","29/95"],
 ["Team Aqua's Mightyena","Team Aqua's Mightyena [Aqua Call | Wave Splash]",89793,"Team Aqua's Mightyena - 30/95","30/95"],
 ["Team Aqua's Sealeo","Team Aqua's Sealeo [Aurora Beam | Knock Over]",89797,"Team Aqua's Sealeo - 31/95","31/95"],
 ["Team Magma's Baltoy","Team Magma's Baltoy [Psymist | Pain Amplifier]",89821,"Team Magma's Baltoy - 32/95","32/95"],
 ["Team Magma's Claydol","Team Magma's Claydol [Clay Curse | Clay Pulse]",89826,"Team Magma's Claydol - 33/95","33/95"],
 ["Team Magma's Houndoom","Team Magma's Houndoom [Target Scorch | Damage Burn]",89829,"Team Magma's Houndoom - 34/95","34/95"],
 ["Team Magma's Houndour","Team Magma's Houndour [Singe | Dark Shock]",89830,"Team Magma's Houndour - 35/95","35/95"],
 ["Team Magma's Lairon","Team Magma's Lairon [Gnaw | Land Sonic]",89834,"Team Magma's Lairon - 36/95","36/95"],
 ["Team Magma's Mightyena","Team Magma's Mightyena [Call for Help | Lunge]",89836,"Team Magma's Mightyena - 37/95","37/95"],
 ["Team Magma's Rhyhorn","Team Magma's Rhyhorn [Double Damage | Horn Rush]",89842,"Team Magma's Rhyhorn - 38/95","38/95"],
 ["Bulbasaur","Bulbasaur [Growth | Razor Leaf]",84028,"Bulbasaur","39/95"],
 ["Cubone","Cubone [Bone Attack]",84530,"Cubone","40/95"],
 ["Jigglypuff","Jigglypuff [Doubleslap | Rest]",86314,"Jigglypuff","41/95"],
 ["Meowth","Meowth [Plunder | Scratch]",87316,"Meowth","42/95"],
 ["Pikachu","Pikachu [Agility | Thundershock]",88077,"Pikachu","43/95"],
 ["Psyduck","Psyduck [Bubble | Confuse Ray]",88436,"Psyduck","44/95"],
 ["Slowpoke","Slowpoke [Amnesia | Tail Strike]",89326,"Slowpoke","45/95"],
 ["Squirtle","Squirtle [Shell Retreat | Tackle]",89488,"Squirtle","46/95"],
 ["Team Aqua's Carvanha","Team Aqua's Carvanha [Confuse Ray | Poison Fang]",89777,"Team Aqua's Carvanha - 47/95","47/95"],
 ["Team Aqua's Carvanha","Team Aqua's Carvanha [Wave Splash | Water Fin]",89778,"Team Aqua's Carvanha - 48/95","48/95"],
 ["Team Aqua's Chinchou","Team Aqua's Chinchou [Confuse Ray | Wave Splash]",89779,"Team Aqua's Chinchou","49/95"],
 ["Team Aqua's Corphish","Team Aqua's Corphish [Toxic Grip]",89781,"Team Aqua's Corphish - 50/95","50/95"],
 ["Team Aqua's Corphish","Team Aqua's Corphish [Slash | Slow-Acting Poison]",89782,"Team Aqua's Corphish - 51/95","51/95"],
 ["Team Aqua's Electrike","Team Aqua's Electrike [Scratch | Thundershock]",89786,"Team Aqua's Electrike - 52/95","52/95"],
 ["Team Aqua's Electrike","Team Aqua's Electrike [Self Charge | Tackle]",89787,"Team Aqua's Electrike - 53/95","53/95"],
 ["Team Aqua's Poochyena","Team Aqua's Poochyena [Double Scratch | Tail Slap]",89794,"Team Aqua's Poochyena - 54/95","54/95"],
 ["Team Aqua's Poochyena","Team Aqua's Poochyena [Roar | Aqua Crush]",89795,"Team Aqua's Poochyena - 55/95","55/95"],
 ["Team Aqua's Spheal","Team Aqua's Spheal [Powder Snow]",89801,"Team Aqua's Spheal - 56/95","56/95"],
 ["Team Aqua's Spheal","Team Aqua's Spheal [Rollout | Aqua Trance]",89802,"Team Aqua's Spheal - 57/95","57/95"],
 ["Team Magma's Aron","Team Magma's Aron [Mud Slap | Tackle]",89819,"Team Magma's Aron - 58/95","58/95"],
 ["Team Magma's Aron","Team Magma's Aron [Dig Under]",89820,"Team Magma's Aron - 59/95","59/95"],
 ["Team Magma's Baltoy","Team Magma's Baltoy [Peck | Double Spin]",89822,"Team Magma's Baltoy - 60/95","60/95"],
 ["Team Magma's Baltoy","Team Magma's Baltoy [Night Attack | Spinning Attack]",89823,"Team Magma's Baltoy - 61/95","61/95"],
 ["Team Magma's Houndour","Team Magma's Houndour [Combustion | Super Singe]",89831,"Team Magma's Houndour - 62/95","62/95"],
 ["Team Magma's Houndour","Team Magma's Houndour [Kick Away | Steady Firebreathing]",89832,"Team Magma's Houndour - 63/95","63/95"],
 ["Team Magma's Numel","Team Magma's Numel [Collect | Combustion]",89837,"Team Magma's Numel","64/95"],
 ["Team Magma's Poochyena","Team Magma's Poochyena [Snarl]",89838,"Team Magma's Poochyena - 65/95","65/95"],
 ["Team Magma's Poochyena","Team Magma's Poochyena [Darkness Call | Sharp Fang]",89839,"Team Magma's Poochyena - 66/95","66/95"],
 ["Team Magma's Rhyhorn","Team Magma's Rhyhorn [Double Stab | Second Strike]",89843,"Team Magma's Rhyhorn - 67/95","67/95"],
 ["Team Magma's Rhyhorn","Team Magma's Rhyhorn [Ram | Knock Over]",89844,"Team Magma's Rhyhorn - 68/95","68/95"],
 ["Team Aqua Schemer","Team Aqua Schemer",89772,"Team Aqua Schemer","69/95"],
 ["Team Magma Schemer","Team Magma Schemer",89816,"Team Magma Schemer","70/95"],
 ["Archie","Archie",83612,"Archie","71/95"],
 ["Dual Ball","Dual Ball",84985,"Dual Ball","72/95"],
 ["Maxie","Maxie",87270,"Maxie","73/95"],
 ["Strength Charm","Strength Charm",89578,"Strength Charm","74/95"],
 ["Team Aqua Ball","Team Aqua Ball",89768,"Team Aqua Ball","75/95"],
 ["Team Aqua Belt","Team Aqua Belt",89769,"Team Aqua Belt","76/95"],
 ["Team Aqua Conspirator","Team Aqua Conspirator",89770,"Team Aqua Conspirator","77/95"],
 ["Team Aqua Hideout","Team Aqua Hideout",89771,"Team Aqua Hideout","78/95"],
 ["Team Aqua Technical Machine 01","Team Aqua Technical Machine 01",89773,"Team Aqua Technical Machine 01","79/95"],
 ["Team Magma Ball","Team Magma Ball",89812,"Team Magma Ball","80/95"],
 ["Team Magma Belt","Team Magma Belt",89813,"Team Magma Belt","81/95"],
 ["Team Magma Conspirator","Team Magma Conspirator",89814,"Team Magma Conspirator","82/95"],
 ["Team Magma Hideout","Team Magma Hideout",89815,"Team Magma Hideout","83/95"],
 ["Team Magma Technical Machine 01","Team Magma Technical Machine 01",89817,"Team Magma Technical Machine 01","84/95"],
 ["Warp Point","Warp Point",90478,"Warp Point","85/95"],
 ["Aqua Energy","Aqua Energy",83565,"Aqua Energy","86/95"],
 ["Magma Energy","Magma Energy",87039,"Magma Energy","87/95"],
 ["Double Rainbow Energy","Double Rainbow Energy",84895,"Double Rainbow Energy","88/95"],
 ["Blaziken ex","Blaziken ex [Blaze Kick | Volcanic Ash]",83912,"Blaziken ex","89/95"],
 ["Cradily ex","Cradily ex [Primal Vibes | Eerie Light | Acidic Poison]",84457,"Cradily ex","90/95"],
 ["Entei ex","Entei ex [Searing Flame | Bright Flame]",85278,"Entei ex","91/95"],
 ["Raikou ex","Raikou ex [Dazzle Blast | Lightning Tackle]",88540,"Raikou ex","92/95"],
 ["Sceptile ex","Sceptile ex [Green Heal | Poison Ring | Slashing Strike]",88954,"Sceptile ex","93/95"],
 ["Suicune ex","Suicune ex [Energy Flip | Reverse Stream]",89611,"Suicune ex","94/95"],
 ["Swampert ex","Swampert ex [Hyper Pump | Crushing Wave]",89682,"Swampert ex","95/95"],
 ["Absol","Absol [Quick Attack | Feint Attack]",83450,"Absol","96/95"],
 ["Jirachi","Jirachi [Hypnoblast | Swift]",86324,"Jirachi","97/95"],
];
const DECKS = {
 3:[125256,"Team Aqua's Kyogre - 3/95 (EX Team Magma vs Team Aqua)","003/095"],
 9:[125255,"Team Magma's Groudon - 9/95 (EX Team Magma vs Team Aqua)","009/095"]
};
const via='verified EX Team Magma vs Team Aqua printing via TCGCSV';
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
export function applyTeamMagmaAquaPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={teamMagmaAquaBasePrices:0,teamMagmaAquaMirrorReverses:0,teamMagmaAquaDeckPrices:0};
 for(const [index,[name,cmTitle,tcgId,tcgTitle,number]] of cards.entries()){
  const n=index+1,id='ex4-'+n,card=snapshot.cards[id],old=previous?.cards?.[id];
  const exact=c=>c?.setId==='ex4'&&c.name===name&&String(c.number)===String(n);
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
  const baseFinish=n<=12||n>=89?'holo':'normal', base=printing(baseFinish), cmId=275977+n;
  const quote=resolve(base,cmId,1542,cmTitle,'',1377,tcgId,tcgTitle,number,baseFinish==='holo'?'Holofoil':'Normal');
  if(add(base,quote))stats.teamMagmaAquaBasePrices++;
  if(n<=88){
   const reverse=printing('reverse');
   if(add(reverse,resolve(reverse,cmId,1542,cmTitle,'-holo',1377,tcgId,tcgTitle,number,'Reverse Holofoil')))stats.teamMagmaAquaMirrorReverses++;
  }

  // Theme-deck Non Holos require the separately catalogued exact products.
  // No UK release record was found for the Cacnea Prerelease printing.
  if(DECKS[n]){
   const [product,title,printed]=DECKS[n];
   const deck=printing('normal');
   if(add(deck,resolve(deck,0,0,'','',1840,product,title,printed,'Normal')))stats.teamMagmaAquaDeckPrices++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:253,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
