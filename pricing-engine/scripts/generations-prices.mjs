import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';
// The English booster list has 83 numbered cards and a 32-card RC subset.
// https://bulbapedia.bulbagarden.net/wiki/Generations_(TCG)
// Exact TCGplayer group 1728 / 1729 products & finish buckets; Cardmarket expansion 1693.
// UK GAME 20th Anniversary stamps: https://www.nintendo-insider.com/special-pokemon-tcg-promo-cards-available-at-game/
// North American TRU stamps and RC6 Walmart Sheen are not UK releases; Yellow A cards stay independent.
export const GENERATIONS_ROWS = [
 ["1","Venusaur EX",288421,"Venusaur EX [Frog Hop | Poison Impact]",1728,113659,"Venusaur EX","1/83","Holofoil",false],
 ["2","M Venusaur EX",288404,"MVenusaur EX [Bloom Buster]",1728,113660,"M Venusaur EX","2/83","Holofoil",false],
 ["3","Caterpie",288445,"Caterpie [Adaptive Evolution | Bug Bite]",1728,113661,"Caterpie","3/83","Normal",true],
 ["4","Metapod",288446,"Metapod [Adaptive Evolution | Harden]",1728,113662,"Metapod","4/83","Normal",true],
 ["5","Butterfree",288447,"Butterfree [Quiver Dance | Gust]",1728,113663,"Butterfree","5/83","Holofoil",true],
 ["6","Paras",288448,"Paras [Blot]",1728,113664,"Paras","6/83","Normal",true],
 ["7","Parasect",288449,"Parasect [Colorful Spores | X-Scissor]",1728,113665,"Parasect","7/83","Normal",true],
 ["8","Tangela",288450,"Tangela [Absorb | Vine Whip]",1728,113666,"Tangela","8/83","Normal",true],
 ["9","Pinsir",288451,"Pinsir [Overhead Throw | Heavy Suplex]",1728,113667,"Pinsir","9/83","Normal",true],
 ["10","Leafeon EX",288452,"Leafeon EX [Leaf Blade | Nature's Breath]",1728,113668,"Leafeon EX","10/83","Holofoil",false],
 ["11","Charizard EX",288405,"Charizard EX [Flame Cloak | Burning Breath]",1728,113669,"Charizard EX","11/83","Holofoil",false],
 ["12","M Charizard EX",288406,"MCharizard EX [Heat Typhoon]",1728,113670,"M Charizard EX","12/83","Holofoil",false],
 ["13","Ninetales EX",288453,"Ninetales EX [Flare Bonus | Fire Blast]",1728,113671,"Ninetales EX","13/83","Holofoil",false],
 ["14","Ponyta",288454,"Ponyta [Agility | Flame Tail]",1728,113672,"Ponyta","14/83","Normal",true],
 ["15","Rapidash",288455,"Rapidash [Agility | Overrun]",1728,113673,"Rapidash","15/83","Normal",true],
 ["16","Magmar",288456,"Magmar [Ram | Ember]",1728,113674,"Magmar","16/83","Normal",true],
 ["17","Blastoise EX",288457,"Blastoise EX [Hyper Whirlpool | Hydro Press]",1728,113675,"Blastoise EX","17/83","Holofoil",false],
 ["18","M Blastoise EX",288458,"MBlastoise EX [Dread Launcher]",1728,113676,"M Blastoise EX","18/83","Holofoil",false],
 ["19","Shellder",288459,"Shellder [Rain Splash]",1728,113677,"Shellder","19/83","Normal",true],
 ["20","Cloyster",288460,"Cloyster [Clamp Crush | Spike Cannon]",1728,113678,"Cloyster","20/83","Normal",true],
 ["21","Krabby",288461,"Krabby [Vice Grip | Crabhammer]",1728,113679,"Krabby","21/83","Normal",true],
 ["22","Magikarp",288462,"Magikarp [Epic Splash]",1728,113680,"Magikarp","22/83","Normal",true],
 ["23","Gyarados",288463,"Gyarados [Berserker Splash | Aqua Tail]",1728,113681,"Gyarados","23/83","Normal",true],
 ["24","Vaporeon EX",288408,"Vaporeon EX [Bubble Drain | Deep Squall]",1728,113682,"Vaporeon EX","24/83","Holofoil",false],
 ["25","Articuno",288407,"Articuno [Find Ice | Freezing Wind]",1728,113683,"Articuno","25/83","Holofoil",false],
 ["26","Pikachu",288464,"Pikachu [Nuzzle | Quick Attack]",1728,113684,"Pikachu","26/83","Normal",true],
 ["27","Raichu",288465,"Raichu [Circle Circuit | Thunderbolt]",1728,113685,"Raichu","27/83","Holofoil",true],
 ["28","Jolteon EX",288466,"Jolteon EX [Swift | Flash Ray]",1728,113686,"Jolteon EX","28/83","Holofoil",false],
 ["29","Zapdos",288467,"Zapdos [Drill Peck | Raging Thunder]",1728,113687,"Zapdos","29/83","Holofoil",false],
 ["30","Zubat",288468,"Zubat [Skill Dive]",1728,113688,"Zubat","30/83","Normal",true],
 ["31","Golbat",288469,"Golbat [Sneaky Bite | Swoop Across]",1728,113689,"Golbat","31/83","Normal",true],
 ["32","Slowpoke",288470,"Slowpoke [Spacing Out | Scavenge]",1728,113690,"Slowpoke","32/83","Normal",true],
 ["33","Gastly",288471,"Gastly [Sleep Poison]",1728,113691,"Gastly","33/83","Normal",true],
 ["34","Haunter",288472,"Haunter [Gothic Fear | Poison Ring]",1728,113692,"Haunter","34/83","Normal",true],
 ["35","Gengar",288473,"Gengar [Sinister Fog | Creep Show]",1728,113693,"Gengar","35/83","Holofoil",true],
 ["36","Jynx",288474,"Jynx [Victory Kiss | Hug]",1728,113694,"Jynx","36/83","Normal",true],
 ["37","Meowstic EX",288475,"Meowstic EX [Shadow Ear | Mind Shock]",1728,113695,"Meowstic EX","37/83","Holofoil",false],
 ["38","Diglett",288476,"Diglett [Mine | Mud Slap]",1728,113696,"Diglett","38/83","Normal",true],
 ["39","Dugtrio",288477,"Dugtrio [Earthquake | Rock Tumble]",1728,113697,"Dugtrio","39/83","Normal",true],
 ["40","Machop",288478,"Machop [Knuckle Punch]",1728,113698,"Machop","40/83","Normal",true],
 ["41","Machoke",288479,"Machoke [Beatdown]",1728,113699,"Machoke","41/83","Normal",true],
 ["42","Machamp",288480,"Machamp [Fighting Fury | Machamp Crush]",1728,113700,"Machamp","42/83","Holofoil",true],
 ["43","Geodude",288481,"Geodude [Rollout | Flail]",1728,113701,"Geodude","43/83","Normal",true],
 ["44","Graveler",288482,"Graveler [Double-Edge | Rollout]",1728,113702,"Graveler","44/83","Normal",true],
 ["45","Golem",288483,"Golem [Stone Edge | Explosion]",1728,113703,"Golem","45/83","Holofoil",true],
 ["46","Golem EX",288484,"Golem EX [Boulder Crush | Megaton Fall]",1728,113704,"Golem EX","46/83","Holofoil",false],
 ["47","Hitmonlee",288485,"Hitmonlee [Stretch Kick | Spiral Kick]",1728,113705,"Hitmonlee","47/83","Normal",true],
 ["48","Hitmonchan",288486,"Hitmonchan [Bullet Punch | Mach Cross]",1728,113706,"Hitmonchan","48/83","Normal",true],
 ["49","Rhyhorn",288487,"Rhyhorn [Take Down]",1728,113707,"Rhyhorn","49/83","Normal",true],
 ["50","Clefairy",288488,"Clefairy [Moonlight | Pound]",1728,113708,"Clefairy","50/83","Normal",true],
 ["51","Clefable",288489,"Clefable [Follow Me | Moonblast]",1728,113709,"Clefable","51/83","Normal",true],
 ["52","Mr. Mime",288490,"Mr. Mime [Bench Barrier | Juggling]",1728,113710,"Mr. Mime","52/83","Normal",true],
 ["53","Meowth",288491,"Meowth [Exhausted Tackle]",1728,113711,"Meowth","53/83","Normal",true],
 ["54","Persian",288492,"Persian [Fake Out | Ambush]",1728,113712,"Persian","54/83","Normal",true],
 ["55","Doduo",288493,"Doduo [Double Stab | Doduo Delivery]",1728,113713,"Doduo","55/83","Normal",true],
 ["56","Dodrio",288494,"Dodrio [Retreat Aid | Fury Attack]",1728,113714,"Dodrio","56/83","Normal",true],
 ["57","Tauros",288495,"Tauros [Take Down | Seething Anger]",1728,113715,"Tauros","57/83","Normal",true],
 ["58","Snorlax",288496,"Snorlax [Stir and Snooze | Sleepy Press]",1728,113716,"Snorlax","58/83","Normal",true],
 ["59","Clemont",288410,"Clemont",1728,113717,"Clemont","59/83","Normal",true],
 ["60","Crushing Hammer",288497,"Crushing Hammer",1728,113718,"Crushing Hammer","60/83","Normal",true],
 ["61","Energy Switch",288498,"Energy Switch",1728,113719,"Energy Switch","61/83","Normal",true],
 ["62","Evosoda",288499,"Evosoda",1728,113720,"Evosoda","62/83","Normal",true],
 ["63","Imakuni?",288409,"Imakuni?",1728,113721,"Imakuni?","63/83","Normal",true],
 ["64","Maintenance",288500,"Maintenance",1728,113722,"Maintenance","64/83","Normal",true],
 ["65","Max Revive",288501,"Max Revive",1728,113723,"Max Revive","65/83","Normal",true],
 ["66","Olympia",288502,"Olympia",1728,113724,"Olympia","66/83","Normal",true],
 ["67","Poké Ball",288503,"Poké Ball",1728,113725,"Poke Ball","67/83","Normal",true],
 ["68","Pokémon Center Lady",288504,"Pokémon Center Lady",1728,113726,"Pokemon Center Lady","68/83","Normal",true],
 ["69","Pokémon Fan Club",288505,"Pokémon Fan Club",1728,113727,"Pokemon Fan Club","69/83","Normal",true],
 ["70","Revitalizer",288411,"Revitalizer",1728,113728,"Revitalizer","70/83","Normal",true],
 ["71","Red Card",288506,"Red Card",1728,113729,"Red Card","71/83","Normal",true],
 ["72","Shauna",288507,"Shauna",1728,113730,"Shauna","72/83","Normal",true],
 ["73","Team Flare Grunt",288508,"Team Flare Grunt",1728,113731,"Team Flare Grunt","73/83","Normal",true],
 ["74","Double Colorless Energy",288509,"Double Colorless Energy",1728,113732,"Double Colorless Energy","74/83","Normal",true],
 ["75","Grass Energy",288412,"Grass Energy",1728,113733,"Grass Energy","75/83","Normal",true],
 ["76","Fire Energy",288413,"Fire Energy",1728,113734,"Fire Energy","76/83","Normal",true],
 ["77","Water Energy",288414,"Water Energy",1728,113735,"Water Energy","77/83","Normal",true],
 ["78","Lightning Energy",288415,"Lightning Energy",1728,113736,"Lightning Energy","78/83","Normal",true],
 ["79","Psychic Energy",288416,"Psychic Energy",1728,113737,"Psychic Energy","79/83","Normal",true],
 ["80","Fighting Energy",288417,"Fighting Energy",1728,113738,"Fighting Energy","80/83","Normal",true],
 ["81","Darkness Energy",288418,"Darkness Energy",1728,113739,"Darkness Energy","81/83","Normal",true],
 ["82","Metal Energy",288419,"Metal Energy",1728,113740,"Metal Energy","82/83","Normal",true],
 ["83","Fairy Energy",288420,"Fairy Energy",1728,113741,"Fairy Energy","83/83","Normal",true],
 ["RC1","Chikorita",288510,"Chikorita [Run Around | Vine Whip]",1729,113742,"Chikorita","RC1/RC32","Normal",false],
 ["RC2","Shroomish",288511,"Shroomish [Worry Seed]",1729,113743,"Shroomish","RC2/RC32","Normal",false],
 ["RC3","Charmander",288512,"Charmander [Playful]",1729,113744,"Charmander","RC3/RC32","Normal",false],
 ["RC4","Charmeleon",288513,"Charmeleon [Call for Support | Slash]",1729,113745,"Charmeleon","RC4/RC32","Normal",false],
 ["RC5","Charizard",288514,"Charizard [Recall | Combustion Blast]",1729,113746,"Charizard","RC5/RC32","Holofoil",false],
 ["RC6","Flareon EX",288515,"Flareon EX [Flash Fire | Blaze Ball]",1729,113747,"Flareon EX","RC6/RC32","Holofoil",false],
 ["RC7","Snorunt",288516,"Snorunt [Icy Snow]",1729,113749,"Snorunt","RC7/RC32","Normal",false],
 ["RC8","Froslass",288517,"Froslass [Drag Along | Snowy Drop]",1729,113750,"Froslass","RC8/RC32","Holofoil",false],
 ["RC9","Raichu",288518,"Raichu [Circle Circuit | Thunderbolt]",1729,113751,"Raichu","RC9/RC32","Normal",false],
 ["RC10","Dedenne",288519,"Dedenne [Rest | Pachi]",1729,113752,"Dedenne","RC10/RC32","Holofoil",false],
 ["RC11","Wobbuffet",288520,"Wobbuffet [Bide Barricade | Psychic Assault]",1729,113753,"Wobbuffet","RC11/RC32","Normal",false],
 ["RC12","Gulpin",288521,"Gulpin [Starvin']",1729,113754,"Gulpin","RC12/RC32","Normal",false],
 ["RC13","Jirachi",288522,"Jirachi [Wish | Heart Sign]",1729,113755,"Jirachi","RC13/RC32","Holofoil",false],
 ["RC14","Espurr",288523,"Espurr [Twinkle]",1729,113756,"Espurr","RC14/RC32","Normal",false],
 ["RC15","Meowstic",288524,"Meowstic [Ear Influence | Psychic]",1729,113757,"Meowstic","RC15/RC32","Holofoil",false],
 ["RC16","Yveltal",288525,"Yveltal [Oblivion Wing | Darkness Blade]",1729,113758,"Yveltal","RC16/RC32","Holofoil",false],
 ["RC17","Flabébé",288526,"Flabébé [Razor Leaf]",1729,113759,"Flabebe","RC17/RC32","Normal",false],
 ["RC18","Floette",288527,"Floette [Petal Blizzard | Razor Leaf]",1729,113760,"Floette","RC18/RC32","Holofoil",false],
 ["RC19","Swirlix",288528,"Swirlix [Lick Away | Tackle]",1729,113761,"Swirlix","RC19/RC32","Holofoil",false],
 ["RC20","Slurpuff",288529,"Slurpuff [Lap Up | Fairy Wind]",1729,113762,"Slurpuff","RC20/RC32","Holofoil",false],
 ["RC21","Sylveon EX",288530,"Sylveon EX [Dress Up | Precious Ribbon]",1729,113763,"Sylveon EX","RC21/RC32","Holofoil",false],
 ["RC22","Diancie",288531,"Diancie [Sparkle | Diamond Storm]",1729,113765,"Diancie","RC22/RC32","Holofoil",false],
 ["RC23","Swablu",288532,"Swablu [Bind Wound]",1729,113766,"Swablu","RC23/RC32","Normal",false],
 ["RC24","Altaria",288533,"Altaria [Flap | Fairy Friend]",1729,113767,"Altaria","RC24/RC32","Holofoil",false],
 ["RC25","Fletchling",288534,"Fletchling [Warble]",1729,113768,"Fletchling","RC25/RC32","Normal",false],
 ["RC26","Floral Crown",288535,"Floral Crown",1729,113769,"Floral Crown","RC26/RC32","Normal",false],
 ["RC27","Wally",288536,"Wally",1729,113770,"Wally","RC27/RC32","Holofoil",false],
 ["RC28","Flareon EX",288537,"Flareon EX [Flash Fire | Blaze Ball]",1729,113748,"Flareon EX (Full Art)","RC28/RC32","Holofoil",false],
 ["RC29","Pikachu",288538,"Pikachu [Nuzzle | Quick Attack]",1729,113771,"Pikachu (Full Art)","RC29/RC32","Holofoil",false],
 ["RC30","Gardevoir EX",288539,"Gardevoir EX [Life Leap | Shining Wind]",1729,113772,"Gardevoir EX (Full Art)","RC30/RC32","Holofoil",false],
 ["RC31","M Gardevoir EX",288540,"MGardevoir EX [Brilliant Arrow]",1729,113773,"M Gardevoir EX (Full Art)","RC31/RC32","Holofoil",false],
 ["RC32","Sylveon EX",288541,"Sylveon EX [Dress Up | Precious Ribbon]",1729,113764,"Sylveon EX (Full Art)","RC32/RC32","Holofoil",false],
];
export const GENERATIONS_STAMPS = {"8":722692,"14":722693,"22":722694,"26":722695,"32":722696,"43":722697,"50":722698,"53":722699};
const via='verified Generations printing via TCGCSV';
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
 const underMarketFloor=positive(t)&&positive(l)&&positive(w)&&positive(m)&&t<l&&t<.2*Math.min(w,m);
 const field=!underMarketFloor&&!sparseSpike&&!highSpike&&!thinSpike&&!lowerThanRecent&&!trendProblem(t,w,m,l)?'trend':usableWeekly(w,m,d,l)?'avg7':rollingAverageFallbackField(get);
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
 .replace(/♀/g,' female').replace(/♂/g,' male').replace(/[’‘]/g,"'").replace(/[-–](?=EX\b)/ig,' ').replace(/\s*lv\.?x$/,'').replace(/\s*\(shiny\)$/,'').replace(/\s+/g,' ').trim();


export function applyGenerationsPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={generationsBasePrices:0,generationsReversePrices:0,generationsStampPrices:0,generationsUnpriced:0};
 for(const [number,name,cmId,cmTitle,group,tcgId,tcgTitle,printed,bucket,reverse] of GENERATIONS_ROWS){
  const id='g1-'+number,card=snapshot.cards[id],old=previous?.cards?.[id];
  const exact=c=>c?.setId==='g1'&&keyName(c.name)===keyName(name)&&String(c.number).toUpperCase()===number;
  if(!exact(card))continue;
  const baseFinish=bucket==='Holofoil'?'holo':'normal';
  const history=exact(old)?old.printingQuotes||[]:[];
  const currentRows=card.printingQuotes||[];
  const results=[];
  const add=(p,marketId,suffix,product,priceBucket,kind)=>{
   const productRow=direct?.catalogue?.get(marketId);
   const cmConflict=Boolean(marketId&&fresh(direct?.updated,now)&&productRow&&
     (productRow.idProduct!==marketId||productRow.idExpansion!==1693||productRow.name!==cmTitle));
   const feed=feeds?.[group];
   const matches=product&&fresh(feed?.updated,now)&&Array.isArray(feed.products)?feed.products.filter(x=>x.productId===product):[];
   const tcgConflict=Boolean(matches.length&&(matches.length!==1||matches[0].categoryId!==3||
      matches[0].groupId!==group||matches[0].name!==tcgTitle||JSON.stringify(matches[0].extendedData?.filter(f=>f.name==='Number').map(f=>f.value))!==JSON.stringify([printed])));
   let quote=(!cmConflict&&marketId?cm(direct,now,marketId,1693,cmTitle,suffix):null);
   // Preserve an established exact Cardmarket quote when the extract is unreachable.
   if(!quote&&!cmConflict&&!fresh(direct?.updated,now)){
    const candidate=[...currentRows,...history].find(r=>signature(r.printing)===signature(p)&&retain(r.quote,now,marketId,suffix,null,null));
    if(candidate)quote=candidate.quote;
    if(kind==='Base'&&!quote&&retain(card.quote,now,marketId,suffix,null,null))quote=card.quote;
   }
   if(!quote&&!tcgConflict&&product)quote=tcg(feeds,now,group,product,tcgTitle,printed,priceBucket);
   if(!quote&&!tcgConflict&&!fresh(feed?.updated,now)&&product){
    const candidate=[...currentRows,...history].find(r=>signature(r.printing)===signature(p)&&retain(r.quote,now,null,suffix,product,priceBucket));
    if(candidate)quote=candidate.quote;
   }
   results.push({printing:p,quote:quote||null,reason:quote?null:(cmConflict||tcgConflict?'verified_printing_source_conflict':'verified_printing_quote_unavailable')});
   if(quote)stats['generations'+kind+'Prices']++;else stats.generationsUnpriced++;
  };
  add(printing(baseFinish),cmId,'',tcgId,bucket,'Base');
  if(reverse)add(printing('reverse'),cmId,'-holo',tcgId,'Reverse Holofoil','Reverse');
  if(GENERATIONS_STAMPS[number])add(printing('holo','',['20th-anniversary']),GENERATIONS_STAMPS[number],'',null,null,'Stamp');
  snapshot.cards[id]={...card,baseFinish,quote:results[0].quote,printingQuotes:results,printingQuotesVersion:278,
    rejectCachedQuote:true,noPriceReason:results[0].reason,identityStatus:'verified_numbered_base',marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
