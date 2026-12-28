import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('Info puts Prices and Card Data ahead of Battle without moving other sections',()=>{
 const src=readFileSync('index.html','utf8'),section=src.slice(src.indexOf('id="infoAccordion"'),src.indexOf('// Keep the Info screen compact'));
 const titles=Array.from(section.matchAll(/<span class="info-accordion-heading"><strong>([^<]+)<\/strong>/g),m=>m[1]);
 assert.deepEqual(titles,['PokéRoulette Wheel','Collection &amp; Sets','Prices &amp; Card Data','Battle','Legal &amp; App Details']);
});
