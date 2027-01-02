import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
const rel='assets/variant-artwork/artwork-upload-trial.js';
const source=readFileSync(existsSync(rel)?rel:existsSync('../'+rel)?'../'+rel:'artwork-upload-trial.js','utf8');
const page='pricing-engine/catalogue-health.html';
const html=readFileSync(existsSync(page)?page:existsSync('../'+page)?'../'+page:'catalogue-health.html','utf8');
class Node{
 constructor(tag){this.tag=tag;this.hidden=false;this.children=[];this.events={};this.attrs={};this.textContent='';this.value='';this.checked=false;this.disabled=false;}
 addEventListener(key,fn){this.events[key]=fn;}
 setAttribute(k,v){this.attrs[k]=v;}
 append(...xs){this.children.push(...xs);}
 emit(k){return this.events[k]?.({preventDefault(){}});}
 close(){this.open=false;}
}
function fixture(){
 const nodes=new Map(),by=id=>{if(!nodes.has(id))nodes.set(id,new Node(id));return nodes.get(id);};
 const owner='owner-id',calls=[];
 let check,verifyFailure=false,signInFailure=false;
 const auth={currentUser:null,onAuthStateChanged(fn){check=fn;},setPersistence:async p=>calls.push(['persist',p]),
  async signInWithEmailAndPassword(email,password){
   calls.push(['signIn',email]);if(signInFailure)throw {code:'auth/wrong-password'};
   this.currentUser={uid:owner};await check(this.currentUser);
  },
  async signOut(){this.currentUser=null;await check(null);}
 };
 const query={orderBy(){return this;},where(){return this;},limit(){return this;},get:async()=>({docs:[]})};
 const db={collection(name){if(name==='artworkUploadTrial')return {doc:()=>({get:async()=>{if(verifyFailure)throw Error('offline');return {exists:true,data:()=>({schemaVersion:1,ownerUid:owner,enabled:true,queueEnabled:true})}}})};assert.equal(name,'artworkUploadQueue');return query;}};
 const authfn=()=>auth;authfn.Auth={Persistence:{LOCAL:'local'}};
 const firebase={apps:[],initializeApp(){this.apps.push({});},auth:authfn,firestore:()=>db};
 const ctx=vm.createContext({firebase,window:{},document:{getElementById:by,createElement:tag=>new Node(tag)},renderIssues:()=>{}});
 vm.runInContext(source,ctx);
 const issue={kind:'missing-artwork',severity:'confirmed',cardId:'xy7-67',variantKey:'reverseHolo',setId:'xy7',setName:'Ancient Origins',name:'Porygon-Z',number:'67',label:'Reverse Holo',category:'reverse',isDefault:false};
 const report={status:'ready',generatedAt:new Date().toISOString()};
 const mount=(i=issue,r=report)=>{const node=new Node('article');ctx.window.PokeArtworkTrial.mount(node,i,r);return node;};
 return {by,mount,report,issue,calls,async setUser(uid){auth.currentUser=uid?{uid}:null;await check(auth.currentUser);},verify(v){verifyFailure=v;},failLogin(v){signInFailure=v;}};
}
test('separate home-screen session can sign in directly and the verified owner can upload exact missing printing',async()=>{
 const f=fixture();await f.setUser(null);assert.equal(f.by('artworkAccessForm').hidden,false);assert.match(f.by('artworkAccessStatus').textContent,/Sign in with your existing/);
 assert.equal(f.mount().children.length,0);
 f.by('artworkAccessEmail').value='owner@example.invalid';f.by('artworkAccessPassword').value='synthetic-password';
 await f.by('artworkAccessForm').emit('submit');
 assert.deepEqual(f.calls,[['persist','local'],['signIn','owner@example.invalid']]);assert.equal(f.by('artworkAccessPassword').value,'');
 assert.equal(f.by('artworkAccessForm').hidden,true);assert.match(f.by('artworkAccessStatus').textContent,/Owner signed in/);
 const a=f.mount();assert.equal(a.children[0].textContent,'+ Add Artwork');assert.match(a.children[0].attrs['aria-label'],/Porygon-Z Reverse Holo/);
 assert.equal(f.mount({...f.issue,kind:'missing-price'}).children.length,0);
 await f.by('artworkAccessSignOut').emit('click');assert.equal(f.by('artworkAccessForm').hidden,false);assert.equal(f.mount().children.length,0);
});
test('non-owner and failed verification never expose upload controls; access retry is explicit',async()=>{
 const f=fixture();await f.setUser('not-owner');assert.match(f.by('artworkAccessStatus').textContent,/not authorised/);assert.equal(f.mount().children.length,0);
 f.verify(true);await f.setUser('owner-id');assert.equal(f.by('artworkAccessRetry').hidden,false);assert.equal(f.mount().children.length,0);
 f.verify(false);await f.by('artworkAccessRetry').emit('click');await new Promise(r=>setImmediate(r));
 assert.equal(f.mount().children[0].textContent,'+ Add Artwork');
});
test('failure clears password and retains form, not an unverified upload state',async()=>{
 const f=fixture();await f.setUser(null);f.failLogin(true);
 f.by('artworkAccessEmail').value='owner@example.invalid';f.by('artworkAccessPassword').value='synthetic-password';await f.by('artworkAccessForm').emit('submit');
 assert.equal(f.by('artworkAccessForm').hidden,false);assert.equal(f.by('artworkAccessPassword').value,'');assert.match(f.by('artworkAccessStatus').textContent,/Sign-in failed/);assert.equal(f.mount().children.length,0);
});
test('standalone dashboard renders auth prompt, private import and upload modal and cache-busted scripts',()=>{
 assert.match(html,/id="artworkAccessForm" hidden/);assert.match(html,/id="artworkAccessPassword" type="password" autocomplete="current-password"/);
 assert.match(html,/id="privateReviewControls" hidden/);assert.match(html,/id="artworkTrialDialog"/);
 assert.match(html,/artwork-upload-trial\.js\?v=6/);assert.match(html,/private-artwork-review\.js\?v=3/);
});
