"""Local snapshot of Mapillary's public imagery over the game land polygons."""

import json
import math
import time
from pathlib import Path

import numpy as np
import requests
import shapely as sh
from geo import local, utm
from imagery import CACHE, token
from pyproj import Transformer

ROOT = CACHE / "pipeline"
COVERAGE = ROOT / "coverage"
COVERAGE.mkdir(parents=True, exist_ok=True)
ZOOM = 14
N = 2**ZOOM
WORLD = Path("public/world")


def land():
    return sh.union_all(
        [
            sh.Polygon(ring).buffer(0)
            for ring in json.loads(Path("public/transit/map.json").read_text())["land"]
        ]
    )


def tiles():
    inv = Transformer.from_crs(26910, 4326, always_xy=True)

    def convert(x, z):
        lon, lat = inv.transform(*utm(np.asarray(x), np.asarray(z)))
        return (np.asarray(lon) + 180) * N / 360, (
            1 - np.arcsinh(np.tan(np.deg2rad(lat))) / math.pi
        ) * N / 2

    area = sh.transform(land(), convert, interleaved=False).buffer(0.001)
    a, b, c, d = map(math.floor, area.bounds)
    return [
        (i, j)
        for i in range(a, c + 1)
        for j in range(b, d + 1)
        if area.intersects(sh.box(i, j, i + 1, j + 1))
    ]


def tile_file(i, j):
    return COVERAGE / f"{i}-{j}.mvt"


class ProviderError(Exception):
    def __init__(self, status=0, retry_after=0):
        self.status = status
        self.retry_after = retry_after


def fetch_tile(i, j):
    path = tile_file(i, j)
    if path.exists():
        return
    url = f"https://tiles.mapillary.com/maps/vtp/mly1_computed_public/2/{ZOOM}/{i}/{j}"
    # This host requires the token as a query field. Never forward redirects,
    # persist request details, or log exceptions that can include the URL.
    try:
        r = requests.get(url, params={"access_token": token()}, allow_redirects=False, timeout=70)
        if r.status_code not in (200, 204):
            wait = r.headers.get("Retry-After", "")
            raise ProviderError(r.status_code, int(wait) if wait.isdigit() else 0)
        tmp = path.with_suffix(".tmp")
        tmp.write_bytes(r.content)
        tmp.replace(path)
    except requests.RequestException:
        raise ProviderError() from None


if __name__ == "__main__":
    keys = tiles()
    print("Coverage tiles", len(keys), flush=True)
    for k, (i, j) in enumerate(keys):
        if not tile_file(i, j).exists():
            fetch_tile(i, j)
            time.sleep(1.2)
        print(k + 1, i, j, tile_file(i, j).stat().st_size, flush=True)


# The inventory includes all published point features on game land. The
# spatial pass discards images with no usable, visible street-facing wall.
def points(i, j):
    from mapbox_vector_tile.Mapbox.vector_tile_pb2 import tile

    layers = tile.FromString(tile_file(i, j).read_bytes()).layers
    for layer in layers:
        if layer.name != "image":
            continue
        keys = list(layer.keys)
        values = [v.ListFields()[0][1] for v in layer.values]
        for f in layer.features:
            if f.type != 1 or len(f.geometry) < 3:
                continue
            _, x, y = f.geometry[:3]
            u = i + ((x >> 1) ^ -(x & 1)) / layer.extent
            v = j + ((y >> 1) ^ -(y & 1)) / layer.extent
            tags = f.tags[:]
            p = {keys[k]: values[t] for k, t in zip(tags[::2], tags[1::2])}
            if "id" in p:
                yield (
                    int(p["id"]),
                    u * 360 / N - 180,
                    math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * v / N)))),
                    bool(p.get("is_pano")),
                    p.get("compass_angle", math.nan),
                    p.get("quality_score", 0),
                )


def database():
    import sqlite3

    db = sqlite3.connect(ROOT / "queue.sqlite3", timeout=60)
    db.execute("PRAGMA journal_mode=WAL")
    db.execute("PRAGMA synchronous=NORMAL")
    db.executescript("""
        CREATE TABLE IF NOT EXISTS sources(name TEXT PRIMARY KEY, seen INTEGER, matched INTEGER);
        CREATE TABLE IF NOT EXISTS camera(id INTEGER PRIMARY KEY, x REAL,z REAL, pano INTEGER,
          views TEXT, rank INTEGER, state TEXT, tries INTEGER DEFAULT 0, due INTEGER DEFAULT 0, detail TEXT);
        CREATE INDEX IF NOT EXISTS ready ON camera(rank,id) WHERE state='pending';
        CREATE INDEX IF NOT EXISTS retry ON camera(due) WHERE state='retry';
        CREATE TABLE IF NOT EXISTS stats(key TEXT PRIMARY KEY,value INTEGER NOT NULL);
    """)
    return db


def bump(db, name, n):
    db.execute(
        "INSERT INTO stats(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=value+excluded.value",
        (name, int(n)),
    )


def matcher():
    from facades import sight, walls
    from scipy.spatial import cKDTree

    footprints = []
    refs = []
    heights = []
    for name in json.loads((WORLD / "index.json").read_text())["tiles"]:
        for b in json.loads((WORLD / (name + ".json")).read_text())["b"]:
            footprints.append(sh.Polygon(b["p"]))
            refs.append(name + ":" + b["id"] + "-")
            heights.append(b["top"] - b["base"])
    detailed = json.loads(Path("public/city/district.json").read_text())
    extra = [
        sh.Polygon(b["p"])
        for t in detailed["tiles"]
        for b in json.loads(Path("public/city", t["id"] + ".json").read_text())["buildings"]
    ]
    tree = sh.STRtree(footprints + extra)
    owner, edge, start, delta, width = walls(footprints)
    heights = np.asarray(heights)[owner]
    normal = np.column_stack((-delta[:, 1], delta[:, 0])) / width[:, None]
    mid = start + delta * 0.5
    # An admissible camera has depth 5-38m and a horizontal offset <= 0.88 depth.
    # Search along the outward normal rather than truncating at the nearest photo.
    index = cKDTree(mid + normal * 20)
    del footprints

    def match(xy, pano, heading):
        matches = [[] for _ in xy]
        cost = np.full(len(xy), 100.0)
        pairs = cKDTree(xy).sparse_distance_matrix(index, 39, output_type="ndarray")
        row, col = pairs["i"], pairs["j"]
        diff = xy[row] - mid[col]
        depth = np.sum(diff * normal[col], axis=1)
        along = np.abs(np.sum(diff * delta[col], axis=1)) / width[col]
        direction = np.deg2rad(heading[row] - 80.96)
        dot = -(np.cos(direction) * diff[:, 0] + np.sin(direction) * diff[:, 1])
        valid = (
            (depth >= 5)
            & (depth <= 38)
            & (along < depth * 0.88)
            & (width[col] <= depth * 2.6)
            & (heights[col] >= 3)
            & (heights[col] <= depth * 1.8)
        )
        valid &= pano[row] | ~np.isfinite(direction) | (dot > 0)
        row, col, along, depth = [a[valid] for a in (row, col, along, depth)]
        clear = sight(tree, xy[row], start[col], delta[col], normal[col])
        for r, c in zip(row[clear], col[clear]):
            matches[r].append(refs[owner[c]] + str(edge[c]))
        np.minimum.at(cost, row[clear], (along / depth + np.abs(depth - 14) / 27)[clear])
        return matches, cost

    return match


def build(db, progress=print):
    from imagery import census

    keys = tiles()
    done = {r[0] for r in db.execute("SELECT name FROM sources")}
    if "census" in done and all(f"{i}-{j}" in done for i, j in keys):
        return
    region = land()
    sh.prepare(region)
    match = matcher()
    preferred = {
        int(k)
        for path in (CACHE / "tiles").glob("*.json")
        for b in json.loads(path.read_text())
        for k in b["mapillary"].values()
    }
    cached = {int(path.stem) for path in (CACHE / "screens").glob("*.json")}
    dtype = [
        ("id", "i8"),
        ("lon", "f8"),
        ("lat", "f8"),
        ("pano", "?"),
        ("heading", "f4"),
        ("quality", "f4"),
    ]

    def save(name, a):
        # Deduplicate tile halos and overlaps with the older panorama survey.
        a = a[np.unique(a["id"], return_index=True)[1]]
        xy = np.column_stack(local(a["lon"], a["lat"]))
        keep = sh.contains_xy(region, *xy.T)
        a, xy = a[keep], xy[keep]
        count = matched = panos = 0
        with db:
            for begin in range(0, len(a), 2200):
                chunk = a[begin : begin + 2200]
                existing = set()
                for offset in range(0, len(chunk), 900):
                    ids = chunk["id"][offset : offset + 900].tolist()
                    existing.update(
                        v[0]
                        for v in db.execute(
                            "SELECT id FROM camera WHERE id IN (" + ",".join("?" * len(ids)) + ")", ids
                        )
                    )
                ix = [k for k, v in enumerate(chunk["id"].tolist()) if v not in existing]
                if not ix:
                    continue
                view = chunk[ix]
                coords = xy[begin : begin + len(chunk)][ix]
                jobs, cost = match(coords, view["pano"], view["heading"])
                rows = []
                for k, key in enumerate(view["id"].tolist()):
                    x, z = coords[k]
                    pano = int(view["pano"][k])
                    q = float(view["quality"][k])
                    rank = int(100 * (cost[k] - (q if math.isfinite(q) else 0)))
                    rank += -10000 if key in cached else -1000 if key in preferred else 0
                    has = bool(jobs[k])
                    count += 1
                    matched += has
                    panos += pano
                    rows.append(
                        (
                            key,
                            round(float(x), 2),
                            round(float(z), 2),
                            pano,
                            ",".join(jobs[k]),
                            rank,
                            "pending" if has else "geometry",
                        )
                    )
                db.executemany(
                    "INSERT INTO camera(id,x,z,pano,views,rank,state) VALUES (?,?,?,?,?,?,?)", rows
                )
            db.execute("INSERT INTO sources VALUES(?,?,?)", (name, count, matched))
            for k, n in [("inventory", count), ("panoramas", panos), ("eligible", matched)]:
                bump(db, k, n)
        progress(name, count, matched)

    for i, j in keys:
        name = f"{i}-{j}"
        if name in done:
            continue
        if not tile_file(i, j).exists():
            fetch_tile(i, j)
            time.sleep(1.25)
        save(name, np.fromiter(points(i, j), dtype=dtype))
    if "census" not in done:
        save("census", census())
