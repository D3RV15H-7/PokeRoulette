import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
const folder=fs.existsSync('assets/variant-artwork/manifest.json')?'assets/variant-artwork/':'../assets/variant-artwork/';
const require=createRequire(import.meta.url);
const corpus=require(resolve(folder,'cardcorpus-artwork.js'));
const read=path=>JSON.parse(fs.readFileSync(folder+path,'utf8'));
test('reviewed stamp spellings should not loosen finish, error or staff checks',()=>{
 for(const [native,key] of [['san_diego_comic_con_stamp','comic-con'],['winner_stamp','winner'],['gym_challenge_stamp','gym-challenge'],['pokemon_center_ny_stamp','pokemon-center-ny']]){
  const v={role:'special',stamp:native,finish:'non_holo'};
  assert.equal(corpus.sourceSignature(v,'english/wizards-black-star-promos'),JSON.stringify(['normal','','',[key]]));
  assert.equal(corpus.sourceSignature({...v,errorState:'unexpected_error'},'english/wizards-black-star-promos'),'');
  assert.equal(corpus.sourceSignature({...v,stamp:native+'-and-staff'},'english/wizards-black-star-promos'),'');
 }
});
test('the upright movie stamp is the base, with exact separate inverted and missing-stamp scans',()=>{
 const {byVariant}=read('manifest.json');
 const seen=new Set();
 for(const n of [2,3,4,5])for(const stamp of ['1st-movie','1st-movie-inverted','missing-stamp-error']){
  const key='basep-'+n+':v141:'+encodeURIComponent(JSON.stringify(['normal','','','standard',[stamp]]));
  const {image}=byVariant[key];assert.match(image,/^https:\/\/img\.cardcorpus\.com\/s1\/480\/[a-f0-9]{32}\.avif$/);
  assert.ok(!seen.has(image));seen.add(image);
  if(stamp==='1st-movie') assert.equal(image,byVariant['basep-'+n+':standard']?.image);
  else assert.notEqual(image,byVariant['basep-'+n+':standard']?.image);
 }
 assert.equal(seen.size,12);
});
