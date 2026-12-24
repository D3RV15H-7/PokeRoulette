import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

async function setup() {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const variants = [
    {key:'alt2', label:'Stamped Holo'},
    {key:'stampedReverse', label:'Stamped Reverse'},
    {key:'reverseHolo', label:'Reverse Holo'},
    {key:'standard', label:'Holo'},
    {key:'alt1', label:'Non Holo'}
  ];
  const ctx = vm.createContext({
    getOwnedSetCardVariants: card => card.owned,
    getAvailableSetCardVariants: card => card.options || variants,
    getCardDisplayTitle: () => 'Example',
    decodeNamedVariantKey: () => null, isRegularExpansionReverse: () => false,
    openSetCardVariantSelector: null
  });
  vm.runInContext(html.slice(html.indexOf('const BW_RELEASED_PROMO_TOTAL'),html.indexOf('function getSetCardVariantKey(')),ctx);
  vm.runInContext(html.slice(html.indexOf('function getSetVariantCategory('),
    html.indexOf('function dexCollectionDotMarkup(')), ctx);
  const attributes = new Map();
  const button = {setAttribute:(name,value)=>attributes.set(name,value), removeAttribute:name=>attributes.delete(name)};
  return {ctx, button, attributes};
}
const getDots = button => [...button.innerHTML.matchAll(/class="tcg-collection-dot( checked)?" data-variant-kind="([^"]+)"/g)]
  .map(([,checked,kind])=>[kind, Boolean(checked)]);

test('available Set versions show one dot per colour, filled if any printing in that group is owned', async () => {
  const {ctx,button,attributes} = await setup();
  const cases = [
    [[], false, false, false],
    [['alt2','reverseHolo','standard'], true, true, true],
    [['alt1','alt2'], false, false, true],
    [['stampedReverse'], false, false, true],
    [['reverseHolo','stampedReverse'], false, true, true],
    [['standard','stale'], true, false, false]
  ];
  for (const [owned,base,reverse,alternative] of cases) {
    ctx.paintSetCollectionDots(button,{owned});
    assert.deepEqual(getDots(button), [['base',base],['reverse',reverse],['alternative',alternative]]);
    assert.equal(attributes.get('aria-expanded'),'false');
    assert.deepEqual([...button.innerHTML.matchAll(/data-variant-kind="([^"]+)">[^<]*<span class="tcg-collection-dot-more"/g)].map(m=>m[1]), ['alternative']);
    assert.equal(attributes.has('aria-pressed'),false);
  }
  ctx.paintSetCollectionDots(button,{owned:['alt1','alt2']});
  assert.match(attributes.get('aria-label'), /Stamped Holo, Non Holo collected/);
});

test('single-print cards are green, two types show two dots, and artwork-only cards show nothing', async () => {
  const {ctx,button,attributes} = await setup();
  const reverse = {key:'reverseHolo',label:'Cracked Ice Reverse'};
  ctx.paintSetCollectionDots(button,{owned:['reverseHolo'],options:[reverse]});
  assert.deepEqual(getDots(button), [['base',true]]);
  assert.equal(attributes.get('aria-pressed'),'true');
  assert.doesNotMatch(button.innerHTML, /tcg-collection-dot-more/);
  assert.equal(attributes.has('aria-expanded'),false);
  ctx.paintSetCollectionDots(button,{owned:['reverseHolo'],options:[reverse,{key:'standard',label:'Standard'}]});
  assert.deepEqual(getDots(button), [['base',false],['reverse',true]]);
  ctx.paintSetCollectionDots(button,{owned:[],_sharedPriceMissingReason:'unreleased_english_promo'});
  assert.equal(button.hidden,true);
  assert.deepEqual(getDots(button),[]);
});

test('collection dots only render on thumbnails, not the large card preview', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const zoom = html.slice(html.indexOf('id="tcgZoomModal"'), html.indexOf('id="dexCardsModal"'));
  assert.match(zoom, /id="tcgZoomImg"/);
  assert.match(zoom, /id="tcgZoomVariants"/);
  assert.doesNotMatch(zoom, /tcg-collection-dots|tcg-variant-selector/);
  const grid = html.slice(html.indexOf('function renderCurrentSetCards('), html.indexOf('const TCG_SERIES_STATE_KEY'));
  assert.match(grid, /tcg-collection-dots/);
  assert.match(grid, /bindSetCollectionPicker/);
});

test('Dex ring has separate availability colours and fills only the exact collected printing', async()=>{
  const {ctx,button,attributes}=await setup();
  ctx.getOwnedDexPrintingKeys=card=>card.dexOwned;
  const card={variants:{standard:true},owned:['standard'],dexOwned:['reverseHolo'],options:[
    {key:'standard',label:'Standard'},{key:'reverseHolo',label:'Reverse Holo'}]};
  const model=ctx.getDexThumbnailRing(card);
  assert.equal(model.ring,'conic-gradient(from 180deg,var(--green) 0deg 180deg,var(--gold) 180deg 360deg)');
  assert.equal(model.fill,'conic-gradient(from 180deg,#0a101d 0deg 180deg,var(--gold) 180deg 360deg)');
  ctx.paintDexCollectionDot(button,card);
  assert.equal(attributes.get('aria-expanded'),'false');
  assert.match(attributes.get('aria-label'),/Reverse Holo collected/);
  assert.doesNotMatch(attributes.get('aria-label'),/Standard collected/);
  assert.equal(model.allOwned,false);
  card.dexOwned.push('standard');
  assert.equal(ctx.getDexThumbnailRing(card).allOwned,true);
  card.options.push({key:'deck',label:'Non Holo'},{key:'deck2',label:'Cosmos Holo'});
  card.dexOwned.push('deck');
  const three=ctx.getDexThumbnailRing(card);
  assert.match(three.ring,/#38bdf8 240deg 360deg/);
  assert.match(three.fill,/#38bdf8 240deg 300deg,#0a101d 300deg 360deg/);
  assert.equal(three.extra,'#38bdf8');
});

test('Dex thumbnail controls bind the same version picker in both card grids',async()=>{
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  const dex=html.slice(html.indexOf('function renderDexCardsGrid('),html.indexOf('function refreshCurrentCardSearch('));
  const wheel=html.slice(html.indexOf('function renderTcgCards('),html.indexOf('const zoomShareState'));
  for(const source of [dex,wheel]) assert.match(source,/bindDexCollectionPicker\(checkCircle/);
  assert.match(html,/getSetVariantOptionsMarkup\(card,false,getDexThumbnailOptions\(card\),false,null,true\)/);
  assert.match(html,/toggleCardCollection\(card.id,ownerId\(\),variant,true\)/);
});

test('wheel picker survives its own strip scrolling but outside grid scrolling dismisses',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const ctx=vm.createContext({});
 const strip={}, other={}, inside={};
 let closed=0;
 ctx.closeSetCardVariantSelector=()=>closed++;
 ctx.openSetCardVariantSelector={dataset:{dexPicker:'true'},contains:t=>t===inside,closest:s=>s==='#tcgStrip'?strip:null};
 for(const name of ['dismissSetCardVariantsOnScroll','pauseTcgStripOnPress']){
  const start=html.indexOf('function '+name+'(');
  vm.runInContext(html.slice(start,html.indexOf('\n}',start)+2),ctx);
 }
 ctx.dismissSetCardVariantsOnScroll({target:strip});
 ctx.dismissSetCardVariantsOnScroll({target:inside});
 assert.equal(closed,0);
 ctx.dismissSetCardVariantsOnScroll({target:other});
 assert.equal(closed,1);
 ctx.openSetCardVariantSelector={dataset:{},contains:()=>false,closest:()=>null};
 ctx.dismissSetCardVariantsOnScroll({target:strip});
 assert.equal(closed,2);
 const pauses=[];
 ctx.stopTcgAutoplay=reset=>pauses.push(reset);
 ctx.pauseTcgStripOnPress({target:{closest:()=>true}});
 ctx.pauseTcgStripOnPress({target:{closest:()=>null}});
 assert.deepEqual(pauses,[false,true]);
});
