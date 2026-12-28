import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync('index.html','utf8');
const snapshot=JSON.parse(readFileSync('data/independent-catalogue-v1.json','utf8'));
function f(name){const start=html.indexOf('function '+name+'(');assert.ok(start>=0,name);return html.slice(start,html.indexOf('\n}',start)+2);}
function context(){
 const c={normalizePokemonCardName:x=>String(x).toLowerCase(),independentCollectionCompatibility:{},
  getSupplementalPromoCard:()=>null,get30thClassicCollectionKey:()=>'',getClassicCollectionIdentity:()=>null,getYellowASplitOwnershipKey:()=>'',getPromoOwnershipKeys:()=>[],reviewedUnseenUnownSymbol:()=>'',isAmbiguousLegacyOwnershipKey:()=>false,
  isExcludedCollectorCard:()=>false,isBwPromoArtworkReference:()=>false,isFrenchOnlyDpPromo:()=>false,isExcludedJumboVariantOption:()=>false,isExcludedReviewedVariantKey:()=>false,
  memSetCardVariants:new Set(),memSetCardCol:new Set(),setVariantOwnershipIndex:null,isStoredSetVariantName:()=>true,
  migrateReprintSetCardVariants:()=>false,migrateNamedSetCardVariants:()=>false,saveLocalState(){},writeFullCollectionToCloud(){},
  getMcDonaldsSetInfo:()=>null,resolveSetName:set=>set.name,publishedRarityIndex:{cards:{}},PUBLISHED_RARITY_NAME_ALIASES:{}
 };
 vm.createContext(c);
 vm.runInContext(['reviewedEcardHoloAlias','collapseReviewedEcardHoloCards','normalizeCardNumber','mergeIndependentAndLiveSetCards','filterCollectorCards','independentCollectionNumber','independentCollectionIdentity','getCardFingerprint','getCardOwnershipKeys','getSetCardVariantKey','getCompatibleSetCardVariantKeys','isSetCardVariantOwned','getOwnedSetCardVariants','hasAnySetCardVariant','migrateLegacySetCardOwnership','isSetCardCollected','savedSetCardCount','normalizeRarityNumber','normalizeRarityIdentity','resolvePublishedCardRarity'].map(f).join('\n'),c);
 return c;
}
function archive(setId){
 const set=snapshot.sets.find(s=>s.id===setId);
 return snapshot.cardsBySet[setId].map(card=>({...card,set,setId,setName:set.name,number:/^H0[1-9]$/i.test(card.number)?card.number.replace(/^H0/i,'H'):card.number,_tcgDexDetailId:card.tcgdexId}));
}
function liveRow(card){
 const id=card.tcgdexId||card.id;return {...card,id,number:id.slice(id.lastIndexOf('-')+1),localId:id.slice(id.lastIndexOf('-')+1),_tcgDexDetailId:id};
}
test('all 18 exact H01 aliases merge into stable historical IDs, with real checklist members retained',()=>{
 const c=context();
 for(const setId of ['ecard2','ecard3']){
   const a=archive(setId),h=a.filter(x=>/^H[1-9]$/.test(x.number)),live=h.map(liveRow);
   if(setId==='ecard2')live.push(...[['50b','Golduck'],['74b','Drowzee'],['95b','Mr. Mime'],['103b','Porygon']].map(([number,name])=>({id:setId+'-'+number,number,name,setId})));
   const merged=c.mergeIndependentAndLiveSetCards(a,live);
   assert.equal(merged.length,setId==='ecard2'?186:182);
   for(const row of h){
     const match=merged.filter(x=>x.name===row.name&&x.number===row.number);
     assert.equal(match.length,1);assert.equal(match[0].id,row.id);assert.equal(match[0]._tcgDexDetailId,row.tcgdexId);
   }
   const cached=c.filterCollectorCards([...a,...live]);
   assert.equal(cached.length,setId==='ecard2'?186:182);
   const reverseOrder=c.filterCollectorCards([...live,...a]);
   assert.equal(reverseOrder.length,cached.length);
   assert.ok(reverseOrder.some(x=>x.id===h[0].id));
 }
});
test('a repeated cached Holo row with incomplete rarity is repaired, without merging distinct numbers, sets or names',()=>{
 const c=context(),a=archive('ecard3').find(x=>x.id==='ecard3-H1'),padded={...liveRow(a),rarity:'Holo Rare',priceGBP:259.17};
 const rows=c.filterCollectorCards([{...a,rarity:'Unknown',priceGBP:null},padded,{...a,id:'ecard3-2',number:'2'},{...a,id:'ecard3-H02',number:'H02',name:'Wrong Card'},{...a,id:'ecard2-H01',number:'H01',setId:'ecard2',name:'Ampharos'}]);
 assert.equal(rows.length,4);assert.equal(rows[0].id,'ecard3-H1');assert.equal(rows[0].rarity,'Holo Rare');assert.equal(rows[0].priceGBP,259.17);
 assert.equal(c.reviewedEcardHoloAlias({...a,language:'ja'}),null);
 assert.equal(c.reviewedEcardHoloAlias({...a,number:'H2'}),null);
 assert.equal(c.reviewedEcardHoloAlias({...a,name:'Wrong Card'}),null);
});
test('cold ownership lookup recognises old padded and new unpadded raw keys and fingerprints',()=>{
 const c=context(),a=archive('ecard3').find(x=>x.id==='ecard3-H1');
 assert.equal(c.getCardFingerprint(a),'fp_skyridge_h1');
 const keys=Array.from(c.getCardOwnershipKeys(a));
 for(const key of ['ecard3-H1','ecard3-H01','ecard3-h01','fp_skyridge_h01','fp_skyridge_h1'])assert.ok(keys.includes(key),key);
 c.memSetCardVariants.add('fp_skyridge_h01__standard');assert.equal(c.isSetCardVariantOwned(a,'standard'),true);
 assert.deepEqual(Array.from(c.getOwnedSetCardVariants(a)),['standard']);
 c.memSetCardVariants.clear();c.setVariantOwnershipIndex=null;
 c.memSetCardCol.add('ecard3-H01');assert.equal(c.isSetCardCollected(a),true);
 c.migrateLegacySetCardOwnership([a]);assert.equal(c.memSetCardVariants.has('fp_skyridge_h1__standard'),true);assert.equal(c.memSetCardCol.size,0);
 const index={byName:new Map([['skyridge',new Set(['h1','h01'])]]),byId:new Map([['ecard3',new Set(['h01'])]])};
 assert.equal(c.savedSetCardCount({id:'ecard3',name:'Skyridge'},index),1);
});
test('published rarity resolves exact H01 source even if visible number uses H1 and detail metadata is absent',()=>{
 const c=context(),a={...archive('ecard3').find(x=>x.id==='ecard3-H1'),_tcgDexDetailId:undefined};
 c.publishedRarityIndex.cards['ecard3-h01']={name:'Alakazam',number:'H01',setId:'ecard3',rarity:'Holo Rare',source:'tcgdex'};
 assert.equal(c.resolvePublishedCardRarity(a).rarity,'Holo Rare');
 assert.equal(c.resolvePublishedCardRarity({...a,name:'Wrong Card'}),null);
 assert.equal(c.resolvePublishedCardRarity({...a,number:'H2'}),null);
});
