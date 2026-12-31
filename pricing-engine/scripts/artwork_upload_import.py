#!/usr/bin/env python3
"""Import a bounded batch of owner-approved card fronts using restricted
Firebase Auth. No admin credential or user collection access. Only exact new
manifest entries and normalized image files may be committed."""
from __future__ import annotations
import base64, datetime as dt, hashlib, io, json, os, re, subprocess, sys
import urllib.request, urllib.error, urllib.parse
from pathlib import Path
from PIL import Image, ImageOps, UnidentifiedImageError

WIDTH, HEIGHT, MAX_BYTES = 630, 880, 480000
PROJECT = 'poke-roulette-app'
SITE = 'https://pokeroulette.co.uk'
FIELDS={'schemaVersion','status','ownerUid','setId','cardId','number','name','label','category','variantKey','auditAt','mime','imageBase64','sha256','width','height','rightsConfirmed','createdAt'}
STATUS_FIELDS={'message','publishedPath','publishedCommit'}
UID_RE=re.compile(r'^[A-Za-z0-9_-]{1,128}$')
CARD_RE=re.compile(r'^[A-Za-z0-9._%!?-]{1,100}$')
KEY_RE=re.compile(r"^v141:[A-Za-z0-9%_.!~*'()\-]{1,595}$")
DOC_ROOT=f'https://firestore.googleapis.com/v1/projects/{PROJECT}/databases/(default)/documents'
DOC=DOC_ROOT+'/artworkUploadTrial'
QUEUE='artworkUploadQueue'
BATCH_LIMIT=10
DEFAULT_INDEX='assets/variant-artwork/owner-default-artwork.js'
DOC_NAME=f'projects/{PROJECT}/databases/(default)/documents/'
QUEUE_ID_RE=re.compile(r'^[a-f0-9]{64}$')
MEDIA={'image/webp':'WEBP','image/jpeg':'JPEG','image/png':'PNG'}
class Rejected(ValueError):pass

def request(url,method='GET',body=None,token=None,limit=15_000_000):
    headers={'Accept':'application/json','User-Agent':'PokeRoulette artwork trial'}
    if token:headers['Authorization']='Bearer '+token
    if body is not None:headers['Content-Type']='application/json'
    req=urllib.request.Request(url,method=method,headers=headers,data=json.dumps(body).encode() if body is not None else None)
    with urllib.request.urlopen(req,timeout=25) as response:
        raw=response.read(limit+1)
        if len(raw)>limit:raise RuntimeError('Response too large')
        return json.loads(raw)

def firebase_key(root):
    s=(root/'index.html').read_text()
    config=re.search(r'const firebaseConfig\s*=\s*\{([\s\S]*?)\};',s)
    key=re.search(r'apiKey:\s*["\']([^"\']+)["\']',config[1] if config else '')
    if not key or 'poke-roulette-app' not in config[1]:raise RuntimeError('Firebase public config differs')
    return key[1]

def authenticate(root):
    # Dedicated importer email/password are Actions secrets. Never print or
    # include tokens or credentials in files, exceptions, or workflow output.
    url='https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+urllib.parse.quote(firebase_key(root),safe='')
    data=request(url,'POST',{'email':os.environ['ARTWORK_IMPORTER_EMAIL'],'password':os.environ['ARTWORK_IMPORTER_PASSWORD'],'returnSecureToken':True})
    uid=data.get('localId')
    if uid!=os.environ['ARTWORK_IMPORTER_UID']:raise RuntimeError('Importer UID does not match approved account')
    return data['idToken']

def unpack(doc):
    fields={}
    for k,v in doc.get('fields',{}).items():
        if 'stringValue' in v:fields[k]=v['stringValue']
        elif 'integerValue' in v:fields[k]=int(v['integerValue'])
        elif 'booleanValue' in v:fields[k]=v['booleanValue']
        elif 'timestampValue' in v:fields[k]=v['timestampValue']
        else:raise Rejected('Unexpected submission field.')
    return fields

def get_doc(name,token):
    if name not in ('config','submission'):raise RuntimeError('Invalid document')
    try:return request(DOC+'/'+name,token=token)
    except urllib.error.HTTPError as e:
        if e.code==404:return None
        raise

def queue_id(d):
    return hashlib.sha256((d['cardId'].lower()+'\n'+d['variantKey']).encode('utf-8')).hexdigest()

def queue_docs(token):
    # A single-field status query needs no composite index. The maximum
    # response size is bounded by BATCH_LIMIT * the per-document image limit.
    query={'structuredQuery':{'from':[{'collectionId':QUEUE}],
        'where':{'fieldFilter':{'field':{'fieldPath':'status'},'op':'IN','value':{'arrayValue':{
            'values':[{'stringValue':'pending'},{'stringValue':'processing'}]}}}},
        'limit':BATCH_LIMIT}}
    result=request(DOC_ROOT+':runQuery','POST',query,token)
    if not isinstance(result,list):raise RuntimeError('Unexpected queue response')
    docs=[r['document'] for r in result if isinstance(r,dict) and 'document' in r]
    if len(docs)>BATCH_LIMIT:raise RuntimeError('Queue response exceeded limit')
    return docs

def document_path(doc):
    name=doc.get('name','')
    if name==DOC_NAME+'artworkUploadTrial/submission':return 'artworkUploadTrial/submission'
    prefix=DOC_NAME+QUEUE+'/'
    if name.startswith(prefix) and QUEUE_ID_RE.fullmatch(name[len(prefix):]):
        return QUEUE+'/'+name[len(prefix):]
    raise RuntimeError('Unexpected upload document path')

def patch_status(doc,token,status,message,path=None,commit=None):
    destination=document_path(doc)
    values={'status':status,'message':message}
    if path:values['publishedPath']=path
    if commit:values['publishedCommit']=commit
    mask=list(values)
    # Once terminal, the queue retains exact metadata and its checksum,
    # not the image bytes. This bounds Firestore storage and status reads.
    if destination.startswith(QUEUE+'/') and status in ('published','rejected'):
        mask.append('imageBase64')
    query=urllib.parse.urlencode([('updateMask.fieldPaths',k) for k in mask]+[('currentDocument.updateTime',doc['updateTime'])])
    return request(DOC_ROOT+'/'+destination+'?'+query,'PATCH',{'fields':{k:{'stringValue':v} for k,v in values.items()}},token)

def exact_gap(report,d,now=None):
    now=now or dt.datetime.now(dt.timezone.utc)
    try:date=dt.datetime.fromisoformat(report['generatedAt'].replace('Z','+00:00'))
    except (KeyError,AttributeError,ValueError):raise Rejected('Current catalogue report has no valid date.')
    age=(now-date).total_seconds()
    if report.get('schemaVersion')!=1 or report.get('status')!='ready' or age< -300 or age>48*3600:
        raise Rejected('A fresh completed catalogue health check is required.')
    keys=('setId','cardId','number','name','category','variantKey')
    # Reverse -> Reverse Holo is a presentation-only rename. Accept a queued
    # pre-update label only for the identical yellow printing; never a different stamp or foil.
    def same_label(i):
        return i.get('label') == d['label'] or (d['category']=='reverse' and
            re.sub(r'\bReverse\b(?!\s+Holo(?:foil)?\b)','Reverse Holo',d['label'],flags=re.I)==i.get('label'))
    found=[i for i in report.get('issues',[]) if i.get('kind')=='missing-artwork' and i.get('severity')=='confirmed'
      and isinstance(i.get('isDefault'),bool) and same_label(i) and all(str(i.get(k,''))==str(d[k]) for k in keys)]
    if len(found)!=1:raise Rejected('This exact version is no longer one unique confirmed artwork gap.')
    return found[0]

def validate(d,owner_uid):
    if not FIELDS.issubset(d) or not set(d).issubset(FIELDS|STATUS_FIELDS):
        raise Rejected('Unexpected or incomplete submission.')
    if d['schemaVersion']!=1 or d['status'] not in ('pending','processing') or d['rightsConfirmed'] is not True:
        raise Rejected('Upload was not confirmed.')
    if not UID_RE.fullmatch(owner_uid) or d['ownerUid']!=owner_uid:raise Rejected('Upload is not from the approved owner.')
    if d['category'] not in ('base','reverse','alternate') or not CARD_RE.fullmatch(d['cardId']) or not CARD_RE.fullmatch(d['setId']):
        raise Rejected('Invalid exact card identity.')
    for k,limit in [('number',40),('name',160),('label',180),('auditAt',80)]:
        if not isinstance(d[k],str) or not 0<len(d[k])<=limit:raise Rejected('Invalid printing metadata.')
    key=d['variantKey']
    if not isinstance(key,str) or (key not in ('standard','reverseHolo','holo','other') and not KEY_RE.fullmatch(key)):raise Rejected('Invalid variant key.')
    if key.startswith('v141:'):
        try:v=json.loads(urllib.parse.unquote(key[5:]))
        except Exception:raise Rejected('Malformed variant key.')
        if not isinstance(v,list) or len(v)!=5 or v[3]!='standard' or not isinstance(v[4],list) or any(not isinstance(x,str) or 'staff' in x.lower() for x in v[4]):raise Rejected('Excluded printing type.')
    if d['mime'] not in MEDIA or d['width']!=WIDTH or d['height']!=HEIGHT:raise Rejected('Invalid artwork dimensions or type.')
    if not isinstance(d['imageBase64'],str) or len(d['imageBase64'])>640000:raise Rejected('Artwork file exceeds the upload limit.')
    try:raw=base64.b64decode(d['imageBase64'],validate=True)
    except (ValueError,TypeError):raise Rejected('Artwork file is invalid.')
    if not raw or len(raw)>MAX_BYTES or hashlib.sha256(raw).hexdigest()!=d['sha256']:raise Rejected('Artwork checksum does not match.')
    # Decode & re-encode, instead of trusting an extension, MIME or EXIF. Never
    # accept animated or executable formats. Keep the complete fitted picture.
    try:
        with Image.open(io.BytesIO(raw)) as image:
            if image.format!=MEDIA[d['mime']] or image.size!=(WIDTH,HEIGHT) or getattr(image,'n_frames',1)!=1:
                raise Rejected('Artwork is not the expected single card front.')
            image.load()
            if image.getbbox() is None:raise Rejected('Artwork is blank.')
            mode='RGBA' if ('A' in image.getbands() or 'transparency' in image.info) else 'RGB'
            clean=image.convert(mode);out=io.BytesIO();clean.save(out,'WEBP',quality=90,method=6)
            normalized=out.getvalue()
    except Rejected:raise
    except (UnidentifiedImageError,OSError,ValueError):raise Rejected('Artwork image could not be decoded.')
    if len(normalized)>MAX_BYTES:raise Rejected('Normalized artwork file is too large.')
    return normalized

def write_default_index(root,manifest):
    # Generate a tiny source-only index for the synchronous base-artwork
    # resolver. Never include image bytes, account IDs, arbitrary code or
    # unverified/non-default manifest rows.
    rows={}
    for key,v in manifest['byVariant'].items():
        if v.get('manualUpload') is not True or v.get('isDefault') is not True:continue
        card=v.get('cardId','');variant=v.get('variantKey','');image=v.get('image','')
        if not CARD_RE.fullmatch(card) or key!=card+':'+variant or not re.fullmatch(r'assets/variant-artwork/scans/manual_[a-z0-9_-]+\.webp',image):
            raise RuntimeError('Invalid recorded default artwork identity')
        if not (root/image).is_file():raise RuntimeError('Missing recorded default image')
        entry={k:v[k] for k in ('cardId','variantKey','setId','number','name','image')}
        rows.setdefault(card,[]).append(entry)
    code='/* Exact owner-submitted default artwork routes; generated by the artwork importer. */\nwindow.POKEROULETTE_OWNER_DEFAULT_ARTWORK = '+json.dumps(rows,ensure_ascii=True,sort_keys=True,separators=(',',':')).replace('<','\\u003c')+';\n'
    path=root/DEFAULT_INDEX
    if path.exists() and path.read_text()==code:return False
    path.write_text(code)
    return True

def prepare_manifest(root,d,data,is_default=False):
    path=root/'assets/variant-artwork/manifest.json'
    manifest=json.loads(path.read_text())
    if manifest.get('version')!=1 or not isinstance(manifest.get('byVariant'),dict):raise RuntimeError('Artwork manifest schema changed')
    card=d['cardId'].lower();key=card+':'+d['variantKey']
    safe=re.sub('[^a-z0-9_-]','_',card)[:80]
    digest=hashlib.sha256(data).hexdigest()[:24]
    rel=f'assets/variant-artwork/scans/manual_{safe}_{digest}.webp'
    entry={'image':rel,'reference':'Owner-submitted card front (permission confirmed)','manualUpload':True,'cardId':card,'variantKey':d['variantKey'],'uploadSha256':d['sha256']}
    if is_default:
        entry.update({'isDefault':True,'setId':d['setId'],'number':d['number'],'name':d['name']})
    existing=manifest['byVariant'].get(key)
    if existing:
        if existing==entry and (root/rel).is_file() and (root/rel).read_bytes()==data:
            return rel,write_default_index(root,manifest) if is_default else False
        raise Rejected('This printing already has an artwork manifest entry; nothing was overwritten.')
    # The import cannot alter arbitrary paths. Reject a surprising collision.
    file=root/rel
    if file.exists() and file.read_bytes()!=data:raise Rejected('Artwork path already exists.')
    file.parent.mkdir(parents=True,exist_ok=True)
    file.write_bytes(data)
    manifest['byVariant'][key]=entry
    path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    if is_default:write_default_index(root,manifest)
    return rel,True

def git(root,*args,capture=False):
    return subprocess.run(['git','-C',str(root),*args],check=True,text=True,capture_output=capture).stdout.strip() if capture else subprocess.run(['git','-C',str(root),*args],check=True)

def process_batch(root,docs,owner,token):
    # A single checked report and a single fast-forward commit per batch.
    # If GitHub publication fails, leave the claimed documents processing;
    # on retry their exact existing manifest entry is accepted idempotently.
    ready=[];paths=[];report=None
    for doc in docs:
        destination=document_path(doc)
        d=unpack(doc)
        if d.get('status') not in ('pending','processing'):continue
        if d.get('ownerUid')!=owner:raise RuntimeError('Unexpected owner; not importing')
        if d['status']=='pending':
            doc=patch_status(doc,token,'processing','Checking exact version and image.')
            d=unpack(doc)
        try:
            if destination.startswith(QUEUE+'/') and destination.split('/')[-1]!=queue_id(d):
                raise Rejected('Exact upload identity does not match its queue record.')
            data=validate(d,owner)
            manifest=json.loads((root/'assets/variant-artwork/manifest.json').read_text())['byVariant']
            existing=manifest.get(d['cardId'].lower()+':'+d['variantKey'])
            if existing and existing.get('manualUpload') is True and existing.get('uploadSha256')==d['sha256']:
                is_default=existing.get('isDefault') is True
            else:
                if report is None:report=request(SITE+'/data/catalogue-health-v1.json')
                is_default=exact_gap(report,d)['isDefault']
            rel,changed=prepare_manifest(root,d,data,is_default)
            ready.append((doc,rel))
            if changed:
                paths.append(rel)
                if is_default:paths.append(DEFAULT_INDEX)
        except Rejected as e:
            patch_status(doc,token,'rejected',str(e))
            print('One artwork needs review. No replacement was published for that version.')
    if not ready:return 0
    if paths:
        git(root,'add','--','assets/variant-artwork/manifest.json',*sorted(set(paths)))
        git(root,'-c','user.name=github-actions[bot]','-c','user.email=41898282+github-actions[bot]@users.noreply.github.com','commit','-m','Publish approved owner artwork batch')
        git(root,'push','origin','HEAD:main')
    commit=git(root,'rev-parse','HEAD',capture=True)
    for doc,rel in ready:
        patch_status(doc,token,'published','Image saved; app publication pending or complete.',rel,commit)
    print(f'{len(ready)} approved artwork(s) saved to the repository.')
    # One app publication for the whole batch, not one per upload.
    if os.environ.get('GITHUB_TOKEN'):
        try:subprocess.run(['gh','workflow','run','daily-prices.yml','--ref','main'],check=True,timeout=30)
        except Exception:print('Immediate publication request unavailable; next daily publication will include the images.')
    return len(ready)

def run():
    root=Path.cwd().resolve()
    owner=os.environ['ARTWORK_OWNER_UID']
    if not UID_RE.fullmatch(owner) or owner==os.environ.get('ARTWORK_IMPORTER_UID'):raise RuntimeError('Owner and importer must be distinct accounts')
    token=authenticate(root)
    config=get_doc('config',token)
    if not config:return
    conf=unpack(config)
    if conf.get('schemaVersion')!=1 or conf.get('enabled') is not True or conf.get('ownerUid')!=owner:return
    # Old trial remains readable for compatibility. Its published record
    # is untouched. Queue use is independently enabled by the administrator.
    docs=[]
    legacy=get_doc('submission',token)
    if legacy and unpack(legacy).get('status') in ('pending','processing'):docs.append(legacy)
    if conf.get('queueEnabled') is True:docs.extend(queue_docs(token))
    process_batch(root,docs,owner,token)

if __name__=='__main__':
    try:run()
    except Exception:
        # Never echo header/body, token, password or image content in logs.
        print('Artwork import could not complete; the submission remains available for a safe retry.',file=sys.stderr)
        sys.exit(1)
