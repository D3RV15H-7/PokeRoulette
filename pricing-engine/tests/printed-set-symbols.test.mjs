import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync('index.html','utf8');
const fn=name=>{const start=html.indexOf('function '+name+'(');assert(start>=0);return html.slice(start,html.indexOf('\n}',start)+2)};
const extract=name=>html.match(new RegExp('const '+name+' = [^\\n]+;'))[0];
const ctx=vm.createContext({AUDITED_ARTWORK_SET_ALIASES:JSON.parse(html.match(/const AUDITED_ARTWORK_SET_ALIASES = (?:Object.freeze\()?({[^\n]+?})\)?;/)[1]),isBurgerKingCollection:()=>false,resolveSetName:set=>set.name,getMcDonaldsSetInfo:()=>null,SET_PROMO_LOGO_V120:'promo.png',cleanTrickOrTradeSymbol(){},keyOutLightBackground(){}});
for(const name of ['PRINTED_ENGLISH_SET_CODES','LOCAL_SET_SYMBOL_IDS','LOCAL_SET_SYMBOL_FILES','LOCAL_SET_SYMBOL_ALIASES','SAMPLE_EREADER_EXTRACTED_SYMBOL'])vm.runInContext(extract(name),ctx);
for(const name of ['unifiedLetterSetCode','printedEnglishSetSymbolSource','localSetSymbolSource','getSetSymbolSources','pokerouletteCodeSymbolUri','attachSetSymbol'])vm.runInContext(fn(name),ctx);
const names={SVI:'Scarlet & Violet',PAL:'Paldea Evolved',OBF:'Obsidian Flames',MEW:'151',PAR:'Paradox Rift',PAF:'Paldean Fates',TEF:'Temporal Forces',TWM:'Twilight Masquerade',SFA:'Shrouded Fable',SCR:'Stellar Crown',SSP:'Surging Sparks',PRE:'Prismatic Evolutions',JTG:'Journey Together',DRI:'Destined Rivals',BLK:'Black Bolt',WHT:'White Flare',SVP:'SVP Black Star Promos',SVE:'Scarlet & Violet Energies',MEG:'Mega Evolution',PFL:'Phantasmal Flames',ASC:'Ascended Heroes',POR:'Perfect Order',CRI:'Chaos Rising',PBL:'Pitch Black',DLR:'Delta Reign','30C':'30th Celebration',MEP:'MEP Black Star Promos',MEE:'Mega Evolution Energies'};
const assetRoot=existsSync('assets/set-symbols/printed-symbol-sources.json')?'':'../';
const manifest=JSON.parse(readFileSync(assetRoot+'assets/set-symbols/printed-symbol-sources.json','utf8'));
function classes(){const s=new Set();return {add:v=>s.add(v),remove:v=>s.delete(v),toggle:(v,b)=>b?s.add(v):s.delete(v),contains:v=>s.has(v)}}
function slotFixture(){const img={classList:classes(),hidden:true,removeAttribute(k){delete this[k]}},code={classList:classes(),style:{},hidden:true},slot={classList:classes(),querySelector:s=>s==='.tcg-set-symbol-image'?img:code};return {img,code,slot};}
test('28 modern printed codes have real English scan assets with matching dimensions and stable set identities',()=>{
 assert.equal(manifest.length,28);assert.equal(new Set(manifest.map(x=>x.code)).size,28);
 for(const record of manifest){
  const code=record.code,set={id:record.setId,name:names[code]};assert.equal(ctx.unifiedLetterSetCode(set),code);
  assert.equal(ctx.printedEnglishSetSymbolSource(code),record.asset);
  assert.equal(ctx.localSetSymbolSource(set),record.asset);
  assert.equal(ctx.getSetSymbolSources(set)[0],record.asset);
  const png=readFileSync(assetRoot+record.asset);assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a');assert.equal(png.readUInt32BE(16),220);assert.equal(png.readUInt32BE(20),128);
  assert(/^https:\/\//.test(record.source));assert.equal(record.crop.length,4);
  const {img,code:label,slot}=slotFixture();ctx.attachSetSymbol(slot,set);assert.equal(img.src,record.asset+'?v=1');assert.equal(img.hidden,false);assert.equal(label.hidden,true);assert.equal(slot.hidden,false);assert(slot.classList.contains('has-local-symbol'));assert(!slot.classList.contains('has-code-symbol'));
 }
});
test('paired expansions, 30th Classic alias, and reload failures remain correct; modern McDonalds and vintage symbols resolve correctly',()=>{
 assert.equal(ctx.localSetSymbolSource({id:'sv10pt5',name:'White Flare'}),'assets/set-symbols/printed-wht-en.png');
 assert.equal(ctx.localSetSymbolSource({id:'sv10pt5',name:'Black Bolt'}),'assets/set-symbols/printed-blk-en.png');
 assert.equal(ctx.localSetSymbolSource({id:'30th-c',name:'30th Celebration Classic Collection'}),'assets/set-symbols/printed-30c-en.png');
 assert.equal(ctx.localSetSymbolSource({id:'mcd26',name:"McDonald's Collection 2026"}),'assets/set-symbols/mcdonalds-m26-en.svg');
 assert.equal(ctx.localSetSymbolSource({id:'xy1',name:'XY'}),'assets/set-symbols/xy.png');
 const {img,code,slot}=slotFixture();ctx.attachSetSymbol(slot,{id:'me05',name:'Pitch Black'});img.onerror();
 assert.equal(img.hidden,true);assert.equal(code.hidden,false);assert.equal(code.textContent,'PBL');assert(slot.classList.contains('has-code-symbol'));assert(!slot.classList.contains('has-local-symbol'));
 ctx.attachSetSymbol(slot,{id:'me03',name:'Perfect Order'});assert.equal(img.hidden,false);assert.equal(code.hidden,true);assert.equal(img.src,'assets/set-symbols/printed-por-en.png?v=1');
});
