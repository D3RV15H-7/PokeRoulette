import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {applyTeamMagmaAquaPrices as apply} from '../scripts/team-magma-aqua-prices.mjs';

const now='2026-12-16T09:00:00Z';
const card=(n,name,quote=null)=>({id:'ex4-'+n,setId:'ex4',number:String(n),name,quote,printingQuotes:[]});
const snap=(...cards)=>({generatedAt:now,cards:Object.fromEntries(cards.map(c=>[c.id,c]))});
const cm=(...items)=>({updated:now,
 catalogue:new Map(items.map(([idProduct,name])=>[idProduct,{idProduct,idExpansion:1542,name}])),
 guide:new Map(items.map(([idProduct,,data])=>[idProduct,{idProduct,...data}]))});
const rows=(s,n)=>s.cards['ex4-'+n].printingQuotes;
test('Cacnea uses its two booster finishes, not the identically titled stamped listing',()=>{
 const cardName="Team Aqua's Cacnea", title=cardName+" [Paralyzing Gaze | Pin Missile]";
 const s=snap(card(24,cardName,{productId:881780,amount:80}));
 const data=cm([881780,title,{trend:80}],[276001,title,{trend:1.53,'trend-holo':8.98}]);
 apply(s,null,null,data,now);
 assert.equal(s.cards['ex4-24'].quote.productId,276001);
 assert.deepEqual(rows(s,24).map(x=>[x.printing.type,x.quote?.amount,x.quote?.fieldSuffix]),[
 ['normal',1.53,''],['reverse',8.98,'-holo']]);
 data.catalogue.delete(276001);apply(s,null,null,data,'2026-12-26T00:00:00Z');
 assert.equal(s.cards['ex4-24'].quote,null);
});
test('exact deck SKU does not borrow the booster Holo or Mirror Foil price',()=>{
 const name="Team Aqua's Kyogre", s=snap(card(3,name));
 const data=cm([275980,name+" [Power Saver | Aqua Trip | Aqua Smash]",{
 trend:.02,avg7:6.61,avg30:20.50,avg1:7,low:1,'trend-holo':49.78
 }]);
 const product={productId:125256,categoryId:3,groupId:1840,name:name+' - 3/95 (EX Team Magma vs Team Aqua)',extendedData:[{name:'Number',value:'003/095'}]};
 const feeds={1840:{updated:now,products:[product],prices:[{productId:125256,subTypeName:'Normal',marketPrice:14.38}]}};
 apply(s,null,feeds,data,now);
 assert.deepEqual(rows(s,3).map(x=>[x.printing.type,x.quote?.amount]),[['holo',6.61],['reverse',49.78],['normal',14.38]]);
 product.extendedData[0].value='009/095';apply(s,null,feeds,data,'2026-12-26T00:00:00Z');
 assert.equal(rows(s,3)[2].quote,null);
});
test('save existing reverse keys and separate deck and numbered print identities',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const src=html.slice(html.indexOf('const TEAM_MAGMA_AQUA_NAMES'),html.indexOf('// EX Hidden Legends uses'));
 const ctx=vm.createContext({
  normaliseNamedPrinting:p=>({foil:'',subtype:'',stamp:[],size:'standard',...p}),
  namedVariantKey:p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp])),
  decodeNamedVariantKey:key=>key==='old-mirror'?{type:'reverse',foil:'mirror',stamp:[],size:'standard'}:null
 });
 vm.runInContext(src,ctx);
 assert.deepEqual(Array.from(ctx.getReviewedTeamMagmaAquaOptions(card(3,"Team Aqua's Kyogre")),v=>v.label),
  ['Holo','Reverse Holo (Mirror Foil)','Non Holo (Team Aqua Deck)']);
 assert.equal(ctx.getTeamMagmaAquaOwnershipAlias(card(3,"Team Aqua's Kyogre"),'old-mirror'),'reverseHolo');
 assert.equal(ctx.getReviewedTeamMagmaAquaOptions(card(89,'Blaziken ex')).length,1);
 assert.equal(ctx.getReviewedTeamMagmaAquaOptions(card(1,"Team Aqua's Crawdaunt")),null);
 assert.equal(ctx.getReviewedTeamMagmaAquaOptions({...card(97,'Jirachi'),language:'ja'}),null);
 const manifest=JSON.parse(readFileSync(new URL('../../assets/variant-artwork/manifest.json',import.meta.url),'utf8')).byVariant;
 assert.equal(manifest['ex4-43:reverseHolo'].image,'https://img.cardcorpus.com/s1/480/55d45fb6a28673ddf2bd70d59dd2ebf6.avif');
 assert.equal(Object.keys(manifest).filter(k=>k.startsWith('ex4-')).length,11);
});
