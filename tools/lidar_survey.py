"""Compare the game roof plane with independent USGS 2023 first returns.
Read only coarse EPT levels and refine undersampled outlines locally.
"""

import concurrent.futures
import gzip
import json
import threading
from collections import Counter
from pathlib import Path

import laspy
import numpy as np
import requests
import shapely as sh
from geo import utm
from pyproj import Transformer
from requests.adapters import HTTPAdapter
from street_survey import OUT, footprints
from urllib3.util.retry import Retry

CACHE = OUT / "lidar"
BASE = "https://s3-us-west-2.amazonaws.com/usgs-lidar-public/CA_SanFrancisco_1_B23"
THREAD = threading.local()


def fetch(key):
    path = CACHE / Path(key).name
    if not path.exists():
        if not hasattr(THREAD, "client"):
            THREAD.client = requests.Session()
            retry = Retry(
                total=4, backoff_factor=1, status_forcelist=[429, 500, 502, 503, 504]
            )
            THREAD.client.mount("https://", HTTPAdapter(max_retries=retry))
        r = THREAD.client.get(f"{BASE}/{key}", timeout=45)
        r.raise_for_status()
        if key.endswith(".laz") and not r.content.startswith(b"LASF"):
            raise ValueError("Expected a LAZ file")
        tmp = path.with_suffix(".tmp")
        tmp.write_bytes(r.content)
        tmp.replace(path)
    return path


def nodes(meta, levels, polys):
    x, y, _, x1, y1, _ = meta["bounds"]
    if meta["srs"]["horizontal"] != "3857" or meta["dataType"] != "laszip":
        raise ValueError("Unexpected EPT coordinate system or encoding")
    project = Transformer.from_crs(26910, 3857, always_xy=True).transform
    buildings = sh.STRtree(sh.transform(polys, project, interleaved=False))
    hierarchy = json.loads(fetch("ept-hierarchy/0-0-0-0.json").read_bytes())
    if min(levels) > 6:
        # The root hierarchy stops at depth 6. Request only child manifests
        # intersecting a footprint that remains sparse.
        parents = list(nodes(meta, [6], polys))
        paths = [f"ept-hierarchy/{k}.json" for k in parents if hierarchy[k] == -1]
        print(len(paths), "child manifests", flush=True)
        with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
            for path in pool.map(fetch, paths):
                hierarchy.update(json.loads(path.read_bytes()))
    for name in sorted(hierarchy):
        level, i, j, _ = map(int, name.split("-"))
        if level not in levels:
            continue
        dx, dy = (x1 - x) / 2**level, (y1 - y) / 2**level
        if len(
            buildings.query(
                sh.box(x + i * dx, y + j * dy, x + (i + 1) * dx, y + (j + 1) * dy)
            )
        ):
            yield name


def collect(names):
    print(len(names), "USGS nodes", flush=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        for i, path in enumerate(
            pool.map(fetch, [f"ept-data/{key}.laz" for key in names])
        ):
            if i % 100 == 0:
                print(i, path.name, flush=True)


def samples(keys, outlines, rows):
    """EPT levels are additive. Retain first returns including classified ground
    so an empty parcel is not silently dropped. Exclude noise, bridges and water.
    """
    project = Transformer.from_crs(26910, 3857, always_xy=True).transform
    tree = sh.STRtree(sh.transform(outlines[rows], project, interleaved=False))
    owners, heights = [], []
    # Before constructing individual Shapely points, discard all returns
    # outside the bounding boxes of the small residual footprint set.
    low = len(rows) < 60000
    for key in keys:
        points = laspy.read(CACHE / (key + ".laz"), laz_backend=laspy.LazBackend.Lazrs)
        valid = (np.asarray(points.return_number) == 1) & ~np.asarray(
            points.withheld
        ).astype(bool)
        valid &= np.isin(points.classification, [1, 2])
        if not valid.any():
            continue
        x, y = np.asarray(points.x), np.asarray(points.y)
        if low:
            hits = tree.query(sh.box(x.min(), y.min(), x.max(), y.max()))
            if not len(hits):
                continue
            subset = np.zeros(len(x), dtype=bool)
            for xmin, ymin, xmax, ymax in sh.bounds(tree.geometries[hits]):
                subset |= (x > xmin) & (y > ymin) & (x < xmax) & (y < ymax)
            valid &= subset
        pts = sh.points(x[valid], y[valid])
        p, i = tree.query(pts, predicate="within")
        if len(p):
            owners.append(rows[i])
            heights.append(np.asarray(points.z)[valid][p].astype("f4"))
    if not owners:
        return np.empty(0, dtype=int), np.empty(0, dtype="f4")
    return np.concatenate(owners), np.concatenate(heights)


def measure(meta, p):
    # Inset the roof outline to avoid mixing parapets and neighboring walls.
    clean = sh.is_valid(p)
    outlines = sh.buffer(p, -0.6, join_style="mitre")
    rows = np.flatnonzero(clean & ~sh.is_empty(outlines))
    parts = []
    for levels in [range(6), [6], [7], [8], [9], [10]]:
        if not len(rows):
            break
        keys = list(nodes(meta, levels, outlines[rows]))
        collect(keys)
        parts.append(samples(keys, outlines, rows))
        count = np.bincount(np.concatenate([r for r, h in parts]), minlength=len(p))
        print(
            "Footprints with at least 1 / 8 samples",
            int((count > 0).sum()),
            int((count >= 8).sum()),
            flush=True,
        )
        rows = rows[count[rows] < 8]
    return tuple(np.concatenate(group) for group in zip(*parts))


def inputs():
    CACHE.mkdir(exist_ok=True, parents=True)
    meta = json.loads(fetch("ept.json").read_bytes())
    ids, polys, heights, tops = footprints(include_tops=True)
    p = sh.transform(polys, utm, interleaved=False)
    return meta, ids, p, heights, tops


def summarize(n, owners, elevation):
    """Linear 10/50/90 percentiles per footprint. Empty groups retain no height."""
    count = np.bincount(owners, minlength=n)
    first = np.cumsum(count) - count
    ordered = elevation[np.lexsort((elevation, owners))]
    valid = count > 0

    def quantile(q):
        z = np.full(n, np.nan)
        x = first[valid] + (count[valid] - 1) * q
        a, b = np.floor(x).astype(int), np.ceil(x).astype(int)
        z[valid] = ordered[a] + (x - a) * (ordered[b] - ordered[a])
        return z

    return count, quantile(0.5), quantile(0.9) - quantile(0.1)


def elevation_check(count, spread, delta):
    if count == 0:
        return "no sample"
    if count < 8:
        return "sparse"
    if spread > 1.8:
        return "mixed heights"
    if abs(delta) >= 3:
        return "check elevation"
    return "within tolerance"


def publish(ids, tops, owners, elevation):
    counts, medians, spreads = summarize(len(ids), owners, elevation)
    # Store signed model-minus-return differences. Neither a low spread nor
    # a close correspondence proves the returns came from the roof.
    models = {}
    for bid, top, count, mid, spread in zip(
        ids, tops, counts, medians, spreads, strict=True
    ):
        if not count:
            row = [0, None, None, None]
        else:
            row = [
                int(count),
                round(float(mid), 2),
                round(float(spread), 2),
                round(float(top - mid), 2),
            ]
        models[bid] = row
    publish_summary(models, set(json.loads((OUT / "leads.json").read_bytes())))
    Path("public/audit/lidar.json.gz").write_bytes(
        gzip.compress(
            json.dumps(models, separators=(",", ":"), allow_nan=False).encode(), mtime=0
        )
    )


def publish_summary(models, with_lead):
    """Reconcile street gaps without remeasuring unchanged lidar returns."""
    results = Counter()
    no_lead = Counter()
    for bid, (count, _, spread, delta) in models.items():
        state = elevation_check(count, spread, delta)
        results[state] += 1
        if bid not in with_lead:
            no_lead[state] += 1
    summary = {
        "source": BASE + "/ept.json",
        "metadata": "https://www.fisheries.noaa.gov/inport/item/73386/full-list",
        "year": 2023,
        "footprints": len(models),
        "firstReturns": sum(row[0] for row in models.values()),
        "results": results,
        "withoutStreetLead": no_lead,
    }
    print(json.dumps(summary, indent=2))
    Path("docs/lidar-survey.json").write_text(json.dumps(summary, indent=2) + "\n")


if __name__ == "__main__":
    meta, ids, p, _, tops = inputs()
    publish(ids, tops, *measure(meta, p))
