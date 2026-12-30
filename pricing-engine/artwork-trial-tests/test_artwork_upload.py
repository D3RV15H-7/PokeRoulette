import unittest,sys,tempfile,json,base64,hashlib,io,subprocess,datetime as dt
from pathlib import Path
from unittest.mock import patch
from PIL import Image,ImageDraw
sys.path.insert(0,str(Path(__file__).resolve().parent))
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'scripts'))
import artwork_upload_import as a
class ArtworkTest(unittest.TestCase):
    def setUp(self):
        out=io.BytesIO();im=Image.new('RGB',(630,880),'#efc858');ImageDraw.Draw(im).rectangle((35,35,595,845),fill='#3b7299');im.save(out,'PNG');raw=out.getvalue()
        self.payload={'schemaVersion':1,'status':'pending','ownerUid':'owner_fixture','setId':'sv2','cardId':'sv02-001','number':'001','name':'Fixture card','label':'Reverse','category':'reverse','variantKey':'reverseHolo','auditAt':'2026-12-30T20:00:00Z','mime':'image/png','imageBase64':base64.b64encode(raw).decode(),'sha256':hashlib.sha256(raw).hexdigest(),'width':630,'height':880,'rightsConfirmed':True,'createdAt':'2026-12-30T20:00:00Z'}
        self.now=dt.datetime(2026,12,30,20,tzinfo=dt.timezone.utc)
        issue={k:self.payload[k] for k in ('setId','cardId','number','name','label','category','variantKey')}
        self.report={'schemaVersion':1,'status':'ready','generatedAt':'2026-12-30T19:59:00Z','issues':[{**issue,'kind':'missing-artwork','severity':'confirmed','isDefault':False}]}
    def test_exact_image_and_manifest(self):
        a.exact_gap(self.report,self.payload,self.now)
        data=a.validate(self.payload,'owner_fixture')
        with Image.open(io.BytesIO(data)) as im:self.assertEqual(im.size,(630,880));self.assertEqual(im.format,'WEBP')
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);m=root/'assets/variant-artwork/manifest.json';m.parent.mkdir(parents=True)
            original={'version':1,'byVariant':{'another:standard':{'image':'old'}}};m.write_text(json.dumps(original))
            rel,changed=a.prepare_manifest(root,self.payload,data);self.assertTrue(changed);self.assertTrue((root/rel).is_file())
            rows=json.loads(m.read_text())['byVariant'];self.assertEqual(rows['another:standard'],{'image':'old'})
            self.assertEqual(rows['sv02-001:reverseHolo']['image'],rel)
            self.assertEqual(a.prepare_manifest(root,self.payload,data),(rel,False))
            foreign={**self.payload,'sha256':'f'*64}
            with self.assertRaises(a.Rejected):a.prepare_manifest(root,foreign,data)
    def test_rejects_mismatch_or_unconfirmed(self):
        for changed in [
            {'ownerUid':'another'}, {'variantKey':'v141:bad'}, {'rightsConfirmed':False}, {'width':629},
            {'mime':'image/svg+xml'}, {'imageBase64':'not base64'}, {'sha256':'a'*64}, {'cardId':'../private'}]:
            with self.subTest(changed=changed),self.assertRaises(a.Rejected):a.validate({**self.payload,**changed},'owner_fixture')
        for changed in [{'label':'Holo'},{'variantKey':'holo'},{'cardId':'sv2-2'}]:
            with self.subTest(changed=changed),self.assertRaises(a.Rejected):a.exact_gap(self.report,{**self.payload,**changed},self.now)
        with self.assertRaises(a.Rejected):a.exact_gap({**self.report,'status':'partial'},self.payload,self.now)
        with self.assertRaises(a.Rejected):a.exact_gap({**self.report,'issues':self.report['issues']*2},self.payload,self.now)
    def test_viewer_exact_provider_alias(self):
        source=(Path(__file__).resolve().parents[2]/'assets/variant-artwork/zoom-variant-artwork.js').read_text()
        approved=source.split('  function approvedImageUrl(value) {',1)[1].split('  // The old render scans',1)[0]
        helper=source.split('// BEGIN owner-upload exact alias resolver',1)[1].split('// END owner-upload exact alias resolver',1)[0]
        script="""const assert=require('node:assert/strict');
const document={baseURI:'https://pokeroulette.co.uk/'};
function approvedImageUrl(value) {"""+approved+helper+"""
const key='v141:%5B%22normal%22%2C%22%22%2C%22%22%2C%22standard%22%2C%5B%22set-logo%22%5D%5D';
const entry={manualUpload:true,cardId:'sv03.5-001',variantKey:key,image:'assets/variant-artwork/scans/manual_sv03_5-001_8a44c2c745c9ca2aa89de39c.webp'};
const m={['sv03.5-001:'+key]:entry};
const expected='https://pokeroulette.co.uk/'+entry.image;
assert.equal(ownerUploadedArtwork(m,{id:'sv3pt5-1',_tcgDexDetailId:'sv03.5-001'},key),expected);
assert.equal(ownerUploadedArtwork(m,{id:'sv03.5-001'},key),expected);
assert.equal(ownerUploadedArtwork(m,{id:'sv3pt5-1'},key),'');
assert.equal(ownerUploadedArtwork(m,{id:'sv3pt5-2',_tcgDexDetailId:'sv03.5-002'},key),'');
assert.equal(ownerUploadedArtwork(m,{id:'sv3pt5-1',_tcgDexDetailId:'sv03.5-001'},'reverseHolo'),'');
assert.equal(ownerUploadedArtwork({...m,['sv3pt5-1:'+key]:{...entry,cardId:'sv3pt5-1',image:'assets/variant-artwork/scans/manual_conflict.webp'}},{id:'sv3pt5-1',_tcgDexDetailId:'sv03.5-001'},key),'');
assert.equal(ownerUploadedArtwork({['sv03.5-001:'+key]:{...entry,cardId:'other'}},{id:'sv03.5-001'},key),'');
"""
        subprocess.run(['node','-e',script],check=True)
    def test_batch_keeps_independent_images_and_rejects_wrong_queue_identity(self):
        def document(d,doc_id=None):
            def field(v):
                if isinstance(v,bool):return {'booleanValue':v}
                if isinstance(v,int):return {'integerValue':str(v)}
                return {'stringValue':v}
            return {'name':a.DOC_NAME+a.QUEUE+'/'+(doc_id or a.queue_id(d)),
                    'updateTime':'2026-12-30T20:00:00Z','fields':{k:field(v) for k,v in d.items()}}
        second={**self.payload,'cardId':'sv02-002','number':'002','name':'Fixture second','label':'Holo','category':'alternate','variantKey':'holo'}
        base={**self.payload,'cardId':'sv02-003','number':'003','name':'Fixture base','label':'Standard','category':'base','variantKey':'standard'}
        invalid={**self.payload,'cardId':'sv02-004','number':'004','name':'Fixture wrong'}
        docs=[document(self.payload),document(second),document(base),document(invalid,'f'*64)]
        report={**self.report,'generatedAt':dt.datetime.now(dt.timezone.utc).isoformat()}
        for d in (second,base,invalid):
            report['issues'].append({**{k:d[k] for k in ('setId','cardId','number','name','label','category','variantKey')},'kind':'missing-artwork','severity':'confirmed','isDefault':d is base})
        statuses=[];commands=[]
        def status(doc,token,state,message,path=None,commit=None):
            statuses.append((a.document_path(doc),state,path))
            return {**doc,'fields':{**doc['fields'],'status':{'stringValue':state},'message':{'stringValue':message}}}
        def git(root,*args,capture=False):
            commands.append(args)
            return 'commitfixture' if capture else None
        with tempfile.TemporaryDirectory() as tmp,patch.object(a,'patch_status',side_effect=status),patch.object(a,'request',return_value=report) as request,patch.object(a,'git',side_effect=git),patch.dict(a.os.environ,{'GITHUB_TOKEN':''}):
            root=Path(tmp);m=root/'assets/variant-artwork/manifest.json';m.parent.mkdir(parents=True)
            m.write_text(json.dumps({'version':1,'byVariant':{'existing:standard':{'image':'old'}}}))
            self.assertEqual(a.process_batch(root,docs,'owner_fixture','fixture-token'),3)
            rows=json.loads(m.read_text())['byVariant']
            self.assertEqual(set(rows),{'existing:standard','sv02-001:reverseHolo','sv02-002:holo','sv02-003:standard'})
            self.assertTrue(rows['sv02-003:standard']['isDefault'])
            self.assertTrue(any(a.DEFAULT_INDEX in cmd for cmd in commands))
            self.assertEqual(rows['existing:standard'],{'image':'old'})
            self.assertEqual(request.call_count,1)
            self.assertEqual(sum('commit' in cmd for cmd in commands),1)
            self.assertEqual(sum(cmd[0]=='push' for cmd in commands),1)
            self.assertEqual([s[1] for s in statuses].count('published'),3)
            self.assertEqual([s[1] for s in statuses].count('rejected'),1)
            self.assertEqual(a.queue_id(self.payload),hashlib.sha256(b'sv02-001\nreverseHolo').hexdigest())
    def test_terminal_queue_status_discards_image_bytes_only_in_queue(self):
        d={'name':a.DOC_NAME+a.QUEUE+'/'+a.queue_id(self.payload),'updateTime':'fixture'}
        with patch.object(a,'request',return_value={}) as req:
            a.patch_status(d,'fixture','published','Saved','assets/variant-artwork/scans/manual_test.webp','abc')
            url,method,body,token=req.call_args.args
            self.assertIn('updateMask.fieldPaths=imageBase64',url)
            self.assertNotIn('imageBase64',body['fields'])
            self.assertIn(a.QUEUE+'/'+a.queue_id(self.payload),url)
            self.assertEqual(method,'PATCH')
        with self.assertRaises(RuntimeError):a.document_path({'name':a.DOC_NAME+'users/other'})
    def test_default_base_upload_and_exact_front_resolution(self):
        d={**self.payload,'setId':'yellow-a-alternate','cardId':'sm9-152a','number':'152A','name':'Pokémon Communication','label':'Standard','category':'base','variantKey':'standard'}
        issue={**{k:d[k] for k in ('setId','cardId','number','name','label','category','variantKey')},'kind':'missing-artwork','severity':'confirmed','isDefault':True}
        report={**self.report,'issues':[issue]}
        self.assertTrue(a.exact_gap(report,d,self.now)['isDefault'])
        with self.assertRaises(a.Rejected):a.exact_gap({**report,'issues':[{**issue,'severity':'review'}]},d,self.now)
        with self.assertRaises(a.Rejected):a.validate({**d,'variantKey':'v141:%5B%22normal%22%2C%22%22%2C%22%22%2C%22standard%22%2C%5B%22staff%22%5D%5D'},'owner_fixture')
        image=a.validate(d,'owner_fixture')
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);m=root/'assets/variant-artwork/manifest.json';m.parent.mkdir(parents=True)
            m.write_text(json.dumps({'version':1,'byVariant':{}}))
            rel,changed=a.prepare_manifest(root,d,image,True);self.assertTrue(changed)
            self.assertEqual(a.prepare_manifest(root,d,image,True),(rel,False))
            self.assertEqual(json.loads(m.read_text())['byVariant']['sm9-152a:standard']['number'],'152A')
            current=(root/a.DEFAULT_INDEX).read_text()
            self.assertNotIn('imageBase64',current);self.assertNotIn('owner_fixture',current)
            source=(Path(__file__).resolve().parents[2]/'index.html').read_text()
            resolver=source.split('function getOwnerUploadedDefaultArtwork(',1)[1].split('function getCardArtworkSources(',1)[0]
            art=source.split('function getCardArtworkSources(',1)[1].split('function getUnalignedCardArtworkSources(',1)[0]
            script='''const assert=require('node:assert/strict');const window={};const document={baseURI:'https://pokeroulette.co.uk/'};function normalizePokemonCardName(v){return String(v||'').toLowerCase()}function normalizeCardNumber(v){return String(v||'').toUpperCase()}function getAvailableSetCardVariants(card){return [{key:card.key||'standard',primary:true}]};function isWithheldStaffArtwork(){return true}'''+current+'\nfunction getOwnerUploadedDefaultArtwork('+resolver+'\nfunction getCardArtworkSources('+art+'''
const c={id:'sm9-152a',name:'Pokémon Communication',number:'152a'};
assert.equal(getOwnerUploadedDefaultArtwork(c),'https://pokeroulette.co.uk/'''+rel+'''');
assert.deepEqual(getCardArtworkSources(c).small,['https://pokeroulette.co.uk/'''+rel+'''']);
assert.equal(getOwnerUploadedDefaultArtwork({...c,id:'sm9-152b'}),'');
assert.equal(getOwnerUploadedDefaultArtwork({...c,number:'152b'}),'');
assert.equal(getOwnerUploadedDefaultArtwork({...c,name:'Different'}),'');
assert.equal(getOwnerUploadedDefaultArtwork({...c,key:'reverseHolo'}),'');
assert.equal(getOwnerUploadedDefaultArtwork({...c,_mepUpcomingPreview:true}),'');
assert.equal(getOwnerUploadedDefaultArtwork({...c,id:'some-exact-alias',_tcgDexDetailId:'sm9-152a'}),'https://pokeroulette.co.uk/'''+rel+'''');
'''
            subprocess.run(['node','-e',script],check=True)
if __name__=='__main__':unittest.main()
