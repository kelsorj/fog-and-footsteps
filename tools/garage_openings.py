"""Match garage openings in registered images to unoccupied cuts in the rendered curb."""

from collections import Counter
import math
import zlib

import numpy as np
import shapely as sh
from scipy.spatial import cKDTree

from curb_openings import encode, projected_openings
from driveway_paving import approach, unobstructed
from driveway_survey import DRIVES, WORLD, driveways, footprints, houses, read
from planting import driveway_paths


def opening(face, boxes, mask):
    """Return center, width and bottom depth from the photo roof in centimeters."""
    w = math.dist(face["a"], face["b"])
    h = face["roof"] - face["bottom"]
    if not 3 <= w <= 13.5 or not 4 <= h <= 15 or min(face["w"] / w, face["h"] / h) < 12:
        return
    for cx, cy, bw, bh, window, door, garage, balcony in sorted(
        boxes, key=lambda b: -b[6]
    ):
        if garage < 4400 or garage < 1.32 * max(window, door, balcony):
            continue
        x, y, width, height = (
            cx * w / 10000,
            cy * h / 10000,
            bw * w / 10000,
            bh * h / 10000,
        )
        left, right = x - width / 2, x + width / 2
        top, bottom = y - height / 2, y + height / 2
        if left < 0 or right > w or top < 0.58 or not 0 <= h - bottom <= 3.55:
            continue
        if not (
            1.86 <= width <= 5.8
            and 1.36 <= height <= 3.1
            and 0.92 <= width / height <= 2.98
        ):
            continue
        obstruction = (
            np.frombuffer(zlib.decompress(mask), np.uint8).reshape(2, 160, 160)[1] >> 4
        )
        box = obstruction[
            round(top * 160 / h) : round(bottom * 160 / h),
            round(left * 160 / w) : round(right * 160 / w),
        ]
        if not box.size or (box >= 5).mean() > 0.13:
            continue
        # Leave room for the trim and reject a clipped door instead of shifting it.
        available = 2 * min(x, w - x) - 0.4
        if available < 2.05 or width - available > 0.42:
            continue
        return [
            round(x * 100),
            round(min(max(width, 2.05), 5.55, available) * 100),
            round(bottom * 100),
        ]


def align(face, measurement, tree, centers, normals, widths, zones, occupied):
    a, b = np.asarray(face["a"]), np.asarray(face["b"])
    x, width, _ = np.array(measurement) / 100
    center = a + (b - a) * x / np.linalg.norm(b - a)
    for n in tree.query_ball_point(center, 20):
        if zones[n] in occupied or widths[n] < 0.64 * width:
            continue
        path = approach(a, b, x, width, centers[n], normals[n], widths[n])
        if path is not None:
            yield zones[n], path


def free_paths(polygons, sources, rings, roads, reserved, trees):
    ok = unobstructed(polygons, sources, rings, roads)
    paths = sh.polygons(polygons)
    if len(reserved):
        ok[
            sh.STRtree(sh.polygons(reserved)).query(paths, predicate="intersects")[0]
        ] = False
    if len(trees):
        ok[
            sh.STRtree(sh.points(trees)).query(
                paths, predicate="dwithin", distance=0.45
            )[0]
        ] = False
    return ok


def street_trees(tiles):
    plan = read(WORLD / "planting.json")
    trees = set()
    for key in tiles:
        trees.update(map(tuple, read(WORLD / (key + ".json"))["t"]))
    for points in plan["remove"].values():
        trees.difference_update(map(tuple, points))
    for points in plan["add"].values():
        trees.update(map(tuple, points))
    parks = (
        read(WORLD / "landscapes.json")["planting"]
        + read(WORLD / "islands.json")["trees"]
    )
    trees.update(set(map(tuple, parks)) - set(map(tuple, plan["park"])))
    return np.array(sorted(trees))


def matched_garages(faces, measurements):
    # Keep parcel identity, mapped door plans and inferred approaches independent
    # of the detector. Multiple walls competing for one cut are ambiguous.
    residential = houses()
    zones, centers, normals, widths, roads, _ = projected_openings(driveways())
    tiles = read(WORLD / "index.json")["tiles"]
    if (
        encode(centers, normals, widths, set(tiles))[0]
        != (WORLD / "curb-openings.bin").read_bytes()
    ):
        raise ValueError("Rebuild the curb openings before matching photo doors")
    ids, rings, _ = footprints()
    index = {i: j for j, i in enumerate(ids)}
    tree = cKDTree(centers)
    mapped = read(DRIVES / "matches.json")
    occupied = {r[0] for r in mapped.values()}
    plans = np.fromfile(WORLD / "driveways.bin", dtype="<u4").reshape(-1, 2)
    if {int(i) for i in mapped} != set(plans[:, 0]):
        raise ValueError("Stale driveway plans")
    candidates = []
    for key, measurement in sorted(measurements.items()):
        i, k = key.split("-")
        if i in mapped or i not in residential or i not in index:
            continue
        face = faces[key]
        edge = sh.get_coordinates(rings[index[i]])[int(k) : int(k) + 2]
        if not np.array_equal(edge, [face["a"], face["b"]]):
            continue
        for zone, path in align(
            face, measurement, tree, centers, normals, widths, zones, occupied
        ):
            candidates.append((i, key, zone, path))
    if not candidates:
        return {}
    reserved = list(read(DRIVES / "paving.json").values())
    reserved += driveway_paths(
        [{"id": i, "p": sh.get_coordinates(rings[index[i]])[:-1]} for i in mapped],
        plans,
    )
    bad = ~sh.is_valid(rings)
    rings[bad] = sh.buffer(rings[bad], 0)
    polygons = np.array([v[3] for v in candidates])
    sources = np.array([index[v[0]] for v in candidates])
    keep = free_paths(polygons, sources, rings, roads, reserved, street_trees(tiles))
    by_house = Counter(v[0] for v in candidates)
    by_zone = Counter(v[2] for v in candidates)
    return {
        k: measurements[k]
        for (i, k, z, _), ok in zip(candidates, keep)
        if ok and by_house[i] == 1 and by_zone[z] == 1
    }
