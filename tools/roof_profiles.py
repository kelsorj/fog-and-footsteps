"""Fit centered ridges from the 2023 USGS survey and check on withheld EPT level 7.

Work in meters in the oriented frame of each footprint. Coarse and detailed
returns are disjoint. Do not use a nearby height, a parcel type or a roof
color as a substitute for a missing pitch measurement.
"""
import concurrent.futures
import json
import re
from collections import Counter
from pathlib import Path

import laspy
import numpy as np
import shapely as sh
from pyproj import Transformer

from geo import C, S, E, N, utm
from lidar_survey import CACHE, collect, fetch, nodes
from street_survey import WORLD, footprints, read

SAMPLES = np.dtype([("i", "i4"), ("u", "f4"), ("w", "f4"), ("z", "f4")])


def returns(meta, outlines, center, axes, levels, rows):
    """Only single returns inside a 60 cm inset. Reject ground, bridges and noise."""
    project = Transformer.from_crs(26910, 3857, always_xy=True).transform
    inverse = Transformer.from_crs(3857, 26910, always_xy=True).transform
    shapes = outlines[rows]
    tree = sh.STRtree(sh.transform(shapes, project, interleaved=False))
    keys = list(nodes(meta, levels, shapes))
    collect([k for k in keys if not (CACHE / (k + ".laz")).exists()])

    def measure(key):
        las = laspy.read(CACHE / (key + ".laz"), laz_backend=laspy.LazBackend.Lazrs)
        good = ~np.asarray(las.withheld).astype(bool)
        good &= (np.asarray(las.classification) == 1) & (np.asarray(las.number_of_returns) == 1)
        x, y = np.asarray(las.x)[good], np.asarray(las.y)[good]
        pt, local = tree.query(sh.points(x, y), predicate="within")
        if not len(pt):
            return
        i = rows[local]
        x, y = inverse(x[pt], y[pt])
        x -= E
        y -= N
        dx = x * C + y * S - center[i, 0]
        dz = x * S - y * C - center[i, 1]
        data = np.empty(len(i), dtype=SAMPLES)
        data["i"] = i
        data["u"] = dx * axes[i, 0, 0] + dz * axes[i, 0, 1]
        data["w"] = dx * axes[i, 1, 0] + dz * axes[i, 1, 1]
        data["z"] = np.asarray(las.z)[good][pt]
        return data

    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        parts = [r for r in pool.map(measure, keys) if r is not None]
    if not parts:
        return np.empty(0, dtype=SAMPLES)
    data = np.concatenate(parts)
    del parts
    return data[data["i"].argsort(kind="stable")]


def error(difference):
    # Cap the effect of chimneys and tree branches on both alternatives.
    return float(np.minimum(np.abs(difference), 0.65).mean())


def runs(points, half):
    a, b = half
    x = a - np.abs(points["u"])
    y = b - np.abs(points["w"])
    return [(x, a), (y, b), (np.minimum(x, y), min(a, b))]


def fit(points, half, top, height):
    """Try both gable directions and a hip. Keep only a strong improvement
    over a constant roof. Slopes are vertical rise per horizontal meter.
    """
    if len(points) < 22:
        return
    z = points["z"].astype(float)
    if (np.std(z) < 0.22 or np.ptp(points["u"]) < half[0] * 1.34
            or np.ptp(points["w"]) < half[1] * 1.34):
        return
    median = np.median(z)
    flat = error(z - median)
    if flat < 0.22:
        return
    best, limit = None, 0.18
    for mode, (run, length) in enumerate(runs(points, half)):
        keep = np.abs(z - median) < max(1.5, length * 0.65)
        for step in range(3):
            if keep.sum() < len(z) * 0.65:
                break
            x, y = run[keep], z[keep]
            centered = x - x.mean()
            slope = np.dot(centered, y - y.mean()) / max(0.001, np.dot(centered, centered))
            if not 0.11 <= slope <= 1.12:
                break
            eave = y.mean() - slope * x.mean()
            residual = np.abs(z - (eave + run * slope))
            keep = residual < (0.44 if step == 0 else 0.26)
        else:
            rise = slope * length
            if not 0.8 <= rise <= 4.8 or not 0.18 <= slope <= 0.98:
                continue
            loss = error(residual)
            if loss > flat * 0.63 or loss >= limit or keep.mean() < 0.76:
                continue
            if eave - top + height < 2.55 or abs(top - eave - 0.5 * rise) > 1.5:
                continue
            limit = loss
            best = mode, eave, slope
    return best


def validate(points, half, profile):
    """Test the frozen model on independent samples across both slopes."""
    if len(points) < 35:
        return
    mode, eave, slope = profile
    z = points["z"]
    run, length = runs(points, half)[mode]
    delta = np.abs(z - (eave + slope * run))
    flat = error(z - np.median(z))
    loss = error(delta)
    ok = delta <= 0.30
    if ok.mean() < 0.78 or loss > flat * 0.60 or loss > 0.185:
        return
    # A strip of samples close to one eave cannot verify a ridge.
    axis = 0 if mode == 0 or (mode == 2 and half[0] <= half[1]) else 1
    across = points[("u", "w")[axis]]
    if (np.count_nonzero(ok & (across > length * 0.28)) < 5
            or np.count_nonzero(ok & (across < -length * 0.28)) < 5
            or np.count_nonzero(ok & (run > length * 0.8)) < 3):
        return
    return flat, loss


def mesh(ring, half, center, axes, profile):
    """Split the actual polygon at the ridge and hips. Keep its setbacks,
    and close the wall above the eave along every exposed boundary edge.
    """
    mode, eave, slope = profile
    a, b = half
    if mode == 1 or (mode == 2 and a > b):
        a, b = b, a
        axes = axes[::-1]
    local = (np.array(ring.exterior.coords) - center) @ axes.T
    # Work just outside the box, so floating point noise along a straight
    # eave cannot carve thin slivers out of the outline.
    # Drop the closing vertex before GEOS closes the transformed ring.
    # Matrix multiplication can round the repeated endpoints differently.
    g = sh.Polygon(local[:-1].round(7))
    left, right = -a - 1, a + 1
    south, north = -b - 1, b + 1
    hip = mode == 2
    end = b - a if hip else b + 1
    planes = [
        [(left, south), (0, -end), (0, end), (left, north)],
        [(right, south), (0, -end), (0, end), (right, north)],
    ]
    if hip:
        planes.extend([[(left, south), (right, south), (0, -end)],
                       [(left, north), (right, north), (0, end)]])
    vertices, faces, edges = {}, [], set()
    total = 0
    for plane in planes:
        shape = sh.intersection(g, sh.Polygon(plane))
        for tri in sh.constrained_delaunay_triangles(shape).geoms:
            face = []
            for u, w in list(tri.exterior.coords)[:3]:
                x, z = center + np.array([u, w]) @ axes
                run = min(a - abs(u), b - abs(w)) if hip else a - abs(u)
                point = round(float(x), 4), round(float(max(0, run) * slope), 4), round(float(z), 4)
                face.append(vertices.setdefault(point, len(vertices)))
            if len(set(face)) != 3:
                continue
            if sh.is_ccw(tri.exterior) == (np.linalg.det(axes) > 0):
                face.reverse()
            faces.append(face)
            total += tri.area
            for i, j in zip(face, face[1:] + face[:1]):
                if (j, i) in edges:
                    edges.remove((j, i))
                else:
                    edges.add((i, j))
    points = list(vertices)
    border = sum(np.hypot(points[i][0] - points[j][0], points[i][2] - points[j][2])
                 for i, j in edges)
    if abs(total - ring.area) > 0.005 or abs(border - ring.length) > 0.01:
        raise ValueError("Roof does not cover the footprint")
    return dict(kind="hip" if hip else "gable", eave=round(float(eave), 3), points=points,
                faces=faces, edges=sorted(edges))


def protected(*, include_low=True):
    # Keep custom buildings, reshaped lots and mapped facades intact.
    excluded = {key.split("-")[0] for walls in read(WORLD / "photos.json")["catalog"].values()
                for key in walls}
    for p in [*Path("src").glob("*.ts"), *Path("src").glob("*.json"),
              *(WORLD / (key + ".json") for key in
                ["waterfront", "street-detail", "open-spaces", "railways", "islands"])]:
        text = p.read_text()
        if not include_low and p == WORLD / "open-spaces.json":
            # When rebuilding the low layer, never let its old output
            # disqualify the very same candidates on the next run.
            spaces = json.loads(text)
            spaces.pop("low", None)
            text = json.dumps(spaces)
        excluded.update(re.findall(r"""["'](\d{7})["']""", text))
    core = Path("public/city")
    for t in read(core / "district.json")["tiles"]:
        excluded.update(b["id"] for b in read(core / (t["id"] + ".json"))["buildings"])
    return excluded


def groups(data):
    for part in np.split(data, np.flatnonzero(np.diff(data["i"])) + 1):
        if len(part):
            yield int(part["i"][0]), part


def terrain_check():
    x, z, width, depth, step = read(WORLD / "index.json")["grid"]
    grid = np.fromfile(WORLD / "relief.bin", dtype="<i2").reshape(depth, width) / 100

    def clear(ring, eave):
        u, v = ((np.asarray(ring.exterior.coords) - [x, z]) / step).T
        if u.min() < 0 or v.min() < 0 or u.max() >= width - 1 or v.max() >= depth - 1:
            return False
        i, j = u.astype(int), v.astype(int)
        a, b = u - i, v - j
        h = ((grid[j, i] * (1 - a) + grid[j, i+1] * a) * (1 - b)
             + (grid[j+1, i] * (1 - a) + grid[j+1, i+1] * a) * b)
        return h.min() > 0 and eave >= h.max() + 2.15
    return clear


def main():
    meta = read(fetch("ept.json"))
    ids, rings, heights, tops = footprints(include_tops=True)
    with np.errstate(invalid="ignore", divide="ignore"):
        boxes = sh.oriented_envelope(rings)
        coverage = sh.area(rings) / sh.area(boxes)
    corners = sh.get_coordinates(boxes).reshape(len(ids), 5, 2)
    center = corners[:, :4].mean(axis=1)
    axes = corners[:, 1:3] - corners[:, :2]
    size = np.linalg.norm(axes, axis=2)
    axes /= size[:, :, None]
    half = size * 0.5
    outlines = sh.transform(sh.buffer(rings, -0.6, join_style="mitre"), utm, interleaved=False)
    coarse = returns(meta, outlines, center, axes, range(7), np.arange(len(ids)))
    eligible = ((size.min(axis=1) >= 3.8) & (size.max(axis=1) <= 62) & (coverage >= 0.74)
                & (heights > 3.45) & (heights < 23) & sh.is_valid(rings))
    candidates = {}
    for i, sample in groups(coarse):
        if eligible[i]:
            profile = fit(sample, half[i], tops[i], heights[i])
            if profile is not None:
                candidates[i] = profile
    if not candidates:
        raise ValueError("No measurable pitches")
    print(len(candidates), "candidates", flush=True)
    dense = returns(meta, outlines, center, axes, [7], np.array(list(candidates)))
    excluded = protected()
    clear = terrain_check()
    result, losses = {}, []
    checked = protected_count = 0
    for i, sample in groups(dense):
        profile = candidates[i]
        loss = validate(sample, half[i], profile)
        if loss is None:
            continue
        checked += 1
        if ids[i] in excluded:
            protected_count += 1
            continue
        if not clear(rings[i], profile[1]):
            continue
        result[ids[i]] = mesh(rings[i], half[i], center[i], axes[i], profile)
        losses.append(loss)
    if not result:
        raise ValueError("No shapes survived the independent check")
    flat, pitched = np.median(losses, axis=0)
    report = dict(source="USGS CA_SanFrancisco_1_B23", footprints=len(ids), trainingReturns=len(coarse),
                  sampled=len(np.unique(coarse["i"])), candidates=len(candidates),
                  validationReturns=len(dense), validated=checked, protected=protected_count,
                  terrainExcluded=checked - protected_count - len(result),
                  installed=len(result), shapes=Counter(item["kind"] for item in result.values()),
                  medianClippedErrorMeters=dict(flat=round(flat, 3), pitched=round(pitched, 3)))
    (WORLD / "roof-profiles.json").write_text(json.dumps(result, separators=(",", ":"), allow_nan=False) + "\n")
    Path("docs/roof-profiles.json").write_text(json.dumps(report, indent=2) + "\n")
    print(report)


if __name__ == "__main__":
    main()
