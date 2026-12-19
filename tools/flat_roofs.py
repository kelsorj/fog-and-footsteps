"""Correct flat roofs with two disjoint samples of the 2023 USGS point cloud.

The old roof is the rendered plane above the vertex-average terrain. This
can differ from the recorded top, especially on the uphill side of a lot.
"""
import json
from pathlib import Path

import numpy as np
import shapely as sh

from geo import utm
from lidar_survey import fetch, summarize
from roof_profiles import groups, protected, returns
from street_survey import WORLD, footprints, read


def terrain(rings):
    west, north, width, depth, step = read(WORLD / "index.json")["grid"]
    grid = np.fromfile(WORLD / "relief.bin", dtype="<i2").reshape(depth, width) / 100
    xy, index = sh.get_coordinates(sh.get_exterior_ring(rings), return_index=True)
    # Drop each repeated closing vertex to match the mean in architecture().
    use = np.r_[index[1:] == index[:-1], False]
    index = index[use]
    u, v = ((xy[use] - [west, north]) / step).T
    i = np.clip(u.astype(int), 0, width - 2)
    j = np.clip(v.astype(int), 0, depth - 2)
    a, b = u - i, v - j
    y = ((grid[j, i] * (1-a) + grid[j, i+1] * a) * (1-b)
         + (grid[j+1, i] * (1-a) + grid[j+1, i+1] * a) * b)
    y[(u < 0) | (u >= width-1) | (v < 0) | (v >= depth-1)] = 0
    high, low = np.full(len(rings), -np.inf), np.full(len(rings), np.inf)
    np.maximum.at(high, index, y)
    np.minimum.at(low, index, y)
    return low, high, np.bincount(index, y) / np.bincount(index)


def supports_level(points, half, proposed):
    # Reject a patch of terrace or equipment concentrated on one side.
    x, y = points["u"] / half[0], points["w"] / half[1]
    good = abs(points["z"] - proposed) < 0.42
    return good.mean() > 0.84 and all(
        (good & (x * a > 0.08) & (y * b > 0.08)).sum() >= 2
        for a in [-1, 1] for b in [-1, 1]
    )


def compatible(rings, current, level, count, accepted):
    """Avoid adding a step where a roof crosses multiple footprint IDs."""
    tree = sh.STRtree(rings)
    keep = set(accepted)
    adjacent = {}
    for i in keep:
        adjacent[i] = [
            j for j in tree.query(rings[i], predicate="dwithin", distance=0.25)
            if i != j and count[j] >= 8 and abs(level[i] - level[j]) <= 0.8
            and sh.intersection(sh.buffer(rings[i], 0.26), rings[j].boundary).length > 1.5
        ]
    # When a neighboring proposal is withdrawn, check the shared edge again.
    while True:
        drop = {
            i for i in keep for j in adjacent[i] if j not in keep
            and abs(level[i] - current[j]) > max(1.1, abs(current[i] - current[j]) + 0.35)
        }
        if not drop:
            return keep
        keep -= drop


def main():
    ids, rings, heights, tops = footprints(include_tops=True)
    low, high, mean = terrain(rings)
    current = np.maximum(high + 2, mean + heights)
    with np.errstate(invalid="ignore", divide="ignore"):
        boxes = sh.oriented_envelope(rings)
        cover = sh.area(rings) / sh.area(boxes)
    corners = sh.get_coordinates(boxes).reshape(-1, 5, 2)
    center = corners[:, :4].mean(axis=1)
    axes = corners[:, 1:3] - corners[:, :2]
    size = np.linalg.norm(axes, axis=2)
    axes /= size[:, :, None]
    outlines = sh.transform(sh.buffer(rings, -0.6, join_style="mitre"), utm, interleaved=False)
    meta = read(fetch("ept.json"))
    first = returns(meta, outlines, center, axes, range(7), np.arange(len(ids)))
    n, level, spread = summarize(len(ids), first["i"], first["z"])
    # Exclude divided sites, mapped walls, known pitched roofs and special lots.
    skip = protected() | set(read(WORLD / "roof-profiles.json"))
    eligible = (np.array([key not in skip for key in ids]) & (low > 0)
                & (n >= 15) & (spread <= 0.8) & (level > high + 2.7)
                & (level < low + 32) & (heights >= 3) & (heights < 30)
                & (sh.area(rings) < 1400) & (size.min(axis=1) >= 3.8)
                & (cover > 0.65) & sh.is_valid(rings)
                & (abs(level - current) >= 0.5) & (abs(level - current) < 6))
    rows = np.flatnonzero(eligible)
    print(len(rows), "candidates", flush=True)
    second = returns(meta, outlines, center, axes, [7], rows)
    count, check, width = summarize(len(ids), second["i"], second["z"])
    valid = (count >= 35) & (width <= 0.65) & (abs(check - level) < 0.12)
    scores = {}
    for i, points in groups(second):
        if not valid[i] or not supports_level(points, size[i] / 2, level[i]):
            continue
        proposed = round(float(level[i]), 2)
        before, after = abs(check[i] - current[i]), abs(check[i] - proposed)
        if after >= before:
            continue
        scores[i] = [before, after]
    keep = compatible(rings, current, level, n, scores)
    output, errors = {}, []
    for i in sorted(keep):
        ring = rings[i].exterior.coords
        proposed = round(float(level[i]), 2)
        output[ids[i]] = [*ring[0], len(ring)-1, round(float(tops[i]), 2), proposed]
        errors.append(scores[i])
    if not output:
        raise ValueError("No flat roofs passed independent checks")
    before, after = np.median(errors, axis=0)
    report = dict(source="USGS CA_SanFrancisco_1_B23", footprints=len(ids),
                  firstReturns=len(first), candidates=len(rows), validationReturns=len(second),
                  adjacentExcluded=len(scores)-len(keep), installed=len(output), medianAbsoluteErrorMeters=dict(
                      before=round(before, 3), after=round(after, 3)))
    print(report)
    (WORLD / "flat-roofs.json").write_text(json.dumps(output, separators=(",", ":"), allow_nan=False) + "\n")
    Path("docs/flat-roofs.json").write_text(json.dumps(report, indent=2) + "\n")


if __name__ == "__main__":
    main()
