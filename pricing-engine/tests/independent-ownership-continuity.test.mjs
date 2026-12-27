import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const html=readFileSync('index.html','utf8');
const snapshot=JSON.parse(readFileSync('data/independent-catalogue-v1.json','utf8'));
const cards=new Map(Object.entries(snapshot.cardsBySet).flatMap(([setId,rows])=>rows.map(row=>[row.id,{...row,setId,setName:snapshot.sets.find(s=>s.id===setId).name}])));
const f=name=>{
 const start=html.indexOf('function '+name+'(');assert.ok(start>=0,name);
 return html.slice(start,html.indexOf('\n}',start)+2);
};
function sandbox(){
 const ctx=vm.createContext({
   independentCollectionCompatibility:snapshot.ownershipCompatibility,
   getSupplementalPromoCard:()=>null,get30thClassicCollectionKey:()=>'',getClassicCollectionIdentity:()=>null,getYellowASplitOwnershipKey:()=>'',getPromoOwnershipKeys:()=>[],reviewedUnseenUnownSymbol:()=>'',YELLOW_A_SHARED_NUMBERS:new Set(),
   normalizePokemonCardName:x=>String(x).toLowerCase(),isStoredSetVariantName:()=>true,isExcludedJumboVariantOption:()=>false,isExcludedReviewedVariantKey:()=>false,isMissingSymbolSetVariant:()=>false,isBwPromoArtworkReference:()=>false,
   memSetCardVariants:new Set(),setVariantOwnershipIndex:null,initAudio(){},playTick(){},migrateReprintSetCardVariants(){},updateSetCardOwnershipIndicators(){},saveLocalState(){},showToast(){},writeFullCollectionToCloud(){},requireCollectionSignIn:()=>true
 });
 vm.runInContext(['isAmbiguousLegacyOwnershipKey','independentCollectionNumber','independentCollectionIdentity','getCardFingerprint','getCardOwnershipKeys','getSetCardVariantKey','getCompatibleSetCardVariantKeys','isSetCardVariantOwned','invalidateSetVariantOwnershipIndex','getOwnedSetCardVariants','toggleSetCardVariant'].map(f).join('\n'),ctx);
 return ctx;
}
test('all retained compatibility aliases are unique and exact stable IDs are present',()=>{
 assert.equal(cards.size,20776);assert.equal(snapshot.sets.length,177);
 const seen=new Set(), ids=new Set([...cards.keys()].map(k=>k.toLowerCase()));
 for(const [id,[names,numbers,canonical,aliases]] of Object.entries(snapshot.ownershipCompatibility)){
   assert.ok(ids.has(id),id);
   assert.ok(names.length&&numbers.length&&aliases.length);
   if(canonical)assert.ok(aliases.includes(canonical));
   for(const key of aliases){assert.ok(!seen.has(key),key);seen.add(key);}
 }
 assert.equal(seen.size,12056);
});
test('retains previous Set and Dex keys through changed labels and exact printing number corrections',()=>{
 const c=sandbox(),a=cards.get('ex3-1'),b=cards.get('ecard2-50');
 assert.equal(c.getCardFingerprint(a),'fp_dragon_1');
 assert.equal(c.getCardFingerprint(b),'fp_aquapolis_50');
 assert.ok(c.getCardOwnershipKeys(a).includes('fp_exdragon_1'));
 assert.ok(c.getCardOwnershipKeys(b).includes('fp_aquapolis_50a'));
 for(const [card,primary,alias] of [[a,'fp_dragon_1','fp_exdragon_1'],[b,'fp_aquapolis_50','fp_aquapolis_50a']]){
   c.memSetCardVariants=new Set([alias+'__standard',primary+'__standard','unrelated__standard']);c.invalidateSetVariantOwnershipIndex();
   assert.equal(c.isSetCardVariantOwned(card,'standard'),true);
   assert.deepEqual(Array.from(c.getOwnedSetCardVariants(card)),['standard']);
   assert.equal(c.isSetCardVariantOwned(card,'reverseHolo'),false);
   c.toggleSetCardVariant(card,'standard');
   assert.deepEqual([...c.memSetCardVariants],['unrelated__standard']);
   c.toggleSetCardVariant(card,'reverseHolo');
   assert.ok(c.memSetCardVariants.has(primary+'__reverseHolo'));
 }
 assert.notEqual(c.getCardFingerprint({...b,name:'Wrong Pokémon'}),'fp_aquapolis_50');
 assert.notEqual(c.getCardFingerprint({...b,number:'50b'}),'fp_aquapolis_50');
});
test('ambiguous earlier punctuation and Black Bolt number keys are not assigned to either physical printing',()=>{
 const c=sandbox(),a=cards.get('zsv10pt5-60'),b=cards.get('zsv10pt5-80'),ex=cards.get('ex10-!'),q=cards.get('ex10-?');
 c.memSetCardVariants=new Set(['fp_blackbolt_60__standard','fp_unseenforces___standard','fp_exunseenforces___standard']);
 for(const card of [a,b,ex,q]){
   assert.equal(c.isSetCardVariantOwned(card,'standard'),false);
   assert.ok(!c.getCardOwnershipKeys(card).some(key=>['fp_blackbolt_60','fp_unseenforces_','fp_exunseenforces_'].includes(key)));
 }
 assert.notEqual(c.getCardFingerprint(a),c.getCardFingerprint(b));
 assert.notEqual(c.getCardFingerprint(ex),c.getCardFingerprint(q));
 assert.equal(c.memSetCardVariants.size,3); // no automatic deletion
});
