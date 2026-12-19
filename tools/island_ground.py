"""Find cleared sites on Treasure Island from dense USGS first returns.

Run before islands.py. A candidate still needs the island boundary, current
OSM building veto and unchanged source geometry checks in that bake.
"""

import hashlib
import json
from pathlib import Path

import numpy as np
import shapely as sh
from geo import utm
from pyproj import Transformer

REPORT = Path("docs/island-ground.json")


def fingerprint(b):
    return hashlib.sha256(
        json.dumps([b["p"], b["base"], b["top"]], separators=(",", ":")).encode()
    ).hexdigest()


def candidates(lots, boundary, buildings):
    survey = json.loads(REPORT.read_bytes())["candidates"]
    by_id = {b["id"]: b for b in lots}
    current = sh.STRtree(buildings)
    cleared = set()
    for key, record in survey.items():
        lot = by_id[key]
        if fingerprint(lot) != record["source"]:
            raise ValueError(f"Repeat island_ground.py for changed lot {key}")
        shape = sh.Polygon(lot["p"]).buffer(0)
        if boundary.covers(shape) and not len(
            current.query(shape, predicate="intersects")
        ):
            cleared.add(key)
    return cleared


def measure(lots, *, court_sites=()):
    import laspy
    from lidar_survey import BASE, CACHE, collect, fetch, nodes

    meta = json.loads(fetch("ept.json").read_bytes())
    inset = sh.buffer([sh.Polygon(b["p"]) for b in lots], -0.3)
    project = Transformer.from_crs(26910, 3857, always_xy=True).transform
    polys = sh.transform(inset, utm, interleaved=False)
    tree = sh.STRtree(sh.transform(polys, project, interleaved=False))
    # Lower and upper levels are additive and use different EPT manifests.
    keys = list(nodes(meta, range(7), polys)) + list(nodes(meta, range(7, 11), polys))
    collect(keys)
    groups = [[] for _ in lots]
    for key in keys:
        points = laspy.read(CACHE / (key + ".laz"), laz_backend=laspy.LazBackend.Lazrs)
        valid = (
            (np.asarray(points.return_number) == 1)
            & ~np.asarray(points.withheld).astype(bool)
            & np.isin(points.classification, [1, 2])
        )
        if not valid.any():
            continue
        x, y, z, k = [
            np.asarray(v)[valid]
            for v in (points.x, points.y, points.z, points.classification)
        ]
        h, g = tree.query(sh.points(x, y), predicate="within")
        for i in np.unique(g):
            sel = h[g == i]
            groups[i].append(np.array([x[sel], y[sel], z[sel], k[sel]]).T)
    report = {
        "dataset": BASE,
        "levels": [0, 10],
        "nodes": len(keys),
        "sampled": sum(bool(records) for records in groups),
        "candidates": {},
    }
    for i, records in enumerate(groups):
        if not records:
            continue
        lot = lots[i]
        x, y, z, c = np.vstack(records).T
        ground = c == 2
        court = lot["id"] in court_sites
        if len(z) < 250 or ground.mean() < (0.5 if court else 0.70):
            continue
        # Avoid counting a strip of pavement along the outside of a roof.
        hull = sh.convex_hull(sh.multipoints(np.column_stack((x, y))[ground]))
        shape = tree.geometries[i]
        span = shape.intersection(hull).area / shape.area
        height = lot["top"] - lot["base"]
        low, high, p99 = np.percentile(z - lot["base"], [5, 90, 99])
        # Allow low fill on construction sites. Reject appreciable relief
        # or a cluster near the old roof elevation even on a large site.
        # The individually compared outdoor courts can include fences,
        # play equipment and poles. Require more complete ground coverage
        # and a lower 90th percentile in lieu of a low 99th percentile.
        if court:
            if span < 0.96 or high > 1.3 or high + 0.9 > height:
                continue
        elif (
            span < 0.88
            or high > 1.7
            or high - low > 1.6
            or p99 >= 1.75
            or p99 + 0.9 > height
        ):
            continue
        report["candidates"][lot["id"]] = {
            "source": fingerprint(lot),
            "returns": len(z),
            "ground": round(ground.mean(), 5),
            "span": round(span, 5),
            "p05": round(low, 3),
            "p90": round(high, 3),
            "p99": round(p99, 3),
        }
    return report


if __name__ == "__main__":
    lots = [
        b
        for path in sorted(Path("public/world").glob("1[2-9]_-*.json"))
        for b in json.loads(path.read_bytes())["b"]
        if np.mean(np.array(b["p"])[:, 1]) < -2250
    ]
    data = measure(lots)
    REPORT.write_text(json.dumps(data, indent=2, sort_keys=True) + "\n")
    print(data["sampled"], "sampled,", len(data["candidates"]), "near ground")
