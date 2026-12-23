"""Bake SFMTA's dedicated bikeways into game metres. Run after car-roads."""
from collections import defaultdict
import json
from pathlib import Path
import subprocess

import numpy as np
from geo import local

url = ('https://data.sf.gov/resource/ygmz-vaxd.json?$limit=50000&$order=objectid'
       '&$select=objectid,streetname,cnn,facility_t,direct,dir,double,symbology,shape,data_as_of')
network = json.loads(subprocess.check_output(['curl', '-fsSL', '--retry', '2', url]))
world = Path('public/world')
width = {str(row[0]): abs(row[2]) for row in json.loads((world/'car-roads.json').read_text())}
classes = {'CLASS I': 1, 'CLASS II': 2, 'CLASS IV': 4}


def right_of(points, offset):
    tangent = np.gradient(points, axis=0)
    normal = tangent[:, ::-1] * [-1, 1]
    length = np.maximum(.01, np.linalg.norm(normal, axis=1))
    return points + normal * (offset / length)[:, None]


# Paired two-way records sometimes have no compass direction. Group exact
# duplicates first so we can still draw both sides of the street in that case.
lines = defaultdict(set)
for row in network:
    kind = classes.get(row['facility_t'])
    if not kind or row.get('symbology') in ('BIKE ROUTE', 'NEIGHBORWAY'):
        continue
    coords = tuple(map(tuple, row['shape']['coordinates']))
    key = kind, row.get('cnn'), min(coords, coords[::-1])
    lines[key].add((row.get('dir', '').upper(), row.get('double')))

paths = {}
for (kind, cnn, coords), records in lines.items():
    points = np.column_stack(local(*np.array(coords).T))
    directions = {d for d, _ in records if d}
    paths_here = [points]
    # SFMTA records along a street often use the road centreline. Offset
    # towards the curb where possible. Leave off-street paths as mapped.
    if kind != 1 and cnn in width:
        offset = np.clip(width[cnn] / 2 - (1.5 if kind == 4 else 3), 1.8, 6)
        if directions:
            east, north = np.subtract(coords[-1], coords[0])
            sign = dict(N=north, S=-north, W=-east, E=east)
            paths_here = [right_of(points if sign[d] >= 0 else points[::-1], offset)
                          for d in sorted(directions)]
        elif records == {('', '0'), ('', '1')}:
            paths_here = [right_of(points, offset), right_of(points, -offset)]
    for path in paths_here:
        line = tuple(map(tuple, path.round(1)))
        if len(set(line)) > 1:
            paths[kind, min(line, line[::-1])] = (kind, line)

assert 2000 < len(paths) <= len(network) < 50000
(world/'bikeways.json').write_text(json.dumps(list(paths.values()), separators=(',', ':')) + '\n')
print(len(paths), 'dedicated bikeway segments')
