// Run against the app's generated rarity data. Optionally pass a pricing
// catalogue audit snapshot to include numbered app IDs absent from the feed.
// The full rarity feed also includes products that aren't in the UK viewer.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const [cataloguePath]=process.argv.slice(2);
const index=JSON.parse(readFileSync('data/card-rarities-v1.json','utf8'));
const html=readFileSync('index.html','utf8');
const start=html.indexOf('let publishedRarityIndex=null;');
const end=html.indexOf('function createZoomRarityGuideSymbol(',start);
if(start<0||end<0)throw Error('Viewer rarity resolver not found');
const context=vm.createContext({index});
vm.runInContext(html.slice(start,end)+'\npublishedRarityIndex=index;',context);
const audit=(cards)=>{
  const totals={checked:0,exactScan:0,catalogueRule:0,promoEmblem:0,classicCollection:0,reviewedCollection:0,noVerifiedSymbol:0,noRarityMatch:0};
  const gaps=[];
  for(const [card,setId] of cards){
    totals.checked++;
    const resolved=context.resolvePublishedCardRarity(card);
    const row=context.resolveZoomRarityGuideRow(card);
    if(!row){totals.noRarityMatch++;gaps.push({id:card.id,setId,name:card.name,number:card.number,reason:resolved?'no rarity listed':'no exact rarity record'});}
    else if(row[2]==='neutral'){totals.noVerifiedSymbol++;gaps.push({id:card.id,setId,name:card.name,number:card.number,rarity:resolved.rarity,reason:'printed mark not verified'});}
    else if(row[3]?.startsWith('reviewed-collection:'))totals.reviewedCollection++;
    else if(row[2]==='promo')totals.promoEmblem++;
    else if(row[2]==='classic-collection')totals.classicCollection++;
    else totals[resolved?.printedSymbol?'exactScan':'catalogueRule']++;
  }
  return {totals,gaps};
};
const feed=audit(Object.entries(index.cards).map(([id,r])=>[{id,name:r.name,number:r.number},r.setId]));
const snapshot=cataloguePath?JSON.parse(readFileSync(cataloguePath,'utf8')):null;
const app=snapshot?audit([...new Map(snapshot.sets.flatMap(s=>s.rows.map(r=>[r.id,[r,s.id]]))).values()]):null;
console.log(JSON.stringify({feed,app},null,2));
