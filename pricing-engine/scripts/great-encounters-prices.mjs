import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';


// Official checklist: https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/DP4_Cardlist_Lo.pdf
// #1–11 are booster Holos. #1–102 have a regular Reverse. #103–106 are LV.X only.
// Separate theme-deck copies and League rewards: https://bulbapedia.bulbagarden.net/wiki/Great_Encounters_(TCG)
const cards = [
 ["Blaziken","Blaziken Lv.56 [Fire Dance | Flame Kick]",83909,"Blaziken","1/106"],
 ["Cresselia","Cresselia Lv.48 [Moon Twinkle | Lunar Dance]",84467,"Cresselia","2/106"],
 ["Darkrai","Darkrai Lv.38 [Reach Over | Darkness Pursuit]",84698,"Darkrai (3)","3/106"],
 ["Darkrai","Darkrai Lv.40 [Darkness Roar | Sleep Hole]",84699,"Darkrai (4)","4/106"],
 ["Pachirisu","Pachirisu Lv.30 [Call for Family | Smash Short]",87899,"Pachirisu","5/106"],
 ["Porygon-Z","Porygon-Z Lv.54 [Conversion | Tri Attack]",88315,"Porygon-Z","6/106"],
 ["Rotom","Rotom Lv.38 [Astonish | Telebeam]",88835,"Rotom","7/106"],
 ["Sceptile","Sceptile Lv.52 [Wild Growth | Leaf Blade]",88949,"Sceptile","8/106"],
 ["Swampert","Swampert Lv.53 [Wash Out | Hammer Arm]",89680,"Swampert","9/106"],
 ["Tangrowth","Tangrowth Lv.38 [Power Whip | Stick and Absorb]",89751,"Tangrowth","10/106"],
 ["Togekiss","Togekiss Lv.51 [Serene Grace | Air Scroll]",89923,"Togekiss","11/106"],
 ["Altaria","Altaria Lv.42 [Dragonbreath | Cotton Cloud]",83516,"Altaria","12/106"],
 ["Beedrill","Beedrill Lv.41 [Band Attack | Twineedle]",83770,"Beedrill","13/106"],
 ["Butterfree","Butterfree Lv.36 [Parallel Drain | Dozing Scales]",84066,"Butterfree","14/106"],
 ["Claydol","Claydol Lv.45 [Cosmic Power | Spinning Attack]",84337,"Claydol","15/106"],
 ["Dialga","Dialga Lv.68 [Time Bellow | Flash Cannon]",84799,"Dialga","16/106"],
 ["Exploud","Exploud Lv.58 [Ambient Noise | Hyper Voice]",85372,"Exploud","17/106"],
 ["Houndoom","Houndoom Lv.41 [Dark Fang | Black Fire]",86207,"Houndoom","18/106"],
 ["Hypno","Hypno Lv.28 [Dream Catcher | Hypnoblast]",86254,"Hypno","19/106"],
 ["Kingler","Kingler Lv.33 [Crabhammer | Scissor Blow]",86457,"Kingler","20/106"],
 ["Lapras","Lapras Lv.47 [Carry In | Wave Splash]",86618,"Lapras","21/106"],
 ["Latias","Latias Lv.45 [Miraculous Light | Mist Ball]",86651,"Latias","22/106"],
 ["Latios","Latios Lv.47 [Energy Draw | Luster Purge]",86665,"Latios","23/106"],
 ["Mawile","Mawile Lv.32 [Pick Out | Jaw Bite]",87261,"Mawile","24/106"],
 ["Milotic","Milotic Lv.47 [Marvel Scale | Twister]",87454,"Milotic","25/106"],
 ["Palkia","Palkia Lv.67 [Spacial Rend | Transback]",87907,"Palkia","26/106"],
 ["Primeape","Primeape Lv.41 [Anger Point | Whump]",88363,"Primeape","27/106"],
 ["Slowking","Slowking Lv.41 [Trump Card | Psych Up]",89316,"Slowking","28/106"],
 ["Unown H","Unown [H] Lv.12 [HEAL | Hidden Power]",90212,"Unown [H]","29/106"],
 ["Wailord","Wailord Lv.43 [Sleeping Pulse | Sink Deep]",90459,"Wailord","30/106"],
 ["Weezing","Weezing Lv.42 [Toxic Virus | Offensive Gas]",90562,"Weezing","31/106"],
 ["Wigglytuff","Wigglytuff Lv.46 [Good Night Melody | Balloon Attack]",90598,"Wigglytuff","32/106"],
 ["Arbok","Arbok Lv.31 [Deadly Poison | Wrap]",83570,"Arbok","33/106"],
 ["Cacturne","Cacturne Lv.36 [Pin Missile | Needle Arm]",84080,"Cacturne","34/106"],
 ["Combusken","Combusken Lv.24 [Bulk Up | Double Kick]",84411,"Combusken","35/106"],
 ["Delibird","Delibird Lv.26 [Present | Ice Ball]",84748,"Delibird","36/106"],
 ["Floatzel","Floatzel Lv.32 [Agility | Aqua Jet]",85513,"Floatzel","37/106"],
 ["Gorebyss","Gorebyss Lv.34 [Sweet Temptation | Psychic Snap]",85844,"Gorebyss","38/106"],
 ["Granbull","Granbull Lv.34 [Daunt | Rage]",85864,"Granbull","39/106"],
 ["Grovyle","Grovyle Lv.26 [Greenness | Poison Breath]",85941,"Grovyle","40/106"],
 ["Hariyama","Hariyama Lv.38 [Palm Strike | Spirited Throw]",86014,"Hariyama","41/106"],
 ["Huntail","Huntail Lv.33 [Scary Face | Threaten and Drop]",86238,"Huntail","42/106"],
 ["Linoone","Linoone Lv.24 [Switcheroo | Overrun]",86807,"Linoone","43/106"],
 ["Loudred","Loudred Lv.31 [Bass Control | Stomp]",86843,"Loudred","44/106"],
 ["Magcargo","Magcargo Lv.35 [Magma Armor | Lava Plume]",87016,"Magcargo","45/106"],
 ["Marshtomp","Marshtomp Lv.23 [Pound | Muddy Bomb]",87239,"Marshtomp","46/106"],
 ["Metapod","Metapod Lv.9 [Emerge | Ram]",87390,"Metapod","47/106"],
 ["Pelipper","Pelipper Lv.45 [Guzzle | Jet Return]",87977,"Pelipper","48/106"],
 ["Porygon2","Porygon2 Lv.39 [Download | Speed Attack]",88326,"Porygon2","49/106"],
 ["Purugly","Purugly Lv.47 [Swagger | Fury Swipes]",88465,"Purugly","50/106"],
 ["Relicanth","Relicanth Lv.31 [Primal Calling | Sleep Swirl]",88687,"Relicanth","51/106"],
 ["Seviper","Seviper Lv.26 [Tail Blade | Poison Tail]",89086,"Seviper","52/106"],
 ["Skarmory","Skarmory Lv.31 [Air Crash | Steel Wing]",89240,"Skarmory","53/106"],
 ["Slowbro","Slowbro Lv.39 [Amnesia | Zen Headbutt]",89306,"Slowbro","54/106"],
 ["Togetic","Togetic Lv.23 [Speed Dive | Sweet Kiss]",89943,"Togetic","55/106"],
 ["Unown F","Unown [F] Lv.13 [FAKE | Hidden Power]",90208,"Unown [F]","56/106"],
 ["Unown G","Unown [G] Lv.17 [GUARD | Hidden Power]",90210,"Unown [G]","57/106"],
 ["Wailmer","Wailmer Lv.14 [Tsunami | Ram]",90453,"Wailmer","58/106"],
 ["Zangoose","Zangoose Lv.23 [Slash | Cutting Claw]",90706,"Zangoose","59/106"],
 ["Baltoy","Baltoy Lv.11 [Psychic Balance | Spin Turn]",83716,"Baltoy","60/106"],
 ["Buizel","Buizel Lv.14 [Headbutt | Surf]",84018,"Buizel","61/106"],
 ["Cacnea","Cacnea Lv.12 [Sand Attack | Poison Sting]",84075,"Cacnea","62/106"],
 ["Caterpie","Caterpie Lv.6 [Pupate | Tackle]",84137,"Caterpie","63/106"],
 ["Clamperl","Clamperl Lv.15 [Clamp | Sparkling Pearl]",84325,"Clamperl","64/106"],
 ["Drowzee","Drowzee Lv.13 [Hypnosis | Headbutt]",84976,"Drowzee","65/106"],
 ["Ekans","Ekans Lv.16 [Shed Skin | Poison Fang]",85103,"Ekans","66/106"],
 ["Feebas","Feebas Lv.4 [Splash | Fast Evolution]",85404,"Feebas","67/106"],
 ["Glameow","Glameow Lv.14 [Captivate | Slash]",85759,"Glameow","68/106"],
 ["Houndour","Houndour Lv.13 [Ember | Smash Kick]",86228,"Houndour","69/106"],
 ["Igglybuff","Igglybuff Lv.6 [Baby Evolution | Inquire]",86262,"Igglybuff","70/106"],
 ["Illumise","Illumise Lv.29 [Scent Conduct | Firefly Scent]",86267,"Illumise","71/106"],
 ["Jigglypuff","Jigglypuff Lv.23 [Hypnotic Gaze | Expand]",86318,"Jigglypuff","72/106"],
 ["Kakuna","Kakuna Lv.9 [Stiffen | Spit Poison]",86413,"Kakuna","73/106"],
 ["Koffing","Koffing Lv.18 [Tackle | Smogscreen]",86496,"Koffing","74/106"],
 ["Krabby","Krabby Lv.8 [Irongrip | Guillotine]",86526,"Krabby","75/106"],
 ["Lunatone","Lunatone Lv.31 [Gravity Change | Knock Over]",86926,"Lunatone","76/106"],
 ["Luvdisc","Luvdisc Lv.28 [Rendezvous | Synchro Dance]",86936,"Luvdisc","77/106"],
 ["Makuhita","Makuhita Lv.15 [Punch | Arm Thrust]",87131,"Makuhita","78/106"],
 ["Mankey","Mankey Lv.14 [Light Punch | Rage]",87174,"Mankey","79/106"],
 ["Mudkip","Mudkip Lv.7 [Mud Spatter | Endeavor]",87614,"Mudkip","80/106"],
 ["Porygon","Porygon Lv.7 [Calculate | Sharpen]",88311,"Porygon","81/106"],
 ["Slowpoke","Slowpoke Lv.10 [Rest | Tumble Over]",89331,"Slowpoke","82/106"],
 ["Slugma","Slugma Lv.11 [Steady Firebreathing | Body Slam]",89345,"Slugma","83/106"],
 ["Snubbull","Snubbull Lv.11 [Roar | Bite]",89415,"Snubbull","84/106"],
 ["Solrock","Solrock Lv.29 [Sunlight | Sol Charge]",89428,"Solrock","85/106"],
 ["Swablu","Swablu Lv.7 [Super Speed | Shoot Through]",89657,"Swablu","86/106"],
 ["Tangela","Tangela Lv.12 [Vine Invite | Grass Knot]",89744,"Tangela","87/106"],
 ["Togepi","Togepi Lv.4 [Yawn | Find a Friend]",89934,"Togepi","88/106"],
 ["Torchic","Torchic Lv.7 [Peck | Singe]",89960,"Torchic","89/106"],
 ["Treecko","Treecko Lv.7 [Energy Ball | Absorb]",90039,"Treecko","90/106"],
 ["Unown L","Unown [L] Lv.18 [LINK | Hidden Power]",90220,"Unown [L]","91/106"],
 ["Volbeat","Volbeat Lv.34 [Light Conduct | Firefly Light]",90399,"Volbeat","92/106"],
 ["Weedle","Weedle Lv.5 [Call for Family | String Shot]",90544,"Weedle","93/106"],
 ["Whismur","Whismur Lv.8 [Mumble | Uproar]",90583,"Whismur","94/106"],
 ["Wingull","Wingull Lv.6 [Water Drip | Wing Attack]",90609,"Wingull","95/106"],
 ["Zigzagoon","Zigzagoon Lv.6 [Pull Out | Double Stab]",90748,"Zigzagoon","96/106"],
 ["Amulet Coin","Amulet Coin",83551,"Amulet Coin","97/106"],
 ["Felicity's Drawing","Felicity's Drawing",85408,"Felicity's Drawing","98/106"],
 ["Leftovers","Leftovers",86708,"Leftovers","99/106"],
 ["Moonlight Stadium","Moonlight Stadium",87579,"Moonlight Stadium","100/106"],
 ["Premier Ball","Premier Ball",88356,"Premier Ball","101/106"],
 ["Rare Candy","Rare Candy",88593,"Rare Candy","102/106"],
 ["Cresselia","Cresselia LV.X [Full Moon Dance | Moon Skip]",84472,"Cresselia LV.X","103/106"],
 ["Darkrai","Darkrai LV.X [Dark Shadow | Endless Darkness]",84711,"Darkrai LV.X","104/106"],
 ["Dialga","Dialga LV.X [Time Skip | Metal Flash]",84812,"Dialga LV.X","105/106"],
 ["Palkia","Palkia LV.X [Restructure | Hydro Reflect]",87919,"Palkia LV.X","106/106"],
];
const extras={"6":["normal","",[],1840,168358,"Porygon-Z - 6/106","006/106",0,0,"","Normal"],"15":["reverse","league",[],1539,164289,"Claydol - 15/106 (League Promo)","015/106",0,0,"","Reverse Holofoil"],"16":["holo","cosmos",[],1840,227094,"Dialga - 16/106 (Cosmos Holo)","016/106",0,0,"","Holofoil"],"26":["holo","cosmos",[],1840,228152,"Palkia - 26/106 (Cosmos Holo)","026/106",0,0,"","Holofoil"],"98":["reverse","league",[],1539,123192,"Felicity's Drawing - 098/106 (League Promo)","98/106",0,0,"","Reverse Holofoil"]};
const via='verified Great Encounters printing via TCGCSV';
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
 // Dialga LV.X can have a low Trend despite corroborating current sales and averages.
 const weakDialga=id===278007&&!suffix&&[t,w,m,d].every(positive)&&t*2<Math.min(w,m,d)&&Math.max(w,m,d)<=2*Math.min(w,m,d);
 const field=!weakDialga&&!thinSpike&&!trendProblem(t,w,m,l)?'trend':usableWeekly(w,m,d,l)?'avg7':rollingAverageFallbackField(get);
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
const namesMatch=(v,name,n)=>v===name || (n>=103&&n<=106&&v===name+' LV.X') ||
 ([29,56,57,91].includes(n)&&String(v).replace(/[\[\]]/g,'')===name);
export function applyGreatEncountersPrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={greatEncountersBasePrices:0,greatEncountersReverses:0,greatEncountersExtras:0};
 for(const [index,[name,cmTitle,tcgId,tcgTitle,number]] of cards.entries()){
  const n=index+1,id='dp4-'+n,card=snapshot.cards[id],old=previous?.cards?.[id];
  const exact=c=>c?.setId==='dp4'&&namesMatch(c.name,name,n)&&String(c.number)===String(n);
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
  const baseFinish=n<=11||n>=103?'holo':'normal', base=printing(baseFinish), cmId=277902+n;
  const quote=resolve(base,n===6?0:cmId,1558,cmTitle,'',1405,tcgId,tcgTitle,number,baseFinish==='holo'?'Holofoil':'Normal');
  if(add(base,quote))stats.greatEncountersBasePrices++;
  if(n<=102){
   const reverse=printing('reverse');
   if(add(reverse,resolve(reverse,cmId,1558,cmTitle,'-holo',1405,tcgId,tcgTitle,number,'Reverse Holofoil')))stats.greatEncountersReverses++;
  }

  const extra=extras[n];
  if(extra){
   const [type,foil,stamp,group,product,title,printed,marketId,expansion,listing,bucket]=extra;
   const variant=printing(type,foil,stamp);
   const value=resolve(variant,marketId,expansion,listing,'',group,product,title,printed,bucket);
   if(add(variant,value))stats.greatEncountersExtras++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:253,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
