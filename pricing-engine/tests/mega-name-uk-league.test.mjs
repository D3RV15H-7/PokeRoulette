import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const extract=name=>{const i=html.indexOf('function '+name+'(');assert.ok(i>=0,name);return html.slice(i,html.indexOf('\n}',i)+2);};
const ctx=vm.createContext({reviewedJungleVariantNumber:()=>'',isReviewedFossilAerodactyl:()=>false,isReviewedIvyPikachu:()=>false,getReviewedWizardsMovieNumber:()=>'',decodeNamedVariantKey:key=>key==='saved-ultra-ball-league'?{type:'holo',stamp:['ultra-ball-league']}:null});
vm.runInContext(html.match(/const AUDITED_ARTWORK_SET_ALIASES = Object.freeze\([^\n]+/)[0],ctx);
for(const name of ['verifiedCatalogueSetIdentity','verifiedCatalogueDisplayName','isExcludedReviewedVariantPrinting','isExcludedReviewedVariantKey'])vm.runInContext(extract(name),ctx);
test('official Mega Evolution name applies to both provider IDs and cached title-only cards',()=>{
 for(const id of ['me1','me01','ME1',''])assert.equal(ctx.verifiedCatalogueDisplayName(id,'Mega Evolution Base Set'),'Mega Evolution');
 for(const [id,name] of [['me2','Phantasmal Flames'],['base1','Base Set'],['bw1','Black & White Base Set'],['mep','MEP Black Star Promos'],['mee','Mega Evolution Energies']])
   assert.equal(ctx.verifiedCatalogueDisplayName(id,name),name);
 assert.match(extract('renderZoomSetShortcut'),/displayName=verifiedCatalogueDisplayName/);
 assert.match(extract('toggleZoomSetDetails'),/verifiedCatalogueDisplayName\(set.id,set.name\)/);
});
test('Asia-only Ultra Ball League stamps hidden, never normal UK Play! Pokemon or ordinary ball finish',()=>{
 for(const card of [{id:'me1-132',name:"Wally's Compassion"},{id:'me01-132',name:"Wally's Compassion"},{id:'sv10.5b-034',name:'Zekrom ex'},{id:'sv9-149',name:"Iris's Fighting Spirit"}]){
   for(const p of [{type:'holo',stamp:['ultra-ball-league'],foil:'cosmos'},{type:'normal',stamp:['ultra-ball-league']}])assert.equal(ctx.isExcludedReviewedVariantPrinting(card,p),true);
   for(const p of [{type:'holo',stamp:['player-rewards-program'],foil:'cosmos'},{type:'normal',stamp:[]},{type:'reverse',foil:'ultraball',stamp:[]}])assert.equal(ctx.isExcludedReviewedVariantPrinting(card,p),false);
   assert.equal(ctx.isExcludedReviewedVariantKey(card,'saved-ultra-ball-league'),true);
 }
 assert.match(extract('getOwnedSetCardVariants'),/!isExcludedReviewedVariantKey\(card,key\)/);
 assert.doesNotMatch(extract('getOwnedSetCardVariants'),/memSetCardVariants\.delete/);
});
