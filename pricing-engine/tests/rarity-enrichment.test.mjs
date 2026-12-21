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
  return {tag,children:[],attributes:{},listeners:{},setAttribute(k,v){this.attributes[k]=v;},removeAttribute(k){delete this.attributes[k];},
    addEventListener(k,fn){this.listeners[k]=fn;},append(...children){this.children.push(...children);},
    replaceChildren(...children){this.children=children;}};
}
Object.assign(sandbox,{
  collectorDisplaySetName:c=>c.setName,
  getCardDisplayNumber:c=>c.number,
  isUnreleasedEnglishPromo:c=>c.unreleased,
});
sandbox.document.createElement=element;
sandbox.document.createElementNS=(_ns,tag)=>element(tag);
sandbox.document.getElementById=()=>null;
vm.runInContext(source.slice(metaStart,metaEnd),sandbox);


function renderRarityCase(card){
  const meta=element('div');
  const action=element('div');
  sandbox.renderZoomCardMeta(meta,card,action);
  assert.equal(meta.children.length,2);
  assert.equal(meta.children[1].className,'tcg-zoom-meta-number');
  return {meta,action};
}
test('all nine guide symbols use a verified catalogue rarity',async()=>{
  await sandbox.loadPublishedCardRarities();
  const cases=[
    ['common','●','Common'],['uncommon','◆','Uncommon'],['rare','★','Rare'],
    ['double rare','★★','Double Rare'],['ultra rare','★★','Ultra Rare'],
    ['illustration rare','★','Illustration Rare (IR)'],
    ['special illustration rare','★★','Special Illustration Rare (SIR)'],
    ['hyper rare','★★★','Hyper Rare'],
    ['mega hyper rare','✧','Mega Hyper Rare'],
  ];
  for(const [key,symbol,name] of cases){
    const [id,row]=Object.entries(record.cards).find(([,r])=>r.rarity.toLowerCase()===key&&/^(sv|me)\d/.test(r.setId));
    const card={id,name:row.name,number:row.number,setName:'Test Set'};
    const {meta,action}=renderRarityCase(card);
    const [label,number]=meta.children;
    const [button]=action.children;
    assert.equal(label.textContent,'Test Set');
    assert.equal(number.textContent,`#${row.number}`);
    assert.equal(button.tag,'button');
    const svg=button.children[0].children[0];
    assert.equal(svg.tag,'svg');
    assert.equal(svg.children.length,[...symbol].length);
    if(symbol==='●'){
      const dot=svg.children[0].children[0];
      assert.equal(dot.tag,'circle');
      assert.equal(dot.attributes.cx,dot.attributes.cy);
    }
    assert.equal(button.attributes['aria-label'],name+'; open rarity guide');
    assert.equal(button.attributes['aria-expanded'],'false');
    const list=element('ul'),guide={hidden:true}, extra={},variants=element('div');
    sandbox.document.getElementById=id=>({tcgRarityGuide:guide,tcgRarityGuideList:list,tcgRarityGuideExtra:extra,
      tcgZoomVariants:variants,zoomRarityAction:{querySelector:()=>button}})[id];
    sandbox.stopZoomAutoplay=()=>{};
    button.listeners.click();
    assert.equal(list.children.length,cases.length+1);
    assert.deepEqual(list.children.map(r=>r.children[1].textContent),[...cases.map(row=>row[2]),'Rainbow Rare (Legacy)']);
    assert.equal(list.children.find(r=>r.attributes['aria-current']==='true').children[1].textContent,name);
    assert.equal(guide.hidden,false);
    assert.ok(Object.hasOwn(variants.attributes,'inert'));
    assert.equal(button.attributes['aria-expanded'],'true');
    button.listeners.click();
    assert.equal(guide.hidden,true);
    assert.ok(!Object.hasOwn(variants.attributes,'inert'));
    assert.equal(button.attributes['aria-expanded'],'false');
    for(const wrong of [{id:'wrong-set-'+row.number},{name:'Other Card'},{number:'999999'},{unreleased:true}]){
      assert.equal(renderRarityCase({...card,rarity:name,...wrong}).action.children.length,0);
    }
  }
});
test('verified Cosmic Eclipse 258 uses one silver star, not a blanket Secret Rare mapping',async()=>{
  await sandbox.loadPublishedCardRarities();
  const row=record.cards['sm12-258'];
  assert.ok(row,'requires the Cosmic Eclipse #258 catalogue record');
  const sample={id:'sm12-258',name:row.name,number:row.number,setName:'Cosmic Eclipse'};
  const result=sandbox.resolveZoomRarityGuideRow(sample);
  assert.equal(result.join('|'),'Rainbow Rare (Legacy)|★|silver|legacy rainbow rare');
  assert.equal(sandbox.resolveZoomRarityGuideRow({...sample,number:'257'}),null);
  const [id,other]=Object.entries(record.cards).find(([id,r])=>id!=='sm12-258'&&r.setId==='sm12'&&r.rarity.toLowerCase()==='secret rare');
  assert.notEqual(sandbox.resolveZoomRarityGuideRow({id,name:other.name,number:other.number})[3],'legacy rainbow rare');
});
test('legacy Ultra Rare never gets the modern two-silver-star symbol',async()=>{
  await sandbox.loadPublishedCardRarities();
  const [id,row]=Object.entries(record.cards).find(([,r])=>r.rarity.toLowerCase()==='ultra rare'&&/^sm\d/.test(r.setId));
  const {action}=renderRarityCase({id,name:row.name,number:row.number,setName:'Legacy Set'});
  assert.equal(action.children[0].children[0].className,'tcg-rarity-guide-symbol neutral');
  assert.equal(action.children[0].attributes['aria-label'],'Ultra Rare; open rarity guide');
});

test('exact Delta Reign Energy aliases match only their verified number',async()=>{
  await sandbox.loadPublishedCardRarities();
  for(const [number,name] of [['132','Bubbly W Energy'],['133','Growing G Energy'],['134','Nitro R Energy']]){
    const id='me06-'+number;
    if(!record.cards[id])continue; // The bundled snapshot can predate Delta Reign.
    const row=record.cards[id];
    assert.equal(sandbox.resolvePublishedCardRarity({id,name,number}).rarity,row.rarity);
    assert.equal(sandbox.resolvePublishedCardRarity({id,name,number:'001'}),null);
    assert.equal(sandbox.resolvePublishedCardRarity({id,name:'Different Energy',number}),null);
  }
});
