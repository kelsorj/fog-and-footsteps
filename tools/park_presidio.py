"""Rebuild the wooded strips on both sides of Park Presidio Boulevard.

USGS CA_SanFrancisco_1_B23 levels 0-6. Crown locations and heights are
estimates from multiple returns, not a survey of individual trunks.
"""

import json
from pathlib import Path

import laspy
import numpy as np
import shapely as sh
from geo import C, E, N, S, utm
from lidar_survey import fetch, nodes
from pyproj import Transformer
from scipy.spatial import cKDTree
from street_survey import WORLD, read


def strip(offset, z):
    return -5652 + offset - 0.102 * z, z


def returns():
    area = sh.Polygon(
        [
            utm(*strip(x, z))
            for x, z in [(-55, -305), (55, -305), (55, 1230), (-55, 1230)]
        ]
    )
    inverse = Transformer.from_crs(3857, 26910, always_xy=True).transform
    samples = []
    for key in nodes(read(fetch("ept.json")), range(7), [area]):
        las = laspy.read(
            fetch(f"ept-data/{key}.laz"), laz_backend=laspy.LazBackend.Lazrs
        )
        keep = ~np.asarray(las.withheld).astype(bool)
        x, y = inverse(las.x[keep], las.y[keep])
        x -= E
        y -= N
        u, v = x * C + y * S, x * S - y * C
        selected = (np.abs(u - strip(0, v)[0]) < 55) & (v >= -305) & (v < 1230)
        samples.append(
            np.column_stack(
                (
                    u[selected],
                    v[selected],
                    las.z[keep][selected],
                    las.classification[keep][selected],
                    las.return_number[keep][selected],
                    las.number_of_returns[keep][selected],
                )
            )
        )
    return np.vstack(samples)


def planting_area():
    # Intersect the local park polygons with the two strips, then reserve
    # sidewalks, all painted crossings, and the length of each park path.
    band = sh.Polygon(
        [strip(x, z) for x, z in [(-41, -245), (41, -245), (41, 1193), (-41, 1193)]]
    )
    grass = []
    exclude = []
    for x in range(-24, -21):
        for z in range(-2, 6):
            tile = read(WORLD / f"{x}_{z}.json")
            grass.extend(sh.Polygon(r).buffer(0) for r in tile["p"])
            exclude.extend(
                sh.LineString(p).buffer(width / 2 + 3.6) for _, width, p in tile["r"]
            )
            exclude.extend(sh.Point(p).buffer(5) for p in tile["t"])
            exclude.extend(sh.Polygon(b["p"]).buffer(5) for b in tile["b"])
    streets = read(WORLD / "street-detail.json")
    spaces = read(WORLD / "open-spaces.json")
    for name in ("walk", "steps"):
        exclude.extend(
            sh.LineString(p).buffer(2.55)
            for p in spaces[name]
            if any(-5960 < x < -5450 and -400 < z < 1350 for x, z in p)
        )
    for x, z, u, v, _ in streets["marks"]:
        if -5950 < x < -5450 and -400 < z < 1350:
            exclude.append(sh.LineString([(x, z), (u, v)]).buffer(6))
    mask = sh.intersection(band, sh.union_all(grass)).buffer(-1)
    return mask.difference(sh.union_all([p for p in exclude if p.intersects(mask)]))


def crowns(samples, area):
    ground = samples[samples[:, 3] == 2, :3]
    hits = samples[(samples[:, 4] == 1) & (samples[:, 5] > 1), :3]
    distances, i = cKDTree(ground[:, :2]).query(hits[:, :2], k=6)
    height = hits[:, 2] - np.median(ground[i, 2], axis=1)
    good = (distances[:, -1] < 14) & (height >= 5) & (height < 36)
    xy = hits[good, :2]
    tops = height[good]
    points = np.unique(np.round(xy / 2) * 2, axis=0)
    points = points[sh.contains_xy(area, *points.T)]
    # Require a cluster rather than inferring a tree from a wire or an isolated high reflection.
    patches = cKDTree(xy).query_ball_point(points, 4)
    candidates = []
    for point, patch in zip(points, patches, strict=True):
        if len(patch) < 12:
            continue
        h = np.percentile(tops[patch], 90)
        if h >= 8 and np.count_nonzero(tops[patch] >= h - 3) >= 5:
            candidates.append([*point, round(float(h), 1)])
    chosen = []
    for x, z, h in sorted(candidates, key=lambda p: -p[2]):
        # Thin neighboring peaks in the same crown. Preserve clearings.
        if all(
            (x - a) ** 2 + (z - b) ** 2 >= max(8.5, 0.28 * (h + other)) ** 2
            for a, b, other in chosen
        ):
            chosen.append([int(x), int(z), h])
    return sorted(chosen, key=lambda p: p[1])


if __name__ == "__main__":
    samples = returns()
    rows = crowns(samples, planting_area())
    print(len(samples), "returns,", len(rows), "crown estimates")
    Path("src/parkPresidioTrees.json").write_text(
        "[\n  " + ",\n  ".join(map(json.dumps, rows)) + "\n]\n"
    )
