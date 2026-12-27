"""Build a frozen, factual English-card compatibility catalogue.

Source: PokemonTCG/pokemon-tcg-data historical JSON, pinned repository revision.
No image bytes or historical price quotes are bundled.
"""
import argparse
import hashlib
import json
from pathlib import Path

REVISION = '90f27d0e14cefe48ccb2b8922a7a356b2fcf0072'
EXPECTED_SETS = 177
EXPECTED_CARDS = 20776
SNAPSHOT_SHA256 = "e91cc8811055d6b00f73f4553718c749e933ce8dbffa5ed110afac65ec7f9e82"

def build(source: Path):
    sets = json.loads((source / 'sets/en.json').read_text())
    if len(sets) != EXPECTED_SETS or len({s['id'] for s in sets}) != EXPECTED_SETS:
        raise ValueError('Frozen archive set inventory differs')
    set_fields = ('id', 'name', 'series', 'printedTotal', 'total', 'releaseDate', 'images')
    card_fields = ('id', 'name', 'number', 'rarity', 'types', 'supertype', 'subtypes', 'artist', 'images')
    def select(record, fields):
        return {key: record[key] for key in fields if key in record}
    groups = {}
    seen = set()
    for s in sets:
        records = json.loads((source / 'cards/en' / (s['id'] + '.json')).read_text())
        if len(records) != s['total']:
            # A few historical checklists contain more/fewer records than their
            # printed totals. The pinned exact aggregate and distinct IDs are
            # the invariant; do not silently manufacture records.
            print(f"{s['id']}: {len(records)} records; advertised {s['total']}")
        cards = []
        for card in records:
            if not all(isinstance(card.get(k), str) and card[k] for k in ('id','name','number')):
                raise ValueError(f'Invalid record in {s["id"]}')
            if card['id'] in seen:
                raise ValueError(f'Duplicate {card["id"]}')
            seen.add(card['id'])
            cards.append(select(card, card_fields))
        groups[s['id']] = cards
    if len(seen) != EXPECTED_CARDS:
        raise ValueError(f'Frozen archive card inventory differs: {len(seen)}')
    return {'schemaVersion': 1, 'revision': REVISION, 'source': 'https://github.com/PokemonTCG/pokemon-tcg-data',
            'cardCount': len(seen), 'sets': [select(s, set_fields) for s in sets], 'cardsBySet': groups}

def validate_snapshot(data):
    if data.get('schemaVersion') != 1 or data.get('revision') != REVISION:
        raise ValueError('Unexpected archive revision')
    sets = data.get('sets', [])
    groups = data.get('cardsBySet', {})
    if len(sets) != EXPECTED_SETS or set(groups) != {s['id'] for s in sets}:
        raise ValueError('Incomplete archive groups')
    ids = set()
    for records in groups.values():
        for card in records:
            if not all(isinstance(card.get(k), str) and card[k] for k in ('id','name','number')):
                raise ValueError('Invalid record')
            if card['id'] in ids:
                raise ValueError('Duplicate historical card ID')
            ids.add(card['id'])
    if data.get('cardCount') != EXPECTED_CARDS or len(ids) != EXPECTED_CARDS:
        raise ValueError('Incorrect historical card count')
    return data

if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('source', type=Path)
    p.add_argument('output', type=Path, nargs='?')
    p.add_argument('--validate', action='store_true')
    args = p.parse_args()
    if args.validate:
        payload=args.source.read_bytes()
        if hashlib.sha256(payload).hexdigest() != SNAPSHOT_SHA256:
            raise ValueError("Historical catalogue checksum differs")
        validate_snapshot(json.loads(payload))
        print("Historical compatibility snapshot validated.")
        raise SystemExit(0)
    if args.output is None:
        p.error("output required when building")
    data = validate_snapshot(build(args.source))
    args.output.parent.mkdir(parents=True, exist_ok=True)
    tmp = args.output.with_suffix('.tmp')
    payload=(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n').encode('utf-8')
    if hashlib.sha256(payload).hexdigest() != SNAPSHOT_SHA256:
        raise ValueError('Generated archive checksum differs from pinned reference')
    tmp.write_bytes(payload)
    tmp.replace(args.output)
    print(f'Validated {len(data["sets"])} historical sets and {data["cardCount"]} cards.')
