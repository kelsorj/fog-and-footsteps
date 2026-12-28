"""Constrain paint to the gutter of a single, surveyed carriageway."""

import json
import math
from collections import Counter
from pathlib import Path

import numpy as np
from scipy.spatial import cKDTree


def landing(segments, origin, along, length):
    # Clip the gutter to the full 3 m stripe band in crossing coordinates.
    # Requiring one continuous landing from side to side rejects pointed
    # islands, partial coverage, and most tangencies to parallel streets.
    u, v = along
    left = np.array([-v, u])
    rel = segments - origin
    normal = rel @ left
    use = (normal.min(axis=1) <= 1.5) & (normal.max(axis=1) >= -1.5)
    if not use.any():
        return
    h = normal[use]
    d = rel[use] @ along
    delta = h[:, 1] - h[:, 0]
    offsets = np.divide(
        [-1.5, 1.5] - h[:, :1],
        delta[:, None],
        out=np.tile([0.0, 1.0], (len(h), 1)),
        where=abs(delta[:, None]) > 1e-9,
    ).clip(0, 1)
    depth = d[:, :1] + offsets * (d[:, 1:] - d[:, :1])
    span = h[:, :1] + offsets * delta[:, None]
    near = (depth.max(axis=1) >= -3) & (depth.min(axis=1) <= length / 2)
    if not near.any():
        return
    low, high = depth[near].min(), depth[near].max()
    if high > min(3, length * 0.3) or high - low > 2.4:
        return
    # No gaps or doubled edges across the landing.
    end = -1.5
    for a, b in sorted(map(tuple, np.sort(span[near], axis=1))):
        if abs(a - end) > 0.03:
            return
        end = b
    if end >= 1.49:
        return float(high)


def fit(mark, trims, model, survey):
    x, z, u, v, style = mark
    length = math.hypot(u - x, v - z)
    if not 5 <= length <= 32:
        return
    along = np.array([u - x, v - z]) / length
    result = list(trims or [0, 0])
    for side, (origin, axis) in enumerate([((x, z), along), ((u, v), -along)]):
        edge = landing(model, origin, axis, length)
        measured = landing(survey, origin, axis, length)
        if edge is None or measured is None or abs(edge - measured) > 1:
            return
        # Preserve the original setbacks for common ramps. Parallel lines
        # have a 14 cm built-in margin, the first zebra stripe at least 20 cm.
        margin = 0.14 if style else 0.20
        if edge > result[side] + margin:
            result[side] = math.ceil((edge + 0.04) * 100) / 100
    if sum(result) <= sum(trims or []) or length - sum(result) < max(2, length * 0.65):
        return
    return result


def bake(points, marks, city, ct, model, mt):
    source = json.loads(Path("public/world/street-detail.json").read_bytes())
    # The game appends the south Nevada crossing after loading the survey.
    # Mirror StreetDetail's removal of the stripe along the Oracle Park curb.
    # Retain source indices because the original trims are keyed by position.
    retired = [1514.5, 1616, 1525.2, 1607.1, 0]
    originals = [(i, m) for i, m in enumerate(source["marks"]) if m != retired]
    # Mirror the two camera-confirmed additions in StreetDetail order.
    additions = [
        ([-1071.69, 5525.42, -1057.25, 5527.98, 1], [2.65, 1.02]),
        ([1395.49, 2091.79, 1394.75, 2100.76, 0], [0.3, 0.3]),
    ]
    for mark, trim in additions:
        if len(marks) > len(originals) and marks[len(originals)] == mark:
            index = len(originals) + 1  # include the retired stripe
            source["trims"][str(index)] = trim
            originals.append((index, mark))
    fitted = {
        tuple(a): (b, t)
        for file in ("src/junctionCrossings.json", "src/churchCrossings.json", "src/pacificCrossings.json", "src/chestnutCrossings.json", "src/bayCrossings.json")
        for a, b, t in json.loads(Path(file).read_bytes())
    }
    nodes = list(points)
    tree = cKDTree([points[key][0] for key in nodes])
    counts = Counter()
    changes = []
    for (i, original), mark in zip(originals, marks, strict=True):
        current, trims = fitted.get(
            tuple(original), (original, source["trims"].get(str(i)))
        )
        if current != mark:
            raise ValueError("Stale crossing inventory")
        x, z, u, v, _ = mark
        center = ((x + u) / 2, (z + v) / 2)
        dist, node = tree.query(center)
        if dist > 21:
            continue
        radius = math.hypot(u - x, v - z) / 2 + 5
        game = model[mt.query_ball_point(center, radius)]
        measured = city[ct.query_ball_point(center, radius)]
        result = fit(mark, trims, game, measured)
        if result:
            counts[nodes[node]] += 1
            changes.append([mark, result])
    Path("src/crosswalkInsets.json").write_text(
        "[\n"
        + ",\n".join(json.dumps(row, separators=(",", ":")) for row in changes)
        + "\n]\n"
    )
    print(len(changes), "crosswalk bands inset at", len(counts), "intersections")
    return counts
