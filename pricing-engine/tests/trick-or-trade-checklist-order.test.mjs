import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync('index.html','utf8');
const declaration=/const TRICK_OR_TRADE_CHECKLIST_ORDER = Object.freeze\((\{[^\n]+\})\);/.exec(html);
assert.ok(declaration);
const groups=JSON.parse(declaration[1]);
const supplemental=JSON.parse(/^const SUPPLEMENTAL_PROMO_SETS = Object.freeze\((\[.*\])\);$/m.exec(html)[1]);
const extract=name=>{const i=html.indexOf('function '+name+'(');assert.ok(i>=0);return html.slice(i,html.indexOf('\n}',i)+2);};
const order=runInNewContext(declaration[0]+'\n'+extract('orderTrickOrTradeChecklistCards')+'\n;orderTrickOrTradeChecklistCards');
const expected={
  tot22:['Trevenant','Litwick','Lampent','Chandelure','Mimikyu','Sinistea','Polteageist','Spinarak','Ariados','Darkrai','Hatenna','Cubone','Zubat','Murkrow','Gastly','Haunter','Gengar','Hattrem','Hatterene','Pikachu','Pumpkaboo','Gourgeist','Phantump','Mewtwo','Duskull','Dusclops','Dusknoir','Misdreavus','Mismagius','Nickit'],
  tot23:['Sinistea','Polteageist','Galarian Runerigus','Dhelmise','Duskull','Dusclops','Dusknoir','Lycanroc','Marshadow','Phantump','Trevenant','Litwick','Lampent','Chandelure','Gastly','Haunter','Gengar','Banette','Spectrier','Zubat','Houndoom','Shuppet','Drifloon','Drifblim','Greavard','Houndstone','Pikachu','Mismagius','Mimikyu','Murkrow'],
  tot24:['Sprigatito','Quaxly','Umbreon','Houndour','Houndoom','Darkrai','Fuecoco','Pumpkaboo','Gourgeist','Pikachu','Mimikyu','Greavard','Houndstone','Gengar','Scream Tail','Flutter Mane','Gastly','Haunter','Iron Jugulis','Phantump','Trevenant','Poltchageist','Sinistcha','Teal Mask Ogerpon','Litwick','Lampent','Chandelure','Munkidori','Fezandipiti','Okidogi']
};
for(const [setId,names] of Object.entries(expected)){
 test(setId+' exactly follows the 30-entry source checklist without changing card identities',()=>{
  const cards=supplemental.find(s=>s.id===setId).cards;
  assert.equal(groups[setId].length,30);assert.equal(new Set(groups[setId]).size,30);
  const reversed=[...cards].reverse();
  const sorted=Array.from(order(setId,reversed));
  assert.deepEqual(sorted.map(c=>c.name),names);
  assert.deepEqual(sorted.map(c=>c.id),groups[setId]);
  assert.deepEqual(reversed,[...cards].reverse());
  assert.ok(sorted.every(c=>cards.includes(c)));
 });
}
test('only Halloween releases reorder; unknown records retained and final grid/cached paths use checklist',()=>{
 const other=[{id:'sv02-1'},{id:'sv02-2'}];assert.equal(order('sv02',other),other);
 const unknown={id:'unknown'};assert.equal(order('tot24',[unknown,{id:groups.tot24[0]}])[1],unknown);
 const load=extract('loadSupplementalPromoCards');
 assert.match(load,/previous = orderTrickOrTradeChecklistCards\(setId,previous\)/);
 assert.match(load,/const cards = orderTrickOrTradeChecklistCards\(setId,info.cards.map/);
 assert.match(extract('orderMergedCollectorCards'),/return orderTrickOrTradeChecklistCards\(setId,cards\)/);
});
