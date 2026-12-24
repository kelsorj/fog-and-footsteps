"""Generate street, lot, tree and land data for the streaming San Francisco world."""

import json
from collections import defaultdict
from pathlib import Path

import numpy as np
import rasterio as rio
import shapely as sh
from facades import CITY, DISTRICT, GRID, city, write
from geo import geometry, local, utm
from rasterio.features import rasterize
from scipy.ndimage import distance_transform_edt, gaussian_filter, map_coordinates
from sources import CACHE, DEM, download
from south_edge import extent
from transit import DATA, LAND, ROADS

OUT = Path("public/world")
OUT.mkdir(exist_ok=True)
WEST, NORTH, STEP = -10000, -4250, 5
NX, NZ = 3001, 2801
PARKS = "https://data.sf.gov/resource/gtr9-ntp6.json?$select=property_name,shape&$limit=3000"
TREES = "https://data.sf.gov/resource/tkzw-k3nq.json?$select=treeid,latitude,longitude&$where=latitude%20is%20not%20null%20and%20longitude%20is%20not%20null&$order=treeid&$limit=40000&$offset="


def identify_parts(blocks):
    """A DataSF multipart lot can have several independent exterior rings.

    Preserve the existing game's last-wins lookup for the original ID and
    give the other parts unique texture and deep-link keys in sorted order.
    """
    assigned = set()
    reserved = {b["id"] for block in blocks.values() for b in block["b"]}
    number = 9000000
    for key in sorted(blocks, reverse=True):
        for b in reversed(blocks[key]["b"]):
            source = b["id"]
            if source in assigned:
                while str(number) in reserved:
                    number += 1
                b["sourceId"] = source
                b["id"] = str(number)
                number += 1
            assigned.add(source)


def terrain(land):
    # One common grid, including the islands. Sampling the same boundary vertices
    # on both sides of a chunk avoids seams and invisible steps.
    mask = rasterize(
        [(p, 1) for p in land],
        out_shape=(NZ, NX),
        transform=rio.Affine(STEP, 0, WEST - STEP / 2, 0, STEP, NORTH - STEP / 2),
    ).astype(bool)
    grid = np.zeros((NZ, NX), dtype=np.float32)
    ii, jj = np.where(mask)
    east, north = utm(WEST + jj * STEP, NORTH + ii * STEP)
    for tile in ("x54y419", "x55y419", "x54y418", "x55y418"):
        path = CACHE / ("elevation.tif" if tile == "x55y419" else tile + ".tif")
        download(path, DEM.replace("x55y419", tile))
        with rio.open(path) as src:
            # Downsample the 1m USGS raster before applying the UTM rotation.
            h = src.read(
                1, out_shape=(src.height // 4, src.width // 4), resampling=rio.enums.Resampling.average
            )
            h[(h < -30) | (h > 350)] = np.nan
            x = (east - src.bounds.left) / 4 - 0.5
            y = (src.bounds.top - north) / 4 - 0.5
            sel = (x >= 0) & (y >= 0) & (x < h.shape[1] - 1) & (y < h.shape[0] - 1)
            values = map_coordinates(h, [y[sel], x[sel]], order=1)
            good = np.isfinite(values)
            grid[ii[sel][good], jj[sel][good]] = np.maximum(0.6, values[good])
    missing = (grid == 0) & mask
    print("Land grid points", len(ii), "coastal or missing", missing.sum(), flush=True)
    if missing.any():
        idx = distance_transform_edt(grid == 0, return_indices=True, return_distances=False)
        grid[missing] = grid[tuple(idx[:, missing])]
    grid[~mask] = 0
    grid = gaussian_filter(grid, 0.66)
    grid[~mask] = -0.6
    grid[mask] = np.maximum(0.45, grid[mask])
    grid = np.round(grid * 100).astype("<i2")
    grid.tofile(OUT / "relief.bin")
    return grid, mask


def bounds(g, margin=0):
    x, z, u, v = g.bounds
    for i in range(int((x - margin) // GRID), int((u + margin) // GRID) + 1):
        for j in range(int((z - margin) // GRID), int((v + margin) // GRID) + 1):
            yield i, j


def generate():
    DATA.mkdir(exist_ok=True)
    download(DATA / "neighborhoods.json", LAND)
    download(DATA / "roads.json", ROADS)
    features = json.loads((DATA / "neighborhoods.json").read_text())["features"]
    areas = [(f["properties"]["nhood"], geometry(f["geometry"]).buffer(0)) for f in features]
    land = [
        p
        for p in sh.get_parts(sh.union_all([p for _, p in areas]).buffer(3).buffer(-3))
        if p.area > 20000
    ]
    southern_edge = extent()
    _grid, mask = terrain([*land, southern_edge])
    tiles = defaultdict(lambda: {"b": [], "r": [], "t": [], "p": []})
    for i in range(-40, 20):
        for j in range(-17, 39):
            x, z = (i + 40) * 50, (j + 17) * 50
            if mask[z : z + 51, x : x + 51].any():
                tiles[i, j]
    # Preserve the original detailed district and avoid duplicate building meshes.
    used = {
        b["id"]
        for t in DISTRICT["tiles"]
        for b in json.loads((CITY / (t["id"] + ".json")).read_text())["buildings"]
    }
    buildings, polys = city()
    cells = np.floor(sh.get_coordinates(sh.centroid(polys)) / GRID).astype(int)
    for item, (i, j) in zip(buildings, cells.tolist()):
        if item["id"] in used:
            continue
        item["p"] = item["p"].tolist()
        tiles[i, j]["b"].append(item)
    roads = json.loads((DATA / "roads.json").read_text())
    for row in roads:
        if not row.get("line"):
            continue
        line = geometry(row["line"]).simplify(0.55)
        name = row.get("street", "").title()
        typ = row.get("classcode", "5")
        w = (
            18
            if name
            in ("Market", "California", "Van Ness", "Mission", "Geary", "Lombard", "19th", "Broadway")
            else {"1": 16, "2": 15, "3": 14, "4": 11, "6": 6, "0": 6}.get(typ, 9)
        )
        if name == "Lawton":
            # DataSF curb lines (emxt-b6yg), mid-block across the two
            # divided blocks and the single road continuing past 19th.
            w = {
                "8196101": 7.86,
                "8196201": 7.23,
                "8197101": 6.08,
                "8197201": 6.1,
                "8198000": 15.24,
                "8199000": 15.24,
            }.get(str(row.get("cnn")), w)
        points = np.round(line.coords, 2).tolist()
        # Powell between Sacramento and Clay. The survey centerline
        # veers across the sidewalk just south of the Clay crossing.
        if name == "Powell" and points == [[-0.33, -104.34], [-1.5, -195.07], [-0.6, -203.38]]:
            points[1][0] = -0.83
        for key in bounds(line, 16):
            if key in tiles:
                tiles[key]["r"].append([name, w, points])
    download(CACHE / "all-parks.json", PARKS)
    for row in json.loads((CACHE / "all-parks.json").read_text()):
        if not row.get("shape"):
            continue
        p = geometry(row["shape"]).buffer(0).simplify(1)
        for i, j in bounds(p):
            if (i, j) not in tiles:
                continue
            piece = sh.clip_by_rect(
                p, i * GRID - 1, j * GRID - 1, (i + 1) * GRID + 1, (j + 1) * GRID + 1
            )
            for poly in sh.get_parts(piece):
                if poly.area > 8:
                    tiles[i, j]["p"].append(np.round(poly.exterior.coords, 1).tolist())
    for offset in range(0, 400000, 40000):
        f = CACHE / f"trees-{offset}.json"
        download(f, TREES + str(offset))
        rows = json.loads(f.read_text())
        if not rows:
            break
        xy = np.column_stack(
            local([float(r["longitude"]) for r in rows], [float(r["latitude"]) for r in rows])
        )
        for x, z in np.round(xy, 1).tolist():
            if not (-10000 < x < 5000 and -4250 < z < 9750) or (-400 < x < 80 and -160 < z < 160):
                continue
            key = int(x // GRID), int(z // GRID)
            if key in tiles:
                tiles[key]["t"].append([x, z])
        if len(rows) < 40000:
            break
    names = []
    for name, g in areas:
        for p in sh.get_parts(g.simplify(5)):
            if p.area > 2000:
                names.append([name, np.rint(p.exterior.coords).astype(int).tolist()])
    blocks = {f"{i}_{j}": item for (i, j), item in tiles.items() if -40 <= i < 20 and -17 <= j < 39}
    identify_parts(blocks)
    for key, item in blocks.items():
        write(OUT / (key + ".json"), item)
    counts = {k: sum(len(t[k]) for t in tiles.values()) for k in ["b", "t"]}
    print(len(blocks), "tiles", counts, flush=True)
    write(
        OUT / "index.json",
        {
            "grid": [WEST, NORTH, NX, NZ, STEP],
            "size": GRID,
            "tiles": sorted(blocks),
            "areas": names,
            "southEdge": np.rint(southern_edge.exterior.coords).astype(int).tolist(),
            "counts": counts,
        },
    )

    from overview import bake

    bake()


if __name__ == "__main__":
    generate()
