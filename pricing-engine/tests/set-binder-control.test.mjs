import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(name) {
  const i=html.indexOf('function '+name+'(');
  assert.ok(i>=0,name);
  return html.slice(i,html.indexOf('\n}',i)+2);
}
const ctx={activeSetCardLayout:'9'};
vm.createContext(ctx);
vm.runInContext(['getSetBinderLayoutLabel','getSetBinderLayoutIcon','getSetBinderControlsMarkup'].map(extract).join('\n'),ctx);
test('binder icons contain the actual number of pockets in the layout',()=>{
  for(const size of ['4','9','12']) {
    const icon=ctx.getSetBinderLayoutIcon(size);
    assert.equal((icon.match(/class="tcg-binder-pocket"/g)||[]).length,Number(size));
    assert.match(icon,/viewBox="0 0 36 36"/);
    assert.equal(ctx.getSetBinderLayoutLabel(size),size+' pocket');
  }
});
test('header control includes all options and defaults to closed',()=>{
  const markup=ctx.getSetBinderControlsMarkup();
  assert.match(markup,/Binder view/);
  assert.match(markup,/aria-expanded="false"/);
  assert.match(markup,/id="tcgSetBinderOptions" role="group" aria-label="Set card layout" hidden/);
  for(const option of ['default','4','9','12'])assert.match(markup,new RegExp('data-set-layout="'+option+'"'));
  assert.doesNotMatch(html,/tcg-set-layout-picker collection-segmented/);
});
