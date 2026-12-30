import {fetchRisingRivalsPrices as fetchGroup} from './rising-rivals-prices.mjs';
import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// English Holon Phantoms exact numbered products. The #1–98 booster
// parallel is a set-logo stamped Reverse, not another ordinary Holo.
// Official checklist: https://assets.pokemon.com/assets/cms/pdf/tcg/checklists/holonphantoms_checklist.pdf
export const HOLON_PHANTOMS={
 1:["Armaldo δ","Armaldo δ Delta Species [Delta Edge | Fossil Charge]",83622,"Armaldo (Delta Species)"],
 2:["Cradily δ","Cradily δ Delta Species [Harsh Fluid | Poison Tentacles]",84456,"Cradily (Delta Species)"],
 3:["Deoxys δ","Deoxys δ Delta Species [Form Change | Energy Loop]",84760,"Deoxys (Delta Species - Attack Forme)"],
 4:["Deoxys δ","Deoxys δ Delta Species [Form Change | Delta Reduction]",84762,"Deoxys (Delta Species - Defense Forme)"],
 5:["Deoxys δ","Deoxys δ Delta Species [Form Change | Crystal Laser]",84764,"Deoxys (Delta Species - Normal Forme)"],
 6:["Deoxys δ","Deoxys δ Delta Species [Form Change | Teleportation Burst]",84767,"Deoxys (Delta Species - Speed Forme)"],
 7:["Flygon δ","Flygon δ Delta Species [Delta Supply | Swift]",85529,"Flygon (Delta Species)"],
 8:["Gyarados δ","Gyarados δ Delta Species [Delta Reactor | Hyper Beam | Heavy Impact]",86002,"Gyarados (Delta Species)"],
 9:["Kabutops δ","Kabutops δ Delta Species [Vital Drain | Thunderous Blow]",86401,"Kabutops (Delta Species)"],
 10:["Kingdra δ","Kingdra δ Delta Species [Dragon Curse | Extra Flame | Heat Blast]",86450,"Kingdra (Delta Species)"],
 11:["Latias δ","Latias δ Delta Species [Dual Aura | Spearhead | Dragon Claw]",86656,"Latias - 011/110 (Delta Species)"],
 12:["Latios δ","Latios δ Delta Species [Dual Aura | Dive | Aqua Blast]",86670,"Latios - 012/110 (Delta Species)"],
 13:["Omastar δ","Omastar δ Delta Species [Bind | Vengeful Spikes]",87872,"Omastar (Delta Species)"],
 14:["Pidgeot δ","Pidgeot δ Delta Species [Delta Reverse | Rotating Claws]",88036,"Pidgeot (Delta Species)"],
 15:["Raichu δ","Raichu δ Delta Species [Zzzap | Metallic Thunder]",88524,"Raichu (Delta Species)"],
 16:["Rayquaza δ","Rayquaza δ Delta Species [Hydro Barrier | Delta Search | Ozone Flare]",88634,"Rayquaza - 016/110 (Delta Species)"],
 17:["Vileplume δ","Vileplume δ Delta Species [Poison Pollen | Poltergeist]",90383,"Vileplume (Delta Species)"],
 18:["Absol","Absol [Foresight | Overrun]",83452,"Absol"],
 19:["Bellossom δ","Bellossom δ Delta Species [Fellowship | Aqua Flower]",83803,"Bellossom (Delta Species)"],
 20:["Blaziken","Blaziken [Combustion | Blaze Kick]",83907,"Blaziken"],
 21:["Latias δ","Latias δ Delta Species [Combustion | Super Singe]",86657,"Latias (Delta Species)"],
 22:["Latios δ","Latios δ Delta Species [Aqua Wave | Dragonbreath]",86671,"Latios (Delta Species)"],
 23:["Mawile","Mawile [Feint Attack | Surprise]",87258,"Mawile"],
 24:["Mewtwo δ","Mewtwo δ Delta Species [Psychic Erase | Swift]",87426,"Mewtwo (Delta Species)"],
 25:["Nosepass","Nosepass [Supersonic | Rock Slide]",87800,"Nosepass"],
 26:["Rayquaza δ","Rayquaza δ Delta Species [Outrage | Flamethrower]",88635,"Rayquaza - 026/110 (Delta Species)"],
 27:["Regice","Regice [Clear Body | Icy Wind]",88656,"Regice"],
 28:["Regirock","Regirock [Clear Body | Rock Slide]",88671,"Regirock"],
 29:["Registeel","Registeel [Clear Body | Hyper Beam]",88676,"Registeel"],
 30:["Relicanth","Relicanth [Aqua Lift | Knock Away]",88686,"Relicanth"],
 31:["Sableye","Sableye [Paralyzing Gaze | Knock Off]",88849,"Sableye"],
 32:["Seviper","Seviper [Poison Fang | Bite]",89084,"Seviper"],
 33:["Torkoal","Torkoal [Grind | Combustion]",89969,"Torkoal"],
 34:["Zangoose","Zangoose [Scratch | Fury Cutter]",90704,"Zangoose"],
 35:["Aerodactyl δ","Aerodactyl δ Delta Species [Primal Light | Granite Head]",83472,"Aerodactyl (Delta Species)"],
 36:["Camerupt","Camerupt [Magnitude | Take Down]",84091,"Camerupt"],
 37:["Chimecho δ","Chimecho δ Delta Species [Delta Support | Hook]",84297,"Chimecho (Delta Species)"],
 38:["Claydol","Claydol [Wide Laser | Hyper Beam]",84336,"Claydol"],
 39:["Combusken","Combusken [Slash | Super Singe]",84406,"Combusken"],
 40:["Donphan","Donphan [Rock Hurl | Double Spin | HP]",84875,"Donphan"],
 41:["Exeggutor δ","Exeggutor δ Delta Species [Delta Circle | Split Bomb]",85364,"Exeggutor (Delta Species)"],
 42:["Gloom δ","Gloom δ Delta Species [Drool | Acid]",85788,"Gloom (Delta Species)"],
 43:["Golduck δ","Golduck δ Delta Species [Delta Block | Mind Play]",85820,"Golduck (Delta Species)"],
 44:["Holon's Castform","Holon's Castform [Delta Draw]",86154,"Holon's Castform"],
 45:["Lairon","Lairon [Tackle | Iron Head]",86577,"Lairon"],
 46:["Manectric","Manectric [Plasma | Quick Blow]",87158,"Manectric"],
 47:["Masquerain","Masquerain [Sweet Scent | Quick Attack]",87247,"Masquerain"],
 48:["Persian δ","Persian δ Delta Species [Scratch and Draw | Deceive]",87989,"Persian (Delta Species)"],
 49:["Pidgeotto δ","Pidgeotto δ Delta Species [Whirlwind]",88044,"Pidgeotto (Delta Species)"],
 50:["Primeape δ","Primeape δ Delta Species [Wreck | Flames of Rage]",88367,"Primeape (Delta Species)"],
 51:["Raichu","Raichu [Thundershock | Pika Bolt]",88508,"Raichu"],
 52:["Seadra δ","Seadra δ Delta Species [Searing Flame | Combustion]",89018,"Seadra (Delta Species)"],
 53:["Sharpedo δ","Sharpedo δ Delta Species [Brush Aside | Swift Turn]",89102,"Sharpedo (Delta Species)"],
 54:["Vibrava δ","Vibrava δ Delta Species [Knock Away | Cutting Wind]",90340,"Vibrava (Delta Species)"],
 55:["Whiscash","Whiscash [Pebble Hurl | Earthquake]",90576,"Whiscash"],
 56:["Wobbuffet","Wobbuffet [Call for Friends | Retaliate]",90617,"Wobbuffet"],
 57:["Anorith δ","Anorith δ Delta Species [Metal Claw | Rising Lunge]",83562,"Anorith (Delta Species)"],
 58:["Aron","Aron [Mud Slap | Metal Claw]",83633,"Aron"],
 59:["Baltoy","Baltoy [Ram | Doubleslap]",83714,"Baltoy"],
 60:["Barboach","Barboach [Waterfall | Flail]",83728,"Barboach"],
 61:["Carvanha δ","Carvanha δ Delta Species [Bite | Reckless Charge]",84118,"Carvanha (Delta Species)"],
 62:["Corphish","Corphish [Corkscrew Punch | Guillotine]",84433,"Corphish - 062/110"],
 63:["Corphish","Corphish [Flail | Crabhammer]",84434,"Corphish - 063/110"],
 64:["Electrike","Electrike [Thundershock]",85137,"Electrike"],
 65:["Exeggcute δ","Exeggcute δ Delta Species [Rollout | Pebble Throw]",85352,"Exeggcute (Delta Species)"],
 66:["Horsea δ","Horsea δ Delta Species [Ram | Steady Firebreathing]",86194,"Horsea (Delta Species)"],
 67:["Kabuto δ","Kabuto δ Delta Species [Eerie Light | Shell Attack]",86388,"Kabuto (Delta Species)"],
 68:["Lileep δ","Lileep δ Delta Species [Poison Tentacles | Mud Shot]",86791,"Lileep (Delta Species)"],
 69:["Magikarp δ","Magikarp δ Delta Species [Splash]",87038,"Magikarp (Delta Species)"],
 70:["Mankey δ","Mankey δ Delta Species [Paralyzing Gaze | Low Kick]",87178,"Mankey (Delta Species)"],
 71:["Meowth δ","Meowth δ Delta Species [Slash | Pay Day]",87329,"Meowth (Delta Species)"],
 72:["Numel","Numel [Singe | Flare]",87812,"Numel"],
 73:["Oddish δ","Oddish δ Delta Species [Tackle | Blot]",87847,"Oddish (Delta Species)"],
 74:["Omanyte δ","Omanyte δ Delta Species [Collect | Water Arrow]",87862,"Omanyte (Delta Species)"],
 75:["Phanpy","Phanpy [Yawn | Mud Slap]",88001,"Phanpy"],
 76:["Pichu δ","Pichu δ Delta Species [Baby Evolution | Paste]",88023,"Pichu (Delta Species)"],
 77:["Pidgey δ","Pidgey δ Delta Species [Wing Attack]",88053,"Pidgey (Delta Species)"],
 78:["Pikachu","Pikachu [Thunder Wave | Quick Attack]",88082,"Pikachu"],
 79:["Pikachu δ","Pikachu δ Delta Species [Tail Whap | Steel Headbutt]",88108,"Pikachu (Delta Species)"],
 80:["Poochyena","Poochyena [Paralyzing Gaze | Smash Kick]",88298,"Poochyena"],
 81:["Psyduck δ","Psyduck δ Delta Species [Scratch | Disable]",88443,"Psyduck (Delta Species)"],
 82:["Surskit","Surskit [Super Hypno Wave]",89649,"Surskit"],
 83:["Torchic","Torchic [Peck | Flare]",89956,"Torchic"],
 84:["Trapinch δ","Trapinch δ Delta Species [Big Bite | Mud Slap]",90026,"Trapinch (Delta Species)"],
 85:["Holon Adventurer","Holon Adventurer",86134,"Holon Adventurer"],
 86:["Holon Fossil","Holon Fossil",86143,"Holon Fossil"],
 87:["Holon Lake","Holon Lake [Delta Call]",86144,"Holon Lake"],
 88:["Mr. Stone's Project","Mr. Stone's Project",87601,"Mr. Stone's Project"],
 89:["Professor Cozmo's Discovery","Professor Cozmo's Discovery",88386,"Professor Cozmo's Discovery"],
 90:["Rare Candy","Rare Candy",88591,"Rare Candy"],
 91:["Claw Fossil","Claw Fossil [Jagged Stone]",84330,"Claw Fossil"],
 92:["Mysterious Fossil","Mysterious Fossil",87664,"Mysterious Fossil"],
 93:["Root Fossil","Root Fossil [Spongy Stone]",88812,"Root Fossil"],
 94:["Darkness Energy","Darkness Energy [Special]",84687,"Darkness Energy (Special)"],
 95:["Metal Energy","Metal Energy [Special]",87360,"Metal Energy (Special)"],
 96:["Multi Energy","Multi Energy",87632,"Multi Energy"],
 97:["Dark Metal Energy","Dark Metal Energy",84629,"Dark Metal Energy"],
 98:["δ Rainbow Energy","Rainbow Energy Delta",84754,"Delta Rainbow Energy"],
 102:["Gyarados ☆ δ","Gyarados Gold Star δ Delta Species [Spiral Growth | All-out Blast]",86003,"Gyarados Star (Delta Species)"],
 103:["Mewtwo Star","Mewtwo Gold Star [Energy Absorption | Psychic Star]",87427,"Mewtwo Star"],
 104:["Pikachu Star","Pikachu Gold Star [Thundershock | Spring Back]",88111,"Pikachu Star"],
 111:["Mew","Mew [Super Psywave]",87400,"Mew"],
};
const group=1379, expansion=1551, via='verified Holon Phantoms printing via TCGCSV';
const positive=v=>typeof v==='number'&&Number.isFinite(v)&&v>0;
const fresh=(a,now)=>{const age=Date.parse(now)-Date.parse(a);return age>=-3600000&&age<=7*86400000;};
const printing=(type,stamp=[])=>({type,foil:'',subtype:'',size:'standard',stamp});
const plain=p=>p?.size==='standard'&&!p.foil&&!p.subtype&&Array.isArray(p.stamp);
const stamped=(p,s)=>plain(p)&&p.stamp.length===1&&p.stamp[0]===s;
const exact=(p,type)=>plain(p)&&p.type===type&&!p.stamp.length;
const reverse=p=>stamped(p,'set-logo')&&['normal','holo','reverse'].includes(p.type)||exact(p,'reverse');
export const fetchHolonPhantomsPrices=async(fetchImpl=fetch,now=new Date().toISOString())=>
 Object.fromEntries(await Promise.all([1379,1840,2374].map(async g=>[g,await fetchGroup(fetchImpl,now,g)])));
function cmQuote(direct,now,sku,name,suffix=''){
 if(!fresh(direct?.updated,now))return null;
 const p=direct.catalogue?.get(sku), g=direct.guide?.get(sku);
 if(p?.idExpansion!==expansion||p.idProduct!==sku||p.name!==name||g?.idProduct!==sku)return null;
 const get=key=>g[key+suffix];
 const field=!trendProblem(get('trend'),get('avg7'),get('avg30'),get('low'))?'trend':
  usableWeekly(get('avg7'),get('avg30'),get('avg1'),get('low'))?'avg7':rollingAverageFallbackField(get);
 return field?{amount:get(field),currency:'EUR',source:field==='trend'?'Cardmarket trend':field==='avg30'?'Cardmarket 30-day avg':'Cardmarket 7-day avg',
  via:'Cardmarket daily extract',updated:direct.updated,productId:sku,field,fieldSuffix:suffix}:null;
}
function tcgQuote(feeds,now,g,sku,name,number,bucket){
 const feed=feeds?.[g];
 if(!fresh(feed?.updated,now))return null;
 const found=(feed.products||[]).filter(p=>p.productId===sku);
 const p=found[0],numbers=p?.extendedData?.filter(x=>x.name==='Number')||[];
 if(found.length!==1||p.name!==name||p.groupId!==g||p.categoryId!==3||numbers.length!==1||numbers[0].value!==number)return null;
 const offers=(feed.prices||[]).filter(q=>q.productId===sku&&q.subTypeName===bucket);
 const q=offers[0];
 return offers.length===1&&positive(q.marketPrice)?{amount:q.marketPrice,currency:'USD',source:'TCGplayer market',
  updated:feed.updated,productId:sku,finishBucket:bucket,via}:null;
}
const retain=(q,now,cm,tcg,bucket,suffix='')=>positive(q?.amount)&&fresh(q.updated,now)&&(
 q.currency==='EUR'&&q.productId===cm&&(q.fieldSuffix||'')===suffix&&['Cardmarket 30-day avg','Cardmarket 7-day avg','Cardmarket trend'].includes(q.source)||
 q.currency==='USD'&&q.productId===tcg&&q.finishBucket===bucket&&q.via===via
 )?q:null;
export function applyHolonPhantomsPrices(snapshot,previous,feeds,direct,now){
 let holonStampedReversePriced=0,holonGoldStarsPriced=0,holonSpecialPrintsPriced=0;
 for(const [number,[name,cmName,tcgId,tcgName]] of Object.entries(HOLON_PHANTOMS)){
  const n=Number(number), id='ex13-'+number, cmId=276970+n;
  const matches=r=>r?.setId==='ex13'&&r.number===number&&r.name===name;
  const card=snapshot.cards[id],old=previous?.cards?.[id];
  if(!matches(card))continue;
  const before=matches(old)?old.printingQuotes||[]:[];
  const rows=[...(card.printingQuotes||[])];
  const put=(p,isRow,quote)=>{
   const existing=rows.filter(r=>isRow(r.printing));
   if(!quote&&existing.length===1&&positive(existing[0].quote?.amount))return true;
   for(let ix=rows.length-1;ix>=0;ix--)if(isRow(rows[ix].printing))rows.splice(ix,1);
   rows.push({printing:p,quote:quote||null,reason:quote?null:'verified_printing_quote_unavailable'});
   return !!quote;
  };
  const historical=(isRow,cm,tcg,bucket,suffix)=>{
   const r=before.filter(x=>isRow(x.printing));
   return r.length===1?retain(r[0].quote,now,cm,tcg,bucket,suffix):null;
  };
  const priced=(cm,bucket,suffix='',isRow=p=>exact(p,'holo'))=>
    cmQuote(direct,now,cm,cmName,suffix)||tcgQuote(feeds,now,group,tcgId,tcgName,number+'/110',bucket)||
    historical(isRow,cm,tcgId,bucket,suffix);
  if(n<=98){
   if(put(printing('reverse',['set-logo']),reverse,priced(cmId,'Reverse Holofoil','-holo',reverse)))holonStampedReversePriced++;
  }
  let base=null,baseFinish=card.baseFinish;
  if(n===7||n>=102&&n<=104){
   base=priced(cmId,'Holofoil');
   if(base){
    for(let ix=rows.length-1;ix>=0;ix--)if(exact(rows[ix].printing,'normal'))rows.splice(ix,1);
    put(printing('holo'),p=>exact(p,'holo'),base);
    baseFinish='holo';if(n>=102)holonGoldStarsPriced++;
   }
  }
  if(n===21||n===22){
   const sku=n===21?97087:97088, label=n===21?'Latias - 21/110':'Latios - 22/110 (Holo)';
   const holo=p=>exact(p,'holo');
   const quote=tcgQuote(feeds,now,1840,sku,label,'0'+number+'/110','Holofoil')||historical(holo,null,sku,'Holofoil');
   if(put(printing('holo'),holo,quote))holonSpecialPrintsPriced++;
  }
  if(n===41){
   const event=p=>stamped(p,'pre-release');
   const quote=cmQuote(direct,now,882863,cmName)||historical(event,882863,null,null);
   if(put(printing('normal',['pre-release']),event,quote))holonSpecialPrintsPriced++;
  }
  if(n===111){
   const holo=p=>exact(p,'holo'), dvd=p=>exact(p,'normal');
   if(put(printing('holo'),holo,priced(cmId,'Holofoil','',holo)))holonSpecialPrintsPriced++;
   const q=tcgQuote(feeds,now,2374,162457,'Mew - 111/110 (Non-Holo DVD Promo)','111/110','Normal')||
    historical(dvd,null,162457,'Normal');
   // The existing green ownership key means the DVD copy. Do not silently
   // move people's older ticks over to the booster Holo.
   if(q){put(printing('normal'),dvd,q);base=q;baseFinish='normal';}
   else {
    // The original shared product is not evidence for the DVD copy.
    for(let ix=rows.length-1;ix>=0;ix--)if(dvd(rows[ix].printing)&&rows[ix].quote?.productId!==162457)rows.splice(ix,1);
   }
  }
  const rejectOldDvd=n===111&&!base&&card.quote?.productId!==162457;
  snapshot.cards[id]={...card,printingQuotes:rows,printingQuotesVersion:252,
   ...(base?{quote:base,baseFinish,checkedAt:now,retained:false,noFreshQuote:false,rejectCachedQuote:true,
    identityStatus:'reviewed_holon_phantoms',noPriceReason:null,marketMatchReason:null,
    identityEvidence:{cardId:id,productId:base.productId,basis:'Exact Holon Phantoms collector number and finish',
     url:base.currency==='USD'?'https://www.tcgplayer.com/product/'+base.productId:'https://www.cardmarket.com/en/Pokemon/Products?idProduct='+base.productId}}:{}),
   ...(rejectOldDvd?{quote:null,rejectCachedQuote:true,noPriceReason:'exact_dvd_quote_unavailable'}:{})};
 }
 return {holonStampedReversePriced,holonGoldStarsPriced,holonSpecialPrintsPriced};
}
