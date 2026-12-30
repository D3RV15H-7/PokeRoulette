import unittest,importlib.util,datetime as dt,tempfile
from pathlib import Path
p=Path(__file__).resolve().parent
script=p/'catalogue-health.py'
if not script.is_file():script=p.parent/'scripts'/'catalogue-health.py'
spec=importlib.util.spec_from_file_location('health',script);h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
class HealthSummaryTest(unittest.TestCase):
 def test_scope_and_status(self):
  row=dict(setId='set',setName='Set',cardId='set-1',number='1',name='Card',label='Holo',category='base',key='card1',variantKey='standard',price='£2.00',quoteDate='2026-12-29T00:00:00Z',default=True,artwork='https://img.cardcorpus.com/s1/480/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.avif')
  rows=[row,{**row,'category':'reverse','variantKey':'reverseHolo','label':'Reverse','price':'N/A','default':False,'artwork':''},{**row,'cardId':'set-2','key':'card2','number':'2','price':'£1.00','quoteDate':'2026-12-01T00:00:00Z','artwork':'images/missing.png','missingRarity':True}]
  stamp=dt.datetime(2026,12,30,tzinfo=dt.timezone.utc)
  with tempfile.TemporaryDirectory() as folder:
   a,state=h.summarize(rows,[],[],{'english/set':None},{'sets':{'set':'english/set'}},Path(folder),None,stamp,{'generatedAt':'2026-12-30T00:00:00Z'},0)
   self.assertEqual(a['status'],'partial')
   self.assertEqual(a['totals']['versions'],3);self.assertEqual(a['totals']['cards'],2)
   self.assertEqual(a['totals']['priced'],2);self.assertEqual(a['totals']['missingPrices'],1)
   self.assertEqual(a['totals']['stalePrices'],1);self.assertEqual(a['totals']['missingArtwork'],1)
   self.assertEqual(a['totals']['unresolvedArtwork'],1)
   self.assertEqual(a['totals']['artworkRoutes'],1);self.assertEqual(a['totals']['missingRarity'],1)
   self.assertEqual(a['categories']['reverse']['unresolvedArtwork'],1)
   rows[1]['price']='£0.25';rows[1]['quoteDate']='2026-12-30T00:00:00Z';rows[1]['artwork']='https://img.cardcorpus.com/s1/480/bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb.avif'
   b,_=h.summarize(rows,[],[],{'english/set':{}},{'sets':{'set':'english/set'}},Path(folder),state,stamp,{},0)
   self.assertEqual(b['changes']['priceRecovered'],1)
   # An unavailable source is not a previously confirmed missing scan.
   self.assertEqual(b['changes']['artworkRecovered'],0)
   self.assertEqual(b['changes']['newPrintings'],0)
   self.assertEqual(b['status'],'ready')
   bad,_=h.summarize(rows,[dict(setId='set',setName='Set',detail='simulated')],[],{}, {},Path(folder),state,stamp,{},0)
   self.assertIsNone(bad['changes']['baselineAt']);self.assertEqual(bad['status'],'partial')
if __name__=='__main__':unittest.main()
