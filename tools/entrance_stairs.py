"""Find raised residential entrances beside surveyed driveways.

Run after driveway_paving.py and story_survey.py. Only public USGS laser
returns are used to estimate the stair center, rise and run. A change in
any candidate's approach invalidates the local point cache.
"""

import hashlib
import json
from pathlib import Path

import laspy
import numpy as np
import shapely as sh
from driveway_survey import DRIVES, WORLD, footprints, read
from geo import C, E, N, S, utm
from lidar_survey import CACHE, collect, fetch, nodes
from pyproj import Transformer

# Flights crossing the facade rather than leading straight away from it.
DIAGONAL = {"0144381"}


def sample(mid, axis, outward, centers, lengths):
    """Keep first returns in front of the wall, in local metric coordinates."""
    region = sh.transform(sh.buffer(sh.points(mid), 7), utm, interleaved=False)
    project = Transformer.from_crs(26910, 3857, always_xy=True).transform
    inverse = Transformer.from_crs(3857, 26910, always_xy=True).transform
    bounds = sh.bounds(sh.transform(region, project, interleaved=False))
    tree = sh.STRtree(sh.box(*bounds.T))
    meta = json.loads(fetch("ept.json").read_text())
    parts = []
    for levels in (range(7), [7, 8]):
        keys = list(nodes(meta, levels, region))
        collect(keys)
        for key in keys:
            data = laspy.read(
                CACHE / (key + ".laz"), laz_backend=laspy.LazBackend.Lazrs
            )
            kind = np.asarray(data.classification)
            valid = (
                ~np.asarray(data.withheld).astype(bool)
                & (np.asarray(data.return_number) == 1)
                & (kind < 3)
            )
            x, y = np.asarray(data.x)[valid], np.asarray(data.y)[valid]
            a, b = tree.query(sh.points(x, y))
            if not len(a):
                continue
            u, v = inverse(x[a], y[a])
            u -= E
            v -= N
            points = (
                np.column_stack((u * C + v * S, u * S - v * C)).astype("f") - mid[b]
            )
            side = (points * axis[b]).sum(axis=1) + centers[b]
            depth = (points * outward[b]).sum(axis=1)
            ok = (side > 0.05) & (side < lengths[b] - 0.05) & (depth > 0) & (depth < 6)
            if ok.any():
                parts.append(
                    np.column_stack(
                        (b, side, depth, np.asarray(data.z)[valid][a], kind[valid][a])
                    )[ok].astype("f")
                )
    points = np.vstack(parts)
    return points[points[:, 0].argsort()]


def observations(keys, mid, axis, outward, centers, lengths):
    arrays = np.column_stack((mid, axis, outward, centers, lengths))
    digest = hashlib.sha256(
        (" ".join(keys)).encode() + arrays.astype("<f8").tobytes()
    ).hexdigest()
    path = DRIVES / ("front-v1-" + digest + ".npy")
    if not path.exists():
        np.save(path, sample(mid, axis, outward, centers, lengths))
    points = np.load(path)
    return np.split(points, np.searchsorted(points[:, 0], np.arange(1, len(keys))))


def estimate(pts, center, width, access, length, limit):
    """Fit a descending ramp across multiple treads, ignoring outliers.

    The garage apron provides a local reference. Test candidate strips
    on the available sides. Require a well supported descent and low,
    level runout, so a single return from a car or hedge cannot qualify.
    """
    u, v, y, g = pts[:, 1:].T
    ground = y[(g == 2) & (v > 1.6)]
    if len(ground) < 6 or limit < 2.35:
        return
    h = y - float(np.median(ground))
    best = 0
    ans = None
    slopes = np.arange(0.5, 0.861, 0.04)[:, None]
    for x in np.arange(0.9, length - 0.84, 0.2):
        if abs(x - center) < width / 2 + 1.03 or not access & (1 if x < center else 2):
            continue
        strip = (abs(u - x) <= 0.49) & (v > 0.44) & (v < limit + 1) & (h < 3.8)
        if strip.sum() < 15:
            continue
        a, b = v[strip], h[strip]
        use = (b > 0.18) & (a < limit) & (b < 3.3) & (a > 0.63)
        if use.sum() < 10:
            continue
        t, z = a[use], b[use]
        if z.max() < 1.06 or z.min() > 0.95 or np.ptp(t) < 1.45:
            continue
        intercepts = z + slopes * t
        base = np.median(intercepts, axis=1)[:, None]
        residual = np.abs(intercepts - base)
        score = np.sum(np.maximum(0, 1 - residual / 0.25), axis=1)
        j = np.argmax(score)
        slope = slopes[j, 0]
        intercept = base[j, 0]
        run = intercept / slope
        if not 1.95 < run < limit + 0.67:
            continue
        apron = b[(a > run - 0.05) & (a < run + 1)]
        if len(apron) < 3 or abs(np.median(apron)) > 0.38:
            continue
        foot = np.median(apron)
        run = (intercept - foot) / slope
        if not 2.25 < run < limit:
            continue
        rise = (run - 0.82) * slope
        if not 1.12 < rise < 3.15:
            continue
        err = abs(b - foot - np.minimum(rise, np.maximum(0, (run - a) * slope)))
        good = err < 0.175
        middle = (a > 0.8) & (a < run - 0.1)
        support = middle & good
        if (
            support.sum() < 11
            or np.mean(good[middle]) < 0.675
            or sum(good & (a > run - 0.05)) < 3
        ):
            continue
        if np.ptp(u[strip][support]) < 0.62 or np.ptp(b[support]) < 0.92:
            continue
        if sum(good & (a < 1.45)) < 2 or np.max(np.diff(np.sort(a[good]))) > 1.0:
            continue
        if np.max(np.diff(np.sort(np.append([0.88, run], a[support])))) > 0.75:
            continue
        score = (
            np.mean(good)
            + np.mean(good[middle])
            + rise * 0.1
            + min(0.22, support.sum() * 0.006)
        )
        if score > best:
            best = score
            ans = tuple(round(float(value) * 20) for value in (x, rise, run))
    return ans


def tree_index():
    plan = read(WORLD / "planting.json")
    omit = {tuple(x) for x in plan["park"]}
    trees = []
    for name, field in [
        ("landscapes", "planting"),
        ("open-spaces", "trees"),
        ("islands", "trees"),
    ]:
        trees.extend(
            t for t in read(WORLD / (name + ".json"))[field] if tuple(t) not in omit
        )
    for key in read(WORLD / "index.json")["tiles"]:
        excluded = {tuple(t) for t in plan["remove"].get(key, [])}
        trees.extend(
            t for t in read(WORLD / (key + ".json"))["t"] if tuple(t) not in excluded
        )
        trees.extend(plan["add"].get(key, []))
    return sh.STRtree(sh.points(trees))


def main():
    paving = read(DRIVES / "paving.json")
    matches = read(DRIVES / "matches.json")
    stories = read(DRIVES.parent / "stories/index.json")
    # Store the living floor count even if the scan cannot show an outdoor
    # stair. The renderer can still distinguish the garage from a living room.
    raised = sorted(
        i for i in paving if i in stories and stories[i][2] == "possible raised base"
    )
    codes = {i: matches[i][1] + 1 | int(stories[i][0]) << 6 for i in raised}
    keys = [
        i
        for i in raised
        if np.linalg.norm(
            np.mean(paving[i][:2], axis=0) - np.mean(paving[i][2:], axis=0)
        )
        > 4
    ]
    all_ids, shapes, _ = footprints()
    index = dict(zip(all_ids, shapes))
    q = np.array([paving[i] for i in keys])
    mid = q[:, :2].mean(axis=1)
    axis = q[:, 1] - q[:, 0]
    axis /= np.linalg.norm(axis, axis=1)[:, None]
    outward = axis[:, ::-1] * [-1, 1]
    depth = ((q[:, 2:].mean(axis=1) - mid) * outward).sum(axis=1)
    centers = np.array([matches[i][2] for i in keys])
    lengths = []
    for k, i in enumerate(keys):
        edge = matches[i][1]
        a, b = sh.get_coordinates(index[i])[edge : edge + 2]
        if (
            not np.allclose(a + centers[k] * axis[k], mid[k], atol=0.02, rtol=0)
            or depth[k] < 3
        ):
            raise ValueError("Stale garage geometry " + i)
        lengths.append(np.linalg.norm(b - a))
    clouds = observations(keys, mid, axis, outward, centers, np.array(lengths))
    trees = tree_index()
    drives = sh.STRtree(sh.polygons(list(paving.values())))
    scan_count = 0
    for k, i in enumerate(keys):
        _, edge, center, width, access = matches[i]
        flight = estimate(
            clouds[k], center, width, access, lengths[k], min(5.22, depth[k] - 1.42)
        )
        if not flight:
            continue
        scan_count += 1
        x, rise, run = flight
        if i in DIAGONAL:
            continue
        # The survey's approach strip already excludes neighboring buildings.
        # Also test the actual projected driveway polygons and tree stems.
        start = mid[k] + axis[k] * (x / 20 - center)
        side = axis[k] * 0.83
        end = start + outward[k] * run / 20
        polygon = sh.Polygon([start - side, start + side, end + side, end - side])
        if len(trees.query(polygon, predicate="dwithin", distance=0.45)):
            continue
        if len(drives.query(polygon, predicate="intersects")):
            continue
        assert 0 < x < 256 and 0 < rise < 64 and 0 < run < 128
        codes[i] |= x << 8 | rise << 16 | run << 22
    np.array([(int(i), v) for i, v in codes.items()], dtype="<u4").tofile(
        WORLD / "raised-entries.bin"
    )
    stats = {
        "source": "USGS CA_SanFrancisco_1_B23",
        "levels": [0, 8],
        "raised": len(codes),
        "sampled": len(keys),
        "profiles": scan_count,
        "stairs": sum(v > 255 for v in codes.values()),
    }
    Path("docs/raised-entries.json").write_text(json.dumps(stats, indent=2) + "\n")
    print(stats)


if __name__ == "__main__":
    main()
