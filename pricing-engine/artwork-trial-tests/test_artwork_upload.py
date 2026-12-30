import unittest,sys,tempfile,json,base64,hashlib,io,subprocess,datetime as dt
from pathlib import Path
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
if __name__=='__main__':unittest.main()
