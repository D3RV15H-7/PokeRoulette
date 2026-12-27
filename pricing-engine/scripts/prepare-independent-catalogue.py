"""Prepare our vetted CardCorpus + TCGdex compatibility catalogue for Pages.

This is a local, validated asset, not a dependency on an external legacy API.
The committed compressed asset preserves the app's existing collection IDs.
"""
import argparse
import gzip
import hashlib
import json
from pathlib import Path

SHA256 = 'aa96d0391b1d05a3b5de436c60070e665da44d88b827c25437dea41f9e110baa'
COMPATIBILITY_SHA256 = 'b255954b0d7c89e1140a082da34f07d493b2c3f41642c6f9ea7eaccfceb6ea11'
EXPECTED = 20776
SETS = 177

def prepare(source, output, compatibility=None):
    raw = gzip.decompress(Path(source).read_bytes())
    if hashlib.sha256(raw).hexdigest() != SHA256:
        raise ValueError("Independent catalogue checksum does not match reviewed candidate")
    doc = json.loads(raw)
    if (doc.get('schemaVersion') != 1 or doc.get('source') != 'CardCorpus and TCGdex'
            or doc.get('cardCount') != EXPECTED or len(doc.get('sets', [])) != SETS):
        raise ValueError("Invalid independent catalogue")
    groups = doc['cardsBySet']
    if set(groups) != {row['id'] for row in doc['sets']}:
        raise ValueError("Incomplete catalogue groups")
    ids = []
    for group, cards in groups.items():
        for card in cards:
            if not all(isinstance(card.get(k), str) and card[k] for k in ('id','name','number')):
                raise ValueError("Invalid card identity")
            if not card['id'].startswith(group + '-'):
                raise ValueError("Unexpected stable collection ID")
            if not (card.get('sourceCard') or card.get('tcgdexId')):
                raise ValueError("Missing independently sourced identity")
            if card['id'].lower() == 'sm9-152a':
                # CardCorpus's only front is the Staff-printing alias, not
                # the non-Staff physical card. Do not display the wrong stamp.
                card['images'] = {}
                card['artworkUnavailable'] = True
            ids.append(card['id'])
    if len(ids) != EXPECTED or len(set(ids)) != EXPECTED:
        raise ValueError("Incomplete or duplicate catalogue IDs")
    # No network, and no obsolete artwork or API address in the prepared asset.
    for obsolete in (b'pokemontcg.io', b'PokemonTCG/pokemon-tcg-data'):
        if obsolete.lower() in raw.lower():
            raise ValueError("Obsolete provider address found")
    compatibility = Path(compatibility) if compatibility else Path(source).with_name('runtime-compatibility.json')
    compat_bytes = compatibility.read_bytes()
    if hashlib.sha256(compat_bytes).hexdigest() != COMPATIBILITY_SHA256:
        raise ValueError("Ownership compatibility checksum mismatch")
    compat = json.loads(compat_bytes)
    if len(compat) != 5678:
        raise ValueError("Incomplete collection compatibility table")
    canonical_ids = {i.lower() for i in ids}
    seen_aliases = set()
    for key, row in compat.items():
        if key not in canonical_ids or not isinstance(row, list) or len(row) != 4:
            raise ValueError("Invalid collection compatibility identity")
        names, numbers, canonical, aliases = row
        if not names or not numbers or not aliases or canonical and canonical not in aliases:
            raise ValueError("Invalid collection compatibility row")
        for alias in aliases:
            if not alias.startswith('fp_') or alias in seen_aliases:
                raise ValueError("Ambiguous collection compatibility key")
            seen_aliases.add(alias)
    doc['ownershipCompatibility'] = compat
    output = Path(output); output.parent.mkdir(exist_ok=True, parents=True)
    tmp = output.with_suffix('.tmp')
    tmp.write_text(json.dumps(doc, ensure_ascii=False, separators=(',', ':')))
    tmp.replace(output)
    print(f'Validated independent catalogue: {len(ids)} cards, {SETS} groups; digest {SHA256}')

if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('source')
    p.add_argument('output')
    a = p.parse_args()
    prepare(a.source, a.output)
