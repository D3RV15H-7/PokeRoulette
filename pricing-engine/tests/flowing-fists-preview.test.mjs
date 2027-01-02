import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync,existsSync} from 'node:fs';
const html=readFileSync('index.html','utf8');
const start=html.indexOf('const FLOWING_FISTS_PREVIEW_SPECS'),end=html.indexOf('// Display-only upcoming MEP slots.',start);
assert(start>=0&&end>start);
const ctx=vm.createContext({isBwPromoArtworkReference:()=>false,isFrenchOnlyDpPromo:()=>false,AUDITED_ARTWORK_SET_ALIASES:{},isRetiredWStampSet:()=>false,isRedundant30thClassicCollectionSet:()=>false,isRemovedMcDonalds2013Set:()=>false,isDigitalOnlySet:()=>false,isExcludedDeckProductSet:()=>false,isDigitalOnlyCard:()=>false,isJumboOnlyCard:()=>false});
const fn=name=>{const i=html.indexOf('function '+name+'(');assert(i>=0);return html.slice(i,html.indexOf('\n}',i)+2);};
vm.runInContext(html.slice(start,end),ctx);
vm.runInContext(html.match(/const PRINTED_ENGLISH_SET_CODES = [^\n]+;/)[0],ctx);
for(const name of ['isUnreleasedEnglishPromo','getSetCardVariantKey','getOwnedSetCardVariants','getAvailableSetCardVariants','isCardCollected','isSetCardCollected','isExcludedCollectorSet','isExcludedCollectorCard','getCardArtworkSources','unifiedLetterSetCode','printedEnglishSetSymbolSource'])vm.runInContext(fn(name),ctx);
const base=[{id:'me06',name:'Delta Reign',total:141}];
const prior=Date.parse('2027-01-02T00:00:00Z'),release=Date.parse('2027-02-06T00:00:00Z');
const dataPath='assets/set-symbols/flowing-fists-preview-sources.json';
const actual=JSON.parse(readFileSync(existsSync('../'+dataPath)?'../'+dataPath:dataPath,'utf8'));
test('preview only has verified English FLO EN numbered cards and exact fronts',()=>{
 const sets=ctx.withFlowingFistsPreviewSet(base,prior),preview=sets.find(s=>s._flowingFistsPreview);
 assert.equal(sets.length,2);assert.equal(preview.name,'Flowing Fists');assert.equal(preview.total,0);assert.equal(preview.previewCount,19);assert.equal(preview.releaseDate,'2027/02/06');
 const cards=ctx.getFlowingFistsPreviewCards(preview);assert.equal(cards.length,19);assert.equal(new Set(cards.map(c=>c.number)).size,19);
 assert.deepEqual(Array.from(cards,c=>c.printedNumber),actual.cards.map(c=>c.number));
 for(const c of cards){const row=actual.cards.find(r=>r.number===c.printedNumber);
  assert.equal(c.name,row.name);assert.equal(c.language,'en');assert.equal(c.rarity,row.rarity);
  assert.equal(c.smallImg,row.verifiedEnglishFront);assert.equal(c.largeImg,c.smallImg);assert(!c.priceGBP);assert(c.artist);
  assert.match(c.smallImg,/^https:\/\/(?:billsarchive.com|bills-archive\.nyc3\.cdn\.digitaloceanspaces\.com)\/assets\/flowing-fists\/cards\/small\//);
  assert(!/unannounced|not available|placeholder/i.test(c.name));
 }
 assert.equal(ctx.unifiedLetterSetCode(preview),'FLO');assert.equal(ctx.printedEnglishSetSymbolSource('FLO'),preview.symbol);
});
test('each upcoming card is excluded from every ownership and pricing path',()=>{
 const set=ctx.withFlowingFistsPreviewSet(base,prior).at(-1);
 for(const c of ctx.getFlowingFistsPreviewCards(set)){
  assert.equal(ctx.isUnreleasedEnglishPromo(c),true);assert.equal(ctx.isExcludedCollectorCard(c),true);
  assert.equal(ctx.getSetCardVariantKey(c,'standard'),'');assert.equal(ctx.getOwnedSetCardVariants(c).length,0);
  assert.equal(ctx.getAvailableSetCardVariants(c).length,0);assert.equal(ctx.isCardCollected(c),false);assert.equal(ctx.isSetCardCollected(c),false);
  assert.equal(ctx.getCardArtworkSources(c).large[0],c.largeImg);
 }
 assert.match(html,/if\(card\?\._flowingFistsPreview===true\|\|card\?\._mepUpcomingPreview===true\)return;/);
 assert.match(html,/if\(card\?\._flowingFistsPreview\)return false;\s*if\(applyPriceIdentityPolicy/);
});
test('released provider set replaces preview only on release with full catalogue metadata, never duplicates',()=>{
 const actualSet={id:'me07',name:'Flowing Fists',total:115,printedTotal:80};
 const partial={...actualSet,total:19};
 for(const time of [prior,release-1]) {
  assert.equal(ctx.withFlowingFistsPreviewSet([...base,actualSet],time).at(-1)._flowingFistsPreview,true);
 }
 assert.equal(ctx.withFlowingFistsPreviewSet([...base,partial],release).at(-1)._flowingFistsPreview,true);
 const after=ctx.withFlowingFistsPreviewSet([...base,actualSet,ctx.withFlowingFistsPreviewSet(base,prior).at(-1)],release);
 assert.equal(after.length,2);assert.equal(after.at(-1).total,115);assert(!after.at(-1)._flowingFistsPreview);
 const alias={...actualSet,id:'me7'};assert.equal(ctx.withFlowingFistsPreviewSet([...base,alias],release).at(-1).id,'me7');
});
test('preview is display-only and never contaminates physical sets/cache or set totals',()=>{
 assert.match(html,/const sets = withFlowingFistsPreviewSet\(await fetchPhysicalTcgSets\(forceRefresh\)\);/);
 assert.match(html,/const cards = preview \? getFlowingFistsPreviewCards\(set\) : await fetchCardsForSet\(set.id\);/);
 assert.match(html,/if\(!preview\)\{\s*setOverviewDetailCards.set/);
 assert.match(html,/set\._flowingFistsPreview\?\{total:0,collected:0,completionLevel:0\}/);
 assert.match(html,/if\(item\._progressSet\?\._flowingFistsPreview\)\{/);
 assert.match(html,/revealed cards/);
});
test('FLO letter mark uses the same printed PNG format as other Mega Evolution symbols',()=>{
 const preview=ctx.withFlowingFistsPreviewSet(base,prior).at(-1);
 assert.equal(preview.symbol,'assets/set-symbols/printed-flo-en.png');
 const file=readFileSync(existsSync('../'+preview.symbol)?'../'+preview.symbol:preview.symbol);
 assert.equal(file.toString('hex',0,8),'89504e470d0a1a0a');
 assert.equal(file.readUInt32BE(16),220);assert.equal(file.readUInt32BE(20),128);
 assert.equal(actual.symbolAsset,preview.symbol);
});
test('the card name and flipped action use one fixed shared footprint independent of text length',()=>{
 assert.match(html,/\.zoom-centre-controls\{[^}]*grid-template-columns:minmax\(0,1fr\);grid-template-rows:minmax\(0,1fr\);width:100%;height:36px;/);
 assert.match(html,/\.zoom-centre-controls>#zoomOpenSetBtn,\.zoom-centre-controls>#zoomPokemonTooltip\{grid-area:1\/1;min-width:0;max-width:100%;width:100%;align-self:stretch;justify-self:stretch;/);
 assert.match(html,/\.zoom-centre-controls>#zoomOpenSetBtn\{min-height:0;height:100%;/);
 assert.match(html,/#zoomViewAllCardsBtn\{width:100%;height:100%;min-height:0;/);
});
