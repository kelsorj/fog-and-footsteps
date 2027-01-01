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


def stage(block, start, count, retry=False, alternate=False):
    from street_preview import preview
    from geo import utm
    queue = json.loads((ROOT / 'queue.json').read_text())
    leads = json.loads((AUDIT / 'leads.json').read_text())
    aim = json.loads((AUDIT / 'aim.json').read_text())
    from shapely.geometry import Polygon
    targets = sorted(queue[block]['cached'])[start:start+count]
    folder = ROOT / f'{block}-{start}'
    if retry:
        targets = [k for k in targets if (folder / f'pilotBefore{k}.json').exists()
                   and json.loads((folder / f'pilotBefore{k}.json').read_text())['center'] != k]
        folder = ROOT / f'{block}-{start}-retry'
    # Walk URLs identify the sidewalk. Aim inside the footprint instead.
    tiles = set()
    pending = set(targets) if retry else set(targets) - aim.keys()
    with (AUDIT / 'buildings.csv').open() as stream:
        for row in csv.DictReader(stream):
            if row['building'] in pending:
                x, z = row['game'].split('#walk-')[1].split('_')[:2]
                tiles.update((int(float(x)//250)+i, int(float(z)//250)+j)
                             for i in [-1,0,1] for j in [-1,0,1])
    for tx, tz in sorted(tiles):
        path = Path(f'public/world/{tx}_{tz}.json')
        if not path.exists():
            continue
        for lot in json.loads(path.read_text())['b']:
            if lot['id'] in pending:
                target = Polygon(lot['p']).representative_point()
                aim[lot['id']] = utm(target.x, target.y)
    if alternate:
        angles = json.loads((AUDIT / 'angles.json').read_text())
        resolved = set()
        for report in (folder, ROOT / f'{block}-{start}-retry'):
            path = report / 'waterfront-review.json'
            if path.exists():
                resolved.update(r['view'] for r in json.loads(path.read_text()))
        chosen = []
        for building in targets:
            if building in resolved:
                continue
            for candidate in angles.get(building, [])[1:]:
                if not isinstance(candidate, list) or len(candidate) != 3:
                    continue
                key, east, north = candidate
                photo = Path(f'.cache/facades/mly-{key}-preview.jpg')
                if key != leads[building] and photo.exists() and photo.with_suffix('.json').exists():
                    leads[building], aim[building] = key, (east, north)
                    chosen.append(building)
                    break
        targets = chosen
        folder = ROOT / f'{block}-{start}-alternate'
        if not targets:
            print('No cached alternate views')
            return
    folder.mkdir(exist_ok=False)
    shots = {}
    for building in targets:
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
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--retry', action='store_true')
    mode.add_argument('--alternate', action='store_true')
    parser.add_argument('--agent', choices=['Codex', 'Claude'])
    args = parser.parse_args()
    if args.agent and args.block:
        owners = json.loads(Path('docs/tract-owners.json').read_text())
        owner = owners.get(args.block[:11], 'Unassigned')
        if owner != args.agent:
            parser.error(f'{args.block} belongs to {owner}')
    if args.block:
        stage(args.block, args.start, args.count, args.retry, args.alternate)
    else:
        index()
