import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
import {applySecretWondersPrices as apply} from '../scripts/secret-wonders-prices.mjs';
const now='2026-12-16T16:15:00Z';
const card=(n,name)=>({id:'dp3-'+n,setId:'dp3',number:String(n),name});
const snap=(...cards)=>({generatedAt:now,cards:Object.fromEntries(cards.map(c=>[c.id,c]))});
const script=readFileSync(new URL('../scripts/secret-wonders-prices.mjs',import.meta.url),'utf8');
const roster=script.split('\n').filter(l=>l.startsWith(' ["')).map(l=>JSON.parse(l.trimEnd().slice(1,-1)));
const cm=(...items)=>({updated:now,catalogue:new Map(items.map(([n])=>[277753+n,{idProduct:277753+n,idExpansion:1557,name:roster[n-1][1]}])),
 guide:new Map(items.map(([n,q])=>[277753+n,{idProduct:277753+n,...q}]))});
test('Secret Wonders uses exact finishes, and weekly where Charizard Reverse trend is unusually low',()=>{
 const s=snap(card(1,'Ampharos'),card(3,'Charizard'),card(97,'Nidoran♂'),card(125,"Roseanne's Research"));
 apply(s,null,null,cm([1,{trend:5.03,'trend-holo':3.56}],[3,{trend:31.4,'trend-holo':19.58,'avg7-holo':39.57,'avg30-holo':74.78}], [97,{trend:.32,'trend-holo':.53}],[125,{trend:.33,'trend-holo':3.52}]));
 assert.deepEqual(s.cards['dp3-1'].printingQuotes.map(q=>q.quote?.amount),[undefined,3.56,undefined]);
 assert.deepEqual(s.cards['dp3-3'].printingQuotes.map(q=>q.quote?.amount),[31.4,39.57]);
 assert.equal(s.cards['dp3-97'].printingQuotes[1].quote.amount,.53);
 assert.equal(s.cards['dp3-125'].printingQuotes[2].quote,null);
});
test('Secret Wonders lists 132 main finishes, 130 Reverses and exactly nine extra printings',()=>{
 const s=snap(...roster.map(([name],i)=>card(i+1,name)));
 apply(s,null,null,cm());
 assert.equal(roster.length,132);
 for(const [i,c] of Object.values(s.cards).entries()){
  assert.equal(c.baseFinish,i<20||i>=130?'holo':'normal');
  assert.equal(c.printingQuotes.some(q=>q.printing.type==='reverse'),i<130);
 }
 assert.equal(Object.values(s.cards).filter(c=>c.printingQuotes.length===3).length,9);
 assert.equal(s.cards['dp3-4'].printingQuotes[2].printing.foil,'cracked-ice');
 assert.equal(s.cards['dp3-31'].printingQuotes[2].printing.foil,'cosmos');
});
test('Secret Wonders viewer keeps exact keys, printed aliases and only audited scans',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const normaliseNamedPrinting=p=>({type:p.type,foil:p.foil||'',subtype:'',size:'standard',stamp:p.stamp||[]});
 const namedVariantKey=p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp]));
 const cx=vm.createContext({normaliseNamedPrinting,namedVariantKey,decodeNamedVariantKey:()=>null});
 vm.runInContext(html.slice(html.indexOf('const SECRET_WONDERS_NAMES'),html.indexOf('// Mysterious Treasures booster')),cx);
 for(const [i,[name]] of roster.entries())assert.equal(cx.getReviewedSecretWondersOptions(card(i+1,name)).some(r=>r.key==='reverseHolo'),i<130);
 assert.equal(cx.getReviewedSecretWondersOptions(card(97,'Nidoran ♂')).length,2);
 assert.equal(cx.getReviewedSecretWondersOptions(card(131,'Gardevoir LV.X')).length,1);
 assert.equal(cx.getReviewedSecretWondersOptions(card(39,'Unown [S]')).length,2);
 const r=card(4,'Entei'), k=cx.getReviewedSecretWondersOptions(r)[2].key;
 assert.equal(cx.getSecretWondersOwnershipAlias(r,k),k);
 const m=JSON.parse(readFileSync(new URL('../../assets/variant-artwork/manifest.json',import.meta.url),'utf8')).byVariant;
 assert.match(m['dp3-4:'+k].image,/58e248c8f039cb683303d8c3309d7a76/);
 assert.deepEqual(Object.keys(m).filter(k=>/^dp3-.*:reverseHolo$/.test(k)).sort(),['dp3-7:reverseHolo']);
 assert.equal(Object.keys(m).filter(k=>k.startsWith('dp3-')).length,9);
});

test('unconfirmed Wormadam scan is not accepted from the live artwork fallback',()=>{
 const file=new URL('../../assets/variant-artwork/zoom-variant-artwork.js',import.meta.url);
 const local=new URL('../assets/variant-artwork/zoom-variant-artwork.js',import.meta.url);
 const src=readFileSync(existsSync(local)?local:file,'utf8');
 const approval=src.slice(src.indexOf('  function approvedImageUrl('),src.indexOf('  // The old render scans'));
 const resolve=Function(approval+';return approvedImageUrl')();
 assert.equal(resolve('https://img.cardcorpus.com/s1/480/d85e8a5d9648fc5ab97ec4ec9f058183.avif'),'');
 const gardevoir='https://img.cardcorpus.com/s1/480/8b96f180d865bbe7560056b89b9e12fb.avif';
 assert.equal(resolve(gardevoir),gardevoir);
});
