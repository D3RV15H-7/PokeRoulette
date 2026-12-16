import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {applyDiamondPearlBasePrices as apply} from '../scripts/diamond-pearl-base-prices.mjs';

const now='2026-12-16T15:00:00Z';
const card=(n,name)=>({id:'dp1-'+n,setId:'dp1',number:String(n),name});
const snap=(...cards)=>({generatedAt:now,cards:Object.fromEntries(cards.map(c=>[c.id,c]))});
const script=readFileSync(new URL('../scripts/diamond-pearl-base-prices.mjs',import.meta.url),'utf8');
const roster=script.split('\n').filter(l=>l.startsWith(' ["')).map(l=>JSON.parse(l.trimEnd().slice(1,-1)));
const cm=(...items)=>({updated:now,catalogue:new Map(items.map(([n])=>[277499+n,{idProduct:277499+n,idExpansion:1555,name:roster[n-1][1]}])),
 guide:new Map(items.map(([n,b,r])=>[277499+n,{idProduct:277499+n,trend:b,'trend-holo':r}]))});
test('Diamond & Pearl uses exact booster prices even for cards with other foil products',()=>{
 const picks=[[58,0.65,3.14],[76,0.36,2.38],[93,2.02,2.07],[103,.57,3.4]];
 const s=snap(...picks.map(([n])=>card(n,roster[n-1][0])));
 assert.equal(apply(s,null,null,cm(...picks)).diamondPearlBaseReverses,4);
 for(const [n,b,r] of picks)assert.deepEqual(s.cards['dp1-'+n].printingQuotes.map(q=>q.quote?.amount),[b,r]);
});
test('Official Diamond & Pearl roster separates base, Reverse, LV.X and Basic Energy',()=>{
 const s=snap(...roster.map(([name],i)=>card(i+1,name)));
 apply(s,null,null,cm());
 assert.equal(roster.length,130);
 for(const [i,c] of Object.values(s.cards).entries()){
  assert.equal(c.baseFinish,i<17||i>=119&&i<=121?'holo':'normal');
  assert.equal(c.printingQuotes.some(q=>q.printing.type==='reverse'),i<119);
 }
 assert.equal(s.cards['dp1-7'].printingQuotes[2].printing.type,'normal');
 assert.deepEqual(s.cards['dp1-7'].printingQuotes[2].printing.stamp,['em-uk-national']);
 assert.deepEqual(s.cards['dp1-112'].printingQuotes[2].printing.stamp,['professor-program']);
 assert.equal(s.cards['dp1-6'].printingQuotes.length,2);
});
test('Diamond & Pearl viewer accepts printed names and preserves the legacy Nationals tick',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const normaliseNamedPrinting=p=>({type:p.type,foil:'',subtype:'',size:'standard',stamp:p.stamp||[]});
 const namedVariantKey=p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp]));
 const old={...normaliseNamedPrinting({type:'holo',stamp:['national-championships']})};
 const cx=vm.createContext({normaliseNamedPrinting,namedVariantKey,decodeNamedVariantKey:k=>k==='old-nationals'?old:null});
 vm.runInContext(html.slice(html.indexOf('const DIAMOND_PEARL_BASE_NAMES'),html.indexOf('// EX Ruby & Sapphire Mirror Foils')),cx);
 for(const [i,[name]] of roster.entries()){
  const rows=cx.getReviewedDiamondPearlBaseOptions(card(i+1,name));
  assert.equal(rows[0].key,'standard'); assert.equal(rows.some(r=>r.key==='reverseHolo'),i<119);
 }
 assert.equal(cx.getReviewedDiamondPearlBaseOptions(card(121,'Infernape LV.X')).length,1);
 assert.equal(cx.getReviewedDiamondPearlBaseOptions(card(65,'Unown [A]')).length,2);
 const lux=card(7,'Luxray'), nat=cx.getReviewedDiamondPearlBaseOptions(lux)[2];
 assert.equal(cx.getDiamondPearlBaseOwnershipAlias(lux,namedVariantKey(old)),nat.key);
 assert.equal(cx.getDiamondPearlBaseOwnershipAlias(lux,'unknown-key'),'unknown-key');
 const m=JSON.parse(readFileSync(new URL('../../assets/variant-artwork/manifest.json',import.meta.url),'utf8')).byVariant;
 assert.match(m['dp1-7:'+nat.key].image,/^https:\/\/img\.cardcorpus\.com\//);
});
