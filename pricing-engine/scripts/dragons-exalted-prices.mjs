import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// Pokémon checklist: https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/BW6_CardList_EN.pdf
// Pokémon UK decks: https://www.pokemon.com/uk/pokemon-tcg/black-white-dragons-exalted?section=theme-decks
// Rayquaza UK arena deck: https://www.pokemon.com/uk/pokemon-tcg/product-gallery/battle-arena-decks-rayquaza-vs-keldeo
// Gyarados UK blister: https://www.chaoscards.co.uk/prod/other-pokemon/pokemon-xy-3-pack-blister-with-holo-gyarados
// Ampharos and Aggron UK blisters: https://totalcards.net/collections/pokemon-blister-packs?page=19
// Hoppip's early error has no verified error-specific quote. Base and reverse use their general listings.
// Do not substitute booster quotes or art for the Sheen deck printings.
const cards = [
 [1,"Hoppip",280440,"Hoppip [Flail Around]",86183,"Hoppip","1/124"],
 [2,"Skiploom",280441,"Skiploom [Bullet Seed]",89258,"Skiploom","2/124"],
 [3,"Jumpluff",280442,"Jumpluff [Leave It to the Wind | Acrobatics]",86368,"Jumpluff","3/124"],
 [4,"Yanma",280443,"Yanma [Whirlwind]",90689,"Yanma","4/124"],
 [5,"Yanmega",280444,"Yanmega [Agility | Cutting Wind]",90695,"Yanmega","5/124"],
 [6,"Wurmple",280445,"Wurmple [Sleep Poison]",90653,"Wurmple","6/124"],
 [7,"Silcoon",280446,"Silcoon [Harden | Bug Bite]",89214,"Silcoon","7/124"],
 [8,"Beautifly",280447,"Beautifly [Triple Energy | Drainpour]",83760,"Beautifly","8/124"],
 [9,"Cascoon",280448,"Cascoon [Tangle Drag | Spiral Drain]",84123,"Cascoon","9/124"],
 [10,"Nincada",280449,"Nincada [Dig]",87762,"Nincada","10/124"],
 [11,"Ninjask",280450,"Ninjask [Cast-off Shell | Night Slash]",87788,"Ninjask","11/124"],
 [12,"Roselia",280451,"Roselia [Double Whip | Relaxing Fragrance]",88824,"Roselia (12)","12/124"],
 [13,"Roselia",280452,"Roselia [Needling Sting]",88825,"Roselia (13)","13/124"],
 [14,"Roserade",280453,"Roserade [Crosswise Whip | Poison Point]",88831,"Roserade (14)","14/124"],
 [15,"Roserade",280454,"Roserade [Le Parfum | Squeeze]",88832,"Roserade (15)","15/124"],
 [16,"Maractus",280455,"Maractus [Stun Needle | Reinforced Needle]",87190,"Maractus","16/124"],
 [17,"Foongus",280456,"Foongus [Double Spin]",85539,"Foongus","17/124"],
 [18,"Vulpix",280457,"Vulpix [Singe]",90447,"Vulpix","18/124"],
 [19,"Ninetales",280458,"Ninetales [Bright Look | Hexed Flame]",87778,"Ninetales","19/124"],
 [20,"Magmar",280459,"Magmar [Beat | Magma Punch]",87053,"Magmar","20/124"],
 [21,"Magmortar",280460,"Magmortar [Flame Screen | Flamethrower]",87062,"Magmortar","21/124"],
 [22,"Ho-Oh-EX",280461,"Ho-Oh EX [Rebirth | Rainbow Burn]",86130,"Ho-Oh EX","22/124"],
 [23,"Magikarp",280462,"Magikarp [Soggy Rush]",87036,"Magikarp","23/124"],
 [24,"Gyarados",280463,"Gyarados [Sharp Fang | Swing Around]",86000,"Gyarados","24/124"],
 [25,"Wailmer",280464,"Wailmer [Lullaby | Water Gun]",90456,"Wailmer","25/124"],
 [26,"Wailord",280465,"Wailord [Water Cannon | Giant Wave]",90462,"Wailord","26/124"],
 [27,"Feebas",280466,"Feebas [Add-a-Dash]",85406,"Feebas","27/124"],
 [28,"Milotic",280467,"Milotic [Clear Search | Water Pulse]",87457,"Milotic","28/124"],
 [29,"Spheal",280468,"Spheal [Unstoppable Roll]",89450,"Spheal","29/124"],
 [30,"Sealeo",280469,"Sealeo [Ice Ball | Aurora Beam]",89034,"Sealeo","30/124"],
 [31,"Walrein",280470,"Walrein [Aurora Beam | Ice Entomb]",90469,"Walrein","31/124"],
 [32,"Buizel",280471,"Buizel [Wave Splash]",84023,"Buizel","32/124"],
 [33,"Floatzel",280472,"Floatzel [Wave Splash | Waterfall]",85516,"Floatzel","33/124"],
 [34,"Tympole",280473,"Tympole [Bubble]",90090,"Tympole","34/124"],
 [35,"Palpitoad",280474,"Palpitoad [Supersonic | Hyper Voice]",87924,"Palpitoad","35/124"],
 [36,"Seismitoad",280475,"Seismitoad [Echoed Voice | Drain Punch]",89058,"Seismitoad","36/124"],
 [37,"Alomomola",280476,"Alomomola [Mysterious Beam | Double Slap]",83508,"Alomomola","37/124"],
 [38,"Mareep",280477,"Mareep [Cotton Guard | Thunder Jolt]",87208,"Mareep","38/124"],
 [39,"Flaaffy",280478,"Flaaffy [Cotton Guard | Power Gem]",85486,"Flaaffy","39/124"],
 [40,"Ampharos",280479,"Ampharos [Electromagnetic Wall | Electrobullet]",83547,"Ampharos","40/124"],
 [41,"Electrike",280480,"Electrike [Tackle | Quick Attack]",85144,"Electrike (41)","41/124"],
 [42,"Electrike",280481,"Electrike [Quick Turn]",85145,"Electrike (42)","42/124"],
 [43,"Manectric",280482,"Manectric [Energy Crush | Flash Impact]",87165,"Manectric (43)","43/124"],
 [44,"Manectric",280483,"Manectric [Energy Assist | Quick Attack]",87166,"Manectric (44)","44/124"],
 [45,"Emolga",280484,"Emolga [Call for Family | Static Shock]",85191,"Emolga","45/124"],
 [46,"Mew-EX",280485,"Mew EX [Versatile | Replace]",87411,"Mew EX","46/124"],
 [47,"Dustox",280486,"Dustox [Hazardous Scales | Aerial Ace]",85059,"Dustox","47/124"],
 [48,"Shedinja",280487,"Shedinja [Empty Shell | Cursed Drop]",89121,"Shedinja","48/124"],
 [49,"Drifloon",280488,"Drifloon [Sneaky Placement]",84961,"Drifloon (49)","49/124"],
 [50,"Drifloon",280489,"Drifloon [Beat | Gust]",84962,"Drifloon (50)","50/124"],
 [51,"Drifblim",280490,"Drifblim [Shadow Steal | Plentiful Placement]",84949,"Drifblim","51/124"],
 [52,"Sigilyph",280491,"Sigilyph [Safeguard | Psychic]",89206,"Sigilyph","52/124"],
 [53,"Trubbish",280492,"Trubbish [Pound | Poison Gas]",90066,"Trubbish","53/124"],
 [54,"Garbodor",280493,"Garbodor [Garbotoxin | Sludge Toss]",85616,"Garbodor","54/124"],
 [55,"Gothita",280494,"Gothita [Future Sight]",85847,"Gothita","55/124"],
 [56,"Gothorita",280495,"Gothorita [Hypnoblast | Mind Shock]",85857,"Gothorita","56/124"],
 [57,"Gothitelle",280496,"Gothitelle [Doom Decree | Black Magic]",85853,"Gothitelle","57/124"],
 [58,"Golett",280497,"Golett [Nap | Pound]",85833,"Golett","58/124"],
 [59,"Golurk",280498,"Golurk [Devolution Punch | Ghost Hammer]",85836,"Golurk","59/124"],
 [60,"Cubone",280499,"Cubone [Headbutt | Beat]",84536,"Cubone","60/124"],
 [61,"Marowak",280500,"Marowak [Bone Lock | Vortex Chop]",87229,"Marowak","61/124"],
 [62,"Nosepass",280501,"Nosepass [Rock Throw]",87804,"Nosepass","62/124"],
 [63,"Baltoy",280502,"Baltoy [Spinning Attack | Reverse Spin]",83718,"Baltoy","63/124"],
 [64,"Claydol",280503,"Claydol [Rapid Spin | Rock Smash]",84339,"Claydol","64/124"],
 [65,"Roggenrola",280504,"Roggenrola [Stone Edge | Hammer In]",88807,"Roggenrola","65/124"],
 [66,"Boldore",280505,"Boldore [Rock Cannon | Earthquake]",83935,"Boldore","66/124"],
 [67,"Gigalith",280506,"Gigalith [Revenge Cannon | Reckless Charge]",85707,"Gigalith","67/124"],
 [68,"Throh",280507,"Throh [Squeeze | Superpower]",89901,"Throh","68/124"],
 [69,"Sawk",280508,"Sawk [Defensive Stance | Karate Chop]",88939,"Sawk","69/124"],
 [70,"Stunfisk",280509,"Stunfisk [Muddy Water | Rumble]",89581,"Stunfisk","70/124"],
 [71,"Terrakion-EX",280510,"Terrakion EX [Rock Tumble | Pump-up Smash]",89892,"Terrakion EX","71/124"],
 [72,"Murkrow",280511,"Murkrow [Peck | Wing Attack]",87657,"Murkrow","72/124"],
 [73,"Honchkrow",280512,"Honchkrow [Whirlwind | Diving Swipe]",86163,"Honchkrow","73/124"],
 [74,"Houndour",280513,"Houndour [Bite | Darkness Fang]",86233,"Houndour","74/124"],
 [75,"Houndoom",280514,"Houndoom [Bite | Fire Fang]",86212,"Houndoom","75/124"],
 [76,"Stunky",280515,"Stunky [Acid Spray]",89588,"Stunky","76/124"],
 [77,"Skuntank",280516,"Skuntank [Smogscreen | Hammer In]",89283,"Skuntank","77/124"],
 [78,"Aron",280517,"Aron [Take Down]",83640,"Aron","78/124"],
 [79,"Lairon",280518,"Lairon [Metal Claw | Wreak Havoc]",86584,"Lairon","79/124"],
 [80,"Aggron",280519,"Aggron [Toppling Wind | Giga Horn]",83481,"Aggron","80/124"],
 [81,"Registeel-EX",280520,"Registeel EX [Triple Laser | Protect Charge]",88681,"Registeel EX","81/124"],
 [82,"Probopass",280521,"Probopass [Magnetic Lines | Heavy Nose]",88379,"Probopass","82/124"],
 [83,"Durant",280522,"Durant [Pull Out | Iron Head]",85021,"Durant","83/124"],
 [84,"Altaria",280523,"Altaria [Fight Song | Glide]",83519,"Altaria","84/124"],
 [85,"Rayquaza-EX",280524,"Rayquaza EX [Celestial Roar | Dragon Burst]",88645,"Rayquaza EX","85/124"],
 [86,"Gible",280525,"Gible [Tackle | Gnaw]",85702,"Gible (86)","86/124"],
 [87,"Gible",280526,"Gible [Sand-Attack | Knock Away]",85703,"Gible (87)","87/124"],
 [88,"Gabite",280527,"Gabite [Tackle | Shred]",85600,"Gabite (88)","88/124"],
 [89,"Gabite",280528,"Gabite [Dragon Call | Dragonslice]",85601,"Gabite (89)","89/124"],
 [90,"Garchomp",280529,"Garchomp [Mach Cut | Dragonblade]",85624,"Garchomp (90)","90/124"],
 [91,"Garchomp",280530,"Garchomp [Jet Headbutt | Sand Tomb]",85625,"Garchomp (91)","91/124"],
 [92,"Giratina-EX",280531,"Giratina EX [Shred | Dragon Pulse]",85740,"Giratina EX","92/124"],
 [93,"Deino",280532,"Deino [Deep Growl | Power Breath]",84729,"Deino (93)","93/124"],
 [94,"Deino",280533,"Deino [Guard Press | Headbutt]",84730,"Deino (94)","94/124"],
 [95,"Zweilous",280534,"Zweilous [Crunch | Dragon Claw]",90780,"Zweilous (95)","95/124"],
 [96,"Zweilous",280535,"Zweilous [Draw In | Dragon Headbutt]",90781,"Zweilous (96)","96/124"],
 [97,"Hydreigon",280536,"Hydreigon [Dark Trance | Dragonblast]",86241,"Hydreigon (97)","97/124"],
 [98,"Hydreigon",280537,"Hydreigon [Consume | Destructor Beam]",86242,"Hydreigon (98)","98/124"],
 [99,"Aipom",280538,"Aipom [Double Hit]",83494,"Aipom","99/124"],
 [100,"Ambipom",280539,"Ambipom [Double Hit | Hand Fling]",83529,"Ambipom","100/124"],
 [101,"Slakoth",280540,"Slakoth [Smack 'n' Slack]",89300,"Slakoth","101/124"],
 [102,"Vigoroth",280541,"Vigoroth [Ambush]",90372,"Vigoroth","102/124"],
 [103,"Slaking",280542,"Slaking [Unobservant | Crushing Blow]",89293,"Slaking","103/124"],
 [104,"Swablu",280543,"Swablu [Sing | Peck]",89661,"Swablu (104)","104/124"],
 [105,"Swablu",280544,"Swablu [Peck | DRX]",89662,"Swablu (105)","105/124"],
 [106,"Bidoof",280545,"Bidoof [Bang Heads]",83829,"Bidoof","106/124"],
 [107,"Bibarel",280546,"Bibarel [Amnesia | Tumbling Tackle]",83821,"Bibarel","107/124"],
 [108,"Audino",280547,"Audino [Wake-up Beam | Drain Slap]",83663,"Audino","108/124"],
 [109,"Minccino",280548,"Minccino [Pound | Reckless Charge]",87477,"Minccino","109/124"],
 [110,"Bouffalant",280549,"Bouffalant [Bouffer | Gold Breaker]",83944,"Bouffalant","110/124"],
 [111,"Rufflet",280550,"Rufflet [Chirp | Sharp Beak]",88843,"Rufflet","111/124"],
 [112,"Braviary",280551,"Braviary [Slash | Fury Attack]",83951,"Braviary","112/124"],
 [113,"Devolution Spray",280552,"Devolution Spray",84783,"Devolution Spray","113/124"],
 [114,"Giant Cape",280553,"Giant Cape",85696,"Giant Cape","114/124"],
 [115,"Rescue Scarf",280554,"Rescue Scarf",88702,"Rescue Scarf","115/124"],
 [116,"Tool Scrapper",280555,"Tool Scrapper",89947,"Tool Scrapper","116/124"],
 [117,"Blend Energy Grass Fire Psychic Darkness",280556,"Blend Energy GFPD",83916,"Blend Energy GFPD","117/124"],
 [118,"Blend Energy Water Lightning Fighting Metal",280557,"Blend Energy WLFM",83917,"Blend Energy WLFM","118/124"],
 [119,"Ho-Oh-EX",280558,"Ho-Oh EX [Rebirth | Rainbow Burn]",86131,"Ho-Oh Ex (119 Full Art)","119/124"],
 [120,"Mew-EX",280559,"Mew EX [Versatile | Replace]",87412,"Mew EX (120 Full Art)","120/124"],
 [121,"Terrakion-EX",280560,"Terrakion EX [Rock Tumble | Pump-up Smash]",89893,"Terrakion EX (121 Full Art)","121/124"],
 [122,"Registeel-EX",280561,"Registeel EX [Triple Laser | Protect Charge]",88682,"Registeel EX (122 Full Art)","122/124"],
 [123,"Rayquaza-EX",280562,"Rayquaza EX [Celestial Roar | Dragon Burst]",88648,"Rayquaza EX (123 Full Art)","123/124"],
 [124,"Giratina-EX",280563,"Giratina EX [Shred | Dragon Pulse]",85741,"Giratina EX (124 Full Art)","124/124"],
 [125,"Serperior",280564,"Serperior [Royal Heal | Leaf Tornado]",89072,"Serperior","125/124"],
 [126,"Reuniclus",280565,"Reuniclus [Damage Swap | Psywave]",88722,"Reuniclus","126/124"],
 [127,"Krookodile",280566,"Krookodile [Dark Clamp | Bomblast]",86544,"Krookodile","127/124"],
 [128,"Rayquaza",280567,"Rayquaza [Dragon Pulse | Shred]",88630,"Rayquaza","128/124"]
];
const extras={"1":[["normal","",[],0,0,"","","","dex-error",0,""],["reverse","",[],0,0,"","","","dex-error",0,""]],"22":[["holo","sheen",[],0,0,"","","","",0,""]],"24":[["holo","cosmos",[],2289,180722,"Gyarados - 24/124 (Cosmos Holo)","024/124","Holofoil","",0,""]],"28":[["normal","",[],1840,91393,"Milotic - 28/124","028/124","Normal","",0,""]],"40":[["holo","cosmos",[],2289,216886,"Ampharos - 40/124 (Cosmos Holo)","040/124","Holofoil","",0,""]],"52":[["normal","",[],1840,133796,"Sigilyph - 52/124","052/124","Normal","",0,""]],"59":[["normal","",[],1840,175271,"Golurk - 59/124 (EX Dragons Exalted)","059/124","Normal","",0,""]],"80":[["holo","cosmos",[],2289,251183,"Aggron - 80/124 (Cosmos Holo)","080/124","Holofoil","",0,""]],"85":[["holo","sheen",[],0,0,"","","","",0,""]],"91":[["holo","cracked-ice",[],1840,91391,"Garchomp - 91/124 (Cracked Ice Holo)","091/124","Holofoil","",0,""]],"98":[["holo","cracked-ice",[],1840,91392,"Hydreigon - 98/124 (Cracked Ice Holo)","098/124","Holofoil","",0,""]]};
const via='verified Dragons Exalted printing via TCGCSV';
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
 const field=!sparseSpike&&!highSpike&&!thinSpike&&!lowerThanRecent&&!trendProblem(t,w,m,l)?'trend':usableWeekly(w,m,d,l)?'avg7':rollingAverageFallbackField(get);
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
 .replace(/[’‘]/g,"'").replace(/[-–](?=EX\b)/ig,' ').replace(/\bblend energy (?:grpd|gfpd|grass fire psychic darkness)\b/,'blend energy grpd')
 .replace(/\bblend energy (?:wlfm|water lightning fighting metal)\b/,'blend energy wlfm').replace(/\s*lv\.?x$/,'').replace(/\s*\(shiny\)$/,'').replace(/\s+/g,' ').trim();

export function applyDragonsExaltedPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={dragonsExaltedPrices:0,dragonsExaltedReverses:0,dragonsExaltedExtras:0,dragonsExaltedExtrasUnpriced:0};
 const holos=new Set([19,22,26,28,40,46,52,54,59,67,71,80,81,84,85,90,92,97,103,119,120,121,122,123,124,125,126,127,128]);
 const noParallel=new Set([22,46,71,81,85,92,119,120,121,122,123,124,125,126,127,128]);
 for(const [number,name,cmId,cmTitle,tcgId,tcgTitle,printed] of cards){
  const id='bw6-'+number;
  const card=snapshot.cards[id], old=previous?.cards?.[id];
  const exact=c=>c?.setId==='bw6'&&keyName(c.name)===keyName(name)&&String(c.number)===String(number);
  if(!exact(card))continue;
  const history=exact(old)&&old.printingQuotesVersion===266?old.printingQuotes||[]:[];
  const resolve=(p,marketId,listing,suffix,group,product,title,printedNumber,bucket)=>{
   const current=(marketId?cm(direct,now,marketId,1576,listing,suffix):null)||
     (product?tcg(feeds,now,group,product,title,printedNumber,bucket):null);
   if(current)return current;
   if(!marketId&&!product)return null;
   for(const source of [history,card.printingQuotesVersion===266?card.printingQuotes||[]:[]]){
    const matches=source.filter(row=>signature(row.printing)===signature(p)&&retain(row.quote,now,marketId,suffix,product,bucket));
    if(matches.length===1)return matches[0].quote;
   }
   return null;
  };
  const rows=[];
  const add=(printing,quote)=>{rows.push({printing,quote,reason:quote?null:'verified_printing_quote_unavailable'});return Boolean(quote);};
  const baseFinish=holos.has(number)?'holo':'normal';
  const bucket=baseFinish==='holo'?'Holofoil':'Normal';
  const quote=resolve(printing(baseFinish),cmId,cmTitle,'',1394,tcgId,tcgTitle,printed,bucket);
  if(add(printing(baseFinish),quote))stats.dragonsExaltedPrices++;
  if(!noParallel.has(number)&&add(printing('reverse'),resolve(printing('reverse'),cmId,cmTitle,'-holo',1394,tcgId,tcgTitle,printed,'Reverse Holofoil')))stats.dragonsExaltedReverses++;
  for(const [type,foil,stamp,group,product,title,printedNumber,finish,subtype,marketId,marketName] of extras[number]||[]){
   const variant=printing(type,foil,stamp,subtype);
   if(add(variant,resolve(variant,marketId,marketName,'',group,product,title,printedNumber,finish)))stats.dragonsExaltedExtras++;
   else stats.dragonsExaltedExtrasUnpriced++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:266,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
