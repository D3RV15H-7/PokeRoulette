import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(name){const start=html.indexOf('function '+name+'(');assert.ok(start>=0,name);return html.slice(start,html.indexOf('\n}',start)+2);}
function fixture(){
 const sets=[{id:'old',name:'Old',releaseDate:'2012/01/01'},{id:'mid',name:'Middle',releaseDate:'2021/03/01'},{id:'new',name:'MEP Black Star Promos',releaseDate:'2025/01/01'},{id:'unknown',name:'Undated'}];
 const c={resolvePublishedCardRarity:card=>card.published?{rarity:card.published}:null,isCardCollected:card=>!!card.owned,getBundledTcgCatalogue:()=>sets,tcgSetsCache:null,findSetForPreviewCard:card=>sets.find(s=>s.id===card.setId),tcgCardListStatus:new WeakMap(),smartUniqueResults:rows=>[...rows],smartCardSetName:e=>e.set.name,smartCompareCardNumbers:(a,b)=>Number(a.card.number)-Number(b.card.number),extractCardPriceGBP:()=>null};
 vm.createContext(c);
 const i=html.indexOf('const RARITY_TIERS =');vm.runInContext(html.slice(i,html.indexOf('let dir =',i)),c);
 for(const fn of ['getPokemonCardArtPriority','getPokemonCardArtHint','cardRaritySortKey','compareCardRaritySortKeys','sortCardsList','smartSetRelease','sortDexCardResults','sortIllustratorBrowserRows','smartSortEntries'])vm.runInContext(extract(fn),c);
 const build=(id,rarity,set,price,owned=false)=>({id,name:id,number:'1',setId:set.id,setName:set.name,set,priceGBP:price,published:rarity,owned});
 const cards=[build('ordinary','Common',sets[0],50,true),build('rainbow','Secret Rare',sets[1],10),build('ex-full-art','Ultra Rare',sets[0],166),build('promo','Promo',sets[2],21),build('ir','Illustration Rare',sets[2],3),build('unknown','None',sets[3],0)];
 const entries=cards.map(card=>({card,set:card.set,row:{id:card.id,number:card.number}}));
 return {c,cards,entries};
}
test('Dex results always lead with owned cards; other card-result views retain the shared full-art order',()=>{
 const {c,cards,entries}=fixture();const expected=['ir','rainbow','ex-full-art','promo','ordinary','unknown'];
 const ids=list=>Array.from(list,card=>card.id);
 const dex=c.sortDexCardResults(cards,'rarity');assert.deepEqual(ids(dex),['ordinary',...expected.filter(id=>id!=='ordinary')]);
 assert.deepEqual(ids(c.sortIllustratorBrowserRows(entries,'rarity').map(e=>e.card)),expected);
 assert.deepEqual(ids(c.smartSortEntries(entries,'rarity',-1).map(e=>e.card)),expected);
 assert.deepEqual(ids(c.smartSortEntries(entries,'rarity',1).map(e=>e.card)),[...expected].reverse());
 assert.equal(c.sortDexCardResults(cards,'rarity')[0].id,'ordinary');
 assert.equal(cards[0].id,'ordinary');
});
test('Dex results date modes leave undated cards last, preserve status and source order',()=>{
 const {c,cards}=fixture();const status={partial:true};c.tcgCardListStatus.set(cards,status);
 for(const mode of ['oldest','newest']){
  const sorted=c.sortDexCardResults(cards,mode);
  assert.equal(sorted.at(-1).id,'unknown');assert.equal(c.tcgCardListStatus.get(sorted),status);
  assert.equal(sorted[0].id,'ordinary');
  assert.equal(sorted[1].setId,mode==='oldest'?'old':'new');
 }
 assert.equal(cards[0].id,'ordinary');
});

test('three Dex choices, with ownership ranked first even for an undated alternate-only card',()=>{
 const {c,cards}=fixture();cards.find(card=>card.id==='unknown').owned=true;
 for(const mode of ['rarity','newest','oldest']){const sorted=c.sortDexCardResults(cards,mode);assert.deepEqual(Array.from(sorted.slice(0,2),v=>v.id),['ordinary','unknown']);assert.ok(sorted.slice(2).every(v=>!v.owned));}
 const select=html.match(/<select id="dexCardSortOrder"[\s\S]*?<\/select>/)[0];assert.deepEqual([...select.matchAll(/<option value="([^"]+)">([^<]+)<\/option>/g)].map(m=>[m[1],m[2]]),[['rarity','Rarity/Full Art'],['newest','Newest'],['oldest','Oldest']]);
 assert.match(html,/let dexCardSortMode='rarity'/);
});

test('owned ranking refreshes the mounted Dex grid without disturbing an open zoom sequence',()=>{
 const {c,cards}=fixture();const grid={scrollTop:50,querySelectorAll:()=>[]},modal={style:{display:'flex'}},zoom={style:{display:'none'}};let rendered=0;
 Object.assign(c,{activeDexModalPoke:{id:163},currentCardsList:c.sortDexCardResults(cards,'newest'),dexCardSortMode:'newest',document:{getElementById:id=>({dexCardsModal:modal,dexCardsGrid:grid,tcgZoomModal:zoom})[id]},renderDexCardsGrid:()=>rendered++,updateDexCardsBackTop:()=>{}});
 vm.runInContext(extract('refreshDexCardResultsOrder'),c);
 const last=c.currentCardsList.at(-1);last.owned=true;zoom.style.display='flex';c.refreshDexCardResultsOrder(last.id);assert.equal(rendered,0);
 zoom.style.display='none';c.refreshDexCardResultsOrder(last.id);assert.equal(rendered,1);assert.ok(c.currentCardsList.slice(0,2).every(v=>v.owned));assert.equal(grid.scrollTop,50);
});
