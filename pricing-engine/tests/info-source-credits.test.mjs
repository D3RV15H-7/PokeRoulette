import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync('index.html','utf8');
test('pricing and legal explanatory paragraphs remain plain text; source links are separately expandable',()=>{
  const price=source.match(/<details class="info-accordion-card info-card-3">([\s\S]*?)<\/details>/)[1];
  assert.match(price,/<p>Source credits: Pokémon TCG Data, CardCorpus \(CC BY 4\.0\), TCGplayer\.<\/p>/);
  assert.doesNotMatch(price,/<a\b/);
  assert.match(price,/Cardmarket Trend when reliable, then its 7-day average, then the exact TCGplayer Market price/);
  const legal=source.match(/<details class="info-accordion-card info-card-4">([\s\S]*?)<details class="info-source-licences">([\s\S]*?)<\/details>/);
  assert.ok(legal);
  assert.doesNotMatch(legal[1],/<a\b/);
  assert.match(legal[1],/Catalogue data includes archived historical records from the Pokémon TCG Data project and adapted records from CardCorpus \(CC BY 4\.0\)/);
  assert.match(legal[2],/<summary>Source licences &amp; references<\/summary>/);
  assert.match(legal[2],/href="https:\/\/creativecommons\.org\/licenses\/by\/4\.0\/" rel="license noopener noreferrer"/);
  assert.match(legal[2],/href="https:\/\/github\.com\/PokemonTCG\/pokemon-tcg-data"/);
  assert.match(legal[2],/href="https:\/\/www\.cardcorpus\.com\/docs\/images"/);
  assert.match(legal[2],/href="https:\/\/www\.tcgplayer\.com\/"/);
});

test('Info page distinguishes live Pokémon data from the archived card catalogue',()=>{
  const wheel=source.match(/<details class="info-accordion-card info-card-0">([\s\S]*?)<\/details>/)[1];
  assert.match(wheel,/PokéAPI<\/strong> = Pokémon data and sprites\./);
  assert.match(wheel,/TCGdex<\/strong> = live card catalogue and imagery\./);
  assert.match(wheel,/Pokémon TCG Data<\/strong> = archived catalogue for historical cards\./);
  assert.match(wheel,/CardCorpus<\/strong> = printing scans for alternate\/promos and additional card imagery\./);
  assert.doesNotMatch(wheel,/<a\b/);
});
