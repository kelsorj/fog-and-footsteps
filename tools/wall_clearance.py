"""Find blocked portions of exterior walls, including neighbors on other tiles."""

import json
from pathlib import Path

import numpy as np
import shapely as sh

from street_survey import WORLD, footprints


def spans(ids, buildings, heights, tops):
    # A short outward probe catches party walls digitized a few cm apart.
    # Test a parallel segment so a corner touch cannot hide an entire facade.
    valid = sh.is_valid(buildings) & (heights > 2)
    numeric = np.array([int(key) if key.isdigit() else -1 for key in ids])
    valid &= np.isfinite(tops)
    owners = np.flatnonzero(valid & (numeric >= 0))
    outlines = sh.get_exterior_ring(buildings)
    direction = np.where(sh.is_ccw(outlines), -1, 1)
    tree = sh.STRtree(buildings[valid])
    neighbors = np.flatnonzero(valid)
    for first in range(0, len(owners), 5000):
        rows = owners[first:first + 5000]
        pts, group = sh.get_coordinates(outlines[rows], return_index=True)
        start = np.flatnonzero(group[:-1] == group[1:])
        start = start[np.linalg.norm(pts[start + 1] - pts[start], axis=1) >= 1.45]
        if not len(start):
            continue
        who = rows[group[start]]
        edge = start - np.searchsorted(group, group[start])
        if np.max(edge) >= 256 or np.max(numeric[who]) >= 2**24:
            raise ValueError("Wall keys exceed the 32-bit index")
        delta = pts[start + 1] - pts[start]
        length = np.linalg.norm(delta, axis=1)
        normal = delta[:, ::-1] * [-1, 1] * (direction[who] / length)[:, None]
        a = pts[start] + normal * 0.42
        lines = sh.linestrings(np.stack((a, a + delta), axis=1))
        source, hit = tree.query(lines, predicate="intersects")
        other = neighbors[hit]
        use = (who[source] != other) & (tops[other] > tops[who[source]] - heights[who[source]] + 0.6)
        source, other = source[use], other[use]
        clips = sh.intersection(lines[source], buildings[other])
        pieces, parent = sh.get_parts(clips, return_index=True)
        keep = sh.length(pieces) >= 0.6
        if not np.any(keep):
            continue
        wall = source[parent[keep]]
        ends = sh.get_point(pieces[keep, None], [0, -1])
        xy = sh.get_coordinates(ends).reshape(-1, 2, 2)
        along = np.sum((xy - a[wall, None]) * delta[wall, None], axis=2) / length[wall, None]**2
        left, right = np.rint(np.clip(np.sort(along), 0, 1) * 1023).astype('i8').T
        z = np.floor(np.clip(tops[other[parent[keep]]], 0, 409.5) * 10).astype('i8')
        index = numeric[who[wall]] * 256 + edge[wall]
        yield np.column_stack((index, (z << 20) | (right << 10) | left))


def main():
    ids, rings, heights, tops = footprints(include_tops=True)
    records = np.unique(np.concatenate(list(spans(ids, rings, heights, tops))), axis=0)
    records.astype('<u4').tofile(WORLD / 'wall-clearance.bin')
    keys = records[:, 0]
    report = dict(footprints=len(ids), buildingsWithBlockedSpans=len(np.unique(keys // 256)),
                  walls=len(np.unique(keys)), spans=len(keys))
    Path('docs/wall-clearance.json').write_text(json.dumps(report, indent=2) + '\n')
    print(report)


if __name__ == "__main__":
    main()
