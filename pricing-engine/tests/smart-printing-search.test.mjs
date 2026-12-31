import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(name){const i=html.indexOf('function '+name+'(');assert.ok(i>=0);return html.slice(i,html.indexOf('\n}',i)+2);}
const c={verifiedCatalogueSetIdentity:id=>id==='me5'?'me05':id,smartRarityMatchKeys:q=>q==='rare'?new Set(['rare']):null,
 smartCardCategoryQuery:q=>q==='supporter'?q:null,smartType:q=>q==='fire'?q:null,smartWheelType:()=>null,
 smartSearchCardMatches:(card,q)=>card.name.toLowerCase().includes(q)||card.rarity===q||card.category===q||card.type===q,
 isUnreleasedEnglishPromo:card=>!!card.unreleased,getAvailableSetCardVariants:card=>card.options||[],
 getSetVariantDisplayLabel:(_card,option)=>option.label,getSetVariantCategory:(_card,_key,label)=>label.includes('Stamp')?'alternative':'base'};
vm.createContext(c);
vm.runInContext(html.match(/const SMART_SEARCH_TERMS = [^\n]+/)[0],c);
vm.runInContext(html.match(/const SMART_VARIANT_SUGGESTIONS=[^\n]+/)[0],c);
for(const f of ['smartCanonicalText','smartCardNumber','smartResultIdentity','smartUniqueResults','smartCardNameKey','smartCanSearchCardName','smartCardNameMatches','smartVariantText','smartExplicitVariantQuery','smartVariantLabelMatches','smartVariantCandidates','smartMatchingVariants','smartSearchEntriesForCard'])vm.runInContext(extract(f),c);
const card={id:'me05-059',number:'059',name:'Chi-Yu',setId:'me05',rarity:'rare',type:'fire',options:[
 {key:'standard',label:'Holo',primary:true},{key:'reverseHolo',label:'Reverse Holo'},
 {key:'stamp-a',label:'Reverse Holo · Stamp (30th Anniversary)'},{key:'stamp-b',label:'Holo · Stamp (30th Anniversary)'},
 {key:'other',label:'Stamp (30th Anniversary)'}]};
const set={id:'me05',name:'Pitch Black'};
const search=(q,only=false,variantOnly=false,x=card)=>Array.from(c.smartSearchEntriesForCard(x,set,q,only,variantOnly),r=>r.variantKey||'card');
test('exact anniversary label yields only matching physical printings, excluding base/reverse and generic other',()=>{
 assert.deepEqual(search('30th anniversary'),['stamp-a','stamp-b']);
 assert.deepEqual(search('30TH ANNIVERSARY'.toLowerCase()),['stamp-a','stamp-b']);
 assert.deepEqual(search('reverse stamp 30th anniversary'),['stamp-a']);
 assert.deepEqual(search('reverse 30th ann'),['stamp-a']);
 assert.deepEqual(search('anniversary'),['stamp-a','stamp-b']);
 assert.deepEqual(search('30th anniversary',false,false,{...card,unreleased:true}),[]);
 assert.deepEqual(search('30th anniversary',false,false,{...card,options:[{key:'standard',label:'Holo'}]}),[]);
});
test('printing result identities deduplicate provider aliases but do not collapse separate variants',()=>{
 const a={card,set,variantKey:'stamp-a'},b={card:set&&{...card,setId:'me5',number:'59'},set:{id:'me5'},variantKey:'stamp-a'},d={...a,variantKey:'stamp-b'};
 assert.equal(c.smartUniqueResults([a,b,d]).length,2);
 assert.notEqual(c.smartResultIdentity(card,set,'stamp-a'),c.smartResultIdentity(card,set,'stamp-b'));
});
test('existing card and rarity/type searches are not split into variant rows',()=>{
 assert.deepEqual(search('rare'),['card']);
 assert.deepEqual(search('fire'),['card']);
 assert.deepEqual(search('chi-yu',true),['card']);
 assert.deepEqual(search('chi-yu'),['card']);
 assert.deepEqual(search('holo',false,false,{...card,options:[{key:'non',label:'Non Holo'},{key:'holo',label:'Holo'}]}),['holo']);
 assert.deepEqual(search('unknown custom foil',false,true,{...card,options:[{key:'x',label:'Unknown Custom Foil'}]}),['x']);
});
test('preview uses matching key, prices use exact printing, and no source cards are rewritten',()=>{
 assert.match(html,/smartSearchPreviewState\?\.entries\[currentZoomIndex\]\?\.variantKey/);
 assert.match(extract('smartSearchEntryPrice'),/zoomDisplayedPrintingPrice\(card,e\.variantKey,count\|\|getAvailableSetCardVariants\(card\)\.length\)/);
 assert.match(html,/thumbnailFor\(card,entry\.variantOption,entry\.variantOptions\)/);
 assert.match(html,/note\.textContent='Version artwork not available'/);
});
test('live preview matches exact variant labels on partial multiword queries and distinguishes zero matches',()=>{
 c.mainSmartPreview={groups:new Map([['me05',[{card,set,variants:c.smartVariantCandidates(card)}]]])};
 vm.runInContext(extract('mainSmartPreviewMatches'),c);
 assert.deepEqual(Array.from(c.mainSmartPreviewMatches('reverse 30th ann'),e=>e.variantKey),['stamp-a']);
 assert.deepEqual(Array.from(c.mainSmartPreviewMatches('30th anniversary'),e=>e.variantKey),['stamp-a','stamp-b']);
 assert.equal(c.mainSmartPreviewMatches('nonexistent xyz').length,0);
 assert.equal(c.mainSmartPreviewMatches('rare').length,1);
 assert.match(extract('handleSearch'),/queueMainSmartPreview\(query,l\)/);
 assert.match(extract('buildMainSmartPreview'),/smartSearchIndex\.get\(set\.id\)/);
 assert.match(extract('paintMainSmartPreview'),/No matching cards or versions/);
});
test('live preview has a full-height scrolling result list and aligned thumbnail/detail columns',()=>{
 const row=extract('createMainSmartPreviewRow'),paint=extract('paintMainSmartPreview');
 assert.match(html,/body\.main-search-focused #sList\{flex:1 1 0!important;max-height:none!important;min-height:0!important/);
 assert.match(html,/\.smart-live-preview-result\{display:grid;grid-template-columns:38px minmax\(0,1fr\)/);
 assert.match(html,/\.smart-live-preview-details\{display:grid;grid-template-columns:minmax\(0,1fr\) 4em/);
 assert.match(row,/getCardArtworkSources\(card\)/);
 assert.match(row,/thumbnailFor\(card,entry\.variantOption,entry\.variantOptions\)/);
 assert.match(row,/note\.textContent='Base artwork'/);
 assert.match(row,/img\.loading='lazy'/);
 assert.match(paint,/entries\.slice\(0,node\._limit\)/);
 assert.match(paint,/node\._limit\+=60/);
 assert.match(paint,/node\._rowCache\.get\(key\)/);
 assert.match(paint,/outer\.scrollTop=oldScroll/);
 assert.doesNotMatch(paint,/entries\.slice\(0,4\)/);
});
