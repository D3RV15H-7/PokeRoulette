import importlib.util,pathlib,unittest,io,tarfile,json
spec=importlib.util.spec_from_file_location('audit_refs',pathlib.Path(__file__).parents[1]/'scripts/build-audit-references.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
def archive(files):
 b=io.BytesIO()
 with tarfile.open(fileobj=b,mode='w:gz') as t:
  for name,content in files.items():
   raw=content.encode();entry=tarfile.TarInfo(name);entry.size=len(raw);t.addfile(entry,io.BytesIO(raw))
 return b.getvalue()
class References(unittest.TestCase):
 def source(self):return archive({'repo/data/Series/Test.ts':'const set: Set = {id:"test",name:{en:"Test"},thirdParty:{cardmarket:1}}','repo/data/Series/Test/001.ts':'const card: Card = {name:{en:"Palkia"},category:"Pokemon",attacks:[{name:{en:"Hit"}}],variants:[{type:"holo",thirdParty:{cardmarket:10}}]}'})
 def test_independent_printed_name_and_source_number_stay_separate(self):
  names=archive({'repo/cards/en/old.json':json.dumps([{'id':'old-1','name':'Palkia LV.X','number':'1','rarity':'Rare Holo LV.X'}])})
  metadata,ref=m.build(self.source(),names,{'old':'test'})
  self.assertEqual(metadata['cards']['test-001']['name'],'Palkia');self.assertEqual(ref['cards']['test-1']['name'],'Palkia LV.X');self.assertTrue(ref['cards']['test-1']['foilOnly'])
 def test_conflicting_normalized_numbers_do_not_generate_an_alias(self):
  names=archive({'repo/cards/en/test.json':json.dumps([{'id':'test-1','name':'One','number':'1'},{'id':'test-001','name':'Another','number':'001'}])})
  _,ref=m.build(self.source(),names,{})
  self.assertIsNone(ref['cards']['test-1']);self.assertEqual(ref['conflicts'],['test-1'])
 def test_ancient_trait_role_and_numbered_reference_are_preserved(self):
  source=archive({'repo/data/Series/Test.ts':'const set: Set = {id:"test",name:{en:"Test"},thirdParty:{cardmarket:1}}','repo/data/Series/Test/001.ts':'const card: Card = {name:{en:"Magcargo"},category:"Pokemon",abilities:[{type:"Ancient Trait",name:{en:"Ω Barrier"}}],attacks:[{name:{en:"Ram"}}]}'})
  names=archive({'repo/cards/en/test.json':json.dumps([{'id':'test-1','name':'Magcargo','number':'1','ancientTrait':{'name':'Ω Barrier'},'rarity':'Rare'}])})
  metadata,ref=m.build(source,names,{})
  self.assertEqual(metadata['cards']['test-001']['abilities'][0]['type'],'Ancient Trait');self.assertEqual(ref['cards']['test-1']['ancientTraitName'],'Ω Barrier')
 def test_artist_credits_join_exact_id_number_name_and_alias(self):
  source=archive({'repo/data/Series/Test.ts':'const set: Set = {id:"test",name:{en:"Test"}}','repo/data/Series/Test/001.ts':'const card: Card = {name:{en:"Pikachu"},illustrator:"Printed Artist",category:"Pokemon"}','repo/data/Series/Test/002.ts':'const card: Card = {name:{en:"Mew"}}','repo/data/Series/Test/003.ts':'const card: Card = {name:{en:"Raichu"}}'})
  names=archive({'repo/cards/en/old.json':json.dumps([{'id':'old-1','name':'Pikachu','number':'1','artist':'Secondary Name'},{'id':'old-2','name':'Mew','number':'2','artist':'Fallback Artist'},{'id':'old-3','name':'Eevee','number':'3','artist':'Wrong Artist'}])})
  metadata,ref=m.build(source,names,{'old':'test'})
  artists=m.build_illustrators(metadata,ref,{'old':'test'})['cards']
  self.assertEqual(artists['test-001']['artist'],'Printed Artist')
  self.assertEqual(artists['test-002']['artist'],'Fallback Artist')
  self.assertNotIn('test-003',artists)
  self.assertNotEqual(artists.get('test-3',{}).get('name'),'Raichu')
if __name__=='__main__':unittest.main()
