from pathlib import Path
import argparse,json,re,unicodedata,collections

# Usage: build-independent-rarity-reference.py PREPARED_CATALOGUE SOURCE_DIRECTORY OUTPUT
# Source directory contains CardCorpus English sets, official checklists (PDF text
# and sources.json), and optional TCGCSV product groups as collected independently.
parser=argparse.ArgumentParser()
parser.add_argument('catalogue',type=Path)
parser.add_argument('sources',type=Path)
parser.add_argument('output',type=Path)
args=parser.parse_args()
D=args.sources
catalogue=json.load(open(args.catalogue))
refs=json.load(open(D/'checklists/sources.json'))
sets={v['id']:v for p in (D/'sets').glob('*.json') if (v:=json.load(open(p)))}
by={(s['id'],c['id']):c for s in sets.values() for c in s['cards']}
cards={c['id'].lower():c for rs in catalogue['cardsBySet'].values() for c in rs}
# Official numbered rows, preserving the exact text mark. GX/EX foil icons
# are embedded as vector glyphs in XY/SM and disappear in pdftotext; only
# accept a missing glyph when the official legend explicitly defines the
# holo EX/GX icon, exact name and number match, and CardCorpus says Ultra Rare.
def clean(n):
 return re.sub(r'[^a-z0-9♀♂δ☆★◇]','',unicodedata.normalize('NFKD',n.lower()).replace('★','☆').replace('◇','◇').replace('◊','◇').replace('é','e'))
def row_number(n):
 return re.sub(r'^([A-Z]*)0+(?=\d)',r'\1',n.upper())
def pdf_rows(txt):
 out=collections.defaultdict(set)
 for l in txt.splitlines():
  ms=list(re.finditer(r'(?:^\s*| {3,})([A-Z]{0,2}\d{1,3}) {1,}(?=[\S])',l))
  for i,m in enumerate(ms):
   t=l[m.end():ms[i+1].start() if i+1<len(ms) else len(l)].strip()
   t=re.sub(r'^[■□☐◻]+\s*','',t)
   if not t or not re.search(r'[A-Za-z]',t):continue
   mark=re.search(r'(★\s*[A-Z]{0,2}|☆|◆|●|SH|\ue06c)\s*$',t)
   sym=mark[1].replace(' ','') if mark else ''
   n=t[:mark.start()].strip() if mark else t
   if not n or not re.match('[A-Za-z]',n):continue
   out[row_number(m[1])].add((n,sym))
 return out
official={}
for sid,url in refs.items():
 if not url:continue
 txt=(D/'checklists'/f'{sid}.txt').read_text()
 official[sid]=(url,pdf_rows(txt),txt)
# Existing TCGplayer index exact SKU titles from public TCGCSV group resources;
# match English printed number and Pokémon name, not price or generic rarity.
products={}
for p in (D/'products').glob('*.json'):
 j=json.load(open(p));products[int(p.stem)]=j['results']
pgroups={'xy9':[1701],'g1':[1728,1729],'dc1':[1525],'sma':[2594],'sm9':[2377],'sm75':[2295],'xy4':[1494],'swsh6':[2807],'swsh7':[2848],'swsh8':[2906]}
def product_proof(sid,number,n):
 found=[]
 for g in pgroups.get(sid,[]):
  for p in products.get(g,[]):
   vals={v['name']:v['value'] for v in p.get('extendedData',[])}
   v=vals.get('Number','').split('/')[0].strip()
   if row_number(number)!=row_number(v):continue
   title=p['name']
   # Legacy TCGplayer regular art titles have no full-art or secret qualifier.
   short=re.sub(r'\s*\([^)]*\)\s*$','',title).strip()
   if clean(short)!=clean(n):continue
   if re.search(r'full art|secret|alternate art|alt art|promo|staff',title,re.I):continue
   found.append(p)
 return found[0] if len(found)==1 else None
def url_for(p):
 return 'https://pokemon.cardcorpus.com/v1/sets/'+p['set']+'.json'
def mark_label(sid,card,sym,legend):
 n=card['name'];rar=card.get('rarity');isgx=bool(re.search(r'[- ]GX$',n,re.I));isex=bool(re.search(r'[- ]EX$',n,re.I));isbreak=bool(re.search(r' BREAK$',n,re.I))
 if sym=='★H':return 'Holo Rare' if rar=='Holo Rare' else None
 if sym=='◆' and rar=='Uncommon':return 'Uncommon'
 if sym=='★B' and isbreak and rar=='Ultra Rare':return 'BREAK Rare'
 if sym=='★P' and rar=='Prism Rare':return 'Prism Star Rare'
 if sym=='★U' and rar=='Ultra Rare':return 'Ultra Rare'
 if sym=='★R' and rar in ('Secret Rare','Rainbow Rare'):return 'Rainbow Rare'
 if sym=='★S' and rar in ('Secret Rare','Ultra Rare'):return 'Secret Rare'
 if sym in ('★','☆','') and rar=='Ultra Rare':
  if re.fullmatch(r'sm\d+|sm3\.5|sm7\.5',sid) and isgx and 'rare Holo GX' in legend and sym in ('','☆'):return 'Rare Holo GX'
  if re.fullmatch(r'xy\d+|bw\d+',sid) and isex and 'rare Holo EX' in legend and (sym in ('','☆') or sid.startswith('bw')):return 'Rare Holo EX'
 if sym=='SH' and sid=='sma' and isgx and rar=='Shiny Rare':return 'Shiny Rare GX'
 return None
labels={}
unmarked={}
for sid,rs in catalogue['cardsBySet'].items():
 for c in rs:
  ptr=c.get('sourceCard') or {};r=by.get((ptr.get('set'),ptr.get('id')))
  if not r:continue
  number=c['number'];upper=row_number(number);n=c['name'];rar=r.get('rarity')
  # All Dragon Vault numbered card scans and source set specify no mark.
  if sid=='dv1' and rar is None:
   unmarked[c['id']]=[sid,number,n,c['images']['large']];continue
  if not re.fullmatch(r'(?:[A-Z]+)?\d+',number,re.I):continue
  # Official Platinum checklists class AR and RT special subsets as Rare, not Holo Rare. Their finish is separate.
  if sid=='pl4' and upper.startswith('AR') or sid=='pl2' and upper.startswith('RT'):continue
  label=None;proof=url_for(ptr)
  ck={'sm35':'sm35','sm75':'sm75','sma':'sm115'}.get(sid,sid)
  if ck in official:
   pdf,records,legend=official[ck]
   matches={(x,m) for x,m in records.get(upper,set()) if clean(x) in {clean(n),clean(r['name'])}}
   if len(matches)==1:
    text,symbol=next(iter(matches));label=mark_label(sid,r,symbol,legend)
    if label:proof=pdf
  # Independent direct source rarity mappings. Secret numbering is only
  # considered within an ordinary numbered series, not promo/subset prefixes,
  # and only for independently documented older foil variants.
  if not label:
   if rar in ('Holo Rare','Rainbow Rare','Secret Rare','ACE SPEC Rare','Uncommon'):
    if rar=='Uncommon' and c['id'] not in ('dp4-58','dp4-59','sm2-124','sm2-130','sm3-116'):continue
    label=rar
   elif rar=='Gold Star':label='Gold Star Rare'
   elif rar=='Prism Rare':label='Prism Star Rare'
   elif rar=='Shining Rare':label='Shining Rare'
   elif rar=='Shiny Rare' and sid=='sma' and re.search(r'[- ]GX$',r['name'],re.I):label='Shiny Rare GX'
   elif rar=='Shiny Rare' and sid in ('neo3','neo4') and r['name'].startswith('Shining '):label='Shining Rare'
   elif rar=='Ultra Rare':
    if re.fullmatch(r'ex\d+',sid) and re.search(r' ex(?: δ)?$',r['name']):label='Rare Holo ex'
    elif re.fullmatch(r'xy\d+',sid) and r['name'].endswith(' BREAK'):label='BREAK Rare'
    elif sid in ('sma','swsh12tg'):label='Ultra Rare'
    elif (re.fullmatch(r'xy\d+|bw\d+|g1',sid) and re.search(r'[- ]EX$',r['name'],re.I)):
     product=product_proof(sid,number,n)
     if product:label='Rare Holo EX';proof=product['url']
    elif re.fullmatch(r'sm\d+',sid) and re.search(r'[- ]GX$',r['name'],re.I):
     product=product_proof(sid,number,n)
     if product:label='Rare Holo GX';proof=product['url']
  if re.fullmatch(r'(?:dp|pl)\d',sid) and upper.startswith('SH') and rar=='Holo Rare':label='Shiny Rare';proof=url_for(ptr)
  if sid in ('neo3','neo4') and rar=='Holo Rare' and r['name'].startswith('Shining '):label='Shining Rare';proof=url_for(ptr)
  # The English numbered list identifies secret cards which exceed the set's
  # printed total, independently of a broad Ultra/Holo provider category.
  st=sets[ptr['set']]; total=st.get('printedTotal')
  if re.fullmatch(r'(?:base[1-6]|gym[12]|neo[1-4]|ecard[123]|ex\d+|dp\d|pl\d|hgss\d|bw\d+|xy\d+|sm\d+|swsh\d+)',sid) and upper.isdigit() and isinstance(total,int) and int(upper)>total and rar in ('Holo Rare','Ultra Rare','Secret Rare') and label not in ('Rainbow Rare','Shining Rare','Gold Star Rare'):
   label='Secret Rare';proof=url_for(ptr)
  if label=='Ultra Rare' and sid not in ('sma','swsh12tg'):continue
  if label:labels[c['id']]=[sid,number,n,label,proof]
# Restrict to the established legacy era label refinement rules.
allowed={
 'Uncommon':r'^(?:dp4|sm[23])$', 'Holo Rare':r'^(?:base[1-6]|gym[12]|neo[1-4]|ecard[123]|ex\d+|dp\d|pl\d|hgss\d|bw\d+|xy\d+|sm\d+|swsh\d+|col1|dc1|dv1|pgo)$',
 'Rare Holo EX':r'^(?:bw\d+|xy\d+|dc1|g1)$','Rare Holo ex':r'^ex\d+$',
 'Secret Rare':r'^(?:base[1-6]|gym[12]|neo[1-4]|ecard[123]|ex\d+|dp\d|pl\d|hgss\d|bw\d+|xy\d+|sm\d+|swsh\d+)$',
 'Gold Star Rare':r'^ex\d+$','Shining Rare':r'^neo[34]$','ACE SPEC Rare':r'^bw\d+$','Shiny Rare GX':r'^sma$','Shiny Rare':r'^(?:dp|pl)\d$',
 'Ultra Rare':r'^(?:sma|swsh12tg)$','Rare Holo GX':r'^sm[0-9]+$','Rainbow Rare':r'^(?:sm[0-9]+|swsh[0-9]+|pgo)$','BREAK Rare':r'^xy[0-9]+$','Prism Star Rare':r'^sm[0-9]+$'}
labels={k:[v[0],k[len(v[0])+1:],v[2],v[3],v[4]] for k,v in labels.items() if v[3] in allowed and re.fullmatch(allowed[v[3]],v[0]) and row_number(k[len(v[0])+1:])==row_number(v[1])}
print('independent classifications',len(labels),collections.Counter(v[3] for v in labels.values()),'unmarked',len(unmarked))
out={'schemaVersion':2,'source':'CardCorpus English catalogue and official Pokémon set checklists','cards':labels,'unmarked':unmarked}
args.output.write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')))
