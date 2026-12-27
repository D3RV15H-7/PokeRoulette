"""Build compact independently attributed printed metadata from CardCorpus.

Input: prepared compatibility catalogue plus fetched English CardCorpus set files,
and its optional text files. This script never accesses any former provider.
"""
import argparse,json,hashlib,gzip,re
from pathlib import Path

def build(catalogue, sets_dir, text_dir=None):
    catalogue=json.loads(Path(catalogue).read_text())
    sets={}
    for p in Path(sets_dir).glob('*.json'):
        doc=json.loads(p.read_text());sets[doc['id']]=doc
    traits={}
    if text_dir:
        for p in Path(text_dir).glob('*-text.json'):
            for card in json.loads(p.read_text()).get('cards',[]):
                text=card.get('text',{})
                # Printed Ancient Traits carry their Greek marker. Don't mistake
                # an ordinary named Ability for an Ancient Trait.
                names={v['name'] for v in text.get('rules',[])+text.get('abilities',[])
                       if v.get('label')=='Ancient Trait' and v.get('name') and re.match(r'^[αΑΩωΔδΘθ]',v['name'])}
                if len(names)==1:traits[(card['set'],card['id'])]=names.pop()
    records={}
    for sid,cards in catalogue['cardsBySet'].items():
        for row in cards:
            pointer=row.get('sourceCard')
            if not pointer:continue  # artwork-only / non-English exceptions
            ccset=sets[pointer['set']]
            card=next((c for c in ccset['cards'] if c['id']==pointer['id']),None)
            if not card or card.get('language')!='en':raise ValueError('Missing English card '+row['id'])
            base=card.get('defaultVariant')
            variants=card.get('variants',[])
            default=next((v for v in variants if v['id']==base),None)
            # The catalogue image was independently matched to this card. If
            # the image comes from a different explicit physical variant, use
            # that variant's finish only when the matching route is unique.
            image=(row.get('images',{}).get('large') or '').split('/')[-1].split('.')[0]
            candidates=[v for v in variants if v.get('picture',{}).get('front',{}).get('image')==image and not v.get('picture',{}).get('front',{}).get('of')]
            if default and default.get('picture',{}).get('front',{}).get('image')==image:
                selected=default
            else:selected=candidates[0] if len(candidates)==1 else None
            finish=selected.get('finish','') if selected else ''
            # All CardCorpus print evidence is kept separate from the pricing
            # source. No inferred foil bucket for indistinguishable images.
            record={'name':row['name'],'number':row['number'],'setId':sid,'sourceCard':pointer,'rarity':card.get('rarity',''),
                    'printedName':card.get('englishName',card['name']),
                    'foilOnly':finish=='holo','finish':finish,'artist':card.get('credit') or row.get('artist','')}
            if row.get('tcgdexId'):record['tcgdexId']=row['tcgdexId']
            if card.get('englishSubtitle'):record['subtitle']=card['englishSubtitle']
            trait=traits.get((card['set'],card['id']))
            if trait:record['ancientTraitName']=trait
            records[row['id']]=record
    if len(records)!=20772:raise ValueError('Incomplete independent English printed metadata')
    return {'schemaVersion':1,'source':'CardCorpus English set and text records (CC BY 4.0)','cards':records}

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('catalogue')
    p.add_argument('sets_dir')
    p.add_argument('output')
    p.add_argument('--text-dir')
    a=p.parse_args()
    doc=build(a.catalogue,a.sets_dir,a.text_dir)
    raw=json.dumps(doc,ensure_ascii=False,separators=(',',':')).encode()
    Path(a.output).write_bytes(gzip.compress(raw,compresslevel=9,mtime=0))
    print('Independently sourced printed references',len(doc['cards']),'SHA256',hashlib.sha256(raw).hexdigest())
