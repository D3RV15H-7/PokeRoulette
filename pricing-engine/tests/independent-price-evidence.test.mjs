import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reconcileIndependentPriceEvidence,retiredProviderReference} from '../scripts/reconcile-independent-price-evidence.mjs';
const reference=JSON.parse(readFileSync('scripts/independent-price-evidence-v1.json','utf8'));
const old='https://github.com/PokemonTCG/pokemon-tcg-data/blob/master/cards/en/base2.json';
test('all twenty retained proof links are replaced only on an exact independently verified product, without modifying the quote',()=>{
 const cards={};
 for(const [id,r] of Object.entries(reference.cards)){
  cards[id]={name:r.name,setId:r.setId,number:r.number,baseFinish:r.baseFinish,quote:{productId:r.productId,currency:'EUR',amount:1.23},identityEvidence:{url:old,productId:id==='pl3-70'?882910:r.productId}};
 }
 const snapshot={cards};const before=JSON.stringify(Object.values(cards).map(r=>r.quote));
 assert.equal(reconcileIndependentPriceEvidence(snapshot),20);
 assert.equal(JSON.stringify(Object.values(cards).map(r=>r.quote)),before);
 assert.equal(retiredProviderReference(JSON.stringify(snapshot)),false);
 assert.equal(cards['pl3-70'].identityEvidence.productId,278761);
 assert.equal(reconcileIndependentPriceEvidence(snapshot),0);
});
test('the gate will not relabel an unverified or incorrect retained provider price',()=>{
 const row={...reference.cards['pl3-70'],quote:{productId:882910,currency:'EUR',amount:1.23},identityEvidence:{url:old}};
 assert.throws(()=>reconcileIndependentPriceEvidence({cards:{'pl3-70':row}}),/no independent exact match/);
 assert.throws(()=>reconcileIndependentPriceEvidence({cards:{'wrong':row}}),/no independent exact match/);
});
