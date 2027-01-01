import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const js=readFileSync(existsSync('assets/variant-artwork/zoom-variant-artwork.js')?'assets/variant-artwork/zoom-variant-artwork.js':'../assets/variant-artwork/zoom-variant-artwork.js','utf8');
const start=html.indexOf('const MCDONALDS_CATALOGUE'),end=html.indexOf('function ensureMcDonaldsSets',start);
const sandbox=vm.createContext({normalizeCardNumber:x=>String(x||'').split('/')[0].replace(/^0+/,''),
 normalizePokemonCardName:x=>String(x||'').toLowerCase().trim()});
vm.runInContext(html.slice(start,end)+';this.catalogue=MCDONALDS_CATALOGUE;this.fronts=MCDONALDS_CHECKED_FRONTS;',sandbox);
const match=sandbox.getMcDonaldsCardArtworkIdentity;
test('each canonical and provider McDonalds identity locks the ordinary base scan',()=>{
 let count=0;
 for(const set of sandbox.catalogue)for(const [number,name] of set.cards){
  count++;
  for(const alias of [set.id,set.dexId]){
   const card={id:alias+'-'+number,setId:alias,number,name};
   assert.equal(match(card)?.id,set.id);
   assert.equal(match({...card,name:'Wrong name'}),null);
   assert.equal(match({...card,language:'ja'}),null);
  }
 }
 assert.equal(count,181);
 assert.equal(match({id:'sv03.5-25',number:'25',name:'Pikachu'}),null);
});
test('2023 and 2024 paired sources are exact same TCGplayer products, not generic render fallbacks',()=>{
 assert.equal(Object.keys(sandbox.fronts).length,30);
 assert.equal(sandbox.fronts['2024sv-2'][0],614371);
 assert.equal(sandbox.fronts['2024sv-2'][1],true);
 const branch=html.slice(html.indexOf('if (checkedMcDonalds?.images)'),html.indexOf('// The English 2011 set'));
 assert.match(branch,/small: \[checkedMcDonalds.images.small, checkedMcDonalds.images.large\]/);
 assert.match(branch,/large: \[checkedMcDonalds.images.large, checkedMcDonalds.images.small\]/);
 assert.doesNotMatch(branch,/registered\./);
});
test('carousel clears the generic default overlay for the whole McDonalds catalogue without disabling alternate previews',()=>{
 const body=js.slice(js.indexOf('  function syncDefault('),js.indexOf('  const clear = '));
 const c=vm.createContext({getNamedCardVariantDefinitions:()=>[{key:'standard',primary:true}],cardCorpus:{uiPrinting:()=>({type:'holo'})},
 getFossilEditionPair:()=>null,getVerifiedVintageUnlimitedScan:()=>null,getMcDonaldsCardArtworkIdentity:match,
 defaults:new WeakMap(),decodeNamedVariantKey:()=>null,resolveCorpus:()=>{throw Error('generic image should not load')},clearTimeout:()=>{}});
 vm.runInContext(body,c);
 for(const set of sandbox.catalogue)for(const [number,name] of set.cards){
  const slot={classList:{remove(){}},isConnected:true};
  c.syncDefault(slot,{id:set.id+'-'+number,setId:set.id,number,name});
 }
 assert.match(js,/const exact = await resolveCorpus\?\.\(card,printing,false/);
});
test('a higher-resolution scan from the grid provider precedes a different digital render',()=>{
 const start=html.indexOf('function mcDonaldsArtworkScanFamily'),end=html.indexOf('function getUnalignedCardArtworkSources',start);
 const small='https://tcgplayer-cdn.tcgplayer.com/product/614371_200w.jpg';
 const large='https://tcgplayer-cdn.tcgplayer.com/product/614371_in_1000x1000.jpg';
 const other='https://assets.tcgdex.net/en/mc/2024sv/2/high.webp';
 const c=vm.createContext({URL,canonicalTcgArtworkUrl:x=>x,getMcDonaldsCardArtworkIdentity:match,
  getUnalignedCardArtworkSources:()=>({small:[small],large:[other,large]})});
 vm.runInContext(html.slice(html.indexOf('function isRetiredCardArtworkSource('),html.indexOf('function canonicalTcgArtworkUrl('))+html.slice(start,end),c);
 const card={id:'2024sv-2',setId:'2024sv',number:'002/015',name:'Pikachu'};
 assert.equal(match(card)?.id,'mcd24');
 assert.equal(c.getCardArtworkSources(card).large[0],large);
 assert.equal(c.getCardArtworkSources({...card,name:'Raichu'}).large[0],other);
});
