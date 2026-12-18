"""Estimate coverage using *public coverage layers*, without harvesting photos.

Every sample represents up to 20 metres of active DataSF street centerline.
Cartographic stroke width, mapping errors, vegetation and camera direction
mean that a positive result does not establish a usable view of a facade.
"""

import json
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from math import ceil
from pathlib import Path

import mapbox_vector_tile
import numpy as np
import shapely
from imagery import RUN, UW, census, uw_stats
from PIL import Image
from pyproj import Transformer
from scipy.spatial import cKDTree
from shapely.geometry import shape
from shapely.strtree import STRtree
from sources import download
from transit import DATA, ROADS

ZOOM = 14
X, Y = 2615, 6330
NX, NY = 9, 7
SIZE = 512
N = 2**ZOOM


def fetch(tile):
    x, y = tile
    download(DATA / f"{x}-{y}.png", f"https://api.kartaview.org/2.0/sequence/tiles/{x}/{y}/{ZOOM}.png")
    download(DATA / f"{x}-{y}.mvt", f"https://api.panoramax.xyz/api/map/{ZOOM}/{x}/{y}.mvt")


def audit():
    DATA.mkdir(parents=True, exist_ok=True)
    download(DATA / "roads.json", ROADS)
    tiles = [(x, y) for x in range(X, X + NX) for y in range(Y, Y + NY)]
    with ThreadPoolExecutor(3) as pool:
        list(pool.map(fetch, tiles))
    mask = np.zeros((SIZE * NY, SIZE * NX), dtype=bool)
    seq = []
    ids = set()
    for x, y in tiles:
        path = DATA / f"{x}-{y}.png"
        if path.stat().st_size:
            with Image.open(path) as tile:
                assert tile.size == (SIZE, SIZE) and tile.mode == "RGBA"
                mask[(y - Y) * SIZE : (y - Y + 1) * SIZE, (x - X) * SIZE : (x - X + 1) * SIZE] = (
                    np.asarray(tile)[:, :, 3] > 0
                )
        layer = mapbox_vector_tile.decode((DATA / f"{x}-{y}.mvt").read_bytes()).get("sequences")
        if not layer:
            continue

        def to_grid(u, v, x=x, y=y, layer=layer):
            return (x - X + np.asarray(u) / layer["extent"]) * SIZE, (
                y - Y + 1 - np.asarray(v) / layer["extent"]
            ) * SIZE

        for f in layer["features"]:
            ids.add(f["properties"]["id"])
            seq.append(shapely.transform(shape(f["geometry"]), to_grid, interleaved=False))
    lines = STRtree(seq)
    to_utm = Transformer.from_crs(4326, 26910, always_xy=True).transform
    to_ll = Transformer.from_crs(26910, 4326, always_xy=True).transform
    samples = []
    for r in json.loads((DATA / "roads.json").read_text()):
        if not r.get("line"):
            continue
        path = shapely.transform(shape(r["line"]), to_utm, interleaved=False)
        n = max(1, ceil(path.length / 20))
        for i in range(n):
            pt = path.interpolate((i + 0.5) / n, normalized=True)
            samples.append((pt.x, pt.y, path.length / n))
    east, north, weights = np.transpose(samples)
    lon, lat = to_ll(east, north)
    x = ((lon + 180) / 360 * N - X) * SIZE
    y = ((1 - np.arcsinh(np.tan(np.radians(lat))) / np.pi) * N / 2 - Y) * SIZE
    valid = (lon >= -122.52) & (lon <= -122.35) & (lat >= 37.706) & (lat <= 37.816)
    weights = weights[valid]
    p = shapely.points(x[valid], y[valid])
    pan = np.zeros_like(weights, dtype=bool)
    pan[lines.query(p, predicate="dwithin", distance=25 / 3.78)[0]] = True
    kart = mask[y[valid].astype(int), x[valid].astype(int)]

    def share(hit):
        return round(100 * weights[hit].sum() / weights.sum(), 1)

    cameras = census()
    coords = cameras[cameras["pano"]]
    tree = cKDTree(np.column_stack(to_utm(coords["lon"], coords["lat"])))
    distance = tree.query(np.column_stack((east[valid], north[valid])))[0]
    # The published rectangle stops short of the Pacific. Report the whole
    # DataSF denominator and the overlap separately to make that gap visible.
    inside = (lon[valid] >= -122.4989273516247) & (lat[valid] >= 37.70730058661134)
    stats = {
        "mapillarySurvey": uw_stats(),
        "mapillaryCensus": {
            "source": UW + "data/" + RUN,
            "panoramasInSurveyRectangle": len(coords),
            "dataSFWithin25mPercent": share(distance <= 25),
            "dataSFWithin25mInSurveyPercent": round(
                100 * weights[inside & (distance <= 25)].sum() / weights[inside].sum(), 1
            ),
            "dataSFKmInsideSurvey": round(weights[inside].sum() / 1000, 1),
        },
        "auditDate": date.today().isoformat(),
        "bbox": [-122.52, 37.706, -122.35, 37.816],
        "samplePoints": len(p),
        "streetKm": round(weights.sum() / 1000, 1),
        "panoramaxSequences": len(ids),
        "panoramaxWithin25mPercent": share(pan),
        "kartaViewTileOverlapPercent": share(kart),
        "eitherProxyPercent": share(kart | pan),
    }
    print(stats)
    Path("docs/coverage.json").write_text(json.dumps(stats, indent=2) + "\n")


if __name__ == "__main__":
    audit()
