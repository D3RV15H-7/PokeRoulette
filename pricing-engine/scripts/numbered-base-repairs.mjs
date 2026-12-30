import {reviewedGapPrices} from './remaining-base-prices.mjs';
import {fetchRisingRivalsPrices as fetchGroup} from './rising-rivals-prices.mjs';
import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';

// Independently checked against exact numbered marketplace products.
// Cardmarket is used only if its separate exact listing is established.
export const reviewedBaseRepairs={
 'basep-11':['Eevee',1418,85074,'Eevee','11/53','Holofoil'],
 'sm7-25':['Torchic',2278,170838,'Torchic (25)','25/168','Normal'],
 'sm7-126':['Bill’s Maintenance',2278,170987,"Bill's Maintenance",'126/168','Normal'],
 'sm7-145':['Steven’s Resolve',2278,171006,"Steven's Resolve",'145/168','Holofoil'],
 'sm10-175':['Green’s Exploration',2420,189277,"Green's Exploration",'175/214','Normal'],
 'sm10-177':['Koga’s Trap',2420,189281,"Koga's Trap",'177/214','Normal'],
 'sm10-184':['Red’s Challenge',2420,189292,"Red's Challenge",'184/214','Holofoil'],
 'sm10-211':['Koga’s Trap',2420,189282,"Koga's Trap (Full Art)",'211/214','Holofoil'],
 'sm11-188':['Blue’s Tactics',2464,195218,"Blue's Tactics",'188/236','Normal'],
 'sm9-133':['Bill’s Analysis',2377,183922,"Bill's Analysis",'133/181','Holofoil'],
 'sm9-135':['Brock’s Grit',2377,183924,"Brock's Grit",'135/181','Normal'],
 'sm9-140':['Erika’s Hospitality',2377,183934,"Erika's Hospitality",'140/181','Holofoil'],
 'sm9-154':['Sabrina’s Suggestion',2377,183957,"Sabrina's Suggestion",'154/181','Normal'],
 'sm8-188':['Professor Elm’s Lecture',2328,179023,"Professor Elm's Lecture",'188/214','Normal'],
 'sm7.5-58':['Blaine’s Last Stand',2295,175488,"Blaine's Last Stand",'58/70','Holofoil'],
 'sm7.5-69':['Blaine’s Last Stand',2295,175499,"Blaine's Last Stand (Full Art)",'69/70','Holofoil'],
 'dp5-57':['Chimchar',1390,84285,'Chimchar (57)','57/100','Normal'],
 'dp5-72':['Piplup',1390,88146,'Piplup (72)','72/100','Normal'],
 'dp5-78':['Turtwig',1390,90074,'Turtwig (78)','78/100','Normal'],
 'dp6-37':['Regigigas',1417,88662,'Regigigas (37)','37/146','Normal'],
 'dp6-42':['Unown !',1417,90194,'Unown (!)','42/146','Normal'],
 'xy2-41':['Toxicroak EX',1464,91174,'Toxicroak EX','41/106','Holofoil'],
 'xy2-101':['Magnezone EX',1464,91239,'Magnezone EX (101 Full Art)','101/106','Holofoil'],
 'xy2-102':['Toxicroak EX',1464,91240,'Toxicroak EX (102 Full Art)','102/106','Holofoil'],
 'xy3-106':['Seismitoad EX',1481,92289,'Seismitoad EX (106 Full Art)','106/111','Holofoil'],
 'xy3-109':['Battle Reporter',1481,92269,'Battle Reporter (109 Full Art)','109/111','Holofoil'],
 'xy3-110':['Fossil Researcher',1481,92274,'Fossil Researcher (110 Full Art)','110/111','Holofoil'],
 'xy6-103':['Hydreigon EX',1534,98139,'Hydreigon EX (103 Full Art)','103/108','Holofoil'],
 'xy6-106':['Shaymin EX',1534,98142,'Shaymin EX (106 Full Art)','106/108','Holofoil'],
 'xy6-107':['Wally',1534,98143,'Wally (107 Full Art)','107/108','Holofoil'],
 'xy8-146':["Professor's Letter",1661,107265,"Professor's Letter",'146/162','Normal'],
 'xy8-158':['Mewtwo EX',1661,107278,'Mewtwo EX (158 Full Art)','158/162','Holofoil'],
 'ex4-48':["Team Aqua's Carvanha",1377,89778,"Team Aqua's Carvanha - 48/95",'48/95','Normal'],
 'ex4-79':['Team Aqua Technical Machine 01',1377,89773,'Team Aqua Technical Machine 01','79/95','Normal'],
 'ex4-84':['Team Magma Technical Machine 01',1377,89817,'Team Magma Technical Machine 01','84/95','Normal'],
 'ex13-98':['δ Rainbow Energy',1379,84754,'Delta Rainbow Energy','98/110','Normal'],
 'ex15-88':['δ Rainbow Energy',1411,84755,'Delta Rainbow Energy','88/101','Normal'],
 // Cross-checked against the numbered English checklist and TCG group 1404.
 // #98 is the Attack Forme, not #97/#99 or the non-ex #17.
 'ex8-98':['Deoxys ex',1404,84770,'Deoxys ex (Attack Forme)','98/107','Holofoil',[1546,276501,'Deoxys ex [Form Change | Psyburst]','']],
 // The Gold Star #107 is neither #22, #102 nor the Worlds replica.
 'ex8-107':['Rayquaza ☆',1404,88636,'Rayquaza Star','107/107','Holofoil',[1546,276510,'Rayquaza Gold Star [Spiral Rush | Holy Star]','']],
 'swsh1-48':['Lapras',2585,208347,'Lapras','048/202','Normal'],
 'pl4-AR1':['Arceus',1391,83592,'Arceus (AR1)','AR1','Holofoil'],
 'pl4-AR8':['Arceus',1391,83599,'Arceus (AR8)','AR8','Holofoil'],
 'base1-17':['Beedrill',604,42357,'Beedrill','017/102','Normal',[1523,273712,'Beedrill [Twineedle | Poison Sting]','']],
 'bw6-117':['Blend Energy Grass Fire Psychic Darkness',1394,83916,'Blend Energy GFPD','117/124','Normal',[1576,280556,'Blend Energy GFPD','']],
 'bw6-118':['Blend Energy Water Lightning Fighting Metal',1394,83917,'Blend Energy WLFM','118/124','Normal',[1576,280557,'Blend Energy WLFM','']],
 'bw7-67':['Cresselia-EX',1408,84470,'Cresselia EX','67/149','Holofoil',[1577,280654,'Cresselia EX [Sparkling Particles | Psychic Protection]','']],
 'bw7-142':['Keldeo-EX',1408,86439,'Keldeo EX (142 Full Art)','142/149','Holofoil',[1577,280729,'Keldeo EX [Rush In | Secret Sword]','']],
 'swsh9-132':["Boss's Orders",2948,263855,"Boss's Orders [Cyrus]",'132/172','Holofoil',[4434,608678,"Boss's Orders - Cyrus",'']],
 'swsh9-147':["Professor's Research",2948,263867,"Professor's Research [Professor Rowan]",'147/172','Holofoil',[4434,608693,"Professor's Research - Professor Rowan",'']],
 'sv04.5-087':["Professor's Research",23353,534449,"Professor's Research [Professor Sada] - 087/091",'087/091','Holofoil',[5546,751626,"Professor's Research - Professor Sada",'']],
 'sv09-155':["Professor's Research",24073,623582,"Professor's Research [Professor Sada]",'155/159','Normal',[6006,817307,"Professor's Research - Professor Sada",'']],
 'swsh10.5-078':["Professor's Research",3064,277009,"Professor's Research [Professor Willow] (Full Art)",'078/078','Holofoil',[5051,665689,"Professor's Research - Professor Willow",'']],
 'swsh10.5-084':["Professor's Research",3064,277018,"Professor's Research [Professor Willow] (Secret)",'084/078','Holofoil',[5051,665695,"Professor's Research - Professor Willow",'']],
 'swsh1-178':["Professor's Research (Professor Magnolia)",2585,208508,"Professor's Research [Professor Magnolia]",'178/202','Holofoil'],
 'swsh1-201':["Professor's Research (Professor Magnolia)",2585,208509,"Professor's Research [Professor Magnolia] (Full Art)",'201/202','Holofoil'],
 'swsh1-209':["Professor's Research (Professor Magnolia)",2585,208510,"Professor's Research [Professor Magnolia] (Secret)",'209/202','Holofoil'],
 'gym1-101':['Lt. Surge',1441,86849,'Lt. Surge (101)','101/132','Unlimited'],
 'gym1-102':['Misty',1441,87524,'Misty (102)','102/132','Unlimited'],
 'gym2-104':['Giovanni',1440,85709,'Giovanni (104)','104/132','Unlimited'],
 'mep-111':['Masquerain',24451,730455,'Masquerain - 111','111','Holofoil',null,'set-logo'],
 'mep-112':['Magmortar',24451,730453,'Magmortar - 112','112','Holofoil',null,'set-logo'],
 'mep-113':['Enamorus',24451,730451,'Enamorus - 113','113','Holofoil',null,'set-logo'],
 'mep-114':['Kommo-o',24451,730130,'Kommo-o - 114','114','Holofoil',null,'set-logo'],
 'xya-24a':['M Manectric-EX',1938,131696,'M Manectric EX - 24a/119','024a/119','Holofoil'],
 'xya-28a':['Jolteon-EX',1938,131697,'Jolteon EX - 28a/83','028a/083','Holofoil'],
 'xya-54a':['Zygarde-EX',1938,131698,'Zygarde EX - 54a/124','054a/124','Holofoil'],
 'xya-55a':['M Lucario-EX',1938,131695,'M Lucario EX - 55a/111','055a/111','Holofoil'],
 'xya-92a':['Trainers’ Mail',1938,133815,"Trainers' Mail - 92a/108 (Non-Holo)",'092a/108','Normal'],
 'xya-107a':['Professor Sycamore',1938,133814,'Professor Sycamore - 107a/122 (Non-Holo)','107a/122','Normal']
};
const normNumber=s=>String(s||'').trim().toUpperCase().replace(/^0+(?=[0-9])/,'');
const normName=s=>String(s||'').normalize('NFKC').replace(/[’‘]/g,"'").replace(/[-–](?=EX\b)/ig,' ').toLowerCase().trim();
const fresh=(at,now)=>{const d=Date.parse(now)-Date.parse(at);return d>=-3600000&&d<=7*86400000;};
const positive=n=>typeof n==='number'&&Number.isFinite(n)&&n>0;
const via='verified numbered base printing via TCGCSV';

export async function fetchNumberedBaseRepairs(fetchImpl=fetch,now=new Date().toISOString()){
 const groups=[...new Set([2175,...Object.values(reviewedBaseRepairs).map(r=>r[1]),...Object.values(reviewedGapPrices).map(r=>r[3][0])])];
 return Object.fromEntries(await Promise.all(groups.map(async group=>[group,await fetchGroup(fetchImpl,now,group)])));
}

export function applyNumberedBaseRepairs(snapshot,previous,feeds,direct,now){
 let numberedBaseRepaired=0;
 for(const [id,[name,group,productId,marketName,printed,bucket,cm,stamp]] of Object.entries(reviewedBaseRepairs)){
  const card=snapshot.cards[id];
  const exact=c=>c?.setId===id.slice(0,id.lastIndexOf('-'))&&normName(c.name)===normName(name)&&
   normNumber(c.number)===normNumber(printed.split('/')[0]);
  if(!exact(card)||(positive(card.quote?.amount)&&id!=='basep-11'))continue;
  const finish=bucket==='Holofoil'?'holo':'normal';
  let quote=null;
  if(cm&&fresh(direct?.updated,now)){
   const [exp,sku,title,suffix]=cm,product=direct.catalogue?.get(sku),g=direct.guide?.get(sku);
   if(product?.idProduct===sku&&product.idExpansion===exp&&product.name===title&&g?.idProduct===sku){
    const read=f=>g[f+suffix];
    const q=!trendProblem(read('trend'),read('avg7'),read('avg30'),read('low'))?'trend':
     usableWeekly(read('avg7'),read('avg30'),read('avg1'),read('low'))?'avg7':rollingAverageFallbackField(read);
    if(q)quote={amount:read(q),currency:'EUR',source:q==='trend'?'Cardmarket trend':q==='avg30'?'Cardmarket 30-day avg':'Cardmarket 7-day avg',
     via:'Cardmarket daily extract',updated:direct.updated,productId:sku,field:q,fieldSuffix:suffix};
   }
  }
  const feed=feeds?.[group],ready=fresh(feed?.updated,now)&&Array.isArray(feed.products)&&Array.isArray(feed.prices);
  if(!quote&&ready){
   const products=feed.products.filter(p=>p.productId===productId);
   const p=products[0],nums=p?.extendedData?.filter(v=>v.name==='Number')||[];
   const rows=feed.prices.filter(q=>q.productId===productId&&q.subTypeName===bucket);
   if(products.length===1&&p.categoryId===3&&p.groupId===group&&p.name===marketName&&nums.length===1&&
     nums[0].value===printed&&rows.length===1&&positive(rows[0].marketPrice))
    quote={amount:rows[0].marketPrice,currency:'USD',source:'TCGplayer market',
     updated:feed.updated,productId,finishBucket:bucket,via};
  }
  if(!quote&&!ready){
   const prior=previous?.cards?.[id],q=prior?.quote;
   if(exact(prior)&&q?.via===via&&q.source==='TCGplayer market'&&q.currency==='USD'&&q.productId===productId&&
      q.finishBucket===bucket&&fresh(q.updated,now)&&positive(q.amount))quote=q;
  }
  if(!quote)continue;
  let printingQuotes=card.printingQuotes||[];
  const matches=r=>r.printing?.type===finish&&!r.printing?.foil&&!r.printing?.subtype&&
    (!r.printing?.size||r.printing.size==='standard')&&
    (stamp?r.printing.stamp?.length===1&&r.printing.stamp[0]===stamp:!r.printing.stamp?.length);
  const matched=printingQuotes.filter(matches);
  // Never synthesize a plain finish on top of a rich, proved base signature.
  if(matched.length===1)printingQuotes=printingQuotes.map(r=>matches(r)?{...r,quote,reason:null}:r);
  else if(!matched.length&&!printingQuotes.some(r=>r.printing?.type===finish&&r.quote))
   printingQuotes=[...printingQuotes,{printing:{type:finish,foil:'',subtype:'',size:'standard',stamp:stamp?[stamp]:[]},quote,reason:null}];
  snapshot.cards[id]={...card,quote,baseFinish:finish,printingQuotes,printingQuotesVersion:252,
   identityStatus:'verified_numbered_base',noPriceReason:null,marketMatchReason:'exact_numbered_base_review',rejectCachedQuote:true};
  numberedBaseRepaired++;
 }
 return {numberedBaseRepaired};
}

const burgerKingSets={
 bkc08:{expansion:1622,suffix:'',name:'Burger King Collection 2008',cards:[
 ['Lucario','6',155611,'Lucario - 6/130 [Diamond & Pearl]','006/130','Reverse Holofoil',275619,'Lucario Lv.30 [Feint | Aura Sphere]'],
 ['Manaphy','9',215634,'Manaphy - 9/130 [Diamond & Pearl]','009/130','Reverse Holofoil',275620,'Manaphy Lv.20 [Call for Family | Aqua Ring]'],
 ['Pachirisu','35',220666,'Pachirisu - 35/130 [Diamond & Pearl]','035/130','Reverse Holofoil',275621,'Pachirisu Lv.23 [Minor Errand-Running | Thunder Jolt]'],
 ['Grotle','49',155608,'Grotle - 49/130 [Diamond & Pearl]','049/130','Reverse Holofoil',275622,'Grotle Lv.21 [Synthesis | Cut]'],
 ['Happiny','52',155609,'Happiny - 52/123 [Diamond & Pearl]','052/123','Reverse Holofoil',275623,'Happiny Lv.8 [Baby Evolution | Lively]'],
 ['Monferno','56',174129,'Monferno - 56/130 [Diamond & Pearl]','056/130','Reverse Holofoil',275624,'Monferno Lv.18 [Flame Dance | Fury Swipes]'],
 ['Prinplup','58',213008,'Prinplup - 58/130 [Diamond & Pearl]','058/130','Holofoil',275625,'Prinplup Lv.20 [Aqua Shower | Brine]'],
 ['Chimchar','76',155602,'Chimchar - 76/130 [Diamond & Pearl]','076/130','Reverse Holofoil',275626,'Chimchar Lv.8 [Scratch | Ember]'],
 ['Piplup','93',235080,'Piplup - 93/130 [Diamond and Pearl]','093/100','Reverse Holofoil',275627,'Piplup Lv.9 [Peck | Water Splash]'],
 ['Pikachu','94',174062,'Pikachu - 94/123 (Diamond & Pearl)','094/123','Reverse Holofoil',275628,'Pikachu Lv.15 [Electro Recycle | BikaBika]'],
 ['Shinx','98',220665,'Shinx - 98/130 [Diamond & Pearl]','098/130','Reverse Holofoil',275629,'Shinx Lv.7 [Spark]'],
 ['Turtwig','103',231449,'Turtwig - 103/130 [Diamond & Pearl]','103/130','Reverse Holofoil',275630,'Turtwig Lv.10 [Tackle | Razor Leaf]']]},
 bkc09:{expansion:5034,suffix:'-holo',name:'Burger King Collection 2009',cards:[
 ['Giratina','4',155606,'Giratina - 4/146 [Platinum]','004/146','Reverse Holofoil',651138,'Giratina Lv.52 [Shadow Force | Brutal Edge]'],
 ['Dialga','16',155604,'Dialga - 16/106 [Platinum]','016/106','Reverse Holofoil',651136,'Dialga Lv.68 [Time Bellow | Flash Cannon]'],
 ['Glaceon','20',155607,'Glaceon - 20/100 [Platinum]','020/100','Reverse Holofoil',651139,'Glaceon Lv.46 [Ice Shot | Icy Wind]'],
 ['Leafeon','24',155610,'Leafeon - 24/100 [Platinum]','024/100','Reverse Holofoil',651140,'Leafeon Lv.40 [Spiral Drain | Leaf Blade]'],
 ['Palkia','26',216822,'Palkia - 26/106 [Platinum]','026/106','Reverse Holofoil',651142,'Palkia Lv.67 [Spacial Rend | Transback]'],
 ['Pichu','45',188126,'Pichu - 45/106 [Platinum]','045/100','Reverse Holofoil',651143,'Pichu Lv.8 [Baby Evolution | Electric Circuit]'],
 ['Chimchar','56',155603,'Chimchar - 56/100 [Platinum]','056/100','Reverse Holofoil',651135,'Chimchar Lv.6 [Flare | Lunge]'],
 ['Eevee','62',155605,'Eevee - 62/100 [Platinum]','062/100','Reverse Holofoil',651137,'Eevee Lv.14 [Call for Family | Lunge]'],
 ['Pikachu','70',224679,'Pikachu - 70/100 [Platinum]','070/100','Reverse Holofoil',651144,'Pikachu Lv.12 [Quick Attack | Volt Tackle]'],
 ['Piplup','71',188132,'Piplup - 71/100 [Platinum]','071/100','Reverse Holofoil',651145,'Piplup Lv.10 [Water Splash | Headbutt]'],
 ['Turtwig','77',231450,'Turtwig - 77/100 [Platinum]','077/100','Reverse Holofoil',651146,'Turtwig Lv.11 [Rollout | Razor Leaf]'],
 ['Meowth','106',191913,'Meowth - 106/146 [Platinum]','106/146','Reverse Holofoil',651141,'Meowth Lv.13 [Pay Day | Fury Swipes]']]}
};

export function applyBurgerKingPrices(snapshot,previous,manifest,feeds,direct,now){
 const group=2175,feed=feeds?.[group],marketVia='verified Burger King stamped reverse via TCGCSV';
 const ready=fresh(feed?.updated,now)&&Array.isArray(feed.products)&&Array.isArray(feed.prices);
 let burgerKingPrices=0;
 for(const [setId,set] of Object.entries(burgerKingSets)){
  const manifestSet=manifest?.supplemental?.find(s=>s.id===setId&&s.name===set.name&&s.cards?.length===12);
  if(!manifestSet)continue;
  for(const [name,number,productId,title,rawNumber,bucket,cmId,cmName] of set.cards){
   const id=setId+'-'+productId;
   const matches=c=>c?.id===id&&String(c.number)===number&&c.name===name;
   if(manifestSet.cards.filter(matches).length!==1)continue;
   let quote=null;
   if(fresh(direct?.updated,now)){
    const p=direct.catalogue?.get(cmId),g=direct.guide?.get(cmId);
    if(p?.idProduct===cmId&&p.idExpansion===set.expansion&&p.name===cmName&&g?.idProduct===cmId){
     const read=f=>g[f+set.suffix];
     const f=!trendProblem(read('trend'),read('avg7'),read('avg30'),read('low'))?'trend':
       usableWeekly(read('avg7'),read('avg30'),read('avg1'),read('low'))?'avg7':rollingAverageFallbackField(read);
     if(f)quote={amount:read(f),currency:'EUR',source:f==='trend'?'Cardmarket trend':f==='avg30'?'Cardmarket 30-day avg':'Cardmarket 7-day avg',
      via:'Cardmarket daily extract',updated:direct.updated,productId:cmId,field:f,fieldSuffix:set.suffix};
    }
   }
   if(!quote&&ready){
    const products=feed.products.filter(p=>p.productId===productId),p=products[0];
    const nums=p?.extendedData?.filter(v=>v.name==='Number')||[];
    const prices=feed.prices.filter(q=>q.productId===productId&&q.subTypeName===bucket);
    if(products.length===1&&p.categoryId===3&&p.groupId===group&&p.name===title&&nums.length===1&&
       nums[0].value===rawNumber&&prices.length===1&&positive(prices[0].marketPrice))
     quote={amount:prices[0].marketPrice,currency:'USD',source:'TCGplayer market',via:marketVia,
      updated:feed.updated,productId,finishBucket:bucket};
   }
   const old=previous?.cards?.[id],prior=old?.quote;
   if(!quote&&old?.setId===setId&&old.number===number&&old.name===name&&fresh(prior?.updated,now)&&positive(prior.amount)&&
    (prior.currency==='EUR'&&prior.productId===cmId&&prior.fieldSuffix===set.suffix&&
      ['Cardmarket 30-day avg','Cardmarket 7-day avg','Cardmarket trend'].includes(prior.source)||
     prior.currency==='USD'&&prior.productId===productId&&prior.finishBucket===bucket&&prior.via===marketVia))
    quote=prior;
   if(!quote)continue;
   snapshot.sets[setId]||={name:set.name,aliases:[setId],names:[set.name]};
   const current=snapshot.cards[id];
   if(current&&(current.name!==name||current.number!==number||current.setId!==setId))continue;
   snapshot.cards[id]={...current,name,number,setId,baseFinish:'reverse',quote,
    printingQuotes:[{printing:{type:'reverse',foil:'',subtype:'',size:'standard',stamp:[]},quote,reason:null}],
    checkedAt:now,lastAttemptAt:now,printingQuotesVersion:252,identityStatus:'verified_numbered_burger_king',
    noPriceReason:null,marketMatchReason:'exact_stamped_burger_king',rejectCachedQuote:true};
   burgerKingPrices++;
  }
 }
 return {burgerKingPrices};
}
