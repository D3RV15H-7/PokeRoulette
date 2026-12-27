import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const source = html.slice(html.indexOf('const dexCardSnapshots ='), html.indexOf('// Display formatting only:'));
const screamTail = {name: 'Scream Tail', id: 985};
const pikachu = {name: 'Pikachu', id: 25};
const complete = [{id: 'svp-065'}, {id: 'sv6-197'}, {id: 'sv6-094'}, {id: 'sv8pt5-042'}, {id: 'sv4-086'}, {id: 'sv5-077'}];
const down = () => { throw new Error('Both providers unavailable'); };

function harness(...requests) {
  const grid = {innerHTML: '', scrollTop: 0};
  const modal = {style: {display:'none'}};
  const calls = [], delays = [];
  const ctx = {
    dexCardsRequestId: 0, zoomDexReturnCardId: null,
    tcgCardListStatus: new WeakMap(),
    getCleanNationalDexName: name => name,
    setBoundedCache: (map, key, value) => map.set(key, value),
    resetHubModalPull() {}, cancelDexCardsTopScroll() {}, updateDexCardsBackTop() {},
    document: {getElementById: id => id === 'dexCardsModal' ? modal : grid},
    paintCatalogueWhenReady: (_, paint) => paint(), sortCardsList() {}, sortDexCardResults:cards=>cards, dexCardSortMode:'collection',
    updateDexCardsTitle() {},
    renderDexCardsGrid: cards => { grid.innerHTML = cards.map(card => card.id).join(','); },
    fetchTcgCardsData: async (...args) => {
      calls.push(args);
      return requests.shift()(...args);
    },
    setTimeout: resume => delays.push(resume)
  };
  // Match the production predicate even when called without an explicit status.
  ctx.isTcgCardListIncomplete = (cards, status = ctx.tcgCardListStatus.get(cards)) =>
    Boolean(status?.partial || status?.pending);
  const open = runInNewContext(source + '\nopenDexCardsModal', ctx);
  return {open, grid, modal, calls, delays, ctx};
}

test('a short Dex grid keeps fixed gaps rather than stretching its rows', () => {
  assert.match(html, /\.dex-cards-grid\s*\{[^}]*align-content:\s*start;/);
});

test('Scream Tail reopens with the last usable grid through a provider outage', async () => {
  const h = harness((_, __, ___, paint) => {paint(complete); return complete;}, down);
  await h.open(screamTail);
  const shown = h.grid.innerHTML;
  assert.match(shown, /svp-065/);
  h.modal.style.display = 'none';
  const reopening = h.open(screamTail);
  assert.equal(h.grid.innerHTML, shown);
  await reopening;
  assert.equal(h.grid.innerHTML, shown);
  assert.equal(h.delays.length, 0);
});

test('empty lookup recovers automatically, and leaves a deliberate zero result alone', async () => {
  const h = harness(down, () => complete, () => []);
  const open = h.open(screamTail);
  await new Promise(resolve => setImmediate(resolve));
  assert.match(h.grid.innerHTML, /Retrying/);
  h.delays.shift()();
  await open;
  assert.match(h.grid.innerHTML, /svp-065/);
  assert.deepEqual(h.calls.map(call => [call[2], call[4]]), [[false, undefined], [true, 12000]]);
  await h.open(pikachu);
  assert.equal(h.delays.length, 0);
  assert.doesNotMatch(h.grid.innerHTML, /svp-065/);
});

test('incomplete empty refresh preserves visible cards and navigation cancels pending retries', async () => {
  const partial = [];
  const h = harness(() => complete, () => partial, down, () => [{id:'pikachu'}]);
  h.ctx.tcgCardListStatus.set(partial, {partial: true});
  await h.open(screamTail);
  const shown = h.grid.innerHTML;
  await h.open(screamTail, true);
  assert.equal(h.grid.innerHTML, shown);
  const obsolete = h.open({name:'Raichu', id:26});
  await new Promise(resolve => setImmediate(resolve));
  await h.open(pikachu);
  h.delays.shift()();
  await obsolete;
  assert.equal(h.grid.innerHTML, 'pikachu');
  assert.equal(h.calls.length, 4);
});
