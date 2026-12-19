"""Index every game footprint and both sides of every active DataSF centerline.

Read the private camera queue without changing it. Only aggregate flags and game
coordinates go in the public index. The local lead file links to the viewer.
"""

import csv
import gzip
import hashlib
import itertools
import json
import sqlite3
from collections import Counter
from pathlib import Path

import numpy as np
import shapely as sh
from geo import C, S, geometry, local, utm
from imagery import census, panoramax, permitted
from karta_survey import candidates as karta_candidates
from photo_inventory import COVERAGE, ROOT, WORLD, points
from scipy.spatial import cKDTree
from survey_sightlines import faces_wall, panel_views
from transit import DATA

OUT = Path(".cache/building-audit")
DISTRICT = Path("public/city")


def read(file):
    return json.loads(file.read_bytes())


def footprints(*, include_tops=False):
    records = []
    spaces = read(WORLD / "open-spaces.json")
    measurements = read(Path("src/surveyLevels.json"))
    townsend = read(Path("src/townsendPlans.json"))
    # Keep the source ring for the original aerial overlay and lidar sample.
    # For height comparisons use the same priority as the playable tiles.
    low = {**spaces["low"], **{
        key: roof["height"] for key, roof in spaces.get("yardRoofs", {}).items()
    }}
    for key in read(WORLD / "index.json")["tiles"]:
        for lot in read(WORLD / (key + ".json"))["b"]:
            # Match the same measured heights used by the game and skyline.
            site = measurements.get(lot["id"])
            equipment = townsend.get(lot["id"])
            if equipment and lot["p"] == equipment["source"]:
                lot["top"] = equipment["top"]
            elif site and lot["p"][0][0] == site["x"] and len(lot["p"]) == site["vertices"]:
                lot["top"] = round(lot["base"] + site["height"], 2)
            elif lot["id"] in low:
                lot["top"] = round(lot["base"] + low[lot["id"]], 2)
            records.append(lot)
    for tile in read(DISTRICT / "district.json")["tiles"]:
        records.extend(read(DISTRICT / (tile["id"] + ".json"))["buildings"])
    # Two legacy district lots have separate rings under a common survey ID.
    # Match the game's last-wins lookup, keeping earlier rings separately searchable.
    remaining = Counter(b["id"] for b in records)
    ids = []
    for b in records:
        key = b["id"]
        remaining[key] -= 1
        ids.append(key + (f".{remaining[key]}" if remaining[key] else ""))
    if len(set(ids)) != len(ids):
        raise ValueError("Duplicate building ID")
    return (
        ids,
        np.array([sh.Polygon(b["p"]) for b in records]),
        np.round([b["top"] - b["base"] for b in records], 2),
        *((np.array([b["top"] for b in records]),) if include_tops else ()),
    )


def long_frontages(ids, polygons, best):
    """Aim at the matched edge on long sites such as piers and warehouses.

    A representative point for sampling a roof can be hundreds of metres
    along the pier. Use the index of the photographed wall instead. Keep
    normal framing for compact panoramic views and skip obsolete edge indices.
    """
    west, south, east, north = sh.bounds(polygons).T
    aim = {}
    large = np.hypot(east - west, north - south) > 100
    for i in range(len(ids)):
        match = best.get(ids[i])
        if match is None or (match[0] <= 0 and not large[i]):
            continue
        edge = match[3]
        ring = polygons[i].exterior.coords
        if 0 <= edge < len(ring) - 1:
            mid = np.mean([ring[edge], ring[edge + 1]], axis=0)
            aim[i] = [round(float(v), 2) for v in utm(*mid)]
    return aim


def camera_priority(key, sphere, excluded, preferred):
    """Prefer the rechecked view only if the queue still links it to this wall."""
    if str(key) in excluded:
        return 2
    if preferred and hashlib.sha256(str(key).encode()).hexdigest() == preferred:
        return -1
    return 1 - sphere


def wall_priority(priority, x, z, heading, ring, edge):
    """Keep rechecks and panoramas first and rejected views last."""
    if priority != 1:
        return 4 if priority == 2 else priority
    if ring is None or not 0 <= edge < len(ring) - 1:
        return 3
    a, b = ring[edge], ring[edge + 1]
    mid = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    if faces_wall(x, z, mid, heading, 24):
        return 1
    return 2 if faces_wall(x, z, mid, heading) else 3


def inventory(outlines=None):
    # No second download, reset or modification of the live survey.
    with sqlite3.connect(f"file:{ROOT}/queue.sqlite3?mode=ro", uri=True) as db:
        count = db.execute("SELECT count(*) FROM camera").fetchone()[0]
        points = np.empty((count, 2))
        pano = np.empty(count, dtype=bool)
        keys = np.empty(count, dtype=np.int64)
        if outlines is not None:
            keys[:] = np.fromiter(
                (row[0] for row in db.execute("SELECT id FROM camera ORDER BY id")),
                dtype=np.int64,
                count=count,
            )
            bearings, _ = camera_headings(keys)
        best = {}
        excluded = read(Path("public/facades/reviewed/reviewed.json"))["excluded"]
        preferred = {
            f"{entry['id']}-{view['edge']}": view["source"]
            for entry in read(Path("docs/visual-audit.json"))["entries"]
            if (view := entry.get("recheck")) and "edge" in view and "source" in view
        }
        for i, (key, x, z, sphere, views, rank) in enumerate(
            db.execute("SELECT id,x,z,pano,views,rank FROM camera ORDER BY id")
        ):
            points[i] = x, z
            keys[i], pano[i] = key, sphere
            if views:
                for ref in views.split(","):
                    wall = ref.split(":")[1]
                    building, edge = wall.rsplit("-", 1)
                    # Keep an occluded frame as a last resort for context when
                    # there is no other lead. Never install its wall texture.
                    priority = camera_priority(
                        key, sphere, excluded.get(wall, ()), preferred.get(wall)
                    )
                    if outlines is not None:
                        priority = wall_priority(
                            priority,
                            x,
                            z,
                            float(bearings[i]),
                            outlines.get(building),
                            int(edge),
                        )
                    best[building] = min(
                        best.get(building, (5,)), (priority, rank, key, int(edge))
                    )
    return points, keys, pano, best


def sample(lines, cams, spheres):
    length = sh.length(lines)
    counts = np.maximum(1, np.ceil(length / 20).astype(int))
    index = np.repeat(np.arange(len(lines)), counts)
    distances = (np.arange(len(index)) + 0.5 - (counts.cumsum() - counts)[index]) * (
        length / counts
    )[index]
    xy = sh.get_coordinates(sh.line_interpolate_point(lines[index], distances))

    def leads(points):
        hit = points.query(xy, distance_upper_bound=25)[0] < np.inf
        return np.bincount(index[hit], minlength=len(lines))

    return counts, leads(cams), leads(spheres)


def assign(lines, polygons):
    """One primary street per footprint. Preserve corners and setbacks for review."""
    centers = sh.point_on_surface(polygons)
    tree = sh.STRtree(lines)
    # Prefer a road adjacent to the building over a road near its centroid.
    ix, distances = tree.query_nearest(
        polygons, return_distance=True, all_matches=False
    )
    order = np.argsort(ix[0])
    roads, gap = ix[1][order], distances[order]
    street = lines[roads]
    d = sh.line_locate_point(street, centers)
    at = sh.line_interpolate_point(street, d)
    end = sh.line_interpolate_point(street, d + 2)
    start = sh.line_interpolate_point(street, np.maximum(0, d - 2))
    dx, dz = (sh.get_coordinates(end) - sh.get_coordinates(start)).T
    x, z = (sh.get_coordinates(centers) - sh.get_coordinates(at)).T
    # Rotate the tangent into true map east/north and label its two normal directions.
    east, north = C * dx + S * dz, S * dx - C * dz
    left = dx * z - dz * x < 0
    side = np.where(
        np.abs(east) >= np.abs(north),
        np.where(left == (east >= 0), "N", "S"),
        np.where(left == (north > 0), "W", "E"),
    )
    return roads, gap, side, sh.get_coordinates(at).round().astype(int)


def camera_headings(keys):
    # Join by 64-bit ID. A flat frame cannot be assumed to look sideways.
    cache = OUT / "headings.npz"
    files = sorted(COVERAGE.glob("*.mvt"))
    if not files:
        raise FileNotFoundError("The local Mapillary inventory is required.")
    if cache.exists() and cache.stat().st_mtime > max(f.stat().st_mtime for f in files):
        with np.load(cache) as data:
            if "border" in data and np.array_equal(data["keys"], keys):
                return data["heading"], data["border"]
    heading = np.full(len(keys), np.nan, dtype=np.float32)
    outside = []
    for file in files:
        coords = np.fromiter(
            (r[:5] for r in points(*map(int, file.stem.split("-")))),
            dtype=[
                ("id", "i8"),
                ("lon", "f8"),
                ("lat", "f8"),
                ("pano", "?"),
                ("degrees", "f4"),
            ],
        )
        index = np.minimum(len(keys) - 1, np.searchsorted(keys, coords["id"]))
        ok = keys[index] == coords["id"]
        heading[index[ok]] = coords["degrees"][ok]
        # A photo taken just beyond the game land mask can look back toward
        # a footprint. Keep it separate from the in-game worker inventory.
        outside.append(coords[~ok])
    border = np.concatenate(outside)
    border = border[np.unique(border["id"], return_index=True)[1]]
    np.savez(cache, heading=heading, keys=keys, border=border)
    return heading, border


def additional_sightlines(
    polys, missing, tree, keys, heading=None, *, visit=None, half_angle=32, neighbors=32
):
    # A street-facing photo can help an audit even if the whole wall cannot
    # be textured. Exclude lines blocked by another footprint. Do not infer
    # visibility of a doorway, camera height or permission for redistribution.
    buildings = sh.STRtree(polys)
    found = {}
    for offset in range(0, len(missing), 1000):
        rows = np.asarray(missing[offset : offset + 1000], dtype=int)
        pts = sh.get_coordinates(sh.point_on_surface(polys[rows]))
        # Keep the neighbor dimension even when asking for just one camera.
        dist, cameras = tree.query(
            pts, k=[1] if neighbors == 1 else neighbors, distance_upper_bound=75
        )
        ri, ci = np.nonzero(np.isfinite(dist))
        if not len(ri):
            continue
        idx = cameras[ri, ci]
        view = sh.shortest_line(sh.points(tree.data[idx]), polys[rows[ri]])
        valid = (sh.length(view) > 4) & (sh.length(view) <= 55)
        if heading is not None:
            bearing = np.deg2rad(heading[idx] - 80.96)
            toward = sh.get_coordinates(sh.get_point(view, -1)) - tree.data[idx]
            valid &= np.cos(bearing) * toward[:, 0] + np.sin(bearing) * toward[
                :, 1
            ] > np.cos(np.deg2rad(half_angle)) * sh.length(view)
        ri, idx, view = ri[valid], idx[valid], view[valid]
        if not len(ri):
            continue
        ray = sh.linestrings(
            np.stack(
                [
                    tree.data[idx],
                    sh.get_coordinates(sh.line_interpolate_point(view, -0.1)),
                ],
                axis=1,
            )
        )
        clear = np.ones(len(ri), dtype=bool)
        clear[buildings.query(ray, predicate="intersects")[0]] = False
        if visit is not None:
            ends = sh.get_coordinates(sh.get_point(view[clear], -1))
            for r, c, end in zip(rows[ri[clear]], idx[clear], ends):
                visit(r, c, end)
        for r, c in zip(rows[ri[clear]], idx[clear]):
            found.setdefault(r, keys[c])
    return found


def terrain():
    x, z, width, height, step = read(WORLD / "index.json")["grid"]
    grid = np.fromfile(WORLD / "relief.bin", dtype="<i2").reshape(height, width) * 0.01

    def at(pts):
        i, j = np.rint((pts - [x, z]) / step).astype(int).T
        return grid[np.clip(j, 0, height - 1), np.clip(i, 0, width - 1)]

    return at


def upper_views(obs, lines, sources, ends, target, flat, tops, at):
    """Reject occluded views unless rays to the upper wall clear intervening roofs.
    Compute a conservative lower bound on ray height across each blocker from
    the nearest distance to its footprint. Refuse grazing angles and steep rays.
    """
    dist = np.linalg.norm(ends - sources, axis=1)
    eye = at(sources) + 2.35
    rise = tops[target] - 1.8 - eye
    keep = (
        (dist > 6) & (rise < dist * np.where(flat, 0.25, 0.55)) & (rise > -0.22 * dist)
    )
    # Test the entire ray at <= 5 m spacing against the local elevation grid.
    for t in np.arange(1, 14) / 14:
        keep &= eye + rise * t > at(sources + t * (ends - sources)) + 0.65
    i, j = obs.query(lines, predicate="intersects")
    if len(i):
        lower = np.where((rise[i] > 0)[:, None], sources[i], ends[i])
        nearest = sh.distance(sh.points(lower), obs.geometries[j])
        low = eye[i] + np.minimum(0, rise[i]) + np.abs(rise[i]) * nearest / dist[i]
        keep[i[(low <= tops[j] + 1.4) | (j == target[i])]] = False
    return keep


def corner_views(
    polys, missing, cameras, keys, heading, *, tops=None, partial=False, aim=None
):
    """Search from each long wall for oblique views missed by centroid searches."""
    obs = sh.STRtree(polys)
    tree = cKDTree(cameras)
    at = terrain() if tops is not None else None
    results = {}
    batch = 48 if partial else 180
    for start in range(0, len(missing), batch):
        walls = []
        for i in missing[start : start + batch]:
            p = np.array(polys[i].exterior.coords)
            for a, b in itertools.pairwise(p):
                diff = b - a
                length = np.linalg.norm(diff)
                if partial:
                    # Look for a visible two-metre section away from the
                    # midpoint, for instance past the end of an adjoining wall.
                    if length < 4.5:
                        continue
                    tangent = diff / length
                    outward = np.array([-tangent[1], tangent[0]])
                    for offset in np.linspace(
                        1.15, length - 1.15, min(12, 2 + int(length / 6))
                    ):
                        if abs(offset - length / 2) > 0.5:
                            walls.append((i, a + offset * tangent, outward))
                elif length >= 2.25:
                    walls.append(
                        (i, (a + b) * 0.5, np.array([-diff[1], diff[0]]) / length)
                    )
        if not walls:
            continue
        owner, mid, normal = map(np.array, zip(*walls))
        # Radius search covers the outward half-space without a camera-count cutoff.
        near = tree.query_ball_point(mid + normal * 28, 51)
        k = np.repeat(np.arange(len(mid)), [len(v) for v in near])
        if not len(k):
            continue
        c = np.concatenate(near).astype(int)
        diff = cameras[c] - mid[k]
        depth = np.sum(diff * normal[k], axis=1)
        distance = np.linalg.norm(diff, axis=1)
        angle = np.deg2rad(heading[c] - 80.96)
        forward = -diff[:, 0] * np.cos(angle) - diff[:, 1] * np.sin(angle)
        valid = (depth > 0.33 * distance) & (depth > 3) & (distance < 65)
        valid &= (heading[c] == -999) | (forward > np.cos(np.deg2rad(32)) * distance)
        if partial:
            valid &= (depth > 0.48 * distance) & (distance <= 55)
            valid &= (heading[c] == -999) | (
                forward > np.cos(np.deg2rad(27)) * distance
            )
        if tops is not None:
            valid &= depth > 0.48 * distance
        if not valid.any():
            continue
        cost = distance[valid] - 0.33 * depth[valid]
        k, c = k[valid], c[valid]
        lines = sh.linestrings(
            np.stack([cameras[c], mid[k] + normal[k] * 0.15], axis=1)
        )
        if tops is not None:
            clear = upper_views(
                obs,
                lines,
                cameras[c],
                mid[k] + normal[k] * 0.15,
                owner[k],
                heading[c] != -999,
                tops,
                at,
            )
        else:
            clear = np.ones(len(c), dtype=bool)
            clear[obs.query(lines, predicate="intersects")[0]] = False
            if partial and np.any(clear):
                good = np.flatnonzero(clear)
                idx = k[good]
                tangent = np.column_stack((normal[idx, 1], -normal[idx, 0]))
                end = mid[idx] + normal[idx] * 0.15
                fans = sh.polygons(
                    np.stack([cameras[c[good]], end - tangent, end + tangent], axis=1)
                )
                clear[good[obs.query(fans, predicate="intersects")[0]]] = False
        for j in np.argsort(cost):
            if clear[j] and owner[k[j]] not in results:
                ix = owner[k[j]]
                results[ix] = keys[c[j]]
                if aim is not None:
                    aim[ix] = [round(float(v), 2) for v in utm(*mid[k[j]])]
    return results


def secondary_views(polys, missing, keys):
    """Cross-check two independent local inventories after primary matching."""
    rows = census()
    rows = rows[rows["pano"] & ~np.isin(rows["id"], keys)]
    other = {}
    if len(rows):
        other = corner_views(
            polys,
            missing,
            np.column_stack(local(rows["lon"], rows["lat"])),
            rows["id"],
            np.full(len(rows), -999.0),
        )
    records = [f for f in panoramax().values() if permitted(f)]
    if not records:
        return other, {}
    xy = np.array([f["geometry"]["coordinates"][:2] for f in records])
    linked = corner_views(
        polys,
        [i for i in missing if i not in other],
        np.column_stack(local(*xy.T)),
        np.array([f["id"] for f in records]),
        np.full(len(records), -999.0),
    )
    return other, linked


def street_gaps(polys, missing, lines):
    """Test several nearby centerlines for an unobstructed ray. This is
    geometric triage only. Centerlines are never suggested photo locations.
    """
    out = {}
    obstacles = sh.STRtree(polys)
    streets = sh.STRtree(lines)
    for start in range(0, len(missing), 1000):
        group = np.asarray(missing[start : start + 1000])
        a, b = streets.query(polys[group], predicate="dwithin", distance=55)
        if not len(a):
            continue
        closest = sh.get_point(sh.shortest_line(lines[b], polys[group[a]]), 0)
        loc = sh.line_locate_point(lines[b], closest)
        for offset in (0, -12, 12, -28, 28):
            pts = sh.line_interpolate_point(lines[b], np.maximum(0, loc + offset))
            rays = sh.shortest_line(pts, polys[group[a]])
            lengths = sh.length(rays)
            valid = (lengths > 3) & (lengths <= 55)
            if not valid.any():
                continue
            paths = sh.linestrings(
                np.stack(
                    [
                        sh.get_coordinates(pts[valid]),
                        sh.get_coordinates(
                            sh.line_interpolate_point(rays[valid], -0.2)
                        ),
                    ],
                    axis=1,
                )
            )
            clear = np.ones(len(paths), dtype=bool)
            clear[obstacles.query(paths, predicate="intersects")[0]] = False
            for i, j, d in zip(
                group[a[valid]][clear], b[valid][clear], lengths[valid][clear]
            ):
                out[i] = min(out.get(i, (np.inf,)), (round(float(d), 1), int(j)))
    return out


def main():
    OUT.mkdir(exist_ok=True, parents=True)
    ids, polygons, heights, tops = footprints(include_tops=True)
    print(len(ids), "footprints", flush=True)
    data = sorted(read(DATA / "roads.json"), key=lambda r: int(r["cnn"]))
    labels = {s["cnn"]: s for s in read(DATA / "street-layers.json")}
    lines = np.array([geometry(s["line"]) for s in data])
    names = [
        labels.get(s["cnn"], {}).get("streetname") or s.get("street", "Unnamed")
        for s in data
    ]
    areas = read(DATA / "neighborhoods.json")["features"]
    districts = [a["properties"]["nhood"] for a in areas] + [
        "Outside neighborhood polygons"
    ]
    middles = sh.line_interpolate_point(lines, 0.5, normalized=True)
    neighborhoods = np.full(len(lines), len(areas))
    row, area = sh.STRtree([geometry(a["geometry"]) for a in areas]).query(
        middles, predicate="intersects"
    )
    neighborhoods[row] = area
    roads, gap, side, targets = assign(lines, polygons)
    cams, keys, pano, best = inventory(
        {key: poly.exterior.coords[:] for key, poly in zip(ids, polygons)}
    )
    # Link suggestions to the current primary so a stale suggestion cannot
    # override a manually rechecked camera in a later inventory.
    weak = {i: str(v[2]) for i, v in best.items() if v[0] >= 3}
    (OUT / "off-axis.json").write_text(json.dumps(weak, separators=(",", ":")))
    print(len(weak), "wall leads needing a better angle", flush=True)
    print(len(cams), "cameras,", len(best), "building leads", flush=True)
    all_cams, spheres = cKDTree(cams), cKDTree(cams[pano])
    counts, near, pan = sample(lines, all_cams, spheres)
    other = {
        b["id"]: next(iter(b["faces"].values()))
        for b in read(Path("public/facades/preview.json"))["buildings"]
        if b.get("faces")
    }
    missing = np.array(
        [i for i, b in enumerate(ids) if b not in best and b not in other], dtype=int
    )
    extra = additional_sightlines(polygons, missing, spheres, keys[pano])
    remaining = np.array([i for i in missing if i not in extra], dtype=int)
    print(len(remaining), "left to check for directional photos", flush=True)
    direction, border = camera_headings(keys)
    direction[pano] = -999
    heading = direction[~pano]
    flat = additional_sightlines(
        polygons, remaining, cKDTree(cams[~pano]), keys[~pano], heading
    )
    left = [i for i in remaining if i not in flat]
    print(len(left), "remaining for corner search", flush=True)
    aim = long_frontages(ids, polygons, best)
    print(len(aim), "footprints aimed at matching walls", flush=True)
    corners = corner_views(polygons, left, cams, keys, direction, aim=aim)
    alternate, secondary = secondary_views(
        polygons, [i for i in left if i not in corners], keys
    )
    corners.update(alternate)
    other.update({ids[i]: v for i, v in secondary.items()})
    needs = [i for i in left if i not in corners and i not in secondary]
    print(len(needs), "remaining for upper elevation check", flush=True)
    upper = corner_views(
        polygons,
        [i for i in needs if heights[i] >= 5 and polygons[i].is_valid],
        cams,
        keys,
        direction,
        tops=tops,
        aim=aim,
    )
    needs = [i for i in needs if i not in upper]
    fringe = {}
    if len(border):
        fringe = corner_views(
            polygons,
            needs,
            np.column_stack(local(border["lon"], border["lat"])),
            border["id"],
            np.where(border["pano"], -999, border["degrees"]),
            aim=aim,
        )
        needs = [i for i in needs if i not in fringe]
    kart = karta_candidates()
    historic = {}
    if kart:
        xy, directions, refs = map(np.asarray, zip(*kart))
        historic = corner_views(polygons, needs, xy, refs, directions)
        needs = [i for i in needs if i not in historic]
    print(len(needs), "remaining for obscured wall ends", flush=True)
    partial = corner_views(
        polygons,
        [i for i in needs if polygons[i].is_valid],
        cams,
        keys,
        direction,
        partial=True,
        aim=aim,
    )
    needs = [i for i in needs if i not in partial]
    # Narrow alleys, broad setbacks and the ends of obstructed upper floors
    # still have useful review views. Do not pass these to the wall baker.
    all_xy = np.vstack((cams, np.column_stack(local(border["lon"], border["lat"]))))
    all_keys = np.r_[keys, border["id"]]
    all_heading = np.r_[direction, np.where(border["pano"], -999, border["degrees"])]
    print(len(needs), "remaining for full-panel checks", flush=True)
    panels = panel_views(
        polygons,
        [i for i in needs if polygons[i].is_valid],
        all_xy,
        all_keys,
        all_heading,
        terrain(),
        aim,
    )
    needs = [i for i in needs if i not in panels]
    upper.update(
        corner_views(
            polygons,
            [i for i in needs if heights[i] >= 5 and polygons[i].is_valid],
            all_xy,
            all_keys,
            all_heading,
            tops=tops,
            partial=True,
            aim=aim,
        )
    )
    needs = [i for i in needs if i not in upper]
    print(len(needs), "remaining for intermediate wall panels", flush=True)
    panels.update(
        panel_views(
            polygons,
            [i for i in needs if polygons[i].is_valid],
            all_xy,
            all_keys,
            all_heading,
            terrain(),
            aim,
            subdivide=True,
        )
    )
    needs = [i for i in needs if i not in panels]
    for subdivide in (False, True):
        print(len(needs), "remaining for upper panels", flush=True)
        upper.update(
            panel_views(
                polygons,
                [i for i in needs if heights[i] >= 5 and polygons[i].is_valid],
                all_xy,
                all_keys,
                all_heading,
                terrain(),
                aim,
                tops=tops,
                subdivide=subdivide,
            )
        )
        needs = [i for i in needs if i not in upper]
    clear = street_gaps(polygons, needs, lines)
    (OUT / "aim.json").write_text(
        json.dumps({ids[i]: point for i, point in aim.items()}, separators=(",", ":"))
    )
    with (OUT / "missing.csv").open("w", newline="") as file:
        writer = csv.writer(file)
        writer.writerow(
            [
                "building",
                "street",
                "cnn",
                "side",
                "unobstructed_street",
                "distance_m",
                "review",
            ]
        )
        for i in sorted(
            needs,
            key=lambda v: (v not in clear, names[roads[v]], -targets[v, 0], ids[v]),
        ):
            j = roads[i]
            distance, view = clear.get(i, ("", None))
            cnn = data[j]["cnn"]
            writer.writerow(
                [
                    ids[i],
                    names[j],
                    cnn,
                    side[i],
                    names[view] if view is not None else "",
                    distance,
                    f"http://127.0.0.1:5175/survey.html#{cnn}/{ids[i]}",
                ]
            )
    leads = {}
    lengths = sh.length(lines)
    centers = sh.get_coordinates(middles).round().astype(int)
    flags = Counter()
    segments = []
    for j, s in enumerate(data):
        segments.append(
            [
                s["cnn"],
                names[j],
                int(neighborhoods[j]),
                labels.get(s["cnn"], {}).get("layer", ""),
                *centers[j].tolist(),
                round(lengths[j]),
                int(counts[j]),
                int(near[j]),
                int(pan[j]),
                [],
            ]
        )
    with (OUT / "buildings.csv").open("w", newline="") as fp:
        csvout = csv.writer(fp)
        csvout.writerow(
            [
                "building",
                "street",
                "cnn",
                "side",
                "distance_m",
                "height_m",
                "source",
                "lead",
                "game",
            ]
        )
        for i, b in enumerate(ids):
            j = roads[i]
            x, z = targets[i].tolist()
            if b in best:
                source, key = "Mapillary wall candidate", best[b][2]
            elif b in other:
                source, key = "Panoramax candidate", other[b]
            elif i in extra:
                source, key = "Mapillary sightline only", extra[i]
            elif i in flat:
                source, key = "Directional sightline only", flat[i]
            elif i in corners:
                source, key = "Oblique sightline only", corners[i]
            elif i in upper:
                source, key = "Upper wall only", upper[i]
            elif i in fringe:
                source, key = "Mapillary edge sightline", fringe[i]
            elif i in partial:
                source, key = "Partial wall sightline", partial[i]
            elif i in panels:
                source, key = "Wall panel sightline", panels[i]
            elif i in historic:
                source, key = "KartaView directional lead", str(historic[i])
            else:
                source, key = "Needs photography", None
            flags[source] += 1
            link = (
                f"https://kartaview.org/details/{key.split('/')[1]}/{key.split('/')[2]}/track-info"
                if i in historic
                else f"https://panoramax.fr/#focus=pic&pic={key}"
                if source.startswith("Panoramax")
                else f"https://www.mapillary.com/app/?pKey={key}"
                if key
                else ""
            )
            if key:
                leads[b] = str(key)
            csvout.writerow(
                [
                    b,
                    names[j],
                    data[j]["cnn"],
                    side[i],
                    round(gap[i], 1),
                    round(heights[i], 1),
                    source,
                    link,
                    f"http://127.0.0.1:5175/#walk-{x}_{z}",
                ]
            )
            segments[j][-1].append(
                [
                    b,
                    str(side[i]),
                    x,
                    z,
                    round(gap[i]),
                    int(b in best)
                    + 2 * int(b in other)
                    + 4 * int(i in extra)
                    + 8 * int(i in flat)
                    + 16 * int(i in corners)
                    + 32 * int(i in upper)
                    + 64 * int(i in historic)
                    + 128 * int(i in fringe)
                    + 256 * int(i in partial)
                    + 512 * int(i in panels),
                    *([names[clear[i][1]]] if i in clear else []),
                ]
            )
    (OUT / "leads.json").write_text(json.dumps(leads, separators=(",", ":")))
    segments.sort(key=lambda s: (s[1], -(C * s[4] + S * s[5]), s[0]))
    summary = {
        "segments": len(lines),
        "sides": 2 * len(lines),
        "km": round(sum(lengths) / 1000, 1),
        "samples": int(counts.sum()),
        "inventory": len(cams),
        "outsideMask": len(border),
        "panoramas": int(pano.sum()),
        "cameraKm": round(sum(lengths * near / counts) / 1000, 1),
        "panoKm": round(sum(lengths * pan / counts) / 1000, 1),
        "footprints": len(ids),
        "leads": flags,
        "gapWithStreetSightline": len(clear),
        "gapWithoutStreetSightline": len(needs) - len(clear),
        "largeSetbacks": int((gap > 40).sum()),
        "shallow": int((heights <= 2).sum()),
        "invalidRings": int((~sh.is_valid(polygons)).sum()),
    }
    print(json.dumps(summary, indent=2))
    for filename in ["streets", "ocean"]:
        with (OUT / (filename + ".csv")).open("w", newline="") as fp:
            writer = csv.writer(fp)
            writer.writerow(
                [
                    "cnn",
                    "street",
                    "neighborhood",
                    "layer",
                    "metres",
                    "samples",
                    "camera",
                    "pano",
                    "side",
                    "primary_footprints",
                    "game",
                ]
            )
            for (
                cnn,
                name,
                district,
                layer,
                x,
                z,
                length,
                n,
                anycam,
                anypano,
                members,
            ) in segments:
                if filename == "ocean" and name != "OCEAN AVE":
                    continue
                for direction in ["N/W", "S/E"]:
                    writer.writerow(
                        [
                            cnn,
                            name,
                            districts[district],
                            layer,
                            length,
                            n,
                            anycam,
                            anypano,
                            direction,
                            " ".join(m[0] for m in members if m[1] in direction),
                            f"http://127.0.0.1:5175/#walk-{x}_{z}",
                        ]
                    )
    payload = {"summary": summary, "districts": districts, "segments": segments}
    Path("public/audit/streets.json.gz").write_bytes(
        gzip.compress(
            json.dumps(payload, separators=(",", ":")).encode(),
            compresslevel=6,
            mtime=0,
        )
    )
    Path("docs/street-survey.json").write_text(json.dumps(summary, indent=2) + "\n")


if __name__ == "__main__":
    main()
