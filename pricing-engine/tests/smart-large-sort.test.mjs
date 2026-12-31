import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(name){const i=html.indexOf('function '+name+'(');assert.ok(i>=0,name);const start=html.slice(i-6,i)==='async '?i-6:i;return html.slice(start,html.indexOf('\n}',i)+2);}
function fixture(n=13012){
 const base={key:'standard',label:'Standard'},reverse={key:'reverseHolo',label:'Reverse'};
 const entries=Array.from({length:n},(_,i)=>({card:{id:'id-'+i,name:'Card '+i,number:String(i+1),value:i===0?null:(i+1)/100},set:{name:'Set '+i%182,id:'s'+i%182},variantKey:'reverseHolo',variantOptions:[base,reverse]}));
 let priceCalls=0,variantCalls=0,yields=0;
 const c={setTimeout,smartUniqueResults:e=>[...e],smartCardSetName:e=>e.set.name,smartCompareCardNumbers:(a,b)=>Number(a.card.number)-Number(b.card.number),
  smartSetRelease:()=>'',extractCardPriceGBP:()=>null,cardRaritySortKey:e=>e.value,compareCardRaritySortKeys:(a,b)=>a-b,
  getAvailableSetCardVariants:()=>{variantCalls++;return [base,reverse]},zoomDisplayedPrintingPrice:(card,key,count)=>{priceCalls++;assert.equal(key,'reverseHolo');assert.equal(count,2);return card.value===null?'N/A':'£'+card.value.toFixed(2);}};
 vm.createContext(c);for(const f of ['smartSearchEntryPrice','smartFillSortRanks','smartSortEntries'])vm.runInContext(extract(f),c);
 return {c,entries,counts:()=>({priceCalls,variantCalls,yields}),yieldToUi:async()=>{yields++;}};
}
test('13,012 exact printing prices are resolved once, and reverse sorting reuses them',async()=>{
 const {c,entries,counts,yieldToUi}=fixture();const ranks=new WeakMap();
 assert.equal(await c.smartFillSortRanks(entries,'price',ranks,()=>true,yieldToUi),true);
 const before=counts();assert.equal(before.priceCalls,13012);assert.equal(before.variantCalls,0);assert.ok(before.yields>100);
 const high=c.smartSortEntries(entries,'price',-1,ranks),low=c.smartSortEntries(entries,'price',1,ranks);
 assert.equal(high[0].card.id,'id-13011');assert.equal(low[0].card.id,'id-1');
 assert.equal(high.at(-1).card.id,'id-0');assert.equal(low.at(-1).card.id,'id-0');
 assert.equal(high.length,13012);assert.equal(low.length,13012);assert.deepEqual(counts(),before);
 assert.equal(entries[0].card.id,'id-0');
});
test('a changed sort or closed search cancels pending rank work, without restarting completed quotes',async()=>{
 const {c,entries,counts}=fixture(500);const ranks=new WeakMap();let valid=true,yields=0;
 const work=c.smartFillSortRanks(entries,'price',ranks,()=>valid,async()=>{if(++yields===3)valid=false;});
 assert.equal(await work,false);assert.ok(counts().priceCalls<500&&counts().priceCalls>0);
 assert.equal(await c.smartFillSortRanks(entries,'price',ranks,()=>true,async()=>{}),true);
 assert.equal(counts().priceCalls,500);
});
test('selecting price before loading completes queues the chosen sort, then applies it to all matches',async()=>{
 const {c,entries,counts}=fixture(130);const count={textContent:''};
 const list={scrollTop:0,replaceChildren(){},append(){},querySelectorAll(){return[];}};
 const button=()=>({dataset:{},append(){},setAttribute(){}});
 Object.assign(c,{smartSearchMatches:entries,smartSearchOrdered:[],smartSearchRendered:[],smartSearchCardNodes:new Map(),smartSearchMode:'price',smartSearchDirection:-1,
  smartSearchLoading:true,smartSearchSortTicket:0,smartSearchSession:1,smartSearchQueuedSortReset:false,smartSearchReturn:false,smartSearchLimit:0,
  smartSearchPriceRanks:new WeakMap(),smartSearchRarityRanks:new WeakMap(),smartCaptureResultsPosition:()=>null,smartApplyResultsPosition(){},smartResultIdentity:c=>c.id,
  document:{getElementById:id=>id==='smartSearchResults'?list:count,createDocumentFragment:()=>({append(){}}),createElement:button}});
 vm.runInContext(extract('smartSearchRender'),c);c.smartSearchRender(true);
 assert.equal(c.smartSearchMode,'price');assert.match(count.textContent,/Sort queued/);assert.equal(counts().priceCalls,0);
 c.smartSearchLoading=false;c.smartSearchRender();assert.match(count.textContent,/Sorting/);
 await new Promise(resolve=>setTimeout(resolve,120));
 assert.equal(c.smartSearchOrdered[0].card.id,'id-129');assert.equal(c.smartSearchOrdered.length,130);assert.equal(counts().priceCalls,130);assert.doesNotMatch(count.textContent,/Sorting|queued/);
});
test('render scheduling is session-scoped and old images are released',()=>{
 assert.match(extract('smartScheduleRender'),/session!==smartSearchSession/);
 const render=extract('smartSearchRender');assert.match(render,/if\(!shownKeys\.has\(key\)\)/);assert.match(render,/smartSearchCardNodes\.delete\(key\)/);
 assert.match(render,/session===smartSearchSession&&smartSearchCardNodes\.get\(key\)===row/);
 assert.match(extract('smartSearchClose'),/\+\+smartSearchSortTicket/);
});
