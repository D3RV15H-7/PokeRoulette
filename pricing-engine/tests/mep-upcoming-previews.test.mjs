import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync('index.html','utf8');
const extract=n=>{const i=html.indexOf('function '+n+'(');assert.ok(i>=0,n);return html.slice(i,html.indexOf('\n}',i)+2);};
const c=vm.createContext({is30thClassicCollectionSet:()=>false,isBwPromoArtworkReference:()=>false,isFrenchOnlyDpPromo:()=>false});
for(const n of ['isUnreleasedMepNumberedRecord','withMepUpcomingPreviews','getDisplayedSetCardTotal','isUnreleasedEnglishPromo','getAvailableSetCardVariants','getOwnedSetCardVariants','isSetCardCollected','getSetCardVariantKey'])vm.runInContext(extract(n),c);
test('MEP forthcoming slots sort between 117 and 120 without changing released counts or generating ownership keys',()=>{
 const set={id:'mep',name:'MEP Black Star Promos',total:2},real=[{id:'mep-117',name:'Kyogre',number:'117'},{id:'mep-120',name:'Celebratory Fanfare',number:'120'}];
 const now=Date.parse('2026-12-29');
 const rows=c.withMepUpcomingPreviews(set,real,now);
 assert.deepEqual(Array.from(rows,r=>r.number),['117','118','119','120','121','122','123','124','125','126','127','128','129','130']);assert.equal(real.length,2);
 assert.equal(c.getDisplayedSetCardTotal(set,rows),2);
 for(const p of Array.from(rows).filter(x=>x._mepUpcomingPreview)){
  assert.ok(c.isUnreleasedEnglishPromo(p));assert.equal(c.getAvailableSetCardVariants(p).length,0);
  assert.equal(c.getOwnedSetCardVariants(p).length,0);assert.equal(c.isSetCardCollected(p),false);assert.equal(c.getSetCardVariantKey(p,'standard'),'');
 }
 assert.equal(rows[1].smallImg,'https://www.serebii.net/card/megapromos/118.jpg');
 assert.match(decodeURIComponent(rows[2].smallImg),/Currently.*Unannounced/);
 assert.equal(c.withMepUpcomingPreviews(set,rows,now).length,14);
 assert.equal(c.withMepUpcomingPreviews({id:'svp'},real),real);
 const released={id:'mep-118',number:'118',name:'Mega Rayquaza ex'};
 const future=c.withMepUpcomingPreviews(set,[...real,released],Date.parse('2027-02-12'));assert.equal(future.filter(r=>r.number==='118').length,1);assert.equal(future[1],released);
});
test('early provider entries are not collectible ahead of the confirmed release',()=>{
 vm.runInContext(extract('isUnreleasedMepNumberedRecord'),c);
 assert.equal(c.isUnreleasedMepNumberedRecord({id:'mep-118'},Date.parse('2027-02-11T23:59:59Z')),true);
 assert.equal(c.isUnreleasedMepNumberedRecord({id:'mep-118'},Date.parse('2027-02-12T00:00:00Z')),false);
 assert.equal(c.isUnreleasedMepNumberedRecord({id:'mep-119',name:'Currently Unannounced'}),true);
 assert.equal(c.isUnreleasedMepNumberedRecord({id:'svp-118'}),false);
});
test('grid caption for the unannounced preview is short without changing its full notice',()=>{
 assert.match(extract('renderCurrentSetCards'),/card\._mepUpcomingPreview===true && card\.name==='Currently Unannounced' \? 'Unannounced'/);
 assert.match(extract('withMepUpcomingPreviews'),/\['119','Currently Unannounced',unknownFront,'Currently Unannounced'\]/);
});

test('Flowing Fists previews have exact promo names, dates and credits without ownership',()=>{
 const set={id:'mep',name:'MEP Black Star Promos'};
 const before=Date.parse('2026-12-29');
 const rows=c.withMepUpcomingPreviews(set,[{id:'mep-121',number:'121',name:'Blastoise'},{id:'mep-131',number:'131',name:'Pokémon RUN Pikachu'}],before);
 assert.equal(rows.find(r=>r.number==='121').id,'mep-upcoming-121');
 assert.equal(rows.find(r=>r.number==='131').id,'mep-131');
 const specs=[['121','Blastoise','Dsuke','23 Jan'],['122','Machamp','Shiburingaru','23 Jan'],['123','Falinks','Alex Braun','23 Jan'],['124','Persian','telu','23 Jan'],['125','Tynamo','Saboteri','6 Feb'],['126','Wimpod','Tonji Matsuno','6 Feb'],['127','Riolu','Yoshioka','6 Feb']];
 for(const [number,name,artist,date] of specs){
  const p=rows.find(r=>r.number===number);
  assert.equal(p.name,name);assert.equal(p._mepUpcomingArtist,artist);assert.ok(p._mepUpcomingNotice.includes(date));assert.equal(c.getAvailableSetCardVariants(p).length,0);
  assert.equal(c.isUnreleasedMepNumberedRecord({id:'mep-'+number},before),true);
  const launch=Date.parse(number<'125'?'2027-01-23':'2027-02-06');
  assert.equal(c.isUnreleasedMepNumberedRecord({id:'mep-'+number},launch-1),true);
  assert.equal(c.isUnreleasedMepNumberedRecord({id:'mep-'+number},launch),false);
  const real={id:'mep-'+number,number,name};
  const launched=c.withMepUpcomingPreviews(set,[real],launch);
  assert.equal(launched.filter(r=>r.number===number).length,1);assert.equal(launched.find(r=>r.number===number),real);
 }
 assert.match(decodeURIComponent(rows.find(r=>r.number==='125').smallImg),/Artwork not yet/);
 for(const number of ['128','129','130']){const p=rows.find(r=>r.number===number);assert.equal(p.name,'Currently Unannounced');assert.ok(c.isUnreleasedMepNumberedRecord({id:'mep-'+number,name:p.name},before));}
});
