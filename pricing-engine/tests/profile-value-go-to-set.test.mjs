import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const html=await readFile('index.html','utf8');
const section=(start,end)=>html.slice(html.indexOf(start),html.indexOf(end,html.indexOf(start)));
function element(tag){
 const a={tag,children:[],attrs:{},style:{},disabled:false,appendChild(x){x.parent=this;this.children.push(x);return x;},
 setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);},
 focus(){this.focused=true;}};
 return a;
}
function fixture(sectionName='Sets'){
 const list={},row=element('li'),thumbnail=element('button');row.dataset={cardId:'30th-c-029'};
 const state={section:sectionName,list,details:{open:true},preview:null},account={style:{display:'flex'}};
 const sets=[{id:'30th',name:'30th Celebration'},{id:'me05',name:'Pitch Black'}],calls=[];
 let lookup=()=>Promise.resolve(sets);
 const context=vm.createContext({profileValueListStates:new Map([[list,state]]),document:{
  createElement:element,getElementById:id=>id==='accountModal'?account:null},
  normalizeSetMatchName:x=>String(x||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim(),activeTcgSet:null,
  verifiedCatalogueSetIdentity:x=>x,getMcDonaldsSetInfo:()=>null,setIllustratorTileArtwork:()=>{},
  fetchPhysicalTcgSets:()=>lookup(),openedFromDexModal:false,setsViewRequestId:0,
  openModal:(id,force)=>{calls.push(['modal',id,force]);account.style.display='none';},
  openTcgSet:set=>{calls.push(['set',set.id]);context.setsViewRequestId++;return Promise.resolve();},
  scrollToPreviewCardInSet:(card,set,req)=>calls.push(['scroll',card.id,set.id,req]),
  showToast:(msg,type)=>calls.push(['toast',msg,type])});
 vm.runInContext(section('const COLLECTOR_SUBSET_MERGES =','function collectorDisplaySetName('),context);
 vm.runInContext(section('function findSetForPreviewCard(','let zoomSetDetailsState='),context);
 vm.runInContext(section('function profileValueRowArtwork(','function appendProfileValueRows('),context);
 const lugia={id:'30th-c-029',setId:'30th-c',setName:'30th Classic Collection',name:'Lugia',number:'029'};
 return {context,state,row,thumbnail,lugia,calls,account,setLookup:f=>{lookup=f;},
  expand:(card=lugia)=>context.toggleProfileValuePreview(state,row,thumbnail,card,card.name)};
}
for(const sectionName of ['Sets','Dex'])test(sectionName+' inline preview links to the correct merged parent and same card',async()=>{
 const f=fixture(sectionName);f.expand();
 assert.equal(f.row.children.length,2);
 assert.equal(f.state.preview.go.textContent,'Go to set');
 assert.equal(f.thumbnail.attrs['aria-expanded'],'true');
 f.state.preview.go.onclick({stopPropagation(){}});
 await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(f.calls,[['modal','setsModal',true],['set','30th'],['scroll','30th-c-029','30th',1]]);
});
test('ordinary set navigation and collapse remove the button without changing the thumbnail',async()=>{
 const f=fixture();const c={id:'me05-116',setId:'me05',setName:'Pitch Black',number:'116',name:'Mega Darkrai ex'};
 f.expand(c);const p=f.state.preview;await f.context.openProfileValuePreviewSet(f.state,p,c);
 assert.deepEqual(f.calls,[['modal','setsModal',true],['set','me05'],['scroll','me05-116','me05',1]]);
 f.account.style.display='flex';p.large.onclick();
 assert.equal(f.row.children.length,0);assert.equal(f.thumbnail.attrs['aria-expanded'],'false');assert.equal(f.thumbnail.focused,true);
});
test('closing the preview cancels a pending navigation and duplicate taps cannot navigate twice',async()=>{
 const f=fixture();let resolve;f.setLookup(()=>new Promise(r=>{resolve=r;}));f.expand();
 const preview=f.state.preview,first=f.context.openProfileValuePreviewSet(f.state,preview,f.lugia);
 assert.equal(preview.go.disabled,true);await f.context.openProfileValuePreviewSet(f.state,preview,f.lugia);
 preview.large.onclick();resolve([{id:'30th',name:'30th Celebration'}]);await first;
 assert.deepEqual(f.calls,[]);assert.equal(f.row.children.length,0);
});
test('unavailable catalogue destination shows a warning and re-enables the button',async()=>{
 const f=fixture();f.setLookup(()=>Promise.resolve([]));f.expand();const p=f.state.preview;
 await f.context.openProfileValuePreviewSet(f.state,p,f.lugia);
 assert.equal(f.calls[0][0],'toast');assert.equal(p.go.disabled,false);assert.equal(p.go.attrs['aria-busy'],undefined);
});
