import unittest,sys,tempfile,json,base64,hashlib,io,datetime as dt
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
if __name__=='__main__':unittest.main()
