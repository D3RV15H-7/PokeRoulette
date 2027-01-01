import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync('index.html','utf8');
test('pricing and legal explanatory paragraphs remain plain text; source links are separately expandable',()=>{
  const price=source.match(/<details class="info-accordion-card info-card-3">([\s\S]*?)<\/details>/)[1];
  assert.doesNotMatch(price,/Source credits:|CC BY 4\.0/);
  assert.match(price,/Prices update daily\./);
  assert.doesNotMatch(price,/Catalogue Health|catalogue-health\.html/);
  assert.doesNotMatch(price,/<a\b/);
  assert.match(price,/CM AVG30 \(30-day average\), then CM AVG7 \(7-day average\), CM Trend and TCGPlayer Trend/);
  const legal=source.match(/<details class="info-accordion-card info-card-4">([\s\S]*?)<details class="info-source-licences">([\s\S]*?)<\/details>/);
  assert.ok(legal);
  assert.match(legal[1],/Pricing data is supplied by Cardmarket and TCGplayer\./);
  assert.doesNotMatch(legal[1],/<a\b/);
  assert.match(legal[1],/Catalogue data includes adapted records from CardCorpus \(CC BY 4\.0\)/);
  assert.match(legal[2],/<summary>Source licences &amp; references<\/summary>/);
  assert.match(legal[2],/href="https:\/\/creativecommons\.org\/licenses\/by\/4\.0\/" rel="license noopener noreferrer"/);
  assert.match(legal[2],/href="https:\/\/github\.com\/tcgdex\/cards-database"/);
  assert.match(legal[2],/href="https:\/\/www\.cardcorpus\.com\/docs\/images"/);
  assert.match(legal[2],/href="https:\/\/www\.tcgplayer\.com\/"/);
});

test('Info page distinguishes live Pokémon data from the independent historical card catalogue',()=>{
  const wheel=source.match(/<details class="info-accordion-card info-card-0">([\s\S]*?)<\/details>/)[1];
  assert.match(wheel,/PokéAPI<\/strong> = Pokémon data and sprites\./);
  assert.match(wheel,/TCGdex<\/strong> = live card catalogue and imagery\./);
  assert.doesNotMatch(wheel,/Pokémon TCG Data|archived catalogue/);
  assert.match(wheel,/CardCorpus<\/strong> = historical card catalogue and printing scans for alternate\/promos\./);
  assert.doesNotMatch(wheel,/<a\b/);
});
