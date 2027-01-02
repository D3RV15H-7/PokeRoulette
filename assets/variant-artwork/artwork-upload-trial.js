const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDzCZXdjU7ztaoExSbyHKCS-cgQl4lGQDI",
  authDomain: "poke-roulette-app.firebaseapp.com",
  projectId: "poke-roulette-app",
  storageBucket: "poke-roulette-app.firebasestorage.app",
  messagingSenderId: "514395694013",
  appId: "1:514395694013:web:6250bd0a49674a45af28d4"
};
/* PokéRoulette owner-only artwork queue. The Firebase web config is public by design;
   access is enforced by Firestore rules, not by this display check.
   No GitHub credentials, account secrets or original photos leave this page. */
(() => {
  'use strict';
  const WIDTH=630,HEIGHT=880,MAX_BYTES=480000,MAX_FILE=20*1024*1024;
  const validKey=k=>k==='standard'||k==='reverseHolo'||k==='holo'||k==='other'||(/^v141:[A-Za-z0-9%_.!~*'()\-]+$/.test(k||'')&&k.length<600);
  const QUEUE='artworkUploadQueue',ACTIVE_LIMIT=20, RECENT_LIMIT=50;
  let owner=null,db=null,config=null,uploads=new Map(),selected=null,prepared=null,previewUrl='',generation=0,accountGeneration=0;
  const byId=id=>document.getElementById(id),make=(tag,cls,txt)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};
  const redraw=()=>{try{if(typeof renderIssues==='function')renderIssues();}catch(_){}};
  const eligible=(i,report)=>owner&&config?.enabled===true&&config?.queueEnabled===true&&report?.status==='ready'&&Number.isFinite(Date.parse(report.generatedAt))&&Date.now()-Date.parse(report.generatedAt)<48*3600000&&
    i.kind==='missing-artwork'&&i.severity==='confirmed'&&typeof i.isDefault==='boolean'&&['base','reverse','alternate'].includes(i.category)&&
    /^[a-zA-Z0-9._%!?-]{1,100}$/.test(i.cardId||'')&&validKey(i.variantKey);
  const same=(i,sub)=>i.cardId===sub?.cardId&&i.variantKey===sub?.variantKey&&i.setId===sub?.setId;
  const issueKey=i=>String(i?.cardId||'').toLowerCase()+'\n'+String(i?.variantKey||'');
  const queueId=async i=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(issueKey(i)))),n=>n.toString(16).padStart(2,'0')).join('');
  const active=s=>s?.status==='pending'||s?.status==='processing';
  const activeCount=()=>[...uploads.values()].filter(active).length;
  const blocked=i=>{const s=uploads.get(issueKey(i));return (s&&s.status!=='rejected')||activeCount()>=ACTIVE_LIMIT;};
  const statusText=s=>s?.status==='published'?'Saved to repository':s?.status==='rejected'?'Retry Artwork':s?.status==='processing'?'Publishing artwork…':'Artwork queued';
  function updateBanner(){
    const banner=byId('artworkTrialBanner');if(!banner)return;
    banner.hidden=!owner;
    if(owner){
      const values=[...uploads.values()];
      const pending=values.filter(active).length,saved=values.filter(s=>s.status==='published').length,rejected=values.filter(s=>s.status==='rejected').length;
      banner.textContent='Artwork uploads enabled · '+pending+' queued · '+saved+' saved'+(rejected?' · '+rejected+' need review':'')+(pending>=ACTIVE_LIMIT?' · Queue full; wait for publishing.':'');
    }
    redraw();
  }
  function mount(article,i,report){
    if(!eligible(i,report))return;
    const sub=uploads.get(issueKey(i)),button=make('button','artwork-add',sub?statusText(sub):activeCount()>=ACTIVE_LIMIT?'Queue full':'+ Add Artwork');
    button.type='button';button.disabled=!!blocked(i);
    button.setAttribute('aria-label',button.disabled?button.textContent:(sub?'Retry Artwork for ':'Add Artwork for ')+i.name+' '+i.label);
    if(sub?.message)button.title=sub.message;
    button.addEventListener('click',()=>open(i,report));article.append(button);
  }
  async function decode(file){
    if(!file||!file.type.startsWith('image/')||/svg\+xml|gif/i.test(file.type)||file.size>MAX_FILE)throw Error('Choose a JPG, PNG, HEIC or WebP photo under 20 MB.');
    if(window.createImageBitmap)try{return await createImageBitmap(file,{imageOrientation:'from-image'});}catch(_){}
    const url=URL.createObjectURL(file);
    try{const img=new Image();img.src=url;await img.decode();return img;}
    catch(_){throw Error('This image cannot be opened. Try a JPG or PNG from Photos.');}
    finally{URL.revokeObjectURL(url);}
  }
  const toBlob=(canvas,mime,q)=>new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Image conversion failed')),mime,q));
  // Remove only a uniform, near-white scanner surround or transparent
  // margin at an outer edge. Analyse a bounded copy, preserve the source
  // proportions and keep the crop conservative if the edge is ambiguous.
  function whiteSurroundBounds(source,sw,sh) {
    const ratio=Math.min(1,1100/Math.max(sw,sh)), aw=Math.max(1,Math.round(sw*ratio)),ah=Math.max(1,Math.round(sh*ratio));
    const probe=document.createElement('canvas');probe.width=aw;probe.height=ah;
    const p=probe.getContext('2d',{willReadFrequently:true,alpha:true});
    p.drawImage(source,0,0,aw,ah);
    const data=p.getImageData(0,0,aw,ah).data;
    function blank(x,y){
      const n=(y*aw+x)*4,r=data[n],g=data[n+1],b=data[n+2];
      return data[n+3]<16 || (Math.min(r,g,b)>=242 && Math.max(r,g,b)-Math.min(r,g,b)<=14);
    }
    function edge(horizontal,reverse){
      const span=horizontal?ah:aw, cross=horizontal?aw:ah;
      const lo=Math.floor(cross*.12),hi=Math.ceil(cross*.88);
      const cap=Math.min(span-1,Math.floor(span*.18));
      let n=0;
      while(n<cap){
        const q=reverse?span-1-n:n;
        let count=0;
        for(let j=lo;j<hi;j++)if(horizontal?blank(j,q):blank(q,j))count++;
        if(count/(hi-lo)<.92)break;
        n++;
      }
      // If no transition to the card can be located within the bounded
      // margin, leave that edge intact instead of cropping real card art.
      return n>=cap?0:n;
    }
    const left=edge(false,false),right=edge(false,true),top=edge(true,false),bottom=edge(true,true);
    const x=Math.floor(left*sw/aw),y=Math.floor(top*sh/ah);
    const endX=Math.ceil((aw-right)*sw/aw),endY=Math.ceil((ah-bottom)*sh/ah);
    const width=endX-x,height=endY-y;
    const expected=WIDTH/HEIGHT,original=sw/sh,candidate=width/height;
    if(width<100||height<140||candidate<.62||candidate>.83||
      Math.abs(candidate-expected)>Math.abs(original-expected)+.025)
      return {x:0,y:0,width:sw,height:sh,trimmed:false};
    return {x,y,width,height,trimmed:x>0||y>0||endX<sw||endY<sh};
  }
  function clipRoundedCard(ctx,x,y,w,h){
    const r=Math.min(w,h)*21/480;
    ctx.beginPath();
    ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);
    ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);
    ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();ctx.clip();
  }
  async function normalize(file){
    const source=await decode(file);
    try {
      const sw=source.width||source.naturalWidth,sh=source.height||source.naturalHeight;
      if(!sw||!sh||sw*sh>50000000)throw Error('Choose an image with fewer than 50 million pixels.');
      if(sw<100||sh<140)throw Error('Please choose a clearer, larger card image.');
      const canvas=document.createElement('canvas');canvas.width=WIDTH;canvas.height=HEIGHT;
      const ctx=canvas.getContext('2d',{alpha:true});
      // Crop a clearly separable scanner surround, not the physical
      // border. Preserve proportions and use the same rounded silhouette
      // as the normal viewer to remove outside white corner triangles.
      const bounds=whiteSurroundBounds(source,sw,sh);
      const scale=Math.min(WIDTH/bounds.width,HEIGHT/bounds.height);
      const w=Math.round(bounds.width*scale),h=Math.round(bounds.height*scale);
      const x=(WIDTH-w)/2,y=(HEIGHT-h)/2;
      ctx.clearRect(0,0,WIDTH,HEIGHT);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
      ctx.save();clipRoundedCard(ctx,x,y,w,h);
      ctx.drawImage(source,bounds.x,bounds.y,bounds.width,bounds.height,x,y,w,h);
      ctx.restore();
      let blob=await toBlob(canvas,'image/webp',.88);
      if(blob.type==='image/webp'){
        for(const q of [.82,.74,.65]){if(blob.size<=MAX_BYTES)break;blob=await toBlob(canvas,'image/webp',q);}
      }else if(blob.type!=='image/png'||blob.size>MAX_BYTES){
        // Compatibility fallback. No stretch; a neutral dark mat is used only
        // where the original aspect ratio needs padding.
        ctx.globalCompositeOperation='destination-over';ctx.fillStyle='#111b2d';ctx.fillRect(0,0,WIDTH,HEIGHT);
        for(const q of [.92,.84,.76,.64]){blob=await toBlob(canvas,'image/jpeg',q);if(blob.size<=MAX_BYTES)break;}
      }
      if(!['image/webp','image/png','image/jpeg'].includes(blob.type)||blob.size>MAX_BYTES)throw Error('Could not safely reduce this image to a suitable file size.');
      const bytes=new Uint8Array(await blob.arrayBuffer()),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
      let s='';for(let n=0;n<bytes.length;n+=8192)s+=String.fromCharCode(...bytes.subarray(n,n+8192));
      return {blob,mime:blob.type,base64:btoa(s),sha256:hash,width:WIDTH,height:HEIGHT,padded:w!==WIDTH||h!==HEIGHT,trimmed:bounds.trimmed};
    } finally { source.close?.(); }
  }
  function revoke(){if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl='';}
  function close(){generation++;revoke();prepared=null;selected=null;byId('artworkTrialDialog').close();}
  function open(i,report){
    if(!eligible(i,report)||blocked(i))return;
    generation++;revoke();prepared=null;selected={i:{...i},auditAt:report.generatedAt};
    byId('artworkTrialTitle').textContent=i.name+' · #'+i.number;
    byId('artworkTrialIdentity').textContent=i.setName+' · '+i.label+
      (String(i.cardId).toLowerCase()==='sm9-152a'?' · Oceania Championships participation print (no Staff, Champion or Top 8 overprint)':'');
    byId('artworkTrialFile').value='';byId('artworkTrialPreview').hidden=true;
    byId('artworkTrialPreview').removeAttribute('src');byId('artworkTrialRights').checked=false;
    byId('artworkTrialMessage').textContent='Select a full, straight card front. Clear white surrounds are removed and the card is sized automatically.';
    byId('artworkTrialSave').disabled=true;byId('artworkTrialCancel').disabled=false;byId('artworkTrialFile').disabled=false;
    byId('artworkTrialDialog').showModal();
  }
  const maySave=()=>!!(owner&&selected&&prepared&&!blocked(selected.i)&&byId('artworkTrialRights').checked);
  async function fileChanged(){
    if(!selected)return;const seq=++generation;revoke();prepared=null;byId('artworkTrialPreview').hidden=true;
    byId('artworkTrialSave').disabled=true;const file=byId('artworkTrialFile').files[0];if(!file)return;
    byId('artworkTrialMessage').textContent='Preparing your artwork…';
    try{const result=await normalize(file);if(seq!==generation||!selected)return;
      prepared=result;previewUrl=URL.createObjectURL(result.blob);
      byId('artworkTrialPreview').src=previewUrl;byId('artworkTrialPreview').hidden=false;
      byId('artworkTrialMessage').textContent='✓ Automatically fitted to 630 × 880.'+(result.trimmed?' White surround removed.':'')+(result.padded?' Original proportions retained.':'');
      byId('artworkTrialSave').disabled=!maySave();
    }catch(e){if(seq===generation)byId('artworkTrialMessage').textContent=e.message;}
  }
  async function submit(){
    if(!maySave())return;
    // Re-read the current report before staging; the importer repeats every
    // identity check independently, so a stale/tampered browser cannot publish.
    const seq=generation,save=byId('artworkTrialSave'),file=byId('artworkTrialFile'),cancel=byId('artworkTrialCancel');
    save.disabled=true;file.disabled=true;cancel.disabled=true;
    byId('artworkTrialMessage').textContent='Checking the exact card version…';
    try {
      const res=await fetch('./data/catalogue-health-v1.json',{cache:'no-store'});if(!res.ok)throw Error('Could not refresh the catalogue check. Try again.');
      const report=await res.json(),old=selected.i;
      const hits=report.issues.filter(i=>same(i,old)&&(i.label===old.label||(i.category==="reverse"&&old.label.replace(/\bReverse\b(?!\s+Holo(?:foil)?\b)/gi,"Reverse Holo")===i.label))&&i.number===old.number&&i.name===old.name&&i.category===old.category&&i.isDefault===old.isDefault&&eligible(i,report));
      if(hits.length!==1)throw Error('This version no longer has one confirmed artwork gap. Refresh the dashboard.');
      const i=hits[0],user=owner;
      if(seq!==generation||!user||!prepared||blocked(i)||!byId('artworkTrialRights').checked)throw Error('Upload selection changed. Try again.');
      const payload={schemaVersion:1,status:'pending',ownerUid:user.uid,
        setId:i.setId,cardId:i.cardId,number:String(i.number),name:i.name,label:i.label,category:i.category,
        variantKey:i.variantKey,auditAt:report.generatedAt,mime:prepared.mime,imageBase64:prepared.base64,sha256:prepared.sha256,
        width:WIDTH,height:HEIGHT,rightsConfirmed:true,createdAt:firebase.firestore.FieldValue.serverTimestamp()};
      byId('artworkTrialMessage').textContent='Saving the artwork securely…';
      const id=await queueId(i),ref=db.collection(QUEUE).doc(id);
      // Deterministic per-printing document IDs prevent duplicate submissions
      // from different tabs or devices. Only a rejected exact version may
      // be replaced; pending, processing and published rows are immutable.
      await db.runTransaction(async tx=>{
        const current=await tx.get(ref);
        if(current.exists&&(!same(i,current.data())||current.data().status!=='rejected'))
          throw Error('This exact version already has an upload.');
        tx.set(ref,payload);
      });
      uploads.set(issueKey(i),payload);updateBanner();close();
    }catch(e){
      byId('artworkTrialMessage').textContent=e.code==='permission-denied'?'Upload is not enabled for this account. Check the one-time security setup.':e.message||'Upload failed. Try again.';
      save.disabled=!maySave();file.disabled=false;cancel.disabled=false;
    }
  }
  function wire(){
    byId('artworkTrialFile').addEventListener('change',fileChanged);
    byId('artworkTrialRights').addEventListener('change',()=>byId('artworkTrialSave').disabled=!maySave());
    byId('artworkTrialSave').addEventListener('click',submit);
    byId('artworkTrialCancel').addEventListener('click',close);
    byId('artworkTrialDialog').addEventListener('cancel',e=>{e.preventDefault();if(!byId('artworkTrialCancel').disabled)close();});
  }
  window.PokeArtworkTrial={mount};
  wire();
  // Signing in inside a separately installed iOS web app is necessary when
  // Safari has isolated its storage. Keep the same Firebase owner ACL and
  // Firestore rules, never loosen access just to display the controls.
  function accessState(kind,message){
    const status=byId('artworkAccessStatus'),form=byId('artworkAccessForm'),
      retry=byId('artworkAccessRetry'),out=byId('artworkAccessSignOut');
    if(!status||!form||!retry||!out)return;
    status.textContent=message;
    form.hidden=kind!=='signed-out';
    retry.hidden=kind!=='retry';
    out.hidden=!['checking','ready','restricted','retry'].includes(kind);
  }
  function signInError(e){
    const code=e?.code||'';
    if(code==='auth/network-request-failed')return 'Could not reach sign-in. Check your connection and try again.';
    if(code==='auth/too-many-requests')return 'Too many sign-in attempts. Wait a little and try again.';
    return 'Sign-in failed. Check your PokéRoulette email and password and try again.';
  }
  try{
    if(typeof firebase==='undefined'){
      accessState('unavailable','Sign-in could not load. Refresh this dashboard to try again.');return;
    }
    if(!firebase.apps.length)firebase.initializeApp(FIREBASE_CONFIG);
    const auth=firebase.auth();db=firebase.firestore();
    let signingIn=false;
    async function checkAccount(user){
      const seq=++accountGeneration;
      owner=null;config=null;uploads=new Map();if(byId("artworkTrialDialog").open)close();updateBanner();
      if(!user){
        if(!signingIn)accessState('signed-out','Sign in with your existing PokéRoulette account to compare artwork and upload your own images.');
        return;
      }
      accessState('checking','Checking owner permissions…');
      try{
        const c=await db.collection('artworkUploadTrial').doc('config').get({source:'server'});
        if(seq!==accountGeneration||auth.currentUser?.uid!==user.uid)return;
        const conf=c.data();
        if(!c.exists||conf?.schemaVersion!==1||conf?.ownerUid!==user.uid){
          accessState('restricted','This account is not authorised to manage artwork. Sign out and use the owner account.');return;
        }
        if(conf?.enabled!==true||conf?.queueEnabled!==true){
          accessState('retry','Owner verified. The artwork upload queue is not enabled right now; private comparisons may still be available.');return;
        }
        const queue=db.collection(QUEUE);
        const [recent,waiting]=await Promise.all([
          queue.orderBy('createdAt','desc').limit(RECENT_LIMIT).get({source:'server'}),
          queue.where('status','in',['pending','processing']).limit(ACTIVE_LIMIT+1).get({source:'server'})
        ]);
        if(seq!==accountGeneration||auth.currentUser?.uid!==user.uid)return;
        for(const snap of [...recent.docs,...waiting.docs]){
          const sub=snap.data();if(sub.ownerUid===user.uid)uploads.set(issueKey(sub),sub);
        }
        owner=user;config=conf;updateBanner();
        accessState('ready','Owner signed in. Compare suggested artwork below, or tap Add Artwork beside any confirmed missing printing.');
      }catch(_){
        if(seq!==accountGeneration||auth.currentUser?.uid!==user.uid)return;
        accessState('retry','Could not verify owner access or connect to the artwork queue. Tap Retry access; your existing collection is unchanged.');
      }
    }
    const form=byId('artworkAccessForm'),email=byId('artworkAccessEmail'),password=byId('artworkAccessPassword'),signIn=byId('artworkAccessSignIn'),signOut=byId('artworkAccessSignOut'),retry=byId('artworkAccessRetry');
    form?.addEventListener('submit',async e=>{
      e.preventDefault();if(signingIn||!email?.value.trim()||!password?.value)return;
      signingIn=true;signIn.disabled=true;byId('artworkAccessStatus').textContent='Signing in securely…';
      try{
        // LOCAL is the normal Firebase persistence; an isolated home-screen
        // app must establish its own session. If unavailable, auth still uses
        // the SDK's supported fallback. Do not store credentials ourselves.
        try{await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);}catch(_){}
        await auth.signInWithEmailAndPassword(email.value.trim(),password.value);
        email.value='';
      }catch(e){accessState('signed-out',signInError(e));}
      finally{signingIn=false;password.value='';signIn.disabled=false;}
    });
    signOut?.addEventListener('click',async()=>{
      signOut.disabled=true;try{await auth.signOut();}catch(_){byId('artworkAccessStatus').textContent='Could not sign out. Try again.';}finally{signOut.disabled=false;}
    });
    const retryAccess=()=>{checkAccount(auth.currentUser);window.PokePrivateReview?.retryAccess?.();};
    retry?.addEventListener('click',retryAccess);
    auth.onAuthStateChanged(checkAccount,()=>accessState('unavailable','Sign-in could not load. Refresh this dashboard to try again.'));
    byId('refresh')?.addEventListener('click',retryAccess);
  }catch(_){accessState('unavailable','Sign-in could not load. Refresh this dashboard to try again.');}

})();
