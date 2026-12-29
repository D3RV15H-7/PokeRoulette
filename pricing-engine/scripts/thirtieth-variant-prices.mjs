import {reviewedGapPriceRows} from './reviewed-gap-price-rows.mjs';
import {numberedSmPromoTrainerKitGroup} from './sm-promo-printing-review.mjs';
import {prizePackReviewedRows} from './prize-pack-reviewed-rows.mjs';
import {trendProblem,usableWeekly} from './weekly-market-policy.mjs';
// Reviewed alternate printings catalogued outside their main marketplace expansions.
// IDs and finish buckets are checked against the live source on every refresh.
// Set/card identity: https://pennysleeve.app/sets/english/30th-celebration
const base = 'https://tcgcsv.com';
export const printings = [
 ['057','Zeraora',1840,729907],
 ['114','Kangaskhan',1840,729920],
 ['117','Eevee',1840,729916],
 ['118','Eevee',1840,729819],
 ['126','Poké Pad',1840,729919],
 ['127','Switch',1840,729918],
 ['128','Ultra Ball',1840,729917],
 ['063','Mewtwo',2374,717729],
 ['116','Eevee',2289,717879]
].map(([number,name,group,productId])=>{
 const reverse=group===1840, stamped=group===2374;
 const printing={type:reverse?'reverse':'holo',foil:group===2289?'cosmos':'',subtype:'',size:'standard',
   stamp:reverse?['30th-anniversary']:stamped?['whats-your-favourite']:[]};
 const suffix=reverse?'(30th Celebration) (Reverse Holo)':stamped?"(What's Your Favorite Stamp)":
   '(30th Celebration) (Cosmos Holo)';
 return {number,name,group,productId,printing,title:name+' - '+number+'/128 '+suffix,
   bucket:reverse?'Reverse Holofoil':'Holofoil'};
});
// All 30 numbered reverse/stamped Espeon and Umbreon 30th Celebration deck cards.
// Identity verified against the deck checklist, distinct Cardmarket additionals
// product IDs (CardStand exact numbered printing cross-references), and
// TCGCSV group 1840's printed collector number/title/Reverse Holofoil bucket.
// The stamped copies have their own CM -holo market column, not the booster SKU.
// https://bulbapedia.bulbagarden.net/wiki/30th_Anniversary
// https://cardstand.app/pokemon/chaos-rising/fennekin-011-30th-celebration-reverse-holo
export const anniversaryDeckSpecs = [
 ["30th","057","Zeraora","057/128",729907,"Zeraora - 057/128 (30th Celebration) (Reverse Holo)",922104,6767,"Zeraora [Rapid Draw | Electrobullet]"],
 ["30th","114","Kangaskhan","114/128",729920,"Kangaskhan - 114/128 (30th Celebration) (Reverse Holo)",922098,6767,"Kangaskhan [Rage | Mega Punch]"],
 ["30th","117","Eevee","117/128",729916,"Eevee - 117/128 (30th Celebration) (Reverse Holo)",922096,6767,"Eevee [Quick Attack]"],
 ["30th","118","Eevee","118/128",729819,"Eevee - 118/128 (30th Celebration) (Reverse Holo)",922097,6767,"Eevee [Quick Attack]"],
 ["30th","126","Poké Pad","126/128",729919,"Poke Pad - 126/128 (30th Celebration) (Reverse Holo)",922126,6767,"Poké Pad"],
 ["30th","127","Switch","127/128",729918,"Switch - 127/128 (30th Celebration) (Reverse Holo)",922127,6767,"Switch"],
 ["30th","128","Ultra Ball","128/128",729917,"Ultra Ball - 128/128 (30th Celebration) (Reverse Holo)",922129,6767,"Ultra Ball"],
 ["me02","014","Moltres","014/094",729915,"Moltres - 014/094 (30th Celebration) (Reverse Holo)",922091,6300,"Moltres [Fighting Wings]"],
 ["me02","045","Zacian","045/094",729914,"Zacian - 045/094 (30th Celebration) (Reverse Holo)",922099,6300,"Zacian [Limit Break]"],
 ["me02","067","Toxel","067/094",729902,"Toxel - 067/094 (30th Celebration) (Reverse Holo)",922092,6300,"Toxel [Call for Family | Playful Kick]"],
 ["me02","068","Toxtricity","068/094",731781,"Toxtricity - 068/094 (30th Celebration)",922093,6300,"Toxtricity [Sinister Surge | Gentle Slap]"],
 ["me02","087","Dawn","087/094",729913,"Dawn - 087/094 (30th Celebration) (Reverse Holo)",922106,6300,"Dawn"],
 ["me04","011","Fennekin","011/086",729911,"Fennekin - 011/086 (30th Celebration) (Reverse Holo)",922086,6518,"Fennekin [Call for Family | Steady Firebreathing]"],
 ["me04","012","Braixen","012/086",729912,"Braixen - 012/086 (30th Celebration) (Reverse Holo)",922089,6518,"Braixen [Flamethrower | CRI]"],
 ["me04","013","Delphox","013/086",729910,"Delphox - 013/086 (30th Celebration) (Reverse Holo)",922090,6518,"Delphox [Flaring Magic | Energized Storm]"],
 ["me04","030","Emolga","030/086",729908,"Emolga - 030/086 (30th Celebration) (Reverse Holo)",922101,6518,"Emolga [Minor Errand-Running | Sky Return]"],
 ["me01","119","Lillie's Determination","119/132",729924,"Lillie's Determination - 119/132 (30th Celebration) (Reverse Holo)",922109,6290,"Lillie's Determination"],
 ["me01","125","Rare Candy","125/132",729926,"Rare Candy - 125/132 (30th Celebration) (Reverse Holo)",922119,6290,"Rare Candy"],
 ["me01","088","Yveltal","088/132",729909,"Yveltal - 088/132 (30th Celebration) (Reverse Holo)",922095,6290,"Yveltal [Clutch | Dark Feather]"],
 ["me02.5","184","Buddy-Buddy Poffin","184/217",729931,"Buddy-Buddy Poffin - 184/217 (30th Celebration) (Reverse Holo)",922113,6455,"Buddy-Buddy Poffin"],
 ["me02.5","196","Night Stretcher","196/217",729932,"Night Stretcher - 196/217 (30th Celebration) (Reverse Holo)",922114,6455,"Night Stretcher"],
 ["me02.5","183","Boss's Orders","183/217",729934,"Boss's Orders [Corbeau] - 183/217 (30th Celebration) (Reverse Holo)",922108,6455,"Boss's Orders - Corbeau"],
 ["sv10.5b","079","Air Balloon","079/086",729927,"Air Balloon - 079/086 (30th Celebration) (Reverse Holo)",922111,6197,"Air Balloon"],
 ["sv10.5b","084","Pokégear 3.0","084/086",729923,"Pokegear 3.0 - 084/086 (30th Celebration) (Reverse Holo)",922116,6197,"Pokégear 3.0"],
 ["sv10.5w","084","Hilda","084/086",729905,"Hilda - 084/086 (30th Celebration) (Reverse Holo)",922118,6198,"Hilda"],
 ["me05","059","Chi-Yu","059/084",729903,"Chi-Yu - 059/084 (30th Celebration) (Reverse Holo)",922094,6640,"Chi-Yu [Whirling Envy]"],
 ["me05","084","Voltaic Lightning Energy","084/084",729904,"Voltaic Lightning Energy - 084/084 (30th Celebration) (Reverse Holo)",922133,6640,"Voltaic [L] Energy"],
 ["sv09","146","Brock's Scouting","146/159",729906,"Brock's Scouting - 146/159 (30th Celebration) (Reverse Holo)",922121,6088,"Brock's Scouting"],
 ["sv09","149","Iris's Fighting Spirit","149/159",729922,"Iris's Fighting Spirit - 149/159 (30th Celebration) (Reverse Holo)",922115,6088,"Iris's Fighting Spirit"],
 ["me03","084","Rosa's Encouragement","084/088",729928,"Rosa's Encouragement - 084/088 (30th Celebration) (Reverse Holo)",922117,6516,"Rosa's Encouragement"],
 ].map(([set,number,name,printed,productId,title,cmId,expansionId,cmName])=>({
 set,number,name,printed,productId,title,group:1840,bucket:'Reverse Holofoil',
 printing:{type:'reverse',foil:'',subtype:'',size:'standard',stamp:['30th-anniversary']},
 cm:[cmId,expansionId,cmName,'-holo']
}));
export function applyAnniversaryDeckPrices(snapshot,previous,feed,direct,now){
 let priced=0,retained=0;
 for(const spec of anniversaryDeckSpecs){
  const result=applyReviewedVariantPrices(snapshot,previous,feed,now,{
   set:spec.set,specs:[spec],via:'verified 30th Anniversary deck reverse via TCGCSV',direct,retainExactCm:true
  });
  priced+=result.priced;retained+=result.retained;
 }
 return {anniversaryDeckPrices:priced,anniversaryDeckPricesRetained:retained};
}

// Distinct from booster Holo and Reverse; use the canonical me06 set
// (not the historic me6 alias shared with 30th Celebration).
// https://www.pokemon.com/us/news/get-kyogre-groudon-and-giratina-pokemon-tcg-promo-cards-at-participating-retailers
export const deltaReignPrintings = [
 ['021','Magmortar',1840,732417,'Magmortar - 021/103'],
 ['075','Kommo-o',1840,732418,'Kommo-o'],
 ['026','Kyogre',2374,728528],
 ['045','Giratina',2374,728590],
 ['053','Groudon',2374,728534]
].map(([number,name,group,productId,productTitle])=>{
 const stamp=group===2374;
 return {number,name,group,productId,title:productTitle || name+" (What's Your Favorite Stamp)",
  bucket:stamp?'Holofoil':'Normal',printing:{type:stamp?'holo':'normal',foil:'',subtype:'',size:'standard',
   stamp:stamp?['whats-your-favourite']:[]}};
});
// Exact Prize Pack Nine and Pikachu Battle Academy printings. Cardmarket
// product IDs for Gengar and Core Memory are independently bound by the
// CardCorpus marketplace map; the other rows use exact TCGplayer SKUs.
const printing = (type,stamp,foil='')=>({type,foil,subtype:'',size:'standard',stamp:[stamp]});
const prize = 'player-rewards-program';
export const perfectOrderStamps = [
 ['050','Gengar',704418,'Normal','',printing('normal',prize),[894139,6616,'Gengar [Infinite Shadow | Mind Jack]']],
 ['070','Core Memory',704406,'Holofoil',' (Cosmos Holo)',printing('normal',prize),[894204,6616,'Core Memory']],
 ['088','Telepathic Psychic Energy',704460,'Normal','',printing('normal',prize)],
 ['088','Telepathic Psychic Energy',704461,'Holofoil',' (Cosmos Holo)',printing('holo',prize,'cosmos')]
].map(([number,name,productId,bucket,suffix,printing,cm])=>({
 number,name,group:22880,productId,bucket,title:name+' - '+number+'/088'+suffix,printing,cm
}));
export const raichuDeckStamps = [[25,219106],[56,219107]].map(([slot,productId])=>({
 number:'SM65',name:'Alolan Raichu',group:2686,productId,bucket:'Normal',
 title:'Alolan Raichu - SM65 (#'+slot+' Pikachu Stamped)',
 printing:printing('normal','battle-academy-pikachu-'+slot)
}));
// The original Vivid Voltage Holo is separate from Battle Academy P60.
const pikachuDeckStamps = [{
 id:'swsh4-43',number:'043',printed:'043/185',name:'Pikachu V',group:3051,productId:268213,bucket:'Holofoil',
 title:'Pikachu V - 043/185 (#60 Pikachu Stamped)',printing:printing('holo','battle-academy-2022-pikachu-60'),
 cm:[674246,6199,'Pikachu V [Charge | Thunderbolt]']
}];
// Exact English Sun & Moon promo alternatives, listed outside SM Promos.
const smPromoExtraPrintings = [
 ['SM01','Rowlet',2374,140167,'Rowlet - SM01 (General Mills Promo)','Holofoil','holo','sequin',''],
 ['SM02','Litten',2374,140164,'Litten - SM02 (General Mills Promo)','Holofoil','holo','sequin',''],
 ['SM03','Popplio',2374,140166,'Popplio - SM03 (General Mills Promo)','Holofoil','holo','sequin',''],
 ['SM04','Pikachu',2374,140165,'Pikachu - SM04 (General Mills)','Holofoil','holo','sequin',''],
 ['SM06','Rockruff',2374,161465,'Rockruff - SM06 (General Mills Promo)','Holofoil','holo','sequin',''],
 ['SM40','Jangmo-o',2374,161466,'Jangmo-o - SM40 (General Mills Promo)','Holofoil','holo','sequin',''],
 ['SM42','Cosmog',2374,161463,'Cosmog - SM42 (General Mills Promo)','Holofoil','holo','sequin',''],
 ['SM86','Pikachu',2374,161464,'Pikachu - SM86 (General Mills Promo)','Holofoil','holo','sequin',''],
 ['SM86','Pikachu',2374,228812,'Pikachu - SM86 (Build-A-Bear Workshop Exclusive)','Normal','normal','','build-a-bear'],
 ['SM186','Flareon',2686,219066,'Flareon - SM186 (#27 Charizard Stamped)','Normal','normal','','battle-academy-charizard-27'],
 ['SM186','Flareon',2686,219067,'Flareon - SM186 (#44 Charizard Stamped)','Normal','normal','','battle-academy-charizard-44']
].map(([number,name,group,productId,title,bucket,type,foil,stamp])=>({
 number,name,group,productId,title,bucket,
 printing:{type,foil,subtype:'',size:'standard',stamp:stamp?[stamp]:[]}
}));
export function applySmPromoExtraPrices(snapshot,previous,feed,now) {
 const {priced,retained}=applyReviewedVariantPrices(snapshot,previous,feed,now,{
   set:'smp',specs:smPromoExtraPrintings,via:'verified exact Sun & Moon promo alternative via TCGCSV'});
 return {smPromoExtraPrices:priced,smPromoExtraPricesRetained:retained};
}
// English SWSH promo numbers are distinct from similarly named expansion cards.
// Prize Pack Series One CM IDs are exact; the corresponding TCGplayer products
// cover the same physical stamp across series, without borrowing the tin price.
export const swshPromoReviewSpecs = [
 ['111','Galarian Rapidash V',22880,476015,'Galarian Rapidash V - SWSH111',printing('holo',prize),[697102,5204,'Galarian Rapidash V [Libra Horn | Psychic]']],
 ['149','Flareon V',22880,475984,'Flareon V - SWSH149',printing('holo',prize),[697074,5204,'Flareon V [Flaming Breath | Scorching Column]']],
 ['150','Vaporeon V',22880,475992,'Vaporeon V - SWSH150',printing('holo',prize),[697081,5204,'Vaporeon V [Triple Draw | Splash Jump]']],
 ['151','Jolteon V',22880,476009,'Jolteon V - SWSH151',printing('holo',prize),[697097,5204,'Jolteon V [Thunder Spear | Pin Missile]']],
 ['195','Leafeon VSTAR',22880,489306,'Leafeon VSTAR - SWSH195',printing('holo',prize)],
 ['197','Glaceon VSTAR',22880,489300,'Glaceon VSTAR - SWSH197',printing('holo',prize)],
 ['028','Duraludon',2374,624648,'Duraludon - SWSH028 (EB Games Exclusive)',printing('holo','eb-games')],
 ['220','Rowlet',2374,490300,'Rowlet - SWSH220 (Cosmos Holo)',printing('holo',null,'cosmos')],
 ['221','Cyndaquil',2545,489390,'Cyndaquil - SWSH221 (Cosmos Holo)',printing('holo',null,'cosmos')],
 ['222','Oshawott',2545,594750,'Oshawott - SWSH222 (Cosmo Holo)',printing('holo',null,'cosmos')],
 ['029','Rayquaza',2374,619563,'Rayquaza - SWSH029 (Pixel Cosmos Holo)',printing('holo',null,'pixel-cosmos')],
 ['013','Galarian Ponyta',2545,206430,'Galarian Ponyta - SWSH013',printing('holo',null,'cosmos'),[427111,2916,'Galarian Ponyta [Heal Pulse | Flop]'],'Holofoil',true],
 ['013','Galarian Ponyta',2374,232767,'Galarian Ponyta - SWSH013 (General Mills Promo)',printing('holo',null,'sequin'),[549426,2916,'Galarian Ponyta [Heal Pulse | Flop]'],'Holofoil',true],
 ['167','Professor Burnet',2332,278685,'Professor Burnet - SWSH167 (2021)',printing('reverse','professor-program'),[664818,3108,'Professor Burnet','-holo'],'Reverse Holofoil'],
 ['152',"Professor's Research",2545,268709,"Professor's Research [Professor Juniper] - SWSH152",printing('holo',null),[611309,2916,"Professor's Research - Professor Juniper"],'Holofoil',true],
 ['178',"Professor's Research",2545,246275,"Professor's Research [Professor Willow] - SWSH178 (with Pokemon Go Code)",printing('normal',null),[569233,2916,"Professor's Research - Professor Willow"],'Normal',true],
 ['178',"Professor's Research",2545,278705,"Professor's Research [Professor Willow] - SWSH178",printing('holo',null),null,'Holofoil',true]
].map(([suffix,name,group,productId,title,p,cm,bucket='Holofoil',resolveExact=false])=>({
 number:'SWSH'+suffix,name,group,productId,title,bucket,printing:{...p,stamp:p.stamp.filter(Boolean)},cm,resolveExact,
 main:resolveExact&&(suffix==='152'||p.type==='normal'||(suffix==='013'&&p.foil==='cosmos'))
}));
export function applySwshPromoReviewPrices(snapshot,previous,feed,direct,now){
 const {priced,retained}=applyReviewedVariantPrices(snapshot,previous,feed,now,{
   set:'swshp',specs:swshPromoReviewSpecs,via:'verified exact Sword & Shield promo via TCGCSV',direct});
 // The old generic Holo row used the cereal listing. Retire it so
 // app-wide price checks do not count the same marketplace listing twice.
 const pony=snapshot.cards['swshp-SWSH013'];
 if(pony?.setId==='swshp'&&pony.number==='SWSH013'&&pony.name==='Galarian Ponyta'){
  const rows=pony.printingQuotes||[];
  if(rows.some(r=>r.printing?.type==='holo'&&r.printing.foil==='sequin'&&r.quote))
   pony.printingQuotes=rows.filter(r=>!(identity(r.printing)===identity({type:'holo'})&&r.quote?.productId===549426));
  if(pony.quote?.productId===549426){
   pony.quote=null;
   pony.rejectCachedQuote=true;
  }
 }
 return {swshPromoReviewedPrices:priced,swshPromoReviewedPricesRetained:retained};
}

// Pokémon's Arceus checklist specifies one foil for SH10–SH12.
export const arceusShinySpecs = [
 ['SH10','Bagon',83700,278870,'Bagon Lv.15 [Star Barrier | Dragon Rage]'],
 ['SH11','Ponyta',88291,278869,'Ponyta Lv.17 [Star Barrier | Blue Fire]'],
 ['SH12','Shinx',89178,278872,'Shinx Lv.11 [Star Barrier | Payback]']
].map(([number,name,productId,cmId,cmName])=>({
 number,name,group:1391,productId,title:name+' (Shiny)',cm:[cmId,1565,cmName],
 printing:{type:'reverse',foil:'',subtype:'',size:'standard',stamp:[]},
 bucket:'Reverse Holofoil',main:true,resolveExact:true
}));
export function applyArceusShinyPrices(snapshot,previous,feed,direct,now){
 for(const spec of arceusShinySpecs){
  const id='pl4-'+spec.number,card=snapshot.cards[id],old=previous?.cards?.[id];
  const exact=c=>c?.setId==='pl4'&&c.number===spec.number&&c.name===spec.name;
  if(!exact(card))continue;
  // The product-level Cardmarket series is for this sole printing. The
  // parallel/foil column attached to the same SKU is not a second release.
  const validQuote=q=>q&&valid(q.amount)&&fresh(q.updated,now)&&(
   q.currency==='EUR'&&q.productId===spec.cm[0]&&q.fieldSuffix===''&&['Cardmarket trend','Cardmarket 7-day avg'].includes(q.source)||
   q.currency==='USD'&&q.productId===spec.productId&&q.finishBucket===spec.bucket&&q.source==='TCGplayer market');
  const quote=[card.quote,...(card.printingQuotes||[]).map(r=>r.quote),exact(old)?old.quote:null].find(validQuote)||null;
  snapshot.cards[id]={...card,baseFinish:'reverse',quote,rejectCachedQuote:true,
   printingQuotesVersion:Math.max(card.printingQuotesVersion||0,252),
   printingQuotes:[{printing:spec.printing,quote,reason:quote?null:'verified_printing_quote_unavailable'}]};
 }
 const {priced}=applyReviewedVariantPrices(snapshot,previous,feed,now,{
  set:'pl4',specs:arceusShinySpecs,via:'verified Arceus Shiny Reverse Holo via TCGCSV',direct});
 return {arceusShinyPrices:priced};
}

// These event copies have independent TCGplayer SKUs. Cardmarket puts
// both the stamped and unstamped copies on a single listing, so do not
// borrow that mixed-market price for the stamped row.
export const wotcNySpecs=[
 ['51','Rapidash',244347],['52','Ho-oh',244348]
].map(([number,name,productId])=>({
 number,name,group:1418,productId,title:name+' [Pokemon Center NY]',
 bucket:'Normal',printing:printing('normal','pokemon-center-ny')
}));
export function applyWotcNyPrices(snapshot,previous,feed,now){
 const {priced}=applyReviewedVariantPrices(snapshot,previous,feed,now,{
  set:'basep',denominator:'53',specs:wotcNySpecs,via:'verified Pokémon Center NY stamp via TCGCSV'});
 return {wotcNyStampPrices:priced};
}

// Cardmarket's W Promos expansion comprises these seven exact gold-stamp
// printings. Keep their market listings separate from the unstamped base.
export const wStampSpecs=[
 ['base5','19','19/82','Dark Arbok',126208,275587,'Stare | Poison Vapor'],
 ['base5','32','32/82','Dark Charmeleon',180834,275588,'Tail Slap | Fireball'],
 ['gym2','37','037/132',"Brock's Vulpix",123632,275589,'Hypnotic Gaze | Fire Ring'],
 ['base3','50','50/62','Kabuto',123631,275590,'Kabuto Armor | Scratch'],
 ['gym1','54','054/132',"Misty's Psyduck",166296,275591,'Scratch | Call for Friend'],
 ['base2','60','60/64','Pikachu',126209,275592,'Spark'],
 ['base4','63','063/130','Wartortle',127206,275593,'Withdraw | Bite']
].map(([set,number,printed,name,productId,cmId,attacks])=>({
 set,number,printed,name,productId,group:1418,bucket:'Normal',title:name+' [W Stamped]',
 printing:printing('normal','wotc'),cm:[cmId,1606,name+' ['+attacks+']'], cautiousMarket:true
}));
export function applyWStampPrices(snapshot,previous,feed,direct,now){
 let total=0;
 for (const spec of wStampSpecs) {
  total+=applyReviewedVariantPrices(snapshot,previous,feed,now,{
   set:spec.set,specs:[spec],via:'verified gold W Stamp via TCGCSV',direct
  }).priced;
 }
 return {wStampPrices:total};
}

const clean = s=>String(s||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().trim();
const fresh = (stamp,now)=>{
 const age=Date.parse(now)-Date.parse(stamp);return age>=-3600000 && age<=7*86400000;
};
const valid = n=>typeof n==='number'&&Number.isFinite(n)&&n>0;
const identity = p=>JSON.stringify([p?.type,p?.foil||'',p?.subtype||'',p?.size||'standard',p?.stamp||[]]);
export async function fetchReviewedVariantPrices(fetchImpl=fetch,now=new Date().toISOString()){
 const get=async path=>{
  const res=await fetchImpl(base+path,{signal:AbortSignal.timeout(12000),headers:{Accept:'*/*','User-Agent':'PokeRoulette-daily-price-snapshot/1'}});
  if(!res.ok)throw Error('TCGCSV '+res.status);
  return res;
 };
 const groups=[...new Set([...printings,...deltaReignPrintings,...perfectOrderStamps,...raichuDeckStamps,...pikachuDeckStamps,...swshPromoReviewSpecs,...arceusShinySpecs,...wotcNySpecs,...reviewedGapPriceRows].map(p=>p.group).filter(Number.isInteger).concat(numberedSmPromoTrainerKitGroup,1368,1369,1370,1376,1377,1378,1380,1382,1383,1384,1385,1386,1390,1392,1393,1394,1395,1398,1399,1400,1402,1403,1404,1405,1406,1407,1408,1409,1410,1411,1412,1413,1415,1416,1417,1419,1421,1423,1424,1428,1430,1387,1451,1464,1465,1481,1494,1509,1522,1539,1728,1729,1840,2289,2332,2374))];
 const updated=get('/last-updated.txt').then(r=>r.text()).then(t=>t.trim()).catch(()=>null);
 const results=await Promise.all(groups.map(async group=>{
  try{
   const part='/tcgplayer/3/'+group;
   const [time,productsRes,pricesRes]=await Promise.all([updated,get(part+'/products'),get(part+'/prices')]);
   const modified=pricesRes.headers.get('last-modified');
   const [products,prices]=await Promise.all([productsRes.json(),pricesRes.json()]);
   if(!fresh(time,now)||(modified&&!fresh(modified,now))||!products.success||!prices.success||
     !Array.isArray(products.results)||!Array.isArray(prices.results))return null;
   return [group,{products:products.results,prices:prices.results,
     updated:new Date(Math.min(Date.parse(time),modified?Date.parse(modified):Infinity)).toISOString()}];
  }catch{return null;}
 }));
 const feeds=Object.fromEntries(results.filter(Boolean));
 // This exact TCGplayer listing is absent from the current group export.
 // The product-specific pricepoints route is used only for this known SKU.
 if(!feeds[2374]?.products.some(p=>p.productId===619563)){
  try{
   const r=await fetchImpl('https://mpapi.tcgplayer.com/v2/product/619563/pricepoints',{
    signal:AbortSignal.timeout(7000),headers:{Accept:'application/json'}});
   const rows=r.ok?await r.json():null;
   const foil=Array.isArray(rows)?rows.filter(x=>x.printingType==='Foil'):[];
   if(foil.length===1&&valid(foil[0].marketPrice)){
    feeds.swshRayPixel={amount:foil[0].marketPrice,updated:now};
   }
  }catch{}
 }
 return feeds;
}
// Keep the earlier public helper name for existing callers and test fixtures.
export const fetchThirtiethVariantPrices = fetchReviewedVariantPrices;
function applyReviewedVariantPrices(snapshot,previous,feed,now,{set,denominator,specs,via,direct=null,retainExactCm=false}){
 let priced=0,retained=0;
 for(const spec of specs){
  const {number,name,group,productId,printing,title,bucket}=spec;
  const id=spec.id||set+'-'+number, card=snapshot.cards[id];
  const matchesIdentity=c=>c?.setId===set&&String(c.number).split('/')[0].padStart(number.length,'0')===number&&clean(c.name)===clean(name)&&
   (spec.resolveExact||(c.identityStatus!=='conflict'&&c.noPriceReason!=='identity_conflict'));
  if(!matchesIdentity(card))continue;
  const rows=card.printingQuotes||[], key=identity(printing);
  const matches=rows.filter(r=>identity(r.printing)===key);
  if(matches.length>1)continue;
  const rowQuote=matches[0]?.quote;
  if(rowQuote && rowQuote.source!=='TCGplayer market' && (!spec.cm || rowQuote.productId!==spec.cm[0]))continue;
  const data=feed?.[group], old=previous?.cards?.[id];
  let quote=null,keep=false;
  if(spec.cm && fresh(direct?.updated,now)){
   const [cmId,expansionId,cmName,suffix='']=spec.cm, product=direct.catalogue?.get(cmId), guide=direct.guide?.get(cmId);
   if(product?.idProduct===cmId&&product.idExpansion===expansionId&&product.name===cmName&&guide?.idProduct===cmId){
    const read=field=>guide[field+suffix];
    const problem=trendProblem(read('trend'),read('avg7'),read('avg30'),read('low'));
    const field=!problem?'trend':usableWeekly(read('avg7'),read('avg30'),read('avg1'),read('low'))?'avg7':null;
    if(field)quote={amount:read(field),currency:'EUR',source:field==='trend'?'Cardmarket trend':'Cardmarket 7-day avg',
      updated:direct.updated,via:'Cardmarket daily extract',productId:cmId,fieldSuffix:suffix,field};
   }
  }
  if(!quote&&data&&fresh(data.updated,now)){
   const products=data.products.filter(p=>p.productId===productId&&p.groupId===group&&p.categoryId===3&&
    clean(p.name)===clean(title)&&p.extendedData?.filter(v=>v.name==='Number'&&v.value===(spec.printed || (denominator ? number+'/'+denominator : number))).length===1);
   const quotes=data.prices.filter(q=>q.productId===productId&&q.subTypeName===bucket);
   if(products.length===1&&quotes.length===1&&valid(quotes[0].marketPrice)&&
       !(spec.cautiousMarket&&valid(quotes[0].lowPrice)&&quotes[0].marketPrice*4<quotes[0].lowPrice))
    quote={amount:quotes[0].marketPrice,currency:'USD',source:'TCGplayer market',updated:data.updated,via,
      productId,finishBucket:bucket};
  }else if(!quote&&matchesIdentity(old)){
   const prior=(old.printingQuotes||[]).filter(r=>identity(r.printing)===key);
   const q=prior.length===1?prior[0].quote:null;
   if(q?.via===via&&q.source==='TCGplayer market'&&q.currency==='USD'&&q.productId===productId&&q.finishBucket===bucket&&
     valid(q.amount)&&fresh(q.updated,now)){quote=q;keep=true;}
  }
  if(!quote&&retainExactCm&&spec.cm&&!fresh(direct?.updated,now)&&matchesIdentity(old)){
   const prior=(old.printingQuotes||[]).filter(r=>identity(r.printing)===key);
   const q=prior.length===1?prior[0].quote:null;
   if(q?.via==='Cardmarket daily extract'&&q.currency==='EUR'&&q.productId===spec.cm[0]&&
     q.fieldSuffix===spec.cm[3]&&['Cardmarket trend','Cardmarket 7-day avg'].includes(q.source)&&
     valid(q.amount)&&fresh(q.updated,now)){quote=q;keep=true;}
  }
  if(!quote&&spec.productId===619563&&set==='swshp'&&number==='SWSH029'&&
    fresh(feed?.swshRayPixel?.updated,now)&&valid(feed.swshRayPixel.amount)){
   quote={amount:feed.swshRayPixel.amount,currency:'USD',source:'TCGplayer market',
    updated:feed.swshRayPixel.updated,via:'verified exact Sword & Shield promo via TCGplayer',
    productId:619563,finishBucket:'Holofoil'};
  }
  if(!quote)continue;
  const row={...matches[0],printing,quote,reason:null,retained:keep};
  snapshot.cards[id]={...card,printingQuotesVersion:Math.max(card.printingQuotesVersion||0,252),
    ...(spec.main?{quote,baseFinish:printing.type,identityStatus:'verified',noPriceReason:null,marketMatchReason:'exact_reviewed_promo',rejectCachedQuote:true}:{}),
    printingQuotes:matches.length?rows.map(r=>r===matches[0]?row:r):[...rows,row]};
  priced++;if(keep)retained++;
 }
 return {priced,retained};
}
export function applyThirtiethVariantPrices(snapshot,previous,feed,now){
 const {priced,retained}=applyReviewedVariantPrices(snapshot,previous,feed,now,{
   set:'30th',denominator:'128',specs:printings,via:'verified 30th Celebration variant via TCGCSV'});
 return {thirtiethVariantPrices:priced,thirtiethVariantPricesRetained:retained};
}
export function applyDeltaReignVariantPrices(snapshot,previous,feed,now){
 const {priced,retained}=applyReviewedVariantPrices(snapshot,previous,feed,now,{
   set:'me06',denominator:'103',specs:deltaReignPrintings,via:'verified Delta Reign variant via TCGCSV'});
 return {deltaReignVariantPrices:priced,deltaReignVariantPricesRetained:retained};
}

export function applyAuditedPrizePackPrices(snapshot,previous,feed,direct,now){
 const totals={auditedPrizePackPrices:0,auditedPrizePackPricesRetained:0};
 const bySet=Map.groupBy ? Map.groupBy(prizePackReviewedRows,r=>r.set)
   : new Map([...new Set(prizePackReviewedRows.map(r=>r.set))].map(set=>[set,prizePackReviewedRows.filter(r=>r.set===set)]));
 for(const [set,specs] of bySet){
   const {priced,retained}=applyReviewedVariantPrices(snapshot,previous,feed,now,{
     set,specs,via:'verified Prize Pack variant via TCGCSV',direct});
   totals.auditedPrizePackPrices+=priced;
   totals.auditedPrizePackPricesRetained+=retained;
 }
 return totals;
}

export function applyPrizePackAndBattleAcademyPrices(snapshot,previous,feed,direct,now){
 const counts=[applyReviewedVariantPrices(snapshot,previous,feed,now,{
   set:'me03',denominator:'088',specs:perfectOrderStamps,via:'verified Prize Pack Nine variant via TCGCSV',direct}),
   applyReviewedVariantPrices(snapshot,previous,feed,now,{
   set:'smp',specs:raichuDeckStamps,via:'verified Battle Academy printing via TCGCSV',direct}),
   applyReviewedVariantPrices(snapshot,previous,feed,now,{
   set:'swsh4',specs:pikachuDeckStamps,via:'verified Battle Academy 2022 printing via TCGCSV',direct})];
 return {reviewedStampVariantPrices:counts.reduce((a,b)=>a+b.priced,0),
    reviewedStampVariantPricesRetained:counts.reduce((a,b)=>a+b.retained,0)};
}

// Late catalogue review runs after set-specific repairs. The only new
// records are uniquely reviewed Yellow A source cards omitted from the
// provider catalogue; validate live market identity before adding.
export function applyCatalogueGapPrices(snapshot,previous,feed,direct,now) {
 const totals={catalogueGapPrices:0,catalogueGapPricesRetained:0,catalogueManualBases:0,catalogueSeasonalAliases:0};
 const options={via:'verified catalogue-gap printing via TCGCSV',direct,retainExactCm:true};
 for(const spec of reviewedGapPriceRows){
  let target=snapshot;
  const id=spec.id;
  if(spec.virtual){
   const existing=Object.keys(snapshot.cards).find(k=>k.toLowerCase()===id.toLowerCase());
   if(existing && existing!==id)continue;
   if(snapshot.cards[id]?.quote&&!snapshot.cards[id].catalogueGapManual)continue;
   if(!snapshot.sets?.[spec.set])continue;
   const record={name:spec.name,setId:spec.set,number:spec.number,baseFinish:spec.printing.type,
     quote:null,checkedAt:now,lastAttemptAt:now,printingQuotes:[],printingQuotesVersion:252,
     ownershipAliases:[id],catalogueGapManual:true,rejectCachedQuote:true,pricingModelVersion:snapshot.pricingModelVersion||324};
   target={...snapshot,cards:{[id]:record}};
  }
  const result=applyReviewedVariantPrices(target,previous,feed,now,{...options,set:spec.set,specs:[spec]});
  if(spec.virtual && result.priced){
   snapshot.cards[id]={...target.cards[id],rejectCachedQuote:false};
   totals.catalogueManualBases++;
  }
  if(!spec.virtual)totals.catalogueGapPrices+=result.priced;
  totals.catalogueGapPricesRetained+=result.retained;
 }
 // The original expansion also exposes these five already-audited
 // Trick or Trade printings. Their separate seasonal sets use the exact
 // same physical numbered stamped card; copy only its established quote.
 totals.catalogueSeasonalAliases=applyCatalogueSeasonalAliases(snapshot,now);
 // The provider incorrectly exposes plain reverses for these two Full Art
 // TG cards. The regular-number BRS 129/141 cards are separate printings.
 // Remove only the phantom rows from the published market snapshot.
 totals.trainerGalleryPhantomReverseRows=0;
 for(const [id,name,number] of [["swsh9tg-TG24","Acerola's Premonition","TG24"],["swsh9tg-TG26","Gloria","TG26"]]){
  const r=snapshot.cards[id];
  if(r?.setId!=='swsh9tg'||r.number!==number||String(r.name).replace(/’/g,"'")!==name)continue;
  const rows=r.printingQuotes||[];
  const kept=rows.filter(({printing:p})=>!(p?.type==='reverse'&&!p.foil&&!p.subtype&&!p.stamp?.length&&(!p.size||p.size==='standard')));
  if(kept.length!==rows.length){snapshot.cards[id]={...r,printingQuotes:kept};totals.trainerGalleryPhantomReverseRows+=rows.length-kept.length;}
 }
 // TEF 144: only the exact London EUIC 2025 printings qualify alongside
 // the base/reverse, UK League and Prize Pack variants. Keep all valid quotes.
 const poffin=snapshot.cards['sv05-144'];
 if(poffin?.setId==='sv05'&&poffin.number==='144'&&poffin.name==='Buddy-Buddy Poffin'){
  const foreign=new Set(['gym-challenge','master-ball-league','international-championship-europe','international-championship-latin-america','international-championship-north-america']);
  const rows=(poffin.printingQuotes||[]).filter(r=>!r.printing?.stamp?.some(t=>foreign.has(t)));
  for(const [type,stamp] of [['reverse','euic-2025-competitor'],['normal','euic-2025-top-eight'],['normal','euic-2025-champion']]){
   const printing={type,foil:'',subtype:'',size:'standard',stamp:[stamp]};
   if(!rows.some(r=>identity(r.printing)===identity(printing)))rows.push({printing,quote:null,reason:'verified_printing_quote_unavailable'});
  }
  snapshot.cards['sv05-144']={...poffin,printingQuotes:rows};
 }
 return totals;
}
const seasonalGapAliases=[
 ['sv02-097','sv02','097','Mimikyu','tot23-515672','tot23','holo','',731941,515672],
 ['sv03-130','sv03','130','Umbreon','tot24-568704','tot24','normal','',785587,568704],
 ['sv03-131','sv03','131','Houndour','tot24-568705','tot24','normal','',785589,568705],
 ['sv03-133','sv03','133','Houndoom','tot24-568748','tot24','normal','',785591,568748],
 ['sv03-136','sv03','136','Darkrai','tot24-568826','tot24','holo','cosmos',null,568826]
];
export function applyCatalogueSeasonalAliases(snapshot,now){
 let count=0;
 for(const [id,set,number,name,sourceId,sourceSet,type,foil,cmId,tcgId] of seasonalGapAliases){
  const card=snapshot.cards[id],source=snapshot.cards[sourceId];
  if(card?.setId!==set||source?.setId!==sourceSet||clean(card.name)!==clean(name)||
     clean(source.name)!==clean(name)||String(card.number).padStart(3,'0')!==number||
     String(source.number).padStart(3,'0')!==number)continue;
  const printing={type,foil:'',subtype:'',size:'standard',stamp:['trick-or-trade']};
  const exact={...printing,foil};
  const sourceRows=(source.printingQuotes||[]).filter(r=>identity(r.printing)===identity(exact));
  const q=sourceRows.length===1?sourceRows[0].quote:null;
  if(!valid(q?.amount)||!fresh(q.updated,now)||
    !(cmId&&q.productId===cmId&&q.currency==='EUR'&&q.via==='Cardmarket daily extract'||
      q.productId===tcgId&&q.currency==='USD'&&q.source==='TCGplayer market'))continue;
  const rows=card.printingQuotes||[], matches=rows.filter(r=>identity(r.printing)===identity(printing));
  if(matches.length>1||matches[0]?.quote)continue;
  const row={printing,quote:{...q},reason:null};
  snapshot.cards[id]={...card,printingQuotesVersion:Math.max(card.printingQuotesVersion||0,252),
   printingQuotes:matches.length?rows.map(r=>r===matches[0]?row:r):[...rows,row]};
  count++;
 }
 return count;
}
