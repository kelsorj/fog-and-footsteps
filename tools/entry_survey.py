"""Locate a clear street-facing bay for a small residential building.

The DataSF parcel inventory identifies the use, not the door location. Preserve
photographed and modeled walls. Leave ambiguous parcels on the normal fallback.
"""
import json
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np
import shapely as sh
from geo import local
from parcel_survey import CACHE, pages
from street_survey import DATA, WORLD, assign, footprints, geometry, read


def main_houses(lots, sizes, heights, units):
    """A small, low accessory footprint should not disqualify the house.

    Require one dominant building. Reject a second dwelling-sized wing or
    another structure nearly as tall as the primary one.
    """
    groups = defaultdict(list)
    for key, (use, _, _, lot) in lots.items():
        if use == "Residential" and lot in units:
            groups[lot].append(key)
    for lot, buildings in groups.items():
        if any(i not in sizes or not np.isfinite(sizes[i]) for i in buildings):
            continue
        primary = max(buildings, key=sizes.get)
        if lots[primary][1] < 72:
            continue
        others = [i for i in buildings if i != primary]
        if others:
            if sum(sizes[i] for i in others) > min(36, sizes[primary] * 0.3):
                continue
            if not all(heights[i] <= 4.5 and heights[i] < heights[primary] for i in others):
                continue
        yield primary, lot, bool(others)


def households(sizes, heights):
    lots = read(CACHE / "index.json")
    counts = Counter(row[3] for row in lots.values())
    units, geometry = {}, {}
    source_date = read(Path("docs/parcel-survey.json"))["date"]
    present = set()
    for page in pages():
        for r in page:
            if r["data_as_of"][:10] != source_date:
                raise ValueError("Mismatched parcel dates")
            present.add(r["ludb_id"])
            n = float(r.get("resunits") or 0)
            if r["geography_type"] == "parcel" and n in (1, 2, 3, 4) and r.get("the_geom"):
                units[r["ludb_id"]] = int(n)
                geometry[r["ludb_id"]] = r["the_geom"]
    if not counts.keys() <= present:
        raise ValueError("Rebuild the land use survey for the current parcel snapshot")
    # Keep the original high-overlap single-unit results stable. For the
    # wider search, test each entry against its actual parcel boundary.
    original = {key for key, (use, pct, _, lot) in lots.items()
                if use == "Residential" and pct >= 86 and counts[lot] == 1 and units.get(lot) == 1}
    extra, kinds = {}, {}
    for key, lot, accessory in main_houses(lots, sizes, heights, units):
        if key not in original:
            extra[key] = geometry[lot]
            if not key.isdigit():
                continue
            kinds[int(key)] = "accessoryLot" if accessory else "single" if units[lot] == 1 else "shared"
    return original, extra, kinds


def approaches(polys, street, obstacles, parcels=None, garage_edges=None, *, avoid=None):
    """Return at most one edge and bay index per ring in this batch.

    Use the same bay spacing as world.ts. Test each approach all the way to
    the centerline, including buildings in adjoining tiles and the other
    wings of this building. Ignore corners seen at an oblique angle.
    """
    coords, who = sh.get_coordinates(sh.get_exterior_ring(polys), return_index=True)
    row = np.flatnonzero(who[1:] == who[:-1])
    owner = who[row]
    edge = row - np.searchsorted(who, owner)
    delta = coords[row + 1] - coords[row]
    length = np.linalg.norm(delta, axis=1)
    columns = np.clip(np.floor(length / 2.85 + 0.5).astype(int), 1, 24)
    valid = (length >= 3.4) & (edge < 255)
    # Reject side walls before expanding long frontages into individual bays.
    norm = delta[:, ::-1] * [-1, 1] / np.maximum(length[:, None], 0.01)
    mid = coords[row] + delta * 0.5
    road = street[owner]
    target = sh.line_interpolate_point(road, sh.line_locate_point(road, sh.points(mid)))
    ray = sh.get_coordinates(target) - mid
    dist = np.linalg.norm(ray, axis=1)
    distance_to_wall = dist
    use = valid & (np.sum(ray * norm, axis=1) > 0.88 * dist) & (dist < 30)
    walls = np.flatnonzero(use)
    if not len(walls):
        return
    w = np.repeat(walls, columns[walls])
    slot = np.arange(len(w)) - np.searchsorted(w, w)
    door = coords[row[w]] + delta[w] * ((slot + 0.5) / columns[w])[:, None]
    road = road[w]
    along = sh.line_locate_point(road, sh.points(door))
    ray = sh.get_coordinates(sh.line_interpolate_point(road, along)) - door
    dist = np.linalg.norm(ray, axis=1)
    facing = np.sum(ray * norm[w], axis=1) / np.maximum(dist, 0.01)
    clear = (facing >= 0.94) & (dist >= 4) & (dist <= 30)
    # Flat-ended, 1.6 m wide, starting just outside the wall. Begin parallel
    # to the wall even when the street isn't square to the house.
    side = norm[w, ::-1] * [-0.8, 0.8]
    start = door + norm[w] * 0.06
    end = door + ray
    paths = sh.polygons(np.stack([start - side, start + side, end + side, end - side], axis=1))
    if parcels is not None:
        # Check the entire opening one metre inside the facade, so
        # projecting bays and survey offsets cannot assign a neighbor's
        # entrance. A missing parcel marks a legacy one-to-one match.
        check = np.flatnonzero(clear & ~sh.is_missing(parcels[owner[w]]))
        inside = door[check] - norm[w[check]]
        span = sh.linestrings(np.stack((inside - side[check], inside + side[check]), axis=1))
        clear[check] &= sh.contains(parcels[owner[w[check]]], span)
    if garage_edges is not None:
        # A different primary wall would suppress a measured driveway.
        required = garage_edges[owner[w]]
        clear &= (required < 0) | (required == edge[w])
    if avoid is not None:
        # A compact driveway can occupy an entire projection. Keep the
        # pedestrian door on a different wall facing the same street.
        clear &= avoid[owner[w]] != edge[w]
    eligible = np.flatnonzero(clear)
    hit, _ = obstacles.query(paths[eligible], predicate="intersects")
    clear[eligible[hit]] = False
    # Prefer the broad, near wall. Keep the original first bay if clear.
    score = distance_to_wall[w] - 0.24 * np.minimum(12, length[w])
    choices = np.flatnonzero(clear)
    rank = np.lexsort((slot[choices], edge[w[choices]], score[choices], owner[w[choices]]))
    seen = set()
    for i in choices[rank]:
        k = w[i]
        idx = owner[k]
        if idx not in seen:
            seen.add(idx)
            yield idx, edge[k], slot[i], columns[k]


def main():
    ids, rings, heights = footprints()
    valid = sh.is_valid(rings)
    area = sh.area(rings)
    original, extra, kinds = households(dict(zip(ids, area)), dict(zip(ids, heights)))
    homes = original | extra.keys()
    drives, separate = {}, {}
    for key, code in np.fromfile(WORLD / "driveways.bin", dtype="<u4").reshape(-1, 2):
        target = drives if int(code) >> 30 else separate
        target[int(key)] = int(code & 63) - 1
    # Only the streamed renderer uses this layout. Core, reshaped, omitted
    # and handcrafted sites use their own architecture.
    core = read(Path("public/city/district.json"))
    excluded = {b["id"] for t in core["tiles"]
                for b in read(Path("public/city") / (t["id"] + ".json"))["buildings"]}
    excluded.update(read(Path("src/surveyLevels.json")))
    for file, name in [("open-spaces", "yardRoofs"), ("open-spaces", "low"),
                       ("railways", "clearance"), ("street-detail", "groundPlans")]:
        excluded.update(read(WORLD / (file + ".json")).get(name, {}))
    sites = np.flatnonzero(valid & (sh.get_num_coordinates(rings) <= 256)
                           & ~sh.is_ccw(sh.get_exterior_ring(rings))
                           & (area >= 45) & (area <= 400) & (heights >= 3) & (heights <= 14)
                           & np.array([i.isdigit() and i in homes and i not in excluded for i in ids]))
    lines = np.asarray([geometry(r["line"]) for r in read(DATA / "roads.json")])
    roads, gap, _, _ = assign(lines, rings[sites])
    eligible = (gap >= 4) & (gap <= 28)
    sites, roads = sites[eligible], roads[eligible]
    rings[~valid] = sh.buffer(rings[~valid], 0)
    obstacles = sh.STRtree(rings)
    pairs = []
    for j in range(0, len(sites), 4000):
        rows = sites[j:j + 4000]
        parcels = np.full(len(rows), None, dtype=object)
        new = [k for k, i in enumerate(rows) if ids[i] in extra]
        if new:
            geo = [json.dumps(extra[ids[rows[k]]]) for k in new]
            shapes = sh.transform(sh.from_geojson(geo), local, interleaved=False)
            shapes[~sh.is_valid(shapes)] = sh.Polygon()
            parcels[new] = shapes
        garage = np.array([drives.get(int(ids[i]), -1) if ids[i] in extra else -1 for i in rows])
        avoid = np.array([separate.get(int(ids[i]), -1) for i in rows])
        for idx, edge, bay, n in approaches(rings[rows], lines[roads[j:j + 4000]],
                                            obstacles, parcels, garage, avoid=avoid):
            code = int(edge + 1) | int(bay) << 8 | int(n) << 16 | (int(sh.get_num_coordinates(rings[rows[idx]])) - 1) << 24
            pairs.append((int(ids[rows[idx]]), code))
    if not pairs or len(pairs) != len(dict(pairs)):
        raise ValueError("Missing or duplicate frontages")
    np.array(sorted(pairs), dtype="<u4").tofile(WORLD / "residential-entries.bin")
    sources = Counter(kinds.get(key, "original") for key, _ in pairs)
    stats = {"footprints": len(ids), "singleUnitMatches": len(original), "additionalMatches": len(extra),
                 "bySource": dict(sorted(sources.items())), "candidates": len(sites),
                 "streetEntries": len(pairs), "alternateBay": sum(bool(code & 0xff00) for _, code in pairs)}
    Path("docs/entry-survey.json").write_text(json.dumps(stats, indent=2) + "\n")
    print(stats)


if __name__ == "__main__":
    main()
