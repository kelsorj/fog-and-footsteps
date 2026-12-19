"""Find unobstructed retail walls using the existing DataSF survey snapshots."""

import json
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np
import shapely as sh

from parcel_survey import CACHE, pages
from story_survey import YEAR, inputs
from street_survey import DATA, WORLD, assign, footprints, geometry, read


def shop_edges(ring, street, obstacles):
    """Check the width of each sidewalk approach, including return walls."""
    coords = np.asarray(ring.exterior.coords)
    edges = []
    for i, (a, b) in enumerate(zip(coords, coords[1:])):
        delta = b - a
        width = np.linalg.norm(delta)
        if not 2.1 <= width <= 55:
            continue
        axis = delta / width
        normal = np.array([-axis[1], axis[0]])
        mid = (a + b) / 2
        target = street.interpolate(street.project(sh.Point(mid)))
        ray = np.asarray(target.coords[0]) - mid
        distance = np.linalg.norm(ray)
        if not 5 <= distance <= 27 or normal @ ray < 0.86 * distance:
            continue
        # Check almost the entire width. Stop the strip at the centerline.
        # Include the owner so a more forward wing will block a rear wall.
        ends = np.array([a + 0.25 * axis, b - 0.25 * axis])
        start = ends + 0.06 * normal
        path = sh.Polygon(np.concatenate([start, (ends + ray)[::-1]]))
        if len(obstacles.query(path, predicate="intersects")):
            continue
        edges.append((i, width, distance))
    if not edges:
        return 0
    nearest = min(d for _, _, d in edges)
    visible = [(i, w) for i, w, d in edges if d <= nearest + 2.5]
    if sum(w for _, w in visible) < 3.5:
        return 0
    return sum(1 << i for i, _ in visible)


def single_floor(kind, floors, height, ratio):
    # Do not infer a tall single sales floor from height alone. In particular,
    # residential units above shops need their upper window rows.
    return kind == "Retail" and floors == 1 and 3 <= height <= 6.2 and 0.45 <= ratio <= 1.25


def main():
    ids, buildings, heights = footprints()
    uses = read(CACHE / "index.json")
    snapshot = read(Path("docs/parcel-survey.json"))
    if set(uses) - set(ids) or len(ids) != snapshot["footprints"]:
        raise ValueError("Refresh parcel matches first")
    lots, rolls = inputs()
    parcel = {r["ludb_id"]: r["mapblklot"] for r in lots}
    unique = Counter(parcel.values())
    stories = {r["parcel_number"]: float(r["number_of_stories"]) for r in rolls}
    if len(stories) != len(rolls) or len(parcel) != len(lots):
        raise ValueError("Ambiguous parcel or story record")
    retail = {}
    for page in pages():
        for r in page:
            if r["data_as_of"][:10] != snapshot["date"]:
                raise ValueError("Inconsistent parcel dates")
            if r["ludb_id"] in parcel and float(r.get("retail") or 0) > 0:
                retail[r["ludb_id"]] = float(r["retail"]) * 0.3048 ** 2
    valid = sh.is_valid(buildings) & ~sh.is_ccw(sh.get_exterior_ring(buildings))
    areas = sh.area(buildings)
    vertices = sh.get_num_coordinates(buildings) - 1
    groups = defaultdict(list)
    for i, key in enumerate(ids):
        if key in uses and uses[key][3] in retail:
            groups[uses[key][3]].append(i)

    candidates = {}
    for lot, group in groups.items():
        kind = uses[ids[group[0]]][0]
        if kind not in ("Retail", "Mixed retail"):
            continue
        # Only treat a shared parcel as a strip if all the roofs belong to
        # contiguous low retail units. Keep detached sheds and homes out.
        shared = len(group) > 1
        if shared and (kind != "Retail" or len(group) > 6 or
                       any(areas[k] < 45 or heights[k] > 6.2 or not valid[k] for k in group) or
                       sh.get_num_geometries(sh.union_all(sh.buffer(buildings[group], 0.2))) != 1):
            continue
        block = parcel[lot]
        floors = stories.get(block) if unique[block] == 1 else None
        ratio = retail[lot] / sum(areas[k] for k in group) if min(areas[group]) > 0 else 0
        if shared and not single_floor(kind, floors, max(heights[group]), ratio):
            continue
        # A small retail allocation alone is insufficient to reface an
        # apartment block or a large mixed-use complex.
        if not 0.32 <= ratio <= 3.5:
            continue
        for k in group:
            key = ids[k]
            if (not key.isdigit() or not valid[k] or uses[key][1] < 75 or
                    not 45 <= areas[k] <= 1800 or vertices[k] > 24 or not 3 <= heights[k] <= 25):
                continue
            candidates[k] = (kind, single_floor(kind, floors, heights[k], ratio), shared)

    selected = np.array(list(candidates), dtype=int)
    lines = np.asarray([geometry(r["line"]) for r in read(DATA / "roads.json")])
    roads, _, _, _ = assign(lines, buildings[selected])
    invalid = ~sh.is_valid(buildings)
    buildings[invalid] = sh.buffer(buildings[invalid], 0)
    obstacles = sh.STRtree(buildings)
    stats = Counter()
    pairs = []
    for i, road in zip(selected, roads):
        edges = shop_edges(buildings[i], lines[road], obstacles)
        if not edges:
            continue
        kind, one, shared = candidates[i]
        # Low 24 bits select the facing walls. Five bits guard the ring size.
        code = edges | int(vertices[i]) << 24 | int(one) << 29
        pairs.append((int(ids[i]), code))
        stats["walls"] += edges.bit_count()
        stats["singleFloor"] += int(one)
        stats["shared"] += int(shared)
        stats["mixedRetail" if kind == "Mixed retail" else "retail"] += 1
    if not pairs or len(dict(pairs)) != len(pairs):
        raise ValueError("Missing or duplicate retail frontages")
    np.array(sorted(pairs), dtype="<u4").tofile(WORLD / "shopfronts.bin")
    summary = dict(parcelDate=snapshot["date"], rollYear=YEAR, footprints=len(ids),
                   candidates=len(candidates), buildings=len(pairs), **stats)
    Path("docs/shop-survey.json").write_text(json.dumps(summary, indent=2) + "\n")
    print(summary)


if __name__ == "__main__":
    main()
