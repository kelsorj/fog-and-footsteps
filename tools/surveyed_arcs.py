"""Register clipped curb corners to surveyed arc centres, including at tile seams."""

import struct
from collections import defaultdict
from pathlib import Path

import numpy as np
import shapely as sh
from corner_curbs import arcs
from scipy.spatial import cKDTree

OUTPUT = Path("public/world/curb-arcs.bin")


def encode_arcs(records):
    groups = defaultdict(list)
    for (x, z), radius, heading, half in records:
        x, z = round(x * 100), round(z * 100)
        shape = (
            round(radius * 100)
            | ((8192 + round(heading * 2500)) << 10)
            | (round(half * 200) << 24)
        )
        for i in range((x - 800) // 25000, (x + 800) // 25000 + 1):
            for j in range((z - 800) // 25000, (z + 800) // 25000 + 1):
                groups[i, j].append((x - i * 25000 + 800, z - j * 25000 + 800, shape))
    buf = bytearray()
    for (i, j), group in sorted(groups.items()):
        buf.extend(struct.pack("<IbbH", 0x53464131, i, j, len(group)))
        for record in group:
            buf.extend(struct.pack("<HHI", *record))
    return buf


def align(lines, points, model):
    from street_survey import footprints

    nodes = cKDTree([p for p, names in points.values() if len(names) > 1])
    records = [
        a
        for line in lines
        for a in arcs(line, detailed=True)
        if nodes.query(a[0])[0] <= 23
    ]
    centers = np.array([a[0] for a in records])
    gap = cKDTree(centers).query(centers, k=2)[0][:, 1]
    buildings = sh.STRtree(footprints()[1])
    tree = cKDTree(model.mean(axis=1))
    result = []
    for (mid, r, angle, half), sep in zip(records, gap):
        if sep < 10:
            continue
        # Sample the full turn and both approaches. Reject a nearby island,
        # reversed corner or another side of a narrow street.
        normals = np.linspace(angle - half, angle + half, 9)
        normals = np.stack([np.cos(normals), np.sin(normals)], axis=1)
        arc = mid + r * (normals - normals[4])
        ends = normals[[0, -1]]
        tips = arc[[0, -1]] + ends[:, ::-1] * [[1, -1], [-1, 1]] * min(3, 8 - r)
        test = np.vstack([arc, tips])
        dist, idx = tree.query(test)
        if dist.max() > 2.1 or dist[:9].max() < 0.55:
            continue
        edges = model[idx, 1] - model[idx, 0]
        facing = edges[:, ::-1] * [-1, 1]
        directions = np.vstack([normals, ends])
        if np.any(
            (facing * directions).sum(axis=1) < 0.45 * np.linalg.norm(facing, axis=1)
        ):
            continue
        offset = ((model[idx].mean(axis=1) - test) * directions).sum(axis=1)
        if offset[:9].max() < 0.5 or offset.min() < -0.7:
            continue
        if len(
            buildings.query(
                sh.LineString([tips[0], *arc, tips[1]]),
                predicate="dwithin",
                distance=1.55,
            )
        ):
            continue
        result.append((mid, r, angle, half))
    return result
