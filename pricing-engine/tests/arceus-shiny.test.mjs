import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {applyArceusShinyPrices, arceusShinySpecs} from '../scripts/thirtieth-variant-prices.mjs';

const now='2026-12-12T23:00:00Z';
const makeQuote=(amount,productId,fieldSuffix='')=>({currency:'EUR',source:'Cardmarket trend',updated:now,amount,productId,fieldSuffix});
const high=makeQuote(147.78,278869), duplicate=makeQuote(19.58,278869,'-holo');
const pony=()=>({id:'pl4-SH11',number:'SH11',name:'Ponyta',setId:'pl4',baseFinish:'holo',quote:high,
 printingQuotes:[{printing:{type:'holo'},quote:high},{printing:{type:'reverse'},quote:duplicate}]});

test('Arceus SH11 keeps the exact market price and drops the duplicate foil column',()=>{
 const p=pony(), controls={...p,number:'46'};
 const cards={'pl4-SH11':p,'pl4-46':controls};
 applyArceusShinyPrices({cards},null,{},null,now);
 assert.equal(cards[p.id].quote,high);
 assert.equal(cards[p.id].baseFinish,'reverse');
 assert.equal(cards[p.id].printingQuotes.length,1);
 assert.equal(cards[p.id].printingQuotes[0].quote,high);
 assert.equal(cards['pl4-46'],controls);
});
test('Arceus shiny prices prefer exact Cardmarket then the verified TCGplayer reverse bucket',()=>{
 const s=arceusShinySpecs.find(v=>v.number==='SH11'), p=pony();
 const cards={[p.id]:p};
 const feed={1391:{updated:now,products:[{productId:s.productId,categoryId:3,groupId:1391,name:s.title,extendedData:[{name:'Number',value:s.number}]}],
 prices:[{productId:s.productId,subTypeName:'Holofoil',marketPrice:22},{productId:s.productId,subTypeName:'Reverse Holofoil',marketPrice:301.3}]}};
 const direct={updated:now,catalogue:new Map([[278869,{idProduct:278869,idExpansion:1565,name:s.cm[2]}]]),
 guide:new Map([[278869,{idProduct:278869,trend:147.78,'trend-holo':19.58}]])};
 applyArceusShinyPrices({cards},null,feed,direct,now);
 assert.equal(cards[p.id].quote.amount,147.78);
 applyArceusShinyPrices({cards},null,feed,null,now);
 assert.equal(cards[p.id].quote.amount,301.3);
 assert.equal(cards[p.id].quote.productId,88291);
});
test('sole green Arceus Shiny option merges old ticks without affecting other Ponyta',()=>{
 const f='assets/variant-artwork/zoom-variant-artwork.js', src=fs.readFileSync(fs.existsSync(f)?f:'../'+f,'utf8');
 const p=pony();
 const ctx={getNamedCardVariantDefinitions:()=>[],getAvailableSetCardVariants:()=>[{key:'reverseHolo'}],
 normaliseNamedPrinting:x=>x,namedVariantKey:JSON.stringify,getSetCardVariantKey:(c,k)=>c.id+'__'+k,
 memSetCardVariants:new Set(['pl4-SH11__reverseHolo','pl4-SH11__standard','pl4-46__reverseHolo']),
 invalidateSetVariantOwnershipIndex(){},migrateNamedSetCardVariants:()=>false};
 vm.runInNewContext(src.slice(src.indexOf('  const swshPromoRules'),src.indexOf('  const baseVariantLabelMarkup')),ctx);
 const rows=ctx.getAvailableSetCardVariants(p);
 assert.deepEqual(Array.from(rows,r=>[r.key,r.label,r.printing.type]),[['standard','Shiny Reverse Holo','reverse']]);
 assert.equal(ctx.getAvailableSetCardVariants({...p,id:'pl4-46',number:'46'})[0].key,'reverseHolo');
 assert.equal(ctx.migrateNamedSetCardVariants(p),true);
 assert.deepEqual([...ctx.memSetCardVariants],['pl4-SH11__standard','pl4-46__reverseHolo']);
});
