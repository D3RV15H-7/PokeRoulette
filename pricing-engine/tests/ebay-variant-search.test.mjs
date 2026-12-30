import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const html = await readFile(new URL('../index.html',import.meta.url),'utf8');
const ctx=vm.createContext({
  URL, getCardDisplayNumber:c=>c.number, getCardDisplayTitle:c=>c.name,
  collectorDisplaySetName:c=>c.setName, resolveSetName:()=>'', isUnreleasedEnglishPromo:c=>!!c.unreleased,
  getSetVariantDisplayLabel:(c,o)=>o.displayLabel||o.label,
  getSetVariantCategory:(_c,k)=>k==='reverseHolo'?'reverse':'alternative',
  escapeSetVariantHtml:s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;')
});
for (const name of ['getCardEbaySearchUrl','getEbayPrintingTerms','getZoomVariantEbayMarkup','getZoomEbayLinksByVariant']) {
  const a=html.indexOf('function '+name+'(');assert.ok(a>=0,name);
  vm.runInContext(html.slice(a,html.indexOf('\n}',a)+2),ctx);
}
const query=markup=>new URL(markup.match(/href="([^"]+)"/)[1].replaceAll('&amp;','&')).searchParams.get('_nkw');
const links=(card,options)=>ctx.getZoomEbayLinksByVariant(card,options);
const bulba={name:'Bulbasaur',setName:'Scarlet & Violet 151',number:'001'};
test('all 151 Bulbasaur rows retain exact search qualifiers',()=>{
  const rows=[{key:'standard',label:'Standard'},{key:'reverseHolo',label:'Reverse'},
    {key:'cosmos',label:'Cosmos Reverse'},{key:'expansion',label:'Stamp (Expansion Card)'}];
  const result=links(bulba,rows);
  assert.equal(query(result.get('standard')),'Scarlet & Violet 151 Bulbasaur 001');
  assert.equal(query(result.get('reverseHolo')),'Scarlet & Violet 151 Bulbasaur 001 Reverse');
  assert.equal(query(result.get('cosmos')),'Scarlet & Violet 151 Bulbasaur 001 Cosmos Reverse');
  assert.equal(query(result.get('expansion')),'Scarlet & Violet 151 Bulbasaur 001 Stamp Expansion Card');
  assert.match(result.get('expansion'),/target="_blank"/);
});
test('one-row cards and renamed promo rows also preserve visible variation text',()=>{
  const promo={name:'Pikachu',setName:'MEP Black Star Promos',number:'093'};
  const result=links(promo,[{key:'standard',label:'Holo',displayLabel:'Holo - Stamp (30th Anniversary - Pokémon Center)'}]);
  assert.equal(query(result.get('standard')),'MEP Black Star Promos Pikachu 093 Holo Stamp 30th Anniversary Pokémon Center');
  const holo=links({name:'Gengar',setName:'Fossil',number:'5'},[{key:'standard',label:'Holo'}]);
  assert.equal(query(holo.get('standard')),'Fossil Gengar 5 Holo');
  assert.equal(links({...promo,unreleased:true},[{key:'standard',label:'Holo'}]).size,0);
});
test('legacy placeholders and unrelated selections do not affect individual link terms',()=>{
  const card={name:'Alolan Sandslash',setName:'SM Black Star Promos',number:'SM127'};
  const result=links(card,[{key:'standard',label:'Water Web Holo (Deck 30)'},{key:'deck17',label:'Non Holo (Deck 17)'},{key:'other',label:'Other'}]);
  assert.equal(query(result.get('standard')),'SM Black Star Promos Alolan Sandslash SM127 Water Web Holo Deck 30');
  assert.equal(query(result.get('deck17')),'SM Black Star Promos Alolan Sandslash SM127 Non Holo Deck 17');
  assert.equal(result.has('other'),false);
});
