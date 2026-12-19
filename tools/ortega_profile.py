"""Sample both decks of Ortega's divided roadway from 2023 USGS single returns."""

import json
from pathlib import Path

import laspy
import numpy as np
import shapely as sh
from pyproj import Transformer

from geo import C, E, N, S, utm
from lidar_survey import CACHE, collect, fetch, nodes
from street_survey import WORLD


def road_points(line):
    region = sh.transform(np.array([line.buffer(10)]), utm, interleaved=False)
    meta = json.loads(fetch("ept.json").read_bytes())
    keys = [
        k for levels in [range(7), range(7, 11)] for k in nodes(meta, levels, region)
    ]
    collect(keys)
    project = Transformer.from_crs(3857, 26910, always_xy=True).transform
    for key in keys:
        pts = laspy.read(CACHE / (key + ".laz"), laz_backend=laspy.LazBackend.Lazrs)
        use = ~np.asarray(pts.withheld).astype(bool) & np.isin(
            pts.classification, [1, 2]
        )
        use &= np.asarray(pts.number_of_returns) == 1
        east, north = project(np.asarray(pts.x)[use], np.asarray(pts.y)[use])
        x = (east - E) * C + (north - N) * S
        z = (east - E) * S - (north - N) * C
        ok = sh.contains_xy(line.buffer(10), x, z)
        if ok.any():
            yield np.c_[x, z, np.asarray(pts.z)[use]][ok]


def profile(line, points, start, end, offsets):
    # Station distances follow the lower DataSF centerline. The abrupt change
    # in elevation is offset slightly from the midpoint between the two roads.
    stations = np.linspace(start, end, round((end - start) / 4) + 1)
    centers = sh.get_coordinates(sh.line_interpolate_point(line, stations))
    step = np.gradient(centers, axis=0)
    side = step[:, ::-1] * [1, -1] / np.linalg.norm(step, axis=1)[:, None]
    rows = []
    for c, n, dist in zip(centers, side, stations, strict=True):
        xy = c + n * np.interp(dist, *np.array(offsets).T)
        nearby = points[(np.abs(points[:, :2] - xy) < 6).all(axis=1)]
        along, offset = ((nearby[:, :2] - xy) @ np.array([[-n[1], n[0]], n]).T).T

        def road(sign):
            sample = nearby[(abs(along) < 1.65) & (abs(offset - sign * 2.7) < 1.05), 2]
            if len(sample) < 30:
                raise ValueError(f"Insufficient road samples at {dist}")
            # Ignore traffic above the pavement and sparse low outliers.
            return np.percentile(sample, 25)

        lo, hi = road(-1), road(1)
        rows.append([*xy, lo, hi])
    return np.round(rows, 2).tolist()


if __name__ == "__main__":
    roads = json.loads((WORLD / "-24_13.json").read_bytes())["r"]
    paths = [p for name, _, p, *_ in roads if name == "Ortega" and len(p) > 2]
    line = sh.LineString(paths[0] + paths[1][1:])
    assert 423 < line.length < 424
    points = np.concatenate(list(road_points(line)))
    walls = [
        profile(
            line, points, 44, 142, [(44, 4.15), (78, 3.93), (112, 4.15), (142, 3.65)]
        ),
        profile(
            line,
            points,
            204,
            411,
            [
                (204, 3.55),
                (245, 3.1),
                (308, 3.45),
                (340, 3.25),
                (372, 2.97),
                (411, 3.05),
            ],
        ),
    ]
    Path("src/ortegaGrade.json").write_text(
        json.dumps(walls, separators=(",", ":")) + "\n"
    )
    for a in map(np.array, walls):
        print(
            len(a),
            np.round((a[:, 3] - a[:, 2]).max(), 2),
            np.max(abs(np.diff(a[:, 2:], axis=0)), axis=0),
        )
