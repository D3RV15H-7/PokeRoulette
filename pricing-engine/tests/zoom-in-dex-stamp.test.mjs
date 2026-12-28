import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(name){const i=html.indexOf('function '+name+'(');assert.ok(i>=0);return html.slice(i,html.indexOf('\n}',i)+2);}
test('Sets viewer references the exact owned Dex card, not Sets or species ownership',()=>{
 const stamp={hidden:true,attrs:{},setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];if(k==='title')delete this.title;}};
 const versions=[{key:'standard',label:'Holo'},{key:'reverseHolo',label:'Reverse Holo'}];
 const owned=new Set(['sv10.5b-117']);const c={document:{getElementById:()=>stamp},activeTcgSet:{id:'sv10.5b'},isUnreleasedEnglishPromo:card=>!!card.unreleased,isCardCollected:card=>owned.has(card.id),getAvailableSetCardVariants:()=>versions,getOwnedDexPrintingKeys:()=>['reverseHolo'],getSetVariantDisplayLabel:(_,v)=>v.label};
 vm.createContext(c);vm.runInContext(extract('isSetCardPreviewContext'),c);vm.runInContext(extract('paintZoomInDexStamp'),c);
 c.paintZoomInDexStamp({id:'sv10.5b-117',name:'Musharna'},versions);assert.equal(stamp.hidden,false);assert.equal(stamp.title,'In Dex: Reverse Holo');
 c.paintZoomInDexStamp({id:'different',name:'Musharna'},versions);assert.equal(stamp.hidden,true);assert.equal(stamp.attrs['aria-label'],undefined);
 c.paintZoomInDexStamp({id:'sv10.5b-117',unreleased:true},versions);assert.equal(stamp.hidden,true);
 c.activeTcgSet=null;c.paintZoomInDexStamp({id:'sv10.5b-117'},versions);assert.equal(stamp.hidden,true);
 c.smartSearchReturn=true;c.paintZoomInDexStamp({id:'sv10.5b-117'},versions);assert.equal(stamp.hidden,false);c.smartSearchReturn=false;
 c.activeTcgSet={id:'sv10.5b'};owned.clear();c.paintZoomInDexStamp({id:'sv10.5b-117'},versions);assert.equal(stamp.hidden,true);
 assert.match(extract('renderZoomVariantLinks'),/paintZoomInDexStamp\(card,options\)/);
 assert.match(extract('updateCounts'),/paintZoomInDexStamp\(currentCardsList\[currentZoomIndex\]\)/);
});
test('artist caption aligns explicit set and number elements on a common centred row',()=>{
 assert.match(extract('renderIllustratorPreview'),/caption.replaceChildren\(setLabel,number\)/);
 assert.match(html,/#illustratorPreviewSet\{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;/);
 assert.match(html,/\.illustrator-preview-number\{display:inline-flex;align-items:center;/);
});
