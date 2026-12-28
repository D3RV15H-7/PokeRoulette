import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync('index.html','utf8');
const extract=n=>{const i=html.indexOf('function '+n+'(');assert.ok(i>=0,n);return html.slice(i,html.indexOf('\n}',i)+2);};
const c=vm.createContext({is30thClassicCollectionSet:()=>false,isBwPromoArtworkReference:()=>false,isFrenchOnlyDpPromo:()=>false});
for(const n of ['withMepUpcomingPreviews','getDisplayedSetCardTotal','isUnreleasedEnglishPromo','getAvailableSetCardVariants','getOwnedSetCardVariants','isSetCardCollected','getSetCardVariantKey'])vm.runInContext(extract(n),c);
test('MEP forthcoming slots sort between 117 and 120 without changing released counts or generating ownership keys',()=>{
 const set={id:'mep',name:'MEP Black Star Promos',total:2},real=[{id:'mep-117',name:'Kyogre',number:'117'},{id:'mep-120',name:'Celebratory Fanfare',number:'120'}];
 const rows=c.withMepUpcomingPreviews(set,real);
 assert.deepEqual(Array.from(rows,r=>r.number),['117','118','119','120']);assert.equal(real.length,2);
 assert.equal(c.getDisplayedSetCardTotal(set,rows),2);
 for(const p of Array.from(rows).filter(x=>x._mepUpcomingPreview)){
  assert.ok(c.isUnreleasedEnglishPromo(p));assert.equal(c.getAvailableSetCardVariants(p).length,0);
  assert.equal(c.getOwnedSetCardVariants(p).length,0);assert.equal(c.isSetCardCollected(p),false);assert.equal(c.getSetCardVariantKey(p,'standard'),'');
 }
 assert.equal(rows[1].smallImg,'https://www.serebii.net/card/megapromos/118.jpg');
 assert.match(decodeURIComponent(rows[2].smallImg),/Currently.*Unannounced/);
 assert.equal(c.withMepUpcomingPreviews(set,rows).length,4);
 assert.equal(c.withMepUpcomingPreviews({id:'svp'},real),real);
 const released={id:'mep-118',number:'118',name:'Mega Rayquaza ex'};
 const future=c.withMepUpcomingPreviews(set,[...real,released]);assert.equal(future.filter(r=>r.number==='118').length,1);assert.equal(future[1],released);
});
test('early provider entries are not collectible ahead of the confirmed release',()=>{
 vm.runInContext(extract('isUnreleasedMepNumberedRecord'),c);
 assert.equal(c.isUnreleasedMepNumberedRecord({id:'mep-118'},Date.parse('2027-02-11T23:59:59Z')),true);
 assert.equal(c.isUnreleasedMepNumberedRecord({id:'mep-118'},Date.parse('2027-02-12T00:00:00Z')),false);
 assert.equal(c.isUnreleasedMepNumberedRecord({id:'mep-119',name:'Currently Unannounced'}),true);
 assert.equal(c.isUnreleasedMepNumberedRecord({id:'svp-118'}),false);
});
test('grid caption for the unannounced preview is short without changing its full notice',()=>{
 assert.match(extract('renderCurrentSetCards'),/card\._mepUpcomingPreview===true && card\.number==='119' \? 'Unannounced'/);
 assert.match(extract('withMepUpcomingPreviews'),/\['119','Currently Unannounced',unknownFront,'Currently Unannounced'\]/);
});
