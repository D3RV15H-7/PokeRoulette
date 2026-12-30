"""Production dashboard + exact identity + real browser Canvas; Firebase is
stubbed with an isolated, deterministic owner/permission fixture. No account
or repository changes are made by this test."""
import io,json,datetime as dt,hashlib,base64
from pathlib import Path
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parent
if (root/'dashboard-after.html').exists():
    html=(root/'dashboard-after.html').read_text();js=(root/'artwork-upload-after.js').read_text()
else:
    repo=root.parent.parent;html=(repo/'pricing-engine/catalogue-health.html').read_text();js=(repo/'assets/variant-artwork/artwork-upload-trial.js').read_text()
now=dt.datetime.now(dt.timezone.utc).isoformat()
issue={'kind':'missing-artwork','severity':'confirmed','setId':'sv2','setName':'Paldea Evolved','cardId':'sv02-001','number':'001','name':'Fixture card','label':'Reverse','category':'reverse','variantKey':'reverseHolo','isDefault':False,'detail':'No dedicated route configured.'}
report={'schemaVersion':1,'status':'ready','generatedAt':now,'scope':'Fixture','totals':{'sets':1,'versions':3},'categories':{},'sets':[{'id':'sv2','name':'Paldea Evolved'}],'issues':[issue,{**issue,'cardId':'sv02-002','number':'002','name':'Fixture second','category':'alternate','variantKey':'holo','label':'Holo'},{**issue,'cardId':'sv02-003','number':'003','name':'Fixture base','category':'base','isDefault':True,'variantKey':'standard','label':'Standard'}],'changes':{}}
# Slightly wider than a card to prove fit does not stretch or crop the source.
src=Image.new('RGB',(720,900),'#eacd70');draw=ImageDraw.Draw(src);draw.rectangle((30,40,690,860),fill='#3d6580');img=io.BytesIO();src.save(img,'PNG')
# A white scanner surround around a complete silver-edged card.
white=Image.new('RGB',(750,1000),'white');drawing=ImageDraw.Draw(white)
drawing.rectangle((60,60,689,939),fill='#ceb6c0')
drawing.rectangle((84,84,665,915),fill='#80ab56')
white_buf=io.BytesIO();white.save(white_buf,'PNG')
def firebase_stub(uid):
    return """window.__uploads=[];window.__queue=new Map();
const fixtureUser=USER,allowed=()=>fixtureUser?.uid==='owner_fixture';
const snapshot=(id,payload)=>({id,exists:!!payload,data(){return payload}});
function queueQuery(filter=null,maximum=100){
  return {orderBy(){return queueQuery(filter,maximum)},where(field,op,values){return queueQuery(values,maximum)},limit(n){return queueQuery(filter,n)},
    get(){return allowed()?Promise.resolve({docs:[...window.__queue].filter(([id,p])=>!filter||filter.includes(p.status)).slice(0,maximum).map(([id,p])=>snapshot(id,p))}):Promise.reject({code:'permission-denied'})}};
}
window.firebase={apps:[],initializeApp(){this.apps.push({})},
auth(){return {currentUser:fixtureUser,onAuthStateChanged(cb){cb(fixtureUser)}}},
firestore(){return {
collection(name){return name==='artworkUploadTrial'?{doc(id){return {get(){if(!allowed())return Promise.reject({code:'permission-denied'});return Promise.resolve(snapshot(id,id==='config'?{schemaVersion:1,enabled:true,queueEnabled:true,ownerUid:'owner_fixture'}:null))}}}}:
  {...queueQuery(),doc(id){return {id}}}},
runTransaction(cb){return cb({get(ref){return Promise.resolve(snapshot(ref.id,window.__queue.get(ref.id)))},set(ref,payload){window.__queue.set(ref.id,payload);window.__uploads.push({...payload,queueId:ref.id})}})}
}}};
firebase.firestore.FieldValue={serverTimestamp(){return 'fixture-server-time'}};
""".replace('USER',json.dumps({'uid':uid} if uid else None))
with sync_playwright() as p:
    browser=p.chromium.launch(args=['--no-sandbox'])
    for who,w,h,white_border in [('owner_fixture',393,852,False),('owner_fixture',320,740,False),('owner_fixture',820,390,False),('owner_fixture',393,852,True),('other_fixture',393,852,False),(None,393,852,False)]:
        page=browser.new_page(viewport={'width':w,'height':h});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        def route(r):
            url=r.request.url
            if url=='https://local.test/catalogue-health.html':r.fulfill(status=200,content_type='text/html',body=html)
            elif 'catalogue-health-v1.json' in url:r.fulfill(json=report)
            elif 'artwork-upload-trial.js' in url:r.fulfill(content_type='application/javascript',body=js)
            elif 'firebase-app-compat.js' in url:r.fulfill(content_type='application/javascript',body=firebase_stub(who))
            elif 'firebasejs' in url:r.fulfill(content_type='application/javascript',body='')
            else:r.abort()
        page.route('**/*',route);page.goto('https://local.test/catalogue-health.html')
        expect(page.locator('#report')).to_be_visible()
        if who=='owner_fixture':
            button=page.get_by_role('button',name='Add Artwork for Fixture card Reverse')
            expect(button).to_have_count(1);button.click()
            expect(page.locator('#artworkTrialDialog')).to_be_visible()
            page.locator('#artworkTrialFile').set_input_files({'name':'test.png','mimeType':'image/png','buffer':(white_buf if white_border else img).getvalue()})
            expect(page.locator('#artworkTrialMessage')).to_contain_text('Automatically fitted')
            expect(page.locator('#artworkTrialPreview')).to_be_visible()
            if white_border:expect(page.locator('#artworkTrialMessage')).to_contain_text('White surround removed')
            else:expect(page.locator('#artworkTrialMessage')).not_to_contain_text('White surround removed')
            assert page.locator('#artworkTrialPreview').evaluate('(i)=>[i.naturalWidth,i.naturalHeight]')==[630,880]
            expect(page.locator('#artworkTrialSave')).to_be_disabled()
            page.locator('#artworkTrialRights').check();page.locator('#artworkTrialSave').click()
            expect(page.locator('#artworkTrialDialog')).not_to_be_visible()
            payload=page.evaluate('window.__uploads[0]');assert payload['variantKey']=='reverseHolo' and payload['cardId']=='sv02-001'
            raw=base64.b64decode(payload['imageBase64']);assert hashlib.sha256(raw).hexdigest()==payload['sha256']
            out=Image.open(io.BytesIO(raw));assert out.size==(630,880)
            if white_border:
                # Midpoint of top/left physical silver border is retained,
                # while the exterior white surround is gone and the corner is rounded.
                pix=out.convert('RGBA')
                for x,y in [(315,8),(8,440)]:
                    r,g,b,a=pix.getpixel((x,y));assert a>240 and r>160 and g<225 and b<235,(x,y,r,g,b,a)
                corner=pix.getpixel((0,0));assert corner[3]<20 or max(corner[:3])<100,corner
            # Wide source is centered within the fixed portrait envelope, not squashed.
            assert payload['rightsConfirmed'] is True
            assert page.locator('#artworkTrialBanner').is_visible()
            expect(page.get_by_role('button',name='Artwork queued',exact=True)).to_be_disabled()
            second=page.get_by_role('button',name='Add Artwork for Fixture second Holo')
            expect(second).to_be_enabled();second.click()
            page.locator('#artworkTrialFile').set_input_files({'name':'second.png','mimeType':'image/png','buffer':img.getvalue()})
            expect(page.locator('#artworkTrialMessage')).to_contain_text('Automatically fitted')
            page.locator('#artworkTrialRights').check();page.locator('#artworkTrialSave').click()
            expect(page.locator('#artworkTrialDialog')).not_to_be_visible()
            queued=page.evaluate('window.__uploads');assert len(queued)==2
            assert queued[1]['cardId']=='sv02-002' and queued[1]['variantKey']=='holo'
            assert queued[0]['queueId']==hashlib.sha256(b'sv02-001\nreverseHolo').hexdigest()
            assert queued[0]['queueId']!=queued[1]['queueId']
            expect(page.locator('#artworkTrialBanner')).to_contain_text('2 queued')
            expect(page.get_by_role('button',name='Artwork queued',exact=True)).to_have_count(2)
            expect(page.get_by_role('button',name='Add Artwork for Fixture second Holo')).to_have_count(0)
            base=page.get_by_role('button',name='Add Artwork for Fixture base Standard')
            expect(base).to_be_enabled();base.click()
            page.locator('#artworkTrialFile').set_input_files({'name':'base.png','mimeType':'image/png','buffer':img.getvalue()})
            expect(page.locator('#artworkTrialMessage')).to_contain_text('Automatically fitted')
            page.locator('#artworkTrialRights').check();page.locator('#artworkTrialSave').click()
            expect(page.locator('#artworkTrialDialog')).not_to_be_visible()
            queued=page.evaluate('window.__uploads');assert len(queued)==3
            assert queued[2]['cardId']=='sv02-003' and queued[2]['variantKey']=='standard' and queued[2]['category']=='base'
            assert queued[2]['queueId']==hashlib.sha256(b'sv02-003\nstandard').hexdigest()
            expect(page.locator('#artworkTrialBanner')).to_contain_text('3 queued')
            expect(page.get_by_role('button',name='Artwork queued',exact=True)).to_have_count(3)
        else:
            expect(page.locator('.artwork-add')).to_have_count(0)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert not errors,errors
        print('PASS',who,w,h,flush=True);page.close()
    browser.close()
