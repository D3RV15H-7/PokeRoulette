/* Private reference review only. No candidate URL is bundled with the app.
   An authenticated owner imports a reference file on-device. The references
   are stored in local IndexedDB; they never enter Firestore, the upload queue,
   the catalogue, or public assets. Only selected comparisons load images. */
(() => {
 'use strict';
 const by=id=>document.getElementById(id);
 const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
 const dbName='pokeroulette-private-artwork-review-v1',store='ownerFiles';
 const MAX_FILE=5*1024*1024,MAX_RECORDS=40000;
 const imgHosts=new Set(['img.cardcorpus.com','pokeroulette.co.uk','pokumon.com','media.pokumon.com','tcgplayer-cdn.tcgplayer.com','assets.tcgdex.net']);
 const sourceHosts=new Set(['pennysleeve.app','pokemon.cardcorpus.com','www.tcgplayer.com','tcgplayer.com','pokumon.com','www.cardmarket.com','cardmarket.com']);
 let ownerUid='',generation=0,records=new Map(),dataset=null,currentReport=null;
 let opened=new Set(),inlineChoice=new Map();
 function safeUrl(value,hosts){
  try{if(typeof value!=='string'||value.length>2000)return '';const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&hosts.has(u.hostname)?u.href:'';}catch(_){return ''}
 }
 const textOk=(x,max)=>typeof x==='string'&&x.length>0&&x.length<=max;
 function validate(raw){
  if(raw?.schemaVersion!==1||raw?.purpose!=='pokeroulette-private-artwork-review'||!Number.isFinite(Date.parse(raw.generatedAt))||
     !Array.isArray(raw.records)||raw.records.length<1||raw.records.length>MAX_RECORDS)throw Error('Choose a PokéRoulette Artwork Review reference file.');
  const seen=new Set(),out=[];
  for(const r of raw.records){
   if(!textOk(r.id,750)||!textOk(r.sid,100)||!textOk(r.set,200)||!textOk(r.name,200)||!textOk(r.number,40)||!textOk(r.label,200)||
      !['base','reverse','alternate'].includes(r.category)||!Array.isArray(r.candidates)||r.candidates.length>20||seen.has(r.id))throw Error('The review file has an invalid or duplicate numbered printing.');
   const split=r.id.indexOf('|');if(split<1||split>110||!/^(?:standard|reverseHolo|holo|other|v141:[A-Za-z0-9%_.!~*'()\-]+)$/.test(r.id.slice(split+1)))throw Error('The review file contains an invalid printing key.');
   seen.add(r.id);
   const base=safeUrl(r.base,imgHosts);if(!base)throw Error('The review file contains an unsupported base reference.');
   const candidates=[];
   for(const c of r.candidates){
    const img=safeUrl(c.img,imgHosts),url=safeUrl(c.url,sourceHosts);
    if(!img||!url||!textOk(c.source,50)||!textOk(c.label,200)||!textOk(c.quality,200))throw Error('The review file contains an unsupported candidate reference.');
    // Do not present a shared base front as an independent candidate.
    if(img===base)continue;
    candidates.push({img,url,source:c.source,label:c.label,quality:c.quality});
   }
   out.push({id:r.id,sid:r.sid,set:r.set,name:r.name,number:r.number,label:r.label,category:r.category,base,candidates});
  }
  return {schemaVersion:1,purpose:raw.purpose,generatedAt:raw.generatedAt,records:out};
 }
 function db(){
  return new Promise((resolve,reject)=>{
   if(!window.indexedDB){reject(Error('Local saving is unavailable in this browser.'));return}
   const request=indexedDB.open(dbName,1);
   request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(store))request.result.createObjectStore(store);};
   request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(Error('Local saving is unavailable in this browser.'));
  });
 }
 async function localAccess(uid,mode,value){
  const conn=await db();
  return new Promise((resolve,reject)=>{
   let result;const tx=conn.transaction(store,mode==='read'?'readonly':'readwrite'),os=tx.objectStore(store);
   const req=mode==='read'?os.get(uid):mode==='remove'?os.delete(uid):os.put(value,uid);
   req.onsuccess=()=>{result=req.result};tx.oncomplete=()=>{conn.close();resolve(result)};
   tx.onerror=tx.onabort=()=>{conn.close();reject(Error('Could not save the review file locally.'))};
  });
 }
 const key=i=>String(i?.cardId||'')+'|'+String(i?.variantKey||'');
 const authorized=()=>!!ownerUid&&window.firebase?.auth()?.currentUser?.uid===ownerUid;
 function exact(i){
  if(!authorized()||i?.kind!=='missing-artwork'||i.severity!=='confirmed')return null;
  const r=records.get(key(i));
  return r&&r.sid===i.setId&&r.name===i.name&&r.number===String(i.number)&&(r.label===i.label||(i.category==="reverse"&&r.label.replace(/\bReverse\b(?!\s+Holo(?:foil)?\b)/gi,"Reverse Holo")===i.label))&&r.category===i.category?r:null;
 }
 function updateControls(){
  const box=by('privateReviewControls');if(!box)return;
  box.hidden=!authorized();
  if(!authorized())return;
  const matches=(currentReport?.issues||[]).map(exact).filter(Boolean);
  const withCandidates=matches.filter(r=>r.candidates.length).length;
  const n=matches.length;
  by('privateReviewStatus').textContent=dataset?
    withCandidates.toLocaleString('en-GB')+' with candidate images · '+(n-withCandidates).toLocaleString('en-GB')+' no candidate yet':
    'Import the saved artwork review JSON in this dashboard. A separate home-screen shortcut may need its own import.';
  by('privateReviewRemove').hidden=!dataset;
  by('privateReviewOnlyWrap').hidden=!dataset;
  by('privateReviewImport').textContent=dataset?'Update review file':'Import review file';
  if(!dataset)by('privateReviewOnly').checked=false;
 }
 function redraw(reset=false){try{if(typeof renderIssues==='function')renderIssues(reset)}catch(_){}}
 function apply(raw){
  dataset=raw;records=new Map((raw?.records||[]).map(r=>[r.id,r]));opened.clear();inlineChoice.clear();updateControls();redraw(true);
 }
 function report(r){currentReport=r;updateControls();}
 function allowIssue(i){
  return !authorized()||!dataset||!by('privateReviewOnly')?.checked||!!exact(i)?.candidates?.length;
 }
 function picture(url,label){
  const box=el('figure','private-review-figure'),caption=el('figcaption','private-review-caption',label);
  const button=el('button','private-review-image-button');button.type='button';button.setAttribute('aria-label','Enlarge '+label);
  const img=el('img','private-review-image');img.alt=label;img.decoding='async';img.referrerPolicy='no-referrer';
  const message=el('span','private-review-img-error','Image unavailable from source');message.hidden=true;
  img.addEventListener('error',()=>{img.hidden=true;message.hidden=false;button.disabled=true;});
  img.src=url;button.append(img);button.addEventListener('click',()=>{
   if(!authorized())return;
   by('privateReviewZoomTitle').textContent=label;by('privateReviewZoomImage').src=url;by('privateReviewZoomImage').alt=label;
   by('privateReviewZoom').showModal();
  });
  box.append(caption,button,message);return box;
 }
 function comparison(panel,r,i){
  panel.replaceChildren();
  if(!authorized())return;
  if(!r.candidates.length){
   const row=el('div','private-review-pair'),missing=el('figure','private-review-figure');
   missing.append(el('figcaption','private-review-caption','Suggested printing'),el('div','private-review-no-candidate','No matching reference found yet'));
   row.append(picture(r.base,'Current base · #'+r.number),missing);panel.append(row,el('small','private-review-warning','No candidate has been confirmed. You can still add your own image.'));return;
  }
  const index=Math.min(r.candidates.length-1,inlineChoice.get(r.id)||0),c=r.candidates[index];
  const row=el('div','private-review-pair');
  row.append(picture(r.base,'Current base · #'+r.number),picture(c.img,'Candidate · '+c.source));
  const note=el('div','private-review-candidate-meta');
  note.append(el('strong','',c.label),el('small','',c.quality));
  const link=el('a','private-review-source','View original source ↗');link.href=c.url;link.target='_blank';link.rel='noopener noreferrer';note.append(link);
  panel.append(row,note);
  if(r.candidates.length>1){
   const nav=el('div','private-review-navigation');
   const prev=el('button','','‹ Previous'),next=el('button','','Next ›');prev.type=next.type='button';prev.disabled=index===0;next.disabled=index===r.candidates.length-1;
   prev.addEventListener('click',()=>{inlineChoice.set(r.id,index-1);comparison(panel,r,i)});
   next.addEventListener('click',()=>{inlineChoice.set(r.id,index+1);comparison(panel,r,i)});
   nav.append(prev,el('small','',(index+1)+' / '+r.candidates.length),next);panel.append(nav);
  }
  panel.append(el('small','private-review-warning','Review reference only · not added to PokéRoulette or counted as recovered artwork.'));
 }
 function mount(article,i){
  const r=exact(i);if(!r)return;
  const box=el('div','private-review-row'),toggle=el('button','private-review-toggle'),panel=el('div','private-review-expanded');
  toggle.type='button';const show=opened.has(r.id);
  function setOpen(value){
   panel.hidden=!value;toggle.textContent=value?'Hide comparison':r.candidates.length?'Compare artwork ('+r.candidates.length+')':'View base artwork';
   toggle.setAttribute('aria-expanded',String(value));
   if(value){opened.add(r.id);comparison(panel,r,i)}else{opened.delete(r.id);panel.replaceChildren()}
  }
  setOpen(show);
  toggle.addEventListener('click',()=>{if(authorized())setOpen(panel.hidden)});
  box.append(toggle,panel);article.append(box);
 }
 async function importFile(){
  const file=by('privateReviewFile').files[0];by('privateReviewFile').value='';
  if(!file||!authorized())return;
  by('privateReviewMessage').textContent='';
  const uid=ownerUid,seq=generation;
  try{
   if(file.size>MAX_FILE)throw Error('The reference file is too large (5 MB maximum).');
   const value=validate(JSON.parse(await file.text()));
   if(seq!==generation||!authorized())return;
   try{await localAccess(uid,'write',value)}catch(e){if(seq===generation)by('privateReviewMessage').textContent='Loaded for this session; this browser could not remember the file.';}
   if(seq!==generation||!authorized())return;
   apply(value);
   if(!by('privateReviewMessage').textContent)by('privateReviewMessage').textContent='Loaded privately on this device. No artwork or collection data was uploaded.';
  }catch(e){if(seq===generation)by('privateReviewMessage').textContent=e.message||'Unable to read the review file.';}
 }
 async function remove(){
  if(!authorized())return;
  const uid=ownerUid,seq=generation;
  try{await localAccess(uid,'remove');}
  catch(_){if(seq===generation)by('privateReviewMessage').textContent='Could not clear the saved reference file. Please try again.';return;}
  if(seq!==generation)return;apply(null);by('privateReviewMessage').textContent='Reference file cleared from this device.';
 }
 function closeZoom(){const d=by('privateReviewZoom');if(d?.open)d.close();by('privateReviewZoomImage')?.removeAttribute('src');}
 async function checkAccount(user){
  const seq=++generation;ownerUid='';dataset=null;records.clear();opened.clear();inlineChoice.clear();closeZoom();
  updateControls();redraw();by('privateReviewMessage').textContent='';
  if(!user)return;
  try{
   const c=await firebase.firestore().collection('artworkUploadTrial').doc('config').get({source:'server'});
   const conf=c.data();if(seq!==generation||firebase.auth().currentUser?.uid!==user.uid||!c.exists||conf?.schemaVersion!==1||conf.ownerUid!==user.uid)return;
   ownerUid=user.uid;updateControls();
   const saved=await localAccess(user.uid,'read').catch(()=>null);
   if(seq===generation&&authorized()&&saved)apply(validate(saved));
  }catch(_){/* The private controls stay closed if owner verification fails. */}
 }
 window.PokePrivateReview={mount,report,allowIssue,retryAccess:()=>{if(!authorized())checkAccount(window.firebase?.auth()?.currentUser);}};
 try{if(typeof data!=='undefined'&&data)report(data);}catch(_){}
 by('privateReviewImport').addEventListener('click',()=>{if(authorized()){by('privateReviewMessage').textContent='';by('privateReviewFile').click();}});
 by('privateReviewFile').addEventListener('change',importFile);
 by('privateReviewRemove').addEventListener('click',remove);
 by('privateReviewOnly').addEventListener('change',()=>redraw(true));
 by('privateReviewZoomClose').addEventListener('click',closeZoom);
 by('privateReviewZoom').addEventListener('close',()=>by('privateReviewZoomImage').removeAttribute('src'));
 try{if(window.firebase?.apps?.length)firebase.auth().onAuthStateChanged(checkAccount);}catch(_){}
})();
