import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync('index.html','utf8');
const extract=name=>{const i=html.indexOf('function '+name+'(');assert.ok(i>=0);return html.slice(i,html.indexOf('\n}',i)+2);};
test('wheel stamp uses shared viewer appearance and only shows on owned species',()=>{
 assert.match(html,/<span id="cardTick" class="zoom-in-dex-stamp wheel-in-dex-stamp" hidden>In Dex<\/span>/);
 assert.match(html,/<span id="zoomInDexStamp" class="zoom-in-dex-stamp" hidden>In Dex<\/span>/);
 assert.match(html,/\.zoom-in-dex-stamp\[hidden\]\{display:none!important;\}/);
 assert.match(html,/\.zoom-in-dex-stamp\{[^}]*border:1px dashed[^}]*pointer-events:none;/);
 const stamp={hidden:true};const {updateBtn}=runInNewContext(extract('updateBtn')+'\n;({updateBtn})',{document:{getElementById:id=>id==='cardTick'?stamp:null}});
 updateBtn(true);assert.equal(stamp.hidden,false);updateBtn(false);assert.equal(stamp.hidden,true);
 assert.match(extract('renderCard'),/updateBtn\(memCol\.has\(parseInt\(p.id, 10\)\)\)/);
 assert.match(extract('saveLocalState'),/updateBtn\(memCol\.has\(parseInt\(curId, 10\)\)\)/);
 assert.doesNotMatch(html,/class="tick-badge" id="cardTick"/);
});
