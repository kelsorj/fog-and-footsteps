"""Estimate unmapped vegetation in three large shoreline parks.

© ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data
(2021) processed by ESA WorldCover consortium. CC BY 4.0, DOI 10.5281/zenodo.7254221.
"""

from pathlib import Path

import numpy as np
import rasterio as rio
import shapely as sh
from geo import geometry, utm
from rasterio.features import shapes
from rasterio.warp import transform_bounds
from scipy.ndimage import median_filter

SOURCE = Path(".cache/cover/ESA_WorldCover_10m_2021_v200_N36W123_Map.tif")
# Candlestick Point, Fort Mason and the Presidio. Their administrative
# boundaries also include developed lots, beaches and sections of the bay.
COASTAL_PARKS = (40060675, 82207054, 8346137)


def vegetation(src, region):
    # Read just the native ten-metre samples around this park. The game's
    # north is rotated, so project all four corners before taking bounds.
    x, z, u, v = region.bounds
    en = np.array([utm(i, j) for i in (x, u) for j in (z, v)])
    bounds = transform_bounds(26910, src.crs, *en.min(axis=0), *en.max(axis=0))
    window = src.window(*bounds).round_offsets().round_lengths()
    values = src.read(1, window=window)
    # A one-cell radius removes isolated classifications at roof and road edges.
    tones = {10: "wood", 20: "scrub", 30: "grass"}
    green = np.isin(values, list(tones))
    for geo, value in shapes(
        values,
        mask=green & median_filter(green, size=3),
        transform=src.window_transform(window),
    ):
        patch = geometry(geo)
        if patch.area < 250 or not region.intersects(patch):
            continue
        # Round the staircase edges before clipping to the more precise survey.
        patch = patch.buffer(-3.5, quad_segs=2).buffer(3.5, quad_segs=2).simplify(1.6)
        cut = sh.set_precision(patch.intersection(region).simplify(0.35), 0.1)
        for p in sh.get_parts(cut):
            if p.geom_type == "Polygon" and p.area > 120:
                yield tones[value], p


def water(park, elev, grid):
    """Use the same coastline as the renderer, with half a cell of clearance."""
    west, north, _, _, step = grid
    x, z, u, v = park.bounds
    a, b = int((x - west) // step) - 1, int((z - north) // step) - 1
    i, j = int((u - west) // step) + 2, int((v - north) // step) + 2
    wet = elev[b:j, a:i] < 0
    transform = rio.Affine(
        step, 0, west + (a - 0.5) * step, 0, step, north + (b - 0.5) * step
    )
    return sh.union_all(
        [
            sh.geometry.shape(g).buffer(step / 2, quad_segs=1)
            for g, _ in shapes(wet.astype("uint8"), mask=wet, transform=transform)
        ]
    )


def coast_cover(parks, reserved, walls, roads, data, rings, known_trees, elev, grid):
    """Add only gaps in the ground cover. Generate illustrative trees in woodland."""
    fixed = sh.STRtree(
        reserved
        + [
            sh.Polygon(p[0], p[1:]).buffer(0)
            for key, layer in data.items()
            if key not in ("walk", "steps")
            for p in layer
        ]
    )
    trees = []
    with rio.open(SOURCE) as src:
        for key in COASTAL_PARKS:
            park = parks[key]
            taken = fixed.geometries.take(fixed.query(park, predicate="intersects"))
            buildings = walls.geometries.take(walls.query(park, predicate="intersects"))
            pavement = [
                line.buffer(w / 2 + 2, quad_segs=2)
                for line, w in roads
                if park.intersects(line)
            ]
            region = park.difference(
                sh.union_all(
                    [
                        *taken,
                        *sh.buffer(buildings, 1),
                        *pavement,
                        water(park, elev, grid),
                    ]
                )
            )
            sh.prepare(region)
            woods = []
            for layer, p in vegetation(src, region):
                data[layer].append(rings(p))
                if layer == "wood":
                    woods.append(p)
            if not woods:
                continue
            # Jitter one point per 15 m cell. Keep existing survey rows and paths.
            canopy = sh.union_all(woods).buffer(-2)
            sh.prepare(canopy)
            x, z, u, v = park.bounds
            cells = np.mgrid[x:u:15, z:v:15].reshape(2, -1).T
            points = cells + np.random.default_rng(key).uniform(-5, 5, cells.shape)
            trees.extend(points[sh.contains_xy(canopy, *points.T)])
    candidates = sh.points(np.asarray(trees).reshape(-1, 2))
    close = sh.STRtree(known_trees).query(candidates, predicate="dwithin", distance=6)[
        0
    ]
    return np.delete(candidates, close)
