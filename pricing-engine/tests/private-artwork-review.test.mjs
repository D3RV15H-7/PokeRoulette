import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
const asset='assets/variant-artwork/private-artwork-review.js';
const source=readFileSync(existsSync(asset)?asset:existsSync('../'+asset)?'../'+asset:'private-artwork-review.js','utf8');
const pagePath=existsSync('pricing-engine/catalogue-health.html')?'pricing-engine/catalogue-health.html':existsSync('../pricing-engine/catalogue-health.html')?'../pricing-engine/catalogue-health.html':'dashboard.html';
const html=readFileSync(pagePath,'utf8');
class Node {
 constructor(tag){this.tag=tag;this.hidden=false;this.children=[];this.events={};this.attrs={};this.checked=false;this.textContent='';this.value='';this.files=[];}
 append(...xs){this.children.push(...xs)}
 replaceChildren(...xs){this.children=[...xs]}
 addEventListener(k,f){this.events[k]=f}
 setAttribute(k,v){this.attrs[k]=v}
 removeAttribute(k){delete this[k];delete this.attrs[k]}
 click(){return this.events.click?.({})}
 showModal(){this.open=true}
 close(){this.open=false;this.events.close?.({})}
 emit(k){return this.events[k]?.({})}
}
const rec={id:'fixture-001|reverseHolo',sid:'fixture',set:'Fixture set',name:'Fixture card',number:'001',label:'Reverse Holo',category:'reverse',base:'https://img.cardcorpus.com/s1/480/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.avif',candidates:[{source:'Pokumon',img:'https://media.pokumon.com/example.webp',url:'https://pokumon.com/card/fixture/',label:'Reverse Holo',quality:'variant source photo'}]};
const issue={kind:'missing-artwork',severity:'confirmed',cardId:'fixture-001',variantKey:'reverseHolo',setId:'fixture',setName:rec.set,name:rec.name,number:rec.number,label:rec.label,category:rec.category};
const raw={schemaVersion:1,purpose:'pokeroulette-private-artwork-review',generatedAt:'2026-12-31T14:00:00Z',records:[rec]};
const count=(node,tag)=> (node.tag===tag?1:0)+node.children.reduce((a,n)=>a+(typeof n==='object'?count(n,tag):0),0);
function fixture(uid='fixture-owner',values=new Map()){
 const nodes=new Map(),by=id=>{if(!nodes.has(id))nodes.set(id,new Node(id));return nodes.get(id)};
 let cb;const auth={currentUser:uid?{uid}:null,onAuthStateChanged(f){cb=f;}};
 const firestore={collection(n){assert.equal(n,'artworkUploadTrial');return {doc(id){assert.equal(id,'config');return {get:async()=>({exists:true,data:()=>({schemaVersion:1,ownerUid:'fixture-owner'})})}}}}};
 const conn={objectStoreNames:{contains:()=>true},close(){},transaction(){
  const tx={objectStore(){return {get:k=>req(k,'read'),put:(v,k)=>req(k,'write',v),delete:k=>req(k,'delete')}}};
  function req(k,mode,v){let r={};queueMicrotask(()=>{if(mode==='write')values.set(k,v);if(mode==='delete')values.delete(k);r.result=values.get(k);r.onsuccess?.();tx.oncomplete?.()});return r;}return tx;
 }};
 const indexedDB={open(){const req={result:conn};queueMicrotask(()=>req.onsuccess?.());return req}};
 const firebase={apps:[{}],auth:()=>auth,firestore:()=>firestore};
 const ctx=vm.createContext({URL,window:{firebase,indexedDB},firebase,indexedDB,document:{getElementById:by,createElement:tag=>new Node(tag)},renderIssues:()=>{}});
 vm.runInContext(source,ctx);
 return {ctx,by,values,api:ctx.window.PokePrivateReview,async setUser(next){auth.currentUser=next?{uid:next}:null;await cb(auth.currentUser);},async import(data){by('privateReviewFile').files=[{size:JSON.stringify(data).length,text:async()=>JSON.stringify(data)}];await by('privateReviewFile').emit('change');}};
}
test('owner imports exact candidate references, opens inline pairs, retains file locally and signs out without access',async()=>{
 const f=fixture();await f.setUser('fixture-owner');
 f.api.report({issues:[issue]});
 assert.equal(f.by('privateReviewControls').hidden,false);
 await f.import(raw);
 assert.equal(f.by('privateReviewStatus').textContent,'1 with candidate images · 0 no candidate yet');
 assert.ok(f.values.has('fixture-owner'));
 const article=new Node('article');f.api.mount(article,issue);
 assert.equal(count(article,'img'),0);assert.equal(article.children.length,1);
 const toggle=article.children[0].children[0];toggle.click();assert.equal(count(article,'img'),2);
 assert.equal(toggle.attrs['aria-expanded'],'true'); toggle.click();assert.equal(count(article,'img'),0);
 f.by('privateReviewOnly').checked=true;assert.equal(f.api.allowIssue(issue),true);
 assert.equal(f.api.allowIssue({...issue,number:'002'}),false);
 const other=new Node('article');f.api.mount(other,{...issue,variantKey:'standard'});assert.equal(other.children.length,0);
 const restored=fixture('fixture-owner',f.values);await restored.setUser('fixture-owner');restored.api.report({issues:[issue]});
 assert.match(restored.by('privateReviewStatus').textContent,/1 with candidate images/);
 await restored.setUser('other-user');assert.equal(restored.by('privateReviewControls').hidden,true);
 const hidden=new Node('article');restored.api.mount(hidden,issue);assert.equal(hidden.children.length,0);
});
test('non-owner cannot import, invalid URL rejected, neither changes catalogue or upload queue',async()=>{
 const x=fixture('other');await x.setUser('other');await x.import(raw);assert.equal(x.values.size,0);
 const f=fixture();await f.setUser('fixture-owner');f.api.report({issues:[issue]});
 await f.import({...raw,records:[{...rec,candidates:[{...rec.candidates[0],img:'https://untrusted.example/photo.png'}]}]});
 assert.equal(f.values.size,0);assert.match(f.by('privateReviewMessage').textContent,/unsupported candidate/);
 assert.ok(!/runTransaction|\.set\(payload|firebase\.storage\(/.test(source));
 assert.ok(html.includes('window.PokePrivateReview?.mount(node,i)'));assert.ok(html.includes('privateReviewControls" hidden'));
});
test('old Reverse wording survives the label-only update without matching a different printing',async()=>{
 const f=fixture();await f.setUser('fixture-owner');f.api.report({issues:[issue]});
 await f.import({...raw,records:[{...rec,label:'Reverse'}]});
 assert.match(f.by('privateReviewStatus').textContent,/1 with candidate images/);
 f.by('privateReviewOnly').checked=true;
 assert.equal(f.api.allowIssue(issue),true);
 assert.equal(f.api.allowIssue({...issue,label:'Cosmos Reverse Holo'}),false);
 assert.equal(f.api.allowIssue({...issue,variantKey:'wrong'}),false);
 assert.equal(f.api.allowIssue({...issue,category:'alternate'}),false);
});

test('owner without candidate sees base and clearly labelled empty suggested printing, never simulated art',async()=>{
 const f=fixture();await f.setUser('fixture-owner');f.api.report({issues:[issue]});
 await f.import({...raw,records:[{...rec,candidates:[]}]});
 const row=new Node('article');f.api.mount(row,issue);const toggle=row.children[0].children[0];assert.equal(toggle.textContent,'View base artwork');
 toggle.click();assert.equal(count(row,'img'),1);assert.equal(f.api.allowIssue(issue),true);
 f.by('privateReviewOnly').checked=true;assert.equal(f.api.allowIssue(issue),false);
});
