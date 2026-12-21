import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync('index.html','utf8');
const start=source.indexOf('let publishedRarityIndex=null;'),end=source.indexOf('function cardRarityDisplay(card) {');
assert.ok(start>0 && end>start);
const sandbox={fetch:async()=>({ok:true,json:async()=>JSON.parse(readFileSync('data/card-rarities-v1.json','utf8'))}),URL,document:{baseURI:'https://pokeroulette.co.uk/'},getRarityScore:()=>10};
vm.createContext(sandbox);vm.runInContext(source.slice(start,end),sandbox);
const record=JSON.parse(readFileSync('data/card-rarities-v1.json','utf8'));
const sample=Object.entries(record.cards).find(([,v])=>v.rarity==='Double rare'&&v.name&&v.number);
assert.ok(sample,'requires real Double Rare from source');
const [id,v]=sample;
test('catalogue has audited card identities',()=>{assert.ok(Object.keys(record.cards).length>=20000);assert.equal(record.schemaVersion,1);});
test('loads published catalogue and exact match',async()=>{await sandbox.loadPublishedCardRarities();const card={id,name:v.name,number:v.number,rarity:'Rare'};assert.equal(sandbox.enrichCardPublishedRarity(card),true);assert.equal(card.rarity,'Double rare');});
test('does not overwrite a different name with the same id',()=>{const card={id,name:'Definitely not the same Pokémon',number:v.number,rarity:'Rare'};assert.equal(sandbox.enrichCardPublishedRarity(card),false);assert.equal(card.rarity,'Rare');});
test('does not overwrite a different printing number',()=>{const card={id,name:v.name,number:'99999',rarity:'Rare'};assert.equal(sandbox.enrichCardPublishedRarity(card),false);});
test('does not invent a rarity for unknown cards',()=>{const card={id:'unknown-001',name:'Unknown',number:'001',rarity:'Unknown'};assert.equal(sandbox.enrichCardPublishedRarity(card),false);assert.equal(card.rarity,'Unknown');});
test('numeric card numbers with leading zeroes match safely',()=>{const candidate=Object.entries(record.cards).find(([,r])=>/^0+\d+$/.test(r.number));assert.ok(candidate);const [k,r]=candidate;const c={id:k,name:r.name,number:String(Number(r.number))};assert.ok(sandbox.enrichCardPublishedRarity(c));});

const metaStart=source.indexOf('const ZOOM_RARITY_GUIDE_ROWS=');
const metaEnd=source.indexOf('function renderZoomCardIdentity(',metaStart);
assert.ok(metaStart>0 && metaEnd>metaStart);
function element(tag){
  return {tag,children:[],attributes:{},listeners:{},setAttribute(k,v){this.attributes[k]=v;},
    addEventListener(k,fn){this.listeners[k]=fn;},append(...children){this.children.push(...children);},
    replaceChildren(...children){this.children=children;}};
}
Object.assign(sandbox,{
  collectorDisplaySetName:c=>c.setName,
  getCardDisplayNumber:c=>c.number,
  isUnreleasedEnglishPromo:c=>c.unreleased,
});
sandbox.document.createElement=element;
vm.runInContext(source.slice(metaStart,metaEnd),sandbox);

test('viewer shows gold-star guide buttons only for exact catalogue matches',async()=>{
  await sandbox.loadPublishedCardRarities();
  const samples=[['illustration rare','IR','Illustration Rare'],
    ['special illustration rare','SIR','Special Illustration Rare']];
  const meta=element('div');
  for(const [rarity,short,full] of samples){
    const sample=Object.entries(record.cards).find(([,r])=>r.rarity.toLowerCase()===rarity);
    assert.ok(sample,'requires a real '+full+' record');
    const [id,row]=sample;
    const card={id,name:row.name,number:row.number,setName:'Test Set'};
    sandbox.renderZoomCardMeta(meta,card);
    assert.equal(meta.children[0].textContent,'Test Set');
    assert.equal(meta.children[1].children[0],`· #${row.number} `);
    const trigger=meta.children[1].children[1];
    assert.equal(trigger.tag,'button');
    assert.equal(trigger.attributes['aria-haspopup'],'dialog');
    assert.equal(trigger.attributes['aria-label'],full+' ('+short+'); open rarity guide');
    assert.equal(trigger.children[0].textContent,short==='IR'?'★':'★★');
    assert.equal(trigger.textContent,undefined);
    const list=element('ul'),dialog={open:false,showModal(){this.open=true;}};
    sandbox.document.getElementById=id=>id==='tcgRarityGuide'?dialog:list;
    sandbox.stopZoomAutoplay=()=>{};
    trigger.listeners.click();
    assert.ok(dialog.open);
    assert.equal(list.children.length,8);
    const current=list.children.find(row=>row.className==='is-current');
    assert.equal(current.children[1].textContent,full+' ('+short+')');
    for(const wrong of [{id:'not-the-same-set-'+row.number},{name:'Other Card'},{number:'999999'},{unreleased:true}]){
      sandbox.renderZoomCardMeta(meta,{...card,rarity:full,...wrong});
      assert.equal(meta.children.length,1);
    }
  }
  sandbox.renderZoomCardMeta(meta,{id,name:v.name,number:v.number,setName:'Test Set',rarity:'Illustration Rare'});
  assert.equal(meta.children[0].textContent,`Test Set · #${v.number}`);
  assert.equal(meta.children.length,1);
});
