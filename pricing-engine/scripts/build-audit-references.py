"""Build English card metadata and an independent printed-name reference from primary repositories."""
import datetime,gzip,hashlib,importlib.util,io,json,pathlib,re,sys,tarfile,urllib.request,unicodedata
root=pathlib.Path(__file__).resolve().parent.parent
spec=importlib.util.spec_from_file_location('source_parser',root/'scripts/build-product-map.py');parser=importlib.util.module_from_spec(spec);spec.loader.exec_module(parser)
def normal_number(s):return re.sub(r'^([a-z]*)0+(?=\d)',r'\1',re.sub('[^a-z0-9]','',str(s).lower()))
def atomic(path,data):
 p=root/path;p.parent.mkdir(parents=True,exist_ok=True);tmp=p.with_suffix('.tmp');tmp.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')));tmp.replace(p)
def build(source_blob,names_blob,aliases):
 t=tarfile.open(fileobj=io.BytesIO(source_blob));texts={}
 for m in t.getmembers():
  p=pathlib.PurePosixPath(m.name)
  if m.isfile() and len(p.parts)>2 and p.parts[1]=='data' and p.suffix=='.ts' and m.size<250000:texts[pathlib.PurePosixPath(*p.parts[1:])]=t.extractfile(m).read().decode()
 sets={}
 for p,text in texts.items():
  s=parser.literal(text,'Set')
  if isinstance(s,dict) and isinstance(s.get('id'),str):sets[p.with_suffix('')]=s
 cards={}
 for p,text in texts.items():
  parent=sets.get(p.parent)
  if not parent:continue
  c=parser.literal(text,'Card')
  if not isinstance(c,dict) or not isinstance(c.get('name'),dict) or not c['name'].get('en'):continue
  out={k:c[k] for k in ['thirdParty','variants','hp','rarity','category','stage','illustrator'] if c.get(k) is not None}
  out.update(id=parent['id']+'-'+p.stem,name=c['name']['en'],localId=p.stem,set={'id':parent['id'],'name':(parent.get('name') or {}).get('en') or parent['id']})
  for k in ['abilities','attacks']:out[k]=[{'name':x['name']['en'],**({'type':x['type']} if isinstance(x.get('type'),str) else {})} for x in c.get(k,[]) if isinstance(x,dict) and isinstance(x.get('name'),dict) and x['name'].get('en')]
  if isinstance(out.get('variants'),list):out['variants_detailed']=[dict(v,variantId='published-full-'+str(i)) for i,v in enumerate(out['variants']) if isinstance(v,dict)];out['variants']={}
  cards[out['id']]=out
 now=datetime.datetime.now(datetime.timezone.utc).isoformat()
 metadata={'schemaVersion':1,'generatedAt':now,'sourceSha256':hashlib.sha256(source_blob).hexdigest(),'cards':cards}
 return metadata,build_names(metadata,names_blob,aliases)

def build_names(metadata,names_blob,aliases):
 cards=metadata['cards']
 names={};conflicts=[]
 # This reviewed independent reference is constructed from exact English
 # CardCorpus set/printing and text files (not from a second TCGdex name).
 # Stable app IDs and exact TCGdex crosswalks map the same physical card.
 doc=json.loads(names_blob)
 if doc.get('schemaVersion')!=1 or not doc.get('source','').startswith('CardCorpus English') or not isinstance(doc.get('cards'),dict):
  raise ValueError('Invalid independently sourced printed reference')
 def add(row, source_id, source_set, number):
  canonical=aliases.get(source_set,source_set)
  key=canonical+'-'+normal_number(number)
  pointer=row.get('sourceCard') or {}
  if not pointer.get('set','').startswith('english/') or not pointer.get('id'):raise ValueError('Missing exact English source identity '+source_id)
  ref={'name':row['name'],'number':str(number),'sourceId':source_id,'sourceSetId':source_set,
       'foilOnly':bool(row.get('foilOnly') is True),'sourceUrl':'https://pokemon.cardcorpus.com/v1/sets/'+pointer['set']+'.json',
       'sourceCard':pointer}
  if isinstance(row.get('artist'),str) and row['artist'].strip():ref['artist']=row['artist'].strip()
  if isinstance(row.get('ancientTraitName'),str):ref['ancientTraitName']=row['ancientTraitName']
  if key in names and names[key] and names[key]['name']!=ref['name']:
   names[key]=None;conflicts.append(key)
  elif key not in names:names[key]=ref
 for stable_id,row in doc['cards'].items():
  source=cards.get(row.get('tcgdexId'))
  # A reviewed external crosswalk identifies the TCGdex local ID of the
  # same card, including its separate Classic / Unown numbering schemes.
  if source:
   add(row,source['id'],source['set']['id'],source['localId'])
  else:
   add(row,stable_id,row['setId'],row['number'])
 now=datetime.datetime.now(datetime.timezone.utc).isoformat()
 return {'schemaVersion':1,'generatedAt':now,'source':doc['source'],'sourceSha256':hashlib.sha256(names_blob).hexdigest(),'cards':names,'conflicts':conflicts}
def merge_live_independent_names(metadata,names,card_blob,crosswalk_blob):
 # Optional recent additions. Only exact independently mapped English cards
 # with agreeing printed number are eligible; reviewed existing refs win.
 listed=json.loads(card_blob);crosswalk=json.loads(crosswalk_blob)['cards']['en']
 if listed.get('catalog')!='english' or len(listed.get('cards',[]))<20000 or len(crosswalk)<20000:
  raise ValueError('Incomplete live CardCorpus reference')
 index={(r['set'],r['id']):r for r in listed['cards'] if r.get('language')=='en'}
 count=0
 for id,c in metadata['cards'].items():
  key=c['set']['id']+'-'+normal_number(c['localId'])
  if key in names['cards']:continue
  match=crosswalk.get(id) or {}
  p={'set':match.get('set'),'id':match.get('card') if match.get('$kind')=='variant' else match.get('id')}
  ref=index.get((p['set'],p['id']))
  if not ref or not ref.get('number',{}).get('short') or normal_number(ref['number']['short'])!=normal_number(c['localId']):continue
  names['cards'][key]={'name':ref.get('englishName',ref['name']),'number':c['localId'],'sourceId':id,'sourceSetId':c['set']['id'],
                       'foilOnly':ref.get('rarity')=='Holo Rare','sourceCard':p,'sourceUrl':'https://pokemon.cardcorpus.com/v1/sets/'+p['set']+'.json'}
  count+=1
 if count:
  names['sourceSha256']=hashlib.sha256((names['sourceSha256']+'|'+hashlib.sha256(card_blob).hexdigest()+'|'+hashlib.sha256(crosswalk_blob).hexdigest()).encode()).hexdigest()
 return count
# Illustrator references are card identities, not pricing/variant rows. Foil and
# stamp variants of the same numbered artwork share the printed artist credit.
def artist_name_identity(value):
 return re.sub(r'\s+',' ',re.sub(r'[.:_‐-‒–—-]', ' ', ''.join(ch for ch in unicodedata.normalize('NFKD',str(value or '')).lower().replace('’',"'").replace('‘',"'").replace("'",'') if not unicodedata.combining(ch)))).strip()
def artist_number_identity(value):
 return re.sub(r'^([a-z]*)0+(?=\d)',r'\1',str(value or '').split('/')[0].strip().lower())
def build_illustrators(metadata,names,aliases):
 aliases={**aliases,'me6':'me06'}
 # Join using exact source set, collector number and card name. Conflicting
 # references must never alias the artist of another printing.
 def canonical(set_id):return aliases.get(set_id,set_id).lower()
 def identity(set_id,number,name):return (canonical(set_id),artist_number_identity(number),artist_name_identity(name))
 def valid(value):return isinstance(value,str) and value.strip() and value.strip().lower() not in ('unknown','n/a','none','-','?')
 independent={}
 for row in names['cards'].values():
  if row:
   key=identity(row['sourceSetId'],row['number'],row['name'])
   independent.setdefault(key,[]).append(row)
 cards={};seen=set();counts={'tcgdex':0,'cardcorpus':0}
 for card_id,row in metadata['cards'].items():
  set_id=row['set']['id'];key=identity(set_id,row['localId'],row['name']);seen.add(key)
  matches=independent.get(key,[])
  ref=matches[0] if len(matches)==1 else {}
  artist=row.get('illustrator');source='tcgdex'
  if not valid(artist):artist=ref.get('artist');source='cardcorpus'
  if not valid(artist):continue
  cards[card_id.lower()]={'name':row['name'],'number':row['localId'],'setId':set_id,'setName':row['set']['name'],'artist':artist.strip(),'source':source}
  if source=='cardcorpus' and ref.get('sourceUrl'):cards[card_id.lower()]['reference']=ref['sourceUrl']
  if source=='cardcorpus' and ref.get('sourceCard'):cards[card_id.lower()]['sourceCard']=ref['sourceCard']
  counts[source]+=1
 for key,matches in independent.items():
  if key in seen or len(matches)!=1:continue
  row=matches[0]
  if not valid(row.get('artist')):continue
  set_id=canonical(row['sourceSetId']);card_id=set_id+'-'+row['number']
  if card_id.lower() in cards:continue
  cards[card_id.lower()]={'name':row['name'],'number':row['number'],'setId':set_id,'setName':set_id,'artist':row['artist'],'source':'cardcorpus','reference':row.get('sourceUrl',''),'sourceCard':row.get('sourceCard',{})}
  counts['cardcorpus']+=1
 return {'schemaVersion':1,'generatedAt':metadata['generatedAt'],'aliases':aliases,'counts':counts,'cards':cards}
def apply_reviewed_illustrators(index,reviewed):
 # The reviewed English scan catalogue can correct a source's illustrator, but
 # only when original set, number and card name all identify the same artwork.
 if reviewed.get('schemaVersion')!=1:raise ValueError('Invalid reviewed artist credits')
 aliases=index['aliases']
 def identity(row):return (aliases.get(row['setId'],row['setId']).lower(),artist_number_identity(row['number']),artist_name_identity(row['name']))
 existing={}
 for key,row in index['cards'].items():existing.setdefault(identity(row),[]).append(key)
 for key,row in reviewed['cards'].items():
  if not row.get('artist') or row.get('source')!='cardcorpus' or not row.get('reference','').startswith('https://pokemon.cardcorpus.com/v1/sets/english/'):raise ValueError('Invalid reviewed artist record '+key)
  matched=existing.get(identity(row),[])
  if matched:
   # Direct exact CardCorpus print reference resolves the credit disagreement;
   # preserve the provider's own card and set IDs and existing artwork route.
   for target in matched:
    original=index['cards'][target]
    if original['source']=='tcgdex':original['tcgDexSetId']=original['setId']
    original.update(artist=row['artist'],source='cardcorpus',reference=row['reference'])
    for field in ('credits','cardCorpusCardId'):
     if field in row: original[field]=row[field]
  elif key not in index['cards']:
   index['cards'][key]={k:v for k,v in row.items() if k!='previousArtist'}
   existing.setdefault(identity(row),[]).append(key)
 index['counts']={source:sum(v['source']==source for v in index['cards'].values()) for source in ('tcgdex','cardcorpus')}
 return index
def fetch_bytes(url):
 with urllib.request.urlopen(url,timeout=60) as r:
  data=r.read(50000001)
  if len(data)>50000000:raise ValueError('Reference source exceeds limit')
  return data

def main():
 local_mode=len(sys.argv)>2
 source_blob=None
 if local_mode:
  source_blob=pathlib.Path(sys.argv[1]).read_bytes();names_blob=pathlib.Path(sys.argv[2]).read_bytes()
 else:
  cached=root/'.price-state/source-archive.tar.gz'
  try:source_blob=cached.read_bytes() if cached.exists() else fetch_bytes('https://codeload.github.com/tcgdex/cards-database/tar.gz/refs/heads/master')
  except Exception as e:print('TCGdex archive unavailable; using previously validated source metadata:',str(e))
  names_blob=(root/'scripts/independent-printed-reference-v1.json.gz').read_bytes()
 if names_blob[:2]==b'\x1f\x8b':names_blob=gzip.decompress(names_blob)
 if not local_mode and hashlib.sha256(names_blob).hexdigest()!='ba1986fc376eec6231b31e1fc82180e01b54043163bc4eeb185e1e4e8be3e94b':
  raise ValueError('Reviewed independent printed reference checksum differs')
 if max(len(source_blob or b''),len(names_blob))>100000000:raise ValueError('Reference archive exceeds limit')
 aliases=json.loads((root/'data/price-mapping.json').read_text()).get('setAliases',{})
 if source_blob:metadata,names=build(source_blob,names_blob,aliases)
 else:
  metadata=json.loads((root/'data/source-card-metadata-v1.json').read_text())
  if metadata.get('schemaVersion')!=1 or not re.fullmatch('[a-f0-9]{64}',str(metadata.get('sourceSha256',''))):raise ValueError('Invalid cached TCGdex metadata')
  names=build_names(metadata,names_blob,aliases)
 if len(metadata['cards'])<20000 or len(names['cards'])<10000:raise ValueError('Incomplete references')
 if not local_mode:
  try:
   added=merge_live_independent_names(metadata,names,fetch_bytes('https://pokemon.cardcorpus.com/v1/cards/english.json'),fetch_bytes('https://pokemon.cardcorpus.com/v1/ids/tcgdex.json'))
   print(json.dumps({'liveIndependentNamesAdded':added}))
  except Exception as e:print('Recent CardCorpus name refresh unavailable; keeping independently reviewed base:',str(e))
 atomic('data/source-card-metadata-v1.json',metadata);atomic('data/independent-card-names-v1.json',names)
 illustrators=build_illustrators(metadata,names,aliases)
 reviewed=json.loads((root/'scripts/verified-illustrator-credits-v1.json').read_text())
 apply_reviewed_illustrators(illustrators,reviewed)
 atomic('data/card-illustrators-v1.json',illustrators)
 print(json.dumps({'illustratorRecords':len(illustrators['cards']),'sources':illustrators['counts']}))
 print(json.dumps({'englishSourceCards':len(metadata['cards']),'independentNames':len(names['cards']),'ambiguousNames':len(names['conflicts'])}))
if __name__=='__main__':main()
