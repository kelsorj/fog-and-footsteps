"""Index every block and stage cached Mapillary cameras for isolated Spark batches."""
import argparse
import csv
import gzip
import json
from pathlib import Path

ROOT = Path('.cache/city-blocks')
AUDIT = Path('.cache/building-audit')


def index():
    catalog = json.loads(gzip.decompress(Path('public/audit/blocks.json.gz').read_bytes()))
    leads = json.loads((AUDIT / 'leads.json').read_text())
    cached = {p.name.split('-')[1] for p in Path('.cache/facades').glob('mly-*-preview.jpg')
              if p.with_suffix('.json').exists()}
    queue = {block: {'cached': [], 'uncached': [], 'missing': []} for block in catalog['blocks']}
    for building, i in catalog['byId'].items():
        key = leads.get(building)
        status = 'cached' if key in cached else 'uncached' if key else 'missing'
        queue[catalog['blocks'][i]][status].append(building)
    ROOT.mkdir(parents=True, exist_ok=True)
    (ROOT / 'queue.json').write_text(json.dumps(queue))
    print(len(queue), 'blocks')
    for status in ['cached', 'uncached', 'missing']:
        print(status, sum(len(v[status]) for v in queue.values()), 'buildings in',
              sum(bool(v[status]) for v in queue.values()), 'blocks')


def stage(block, start, count):
    from street_preview import preview
    from geo import utm
    queue = json.loads((ROOT / 'queue.json').read_text())
    leads = json.loads((AUDIT / 'leads.json').read_text())
    aim = json.loads((AUDIT / 'aim.json').read_text())
    # Some primary cameras only have a building target, with no edge-specific aim.
    with (AUDIT / 'buildings.csv').open() as stream:
        pending = set(queue[block]['cached']) - aim.keys()
        for row in csv.DictReader(stream):
            if row['building'] in pending:
                x, z = row['game'].split('#walk-')[1].split('_')[:2]
                aim[row['building']] = utm(float(x), float(z))
    folder = ROOT / f'{block}-{start}'
    folder.mkdir(exist_ok=False)
    shots = {}
    for building in sorted(queue[block]['cached'])[start:start+count]:
        key = leads[building]
        try:
            d = preview(key, *aim[building])
            p = d['photo']
            if not d['panorama'] and not p.get('lens'):
                raise ValueError('uncalibrated')
        except (ValueError, KeyError, OSError) as e:
            print(building, type(e).__name__)
            continue
        (folder / (building + '.json')).write_text(json.dumps(d))
        shots[building] = dict(src=building, id=key, x=p['x'], z=p['z'], yaw=d['yaw'],
                               photoYaw=d['yaw'], lowRise=True, zoom=1)
    (folder / 'shots.json').write_text(json.dumps(shots))
    print(folder, len(shots), 'cameras')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('block', nargs='?')
    parser.add_argument('--start', type=int, default=0)
    parser.add_argument('--count', type=int, default=12)
    args = parser.parse_args()
    if args.block:
        stage(args.block, args.start, args.count)
    else:
        index()
