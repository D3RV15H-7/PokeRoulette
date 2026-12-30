import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// English booster checklist and separate numbered Ultra Rare/Secret foils:
// https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/BW4_Cardlist_EN.pdf
// UK deck print and box contents: https://www.chaoscards.co.uk/prod/theme-decks-pokemon/pokemon-battle-arena-decks-mewtwo-ex-vs-darkrai-ex
// Deck variants: https://www.pokebeach.com/2012/02/theme-deck-lists-for-next-destinies
// Exact UK blister print: https://totalcards.net/blogs/pokemon/dragons-exalted-update-chandelure-and-excadrill-blisters
// UK prerelease contemporary participant and exact non-Staff promo:
// https://pokebeach.com/forums/threads/i-pulled-something-cool-from-a-booster-pack.33033/page-177
// https://magicmadhouse.co.uk/pokemon-next-destinies-12-99-arcanine-prerelease-promo
const cards = [
 [1,"Pinsir",280226,"Pinsir [Power Pinch | Grip and Squeeze]",88140,"Pinsir","1/99"],
 [2,"Seedot",280227,"Seedot [Trip Over]",89045,"Seedot","2/99"],
 [3,"Kricketot",280228,"Kricketot [Beat | Double Headbutt]",86531,"Kricketot","3/99"],
 [4,"Kricketune",280229,"Kricketune [White Noise | Draining Cut]",86535,"Kricketune","4/99"],
 [5,"Shaymin-EX",280230,"Shaymin EX [Synthesis | Revenge Blast]",89111,"Shaymin EX","5/99"],
 [6,"Pansage",280231,"Pansage [Seed Bomb]",87936,"Pansage","6/99"],
 [7,"Simisage",280232,"Simisage [Collect | Stadium Drain]",89223,"Simisage","7/99"],
 [8,"Foongus",280233,"Foongus [Find a Friend | Rising Lunge]",85538,"Foongus","8/99"],
 [9,"Amoonguss",280234,"Amoonguss [Sporprise | Rising Lunge]",83532,"Amoonguss","9/99"],
 [10,"Growlithe",280235,"Growlithe [Stoke | Firebreathing]",85961,"Growlithe (10)","10/99"],
 [11,"Growlithe",280236,"Growlithe [Combustion]",85962,"Growlithe (11)","11/99"],
 [12,"Arcanine",280237,"Arcanine [Blazing Mane | Fire Spin]",83588,"Arcanine (12)","12/99"],
 [13,"Arcanine",280238,"Arcanine [Crunch | Heat Blast]",83589,"Arcanine (13)","13/99"],
 [14,"Moltres",280239,"Moltres [Searing Flame | Fire Blast]",87564,"Moltres","14/99"],
 [15,"Pansear",280240,"Pansear [Flare | NXD]",87943,"Pansear","15/99"],
 [16,"Simisear",280241,"Simisear [Collect | Stadium Burn]",89228,"Simisear","16/99"],
 [17,"Darumaka",280242,"Darumaka [Hammer In]",84721,"Darumaka","17/99"],
 [18,"Litwick",280243,"Litwick [Flare]",86811,"Litwick","18/99"],
 [19,"Lampent",280244,"Lampent [Ember]",86588,"Lampent","19/99"],
 [20,"Chandelure",280245,"Chandelure [Flame Burst | Inferno]",91397,"Chandelure","20/99"],
 [21,"Reshiram",280246,"Reshiram [Outrage | Blue Flare]",88707,"Reshiram","21/99"],
 [22,"Reshiram-EX",280247,"Reshiram EX [Glinting Claw | Brave Fire]",88713,"Reshiram EX","22/99"],
 [23,"Staryu",280248,"Staryu [Recover | Water Gun]",89553,"Staryu","23/99"],
 [24,"Starmie",280249,"Starmie [Confuse Ray | Swift]",89538,"Starmie","24/99"],
 [25,"Lapras",280250,"Lapras [Call for Family | Reckless Charge]",86622,"Lapras (25)","25/99"],
 [26,"Lapras",280251,"Lapras [Water Arrow | Surf]",86623,"Lapras (26)","26/99"],
 [27,"Articuno",280252,"Articuno [Ice Beam | Ice Wing]",83652,"Articuno","27/99"],
 [28,"Panpour",280253,"Panpour [Water Gun | NXD]",87929,"Panpour","28/99"],
 [29,"Simipour",280254,"Simipour [Collect | Stadium Wave]",89219,"Simipour","29/99"],
 [30,"Basculin",280255,"Basculin [Bite | Bared Fangs]",83733,"Basculin","30/99"],
 [31,"Vanillite",280256,"Vanillite [Beat | Icy Snow]",90269,"Vanillite","31/99"],
 [32,"Vanillish",280257,"Vanillish [Icy Snow | Icy Wind]",90264,"Vanillish","32/99"],
 [33,"Vanilluxe",280258,"Vanilluxe [Slippery Soles | Crushing Ice]",90274,"Vanilluxe","33/99"],
 [34,"Frillish",280259,"Frillish [Bubble | Spit Poison]",85564,"Frillish","34/99"],
 [35,"Jellicent",280260,"Jellicent [Vengeful Wish | Absorb Life]",86306,"Jellicent","35/99"],
 [36,"Cubchoo",280261,"Cubchoo [Sniffle | Belt]",84525,"Cubchoo","36/99"],
 [37,"Beartic",280262,"Beartic [Daunt | Ambush]",83753,"Beartic","37/99"],
 [38,"Kyurem-EX",280263,"Kyurem EX [Frozen Wings | Hail Blizzard]",86566,"Kyurem EX","38/99"],
 [39,"Pikachu",280264,"Pikachu [Thundershock | Tail Whap]",88102,"Pikachu","39/99"],
 [40,"Raichu",280265,"Raichu [Thundershock | Slam]",88522,"Raichu","40/99"],
 [41,"Zapdos",280266,"Zapdos [Random Spark | Thundering Hurricane]",90721,"Zapdos","41/99"],
 [42,"Shinx",280267,"Shinx [Jump On | Static Shock]",89179,"Shinx (42)","42/99"],
 [43,"Shinx",280268,"Shinx [Reckless Charge]",89180,"Shinx (43)","43/99"],
 [44,"Luxio",280269,"Luxio [Jump On | Wild Charge]",86943,"Luxio (44)","44/99"],
 [45,"Luxio",280270,"Luxio [Quick Turn | Bite]",86944,"Luxio (45)","45/99"],
 [46,"Luxray",280271,"Luxray [Flash Impact | Crunch]",91399,"Luxray","46/99"],
 [47,"Blitzle",280272,"Blitzle [Thunder Jolt]",83931,"Blitzle","47/99"],
 [48,"Zebstrika",280273,"Zebstrika [Disconnect | Lightning Crash]",90730,"Zebstrika","48/99"],
 [49,"Emolga",280274,"Emolga [Bounce]",85190,"Emolga","49/99"],
 [50,"Zekrom",280275,"Zekrom [Outrage | Bolt Strike]",90735,"Zekrom","50/99"],
 [51,"Zekrom-EX",280276,"Zekrom EX [Glinting Claw | Strong Volt]",90740,"Zekrom EX","51/99"],
 [52,"Grimer",280277,"Grimer [Nasty Goo]",85914,"Grimer","52/99"],
 [53,"Muk",280278,"Muk [Gentle Wrap | Toxic Secretion]",87626,"Muk","53/99"],
 [54,"Mewtwo-EX",280279,"Mewtwo EX [X Ball | Psydrive]",87429,"Mewtwo EX","54/99"],
 [55,"Ralts",280280,"Ralts [Psyshot | Smack]",88564,"Ralts","55/99"],
 [56,"Kirlia",280281,"Kirlia [Smack | Psychic]",86469,"Kirlia","56/99"],
 [57,"Gardevoir",280282,"Gardevoir [Psychic Mirage | Mind Shock]",85637,"Gardevoir","57/99"],
 [58,"Munna",280283,"Munna [Ram]",87643,"Munna","58/99"],
 [59,"Musharna",280284,"Musharna [Forewarn | Fluffy Dream]",87660,"Musharna","59/99"],
 [60,"Darmanitan",280285,"Darmanitan [Synchrodraw | DarMAXitan]",84715,"Darmanitan","60/99"],
 [61,"Elgyem",280286,"Elgyem [Psy Bolt]",85177,"Elgyem","61/99"],
 [62,"Beheeyem",280287,"Beheeyem [Brain Control | Psybeam]",83779,"Beheeyem","62/99"],
 [63,"Riolu",280288,"Riolu [Punch | Quick Attack]",88759,"Riolu","63/99"],
 [64,"Lucario",280289,"Lucario [Reflexive Retaliation | Aura Sphere]",86882,"Lucario","64/99"],
 [65,"Hippopotas",280290,"Hippopotas [Sand Jet | Bite]",86082,"Hippopotas","65/99"],
 [66,"Hippowdon",280291,"Hippowdon [Sand Bazooka | Rock Tumble]",86086,"Hippowdon","66/99"],
 [67,"Mienfoo",280292,"Mienfoo [Triple Smash]",87437,"Mienfoo","67/99"],
 [68,"Mienshao",280293,"Mienshao [Haul In | Meditate]",87441,"Mienshao","68/99"],
 [69,"Sneasel",280294,"Sneasel [Corner | Scratch]",89372,"Sneasel","69/99"],
 [70,"Weavile",280295,"Weavile [Dark Penalty | Fury Swipes]",90534,"Weavile","70/99"],
 [71,"Nuzleaf",280296,"Nuzleaf [Surprise Punch]",87827,"Nuzleaf","71/99"],
 [72,"Shiftry",280297,"Shiftry [Giant Fan | Whirlwind]",89159,"Shiftry","72/99"],
 [73,"Scraggy",280298,"Scraggy [Shed Skin | Lunge]",88983,"Scraggy","73/99"],
 [74,"Scrafty",280299,"Scrafty [Rock Head | Hammer Kick]",88978,"Scrafty","74/99"],
 [75,"Bronzor",280300,"Bronzor [Knock Away | Spinning Attack]",84007,"Bronzor","75/99"],
 [76,"Bronzong",280301,"Bronzong [Heal Block | Oracle Inflict]",83998,"Bronzong","76/99"],
 [77,"Ferroseed",280302,"Ferroseed [Self Destruct]",85427,"Ferroseed","77/99"],
 [78,"Jigglypuff",280303,"Jigglypuff [Sing | Double Slap]",86320,"Jigglypuff","78/99"],
 [79,"Wigglytuff",280304,"Wigglytuff [Round | Hypnoblast]",90600,"Wigglytuff","79/99"],
 [80,"Meowth",280305,"Meowth [Double Scratch | Cat Kick]",87326,"Meowth","80/99"],
 [81,"Persian",280306,"Persian [Nasty Plot | Shadow Claw]",87988,"Persian","81/99"],
 [82,"Regigigas-EX",280307,"Regigigas EX [Giga Power | Raging Hammer]",88666,"Regigigas EX","82/99"],
 [83,"Pidove",280308,"Pidove [Scout | Gust]",88058,"Pidove","83/99"],
 [84,"Minccino",280309,"Minccino [Call for Family | Tail Smack]",87476,"Minccino","84/99"],
 [85,"Cinccino",280310,"Cinccino [Smooth Coat | Echoed Voice]",84319,"Cinccino","85/99"],
 [86,"Cilan",280311,"Cilan",84316,"Cilan","86/99"],
 [87,"Exp. Share",280312,"Exp. Share",85365,"Exp. Share","87/99"],
 [88,"Heavy Ball",280313,"Heavy Ball",86056,"Heavy Ball","88/99"],
 [89,"Level Ball",280314,"Level Ball",86710,"Level Ball","89/99"],
 [90,"Pokémon Center",280315,"Pokémon Center",88215,"Pokemon Center","90/99"],
 [91,"Skyarrow Bridge",280316,"Skyarrow Bridge",89285,"Skyarrow Bridge","91/99"],
 [92,"Double Colorless Energy",280317,"Double Colorless Energy",84884,"Double Colorless Energy","92/99"],
 [93,"Prism Energy",280318,"Prism Energy",88374,"Prism Energy","93/99"],
 [94,"Shaymin-EX",280319,"Shaymin EX [Synthesis | Revenge Blast]",89112,"Shaymin EX (94 Full Art)","94/99"],
 [95,"Reshiram-EX",280320,"Reshiram EX [Glinting Claw | Brave Fire]",88716,"Reshiram EX (95 Full Art)","95/99"],
 [96,"Kyurem-EX",280321,"Kyurem EX [Frozen Wings | Hail Blizzard]",86570,"Kyurem EX (96 Full Art)","96/99"],
 [97,"Zekrom-EX",280322,"Zekrom EX [Glinting Claw | Strong Volt]",90743,"Zekrom EX (97 Full Art)","97/99"],
 [98,"Mewtwo-EX",280323,"Mewtwo EX [X Ball | Psydrive]",87432,"Mewtwo EX (98 Full Art)","98/99"],
 [99,"Regigigas-EX",280324,"Regigigas EX [Giga Power | Raging Hammer]",88667,"Regigigas EX (99 Full Art)","99/99"],
 [100,"Emboar",280325,"Emboar [Inferno Fandango | Heat Crash]",85184,"Emboar","100/99"],
 [101,"Chandelure",280326,"Chandelure [Cursed Shadow | Eerie Glow]",84166,"Chandelure (Secret)","101/99"],
 [102,"Zoroark",280327,"Zoroark [Nasty Plot | Foul Play]",90753,"Zoroark","102/99"],
 [103,"Hydreigon",280328,"Hydreigon [Dark Aura | Berserker Blade]",86240,"Hydreigon","103/99"]
];
const extras={"12":[["normal","",["pre-release"],1407,230421,"Arcanine - 12/99 (Prerelease)","12/99","Holofoil","",0,""]],"20":[["holo","cracked-ice",[],2289,282145,"Chandelure - 20/99 (Cracked Ice Holo)","020/099","Holofoil","",0,""],["normal","",[],1840,84165,"Chandelure - 20/99","020/099","Normal","",0,""]],"21":[["holo","tinsel",[],1840,91398,"Reshiram - 21/99 (Tinsel Holo)","021/099","Holofoil","",0,""]],"46":[["normal","",[],1840,86950,"Luxray - 46/99 (Non-Holo)","046/099","Normal","",0,""]],"50":[["holo","tinsel",[],1840,91401,"Zekrom - 50/99 (Tinsel Holo)","050/099","Holofoil","",0,""]],"54":[["holo","sheen",[],0,0,"","","Holofoil","",0,""]],"74":[["normal","",[],1840,91410,"Scrafty - 74/99(Next Destinies)","074/099","Normal","",0,""]]};
const via='verified Next Destinies printing via TCGCSV';
const fresh=(date,now)=>{
 const age=Date.parse(now)-Date.parse(date);
 return age>=-3600000&&age<=7*86400000;
};
const positive=n=>typeof n==='number'&&Number.isFinite(n)&&n>0;
const printing=(type,foil='',stamp=[],subtype='')=>({type,foil,subtype,size:'standard',stamp});
const signature=p=>JSON.stringify([p?.type,p?.foil||'',p?.subtype||'',p?.size,p?.stamp]);
function cm(source,now,id,expansion,title,suffix=''){
 if(!fresh(source?.updated,now))return null;
 const entry=source.catalogue?.get(id), guide=source.guide?.get(id);
 if(entry?.idProduct!==id||entry.idExpansion!==expansion||entry.name!==title||guide?.idProduct!==id)return null;
 const get=f=>guide[f+suffix], t=get('trend'),w=get('avg7'),m=get('avg30'),d=get('avg1'),l=get('low');
 const thinSpike=positive(t)&&positive(w)&&positive(m)&&positive(d)&&t*3<Math.min(w,m,d)&&Math.max(w,m,d)<=2*Math.min(w,m,d);
 // Hold an isolated high trend when day, week and month agree much lower.
 const highSpike=positive(t)&&positive(w)&&positive(m)&&positive(d)&&t>2*Math.max(w,m,d)&&Math.max(w,m,d)<=2*Math.min(w,m,d);
 const sparseSpike=positive(t)&&positive(w)&&positive(m)&&t>3*Math.max(w,m)&&Math.max(w,m)<=2*Math.min(w,m);
 const lowerThanRecent=positive(t)&&positive(w)&&positive(m)&&positive(d)&&t<.65*w&&d>=.8*w&&d<=1.25*w&&m>=w;
 // Arcanine #12 is a common misbucket for its much dearer stamped promo.
 // The high Trend and week are not corroborated by day/month. Only fall
 // back to the separately verified booster Normal SKU during this divergence.
 if(id===280237&&!suffix&&positive(t)&&positive(w)&&positive(m)&&positive(d)&&
    t>4*d&&w>3*m&&t>2.5*m)return null;
 // The regular Mewtwo is not the later deck or Full Art. Prefer the week
 // when day and month corroborate it and the main trend alone spikes.
 const mewtwoSpike=id===280279&&!suffix&&positive(t)&&positive(w)&&positive(m)&&positive(d)&&
    t>1.65*w&&Math.max(w,m,d)<=1.25*Math.min(w,m,d);
 const field=!mewtwoSpike&&!sparseSpike&&!highSpike&&!thinSpike&&!lowerThanRecent&&!trendProblem(t,w,m,l)?'trend':usableWeekly(w,m,d,l)?'avg7':rollingAverageFallbackField(get);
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
const keyName=value=>String(value||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
 .replace(/[’‘]/g,"'").replace(/[-–](?=EX\b)/ig,' ').replace(/\s*lv\.?x$/,'').replace(/\s*\(shiny\)$/,'').replace(/\s+/g,' ').trim();

export function applyNextDestiniesPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={nextDestiniesPrices:0,nextDestiniesReverses:0,nextDestiniesExtras:0,nextDestiniesExtrasUnpriced:0};
 const holos=new Set([5,14,20,22,27,33,38,41,46,51,54,57,64,74,82,85,94,95,96,97,98,99,100,101,102,103]);
 const noParallel=new Set([5,22,38,51,54,82,94,95,96,97,98,99,100,101,102,103]);
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed] of cards){
  const id='bw4-'+number;
  const card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='bw4'&&keyName(c.name)===keyName(name)&&String(c.number)===String(number);
  if(!exact(card))continue;
  const history=exact(old)&&old.printingQuotesVersion===264?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket)=>{
   const current=(marketId?cm(direct,now,marketId,1574,listing,suffix):null)||
     (product?tcg(feeds,now,group,product,title,printedNumber,bucket):null);
   if(current)return current;
   if(!marketId&&!product)return null;
   for(const source of [history,card.printingQuotesVersion===264?card.printingQuotes||[]:[]]){
    const matches=source.filter(row=>signature(row.printing)===signature(p)&&retain(row.quote,now,marketId,suffix,product,bucket));
    if(matches.length===1)return matches[0].quote;
   }
   return null;
  };
  const rows=[];
  const add=(printing,quote)=>{rows.push({printing,quote,reason:quote?null:'verified_printing_quote_unavailable'});return Boolean(quote);};
  const baseFinish=holos.has(number)?'holo':'normal';
  const bucket=baseFinish==='holo'?'Holofoil':'Normal';
  const quote=resolve(printing(baseFinish),cmId,cmTitle,'',1412,tcgId,tcgTitle,printed,bucket);
  if(add(printing(baseFinish),quote))stats.nextDestiniesPrices++;
  if(!noParallel.has(number)&&add(printing('reverse'),resolve(printing('reverse'),cmId,cmTitle,'-holo',1412,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.nextDestiniesReverses++;
  for(const [type,foil,stamp,group,product,title,printedNumber,finish,subtype,marketId,marketName] of extras[number]||[]){
   const variant=printing(type,foil,stamp,subtype);
   if(add(variant,resolve(variant,marketId,marketName,'',group,product,title,printedNumber,finish)))stats.nextDestiniesExtras++;
   else stats.nextDestiniesExtrasUnpriced++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:264,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
