"""Compare orthographic game tiles with the local NAIP overview at 1 m spacing.

Report visible pixels inside each footprint, including trees, obstructions,
mixed roofs and custom models. These are image measurements, not approvals.
"""

import sys
from collections import OrderedDict, defaultdict
from pathlib import Path

import numpy as np
import shapely as sh
from affine import Affine
from geo import utm
from PIL import Image
from rasterio.features import rasterize
from roof_survey import CACHE, PAD, STEP
from street_survey import WORLD, footprints, read

SIZE = 250


def sample_image(x, z, cache):
    """Use the same projected grid as roof_survey. Cache a row of NAIP tiles."""
    e, n = utm(x, z)
    a, b = int(e.mean() // STEP) * STEP, int(n.mean() // STEP) * STEP
    # On the edge of a strip the nearest cached source can be across a seam.
    source = np.zeros((len(x), 3), dtype=np.uint8)
    missing = np.ones(len(x), dtype=bool)
    for dx, dy in [
        (0, 0),
        (-1, 0),
        (1, 0),
        (0, 1),
        (0, -1),
        (-1, 1),
        (1, 1),
        (-1, -1),
        (1, -1),
    ]:
        if not missing.any():
            break
        west, south = a + dx * STEP, b + dy * STEP
        file = CACHE / f"{west}_{south}.jpg"
        if not file.exists():
            continue
        u = np.floor(e - west + PAD).astype(int)
        v = np.floor(south + STEP + PAD - n).astype(int)
        use = (
            missing & (u >= 0) & (v >= 0) & (u < STEP + PAD * 2) & (v < STEP + PAD * 2)
        )
        if not use.any():
            continue
        if file not in cache:
            cache[file] = np.asarray(Image.open(file))
            if len(cache) > 6:
                cache.popitem(last=False)
        cache.move_to_end(file)
        source[use] = cache[file][v[use], u[use]]
        missing[use] = False
    return source


def capture(file):
    with Image.open(file) as data:
        image = np.asarray(data.convert("RGB"))
    if image.shape != (2 * SIZE, 2 * SIZE, 3):
        raise ValueError(f"Invalid game capture {file}")
    return image


def sample_render(file, rows, cols):
    image = capture(file)
    return image.reshape(SIZE, 2, SIZE, 2, 3)[rows, :, cols].mean(axis=(1, 2))


def point_samples(rings, paths, selected, available, cache):
    """Keep tiny or overlapping sites separate from multi-pixel comparisons.

    Compare the two pixels containing an interior point. Either pixel can
    include other surfaces, so these never contribute to the error scores.
    """
    points = sh.get_coordinates(sh.point_on_surface(rings[selected]))
    by_tile = defaultdict(list)
    for i, (x, z) in enumerate(points):
        key = (int(x // SIZE), int(z // SIZE))
        if key in available:
            by_tile[key].append(i)
    source = np.zeros((len(points), 3), dtype=np.uint8)
    renders = np.zeros((len(paths), len(points), 3), dtype=np.uint8)
    for (a, b), rows in sorted(by_tile.items()):
        x, z = points[rows].T
        source[rows] = sample_image(x, z, cache)
        u = np.floor(2 * (x - a * SIZE)).astype(int)
        v = np.floor(2 * (z - b * SIZE)).astype(int)
        for j, path in enumerate(paths):
            renders[j, rows] = capture(path / f"{a}_{b}.png")[v, u]
    good = (source.max(axis=1) > 15) & (source.min(axis=1) < 254)
    return selected[good], source[good], renders[:, good]


def mask(rings, index, left, top):
    box = sh.box(left, top, left + SIZE, top + SIZE)
    sites = np.sort(index.query(box, predicate="intersects"))
    if not len(sites):
        return np.zeros((SIZE, SIZE), dtype=np.int32)
    # Game +z points down the image. Keep the full site ID on either side
    # of a tile edge and only count the interior of each pixel once.
    return rasterize(
        [(rings[i], int(i) + 1) for i in sites],
        out_shape=(SIZE, SIZE),
        transform=Affine.translation(left, top),
        dtype="int32",
    )


def metrics(rings, paths, partial=False):
    # Exclude a half-metre perimeter to reduce mixing across party walls.
    inner = sh.buffer(rings, -0.5, quad_segs=1)
    idx = sh.STRtree(inner)
    cache = OrderedDict()
    count = np.zeros(len(rings), dtype=np.int64)
    total = np.zeros((len(paths), len(rings), 3))
    source = np.zeros((len(rings), 3))
    measured = set()
    incomplete = np.zeros(len(rings), dtype=bool)
    tiles = sorted(
        tuple(map(int, k.split("_"))) for k in read(WORLD / "index.json")["tiles"]
    )
    for a, b in tiles:
        base = f"{a}_{b}"
        files = [p / f"{base}.png" for p in paths]
        if not all(f.is_file() for f in files):
            if partial:
                # A sliver of a roof on a tile boundary is not representative.
                area = sh.box(a * SIZE, b * SIZE, (a + 1) * SIZE, (b + 1) * SIZE)
                incomplete[idx.query(area, predicate="intersects")] = True
                continue
            raise FileNotFoundError(f"Missing game capture for {base}")
        measured.add((a, b))
        left, top = a * SIZE, b * SIZE
        grid = mask(inner, idx, left, top)
        rows, cols = np.nonzero(grid)
        if not len(rows):
            continue
        pixels = sample_image(left + cols + 0.5, top + rows + 0.5, cache)
        good = (pixels.max(axis=1) > 15) & (pixels.min(axis=1) < 254)
        rows, cols = rows[good], cols[good]
        owner = grid[rows, cols] - 1
        np.add.at(count, owner, 1)
        np.add.at(source, owner, pixels[good])
        for j, file in enumerate(files):
            values = sample_render(file, rows, cols)
            np.add.at(total[j], owner, values)
    count[incomplete] = 0
    total[:, incomplete] = 0
    source[incomplete] = 0
    divisor = np.maximum(count[:, None], 1)
    probes = point_samples(
        rings, paths, np.flatnonzero((count == 0) & ~incomplete), measured, cache
    )
    return len(measured), count, source / divisor, total / divisor, probes


def summarize(count, source, current, selection):
    valid = selection & (count >= 9)
    if not valid.any():
        return {"sites": 0}
    error = np.abs(current[valid] - source[valid]).mean(axis=1)
    return {
        "sites": int(valid.sum()),
        "mean": round(float(error.mean()), 2),
        "median": round(float(np.median(error)), 2),
        "p90": round(float(np.percentile(error, 90)), 2),
    }


def main():
    paths = [Path(p) for p in sys.argv[1:] if p != "--partial"]
    if not paths:
        raise ValueError("Specify one or more game render directories")
    ids, rings, _ = footprints()
    measured, count, source, means, probes = metrics(
        rings, paths, "--partial" in sys.argv
    )
    point_indices, point_source, point_renders = probes
    print(
        "Measured",
        measured,
        "tiles",
        int((count > 0).sum()),
        "sampled sites",
        int(count.sum()),
        "samples",
        len(point_indices),
        "additional point comparisons",
    )
    np.savez(
        paths[-1] / "measurements.npz",
        ids=ids,
        count=count,
        source=source,
        means=means,
        point_indices=point_indices,
        point_source=point_source,
        point_renders=point_renders,
    )
    for p, values in zip(paths, means):
        print(p, summarize(count, source, values, count > 0))


if __name__ == "__main__":
    main()
