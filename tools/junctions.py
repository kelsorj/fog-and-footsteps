"""Separate shared routing nodes from the pavement of divided streets."""

import json
from collections import Counter, defaultdict
from itertools import combinations
from pathlib import Path

import numpy as np
import shapely as sh
from crossings import CrossingConflict, crossing_trims

OUTPUT = Path("src/junctions.json")
CROSSINGS = Path("src/junctionCrossings.json")


def fitted_routes(roads, measured, additional):
    """Match the intermediate routing lines used by StreetDetail."""
    fits = {}
    for name, _, a, b in measured:
        for width, path, span, mid in (a, b):
            fits[name, width, tuple(map(tuple, path))] = span, [path[0], *mid, path[-1]]
    for name, width, path, span, fitted, _ in additional:
        fits[name, width, tuple(map(tuple, path))] = span, fitted or path
    for name, paths in sorted(roads.items()):
        for path, width in sorted(paths.items()):
            span, line = fits.get((name, width, path), (width, path))
            yield name, span, tuple(map(tuple, line))


def approach(line):
    # Ignore the diagonal link to the graph node. Project that node onto
    # the adjoining lane tangent and keep the rest of the block untouched.
    point, bend, next_point = np.array(line[:3], dtype=float)
    axis = next_point - bend
    length = np.linalg.norm(axis)
    if length < 4:
        return
    axis /= length
    normal = np.array([-axis[1], axis[0]])
    distance = (bend - point) @ axis
    offset = (bend - point) @ normal
    if 2.5 <= distance <= 32 and 1.25 <= abs(offset) <= 15:
        return axis, distance, offset, np.round(point + normal * offset, 2)


def clear_corner(buildings, path, width, tip):
    # Reject new conflicts even at the inside of a skewed corner. Compare
    # individual footprints, since an existing overhang can mask a second hit.
    old = sh.LineString(path[:2])
    new = sh.LineString([tip, path[1]])
    for i in buildings.query(new, predicate="dwithin", distance=width / 2 + 1):
        wall = buildings.geometries[i]
        if new.distance(wall) + 0.01 < old.distance(wall):
            return False
    return True


def reserve_walks(measured, buildings):
    # A projecting facade may fit beside the old diagonal but foul the
    # straight approach. On surveyed islands we know which edge to hold
    # fixed. Move only the outer curb, uniformly over the entire block.
    for _, kind, *pair in measured:
        if kind != "island":
            continue
        for run in pair:
            width, path, span, mid = run
            line = [path[0], *mid, path[-1]]
            tips = [approach(line), approach(line[::-1])]
            if not all(tips):
                continue
            if all(
                clear_corner(buildings, p, span, t[-1])
                for p, t in zip((line, line[::-1]), tips)
            ):
                continue
            projected = sh.LineString([t[-1] for t in tips])
            gap = (
                projected.distance(buildings.geometries[buildings.nearest(projected)])
                - span / 2
            )
            reduction = min(2, 1.55 - gap, span - 6.6)
            if reduction <= 0:
                continue
            axis, _, offset, _ = tips[0]
            normal = np.array([-axis[1], axis[0]]) * np.sign(offset)
            shifted = np.round(mid - normal * (reduction / 2), 2)
            movement = np.linalg.norm(shifted - path[1:3], axis=1).max()
            # Preserve the containment check for the fitted route, including
            # centimetre rounding on the two intermediate points.
            run[2] = min(
                round(span - reduction, 2),
                float(np.floor(100 * (width - 2 * movement)) / 100),
            )
            run[3] = shifted.tolist()


def opening(curbs, marks, origin, axis, left, right, distance):
    # Fill just the median gap. The two outer edges continue on their own
    # tangents. A round-ended asphalt stroke stops at the surveyed island
    # nose, or at the old split when the island is missing from the survey.
    gap = right - left
    if gap <= 0:
        return
    normal = np.array([-axis[1], axis[0]])
    start = origin + normal * ((left + right) / 2)
    ray = sh.LineString([start, start + axis * (distance + 6)])
    noses = []
    for i in curbs.index.query(ray):
        if curbs.layers[i] != "ISLANDS":
            continue
        for hit in sh.get_coordinates(ray.intersection(curbs.shapes[i])):
            d = (hit - start) @ axis
            if d >= 4 and abs(d - distance) < 6:
                noses.append(d)
    extent = min(noses, default=distance)
    # Do not run the raised median through a continuous marked crossing.
    # Separate markings either side of a pedestrian refuge won't span the ray.
    for i in marks.query(ray, predicate="crosses"):
        crossing = marks.geometries[i]
        hit = ray.intersection(crossing)
        if (
            hit.distance(sh.Point(crossing.coords[0])) > gap / 2
            and hit.distance(sh.Point(crossing.coords[1])) > gap / 2
        ):
            extent = max(extent, ray.project(hit) + 2)
    radius = max(2, gap / 2 + 1)
    end = start + axis * max(0.1, extent - radius)
    # A transverse cap prevents a semicircular notch in wide medians.
    # For a narrow median a single stroke covers the opening. Blending
    # another curb return there can push the mesh beyond the asphalt.
    edge = normal * gap / 2
    points = [start, end] if gap <= 2.5 else [start, end + edge, end - edge, start]
    return [round(2 * radius, 2), np.round(points, 2).tolist()]


# 2023 lidar and post-construction panoramas, Broadway to Green.
# The two red lanes merge around the planted tip. The boarding platforms
# north of Vallejo are on opposite sides of the paired lanes.
BUSWAY = {
    ((-1173.87, -601.97), (-1173.59, -709.1)): ({10.65, 7.32}, [
        [5.6, [[-1175.0, -602], [-1175.0, -635], [-1175.2, -657], [-1175.0, -673], [-1175.0, -709.1]]],
        [4.2, [[-1168, -602], [-1168.1, -630], [-1169.1, -657], [-1170.5, -685], [-1170.8, -709.1]]],
        [5, [[-1171.9, -657], [-1172, -709.1]]],
        [8.6, [[-1172, -602], [-1172, -612]]],
        [8.6, [[-1171, -704], [-1171, -709.1]]],
    ]),
    ((-1173.59, -709.1), (-1174.1, -813.17)): ({8.43, 7.25}, [
        [7.4, [[-1173.3, -709.1], [-1173.3, -763], [-1173.75, -813.17]]],
        [6.0, [[-1177, -709.1], [-1177, -718]]],
        [6.0, [[-1169.6, -709.1], [-1169.6, -718]]],
        [5.2, [[-1167.0, -787], [-1167.5, -813.17]]],
        [6.0, [[-1177, -807], [-1177, -813.17]]],
    ]),
}


def junctions(routes, curbs, buildings, marks):
    ends = defaultdict(list)
    for road in routes:
        name, width, path = road
        if name.startswith(("Hwy ", "I-")) or name.endswith((" Ramp", " On", " Off")):
            continue
        for side in (1, -1):
            line = path[::side]
            ends[line[0]].append((road, side))
    changes = {}
    for node, arms in sorted(ends.items()):
        if len(arms) < 3:
            continue
        candidates = []
        for road, side in arms:
            name, width, path = road
            if width < 4 or len(path) < 3:
                continue
            arm = approach(path[::side])
            if arm:
                candidates.append((road, side, *arm))
        for a, b in combinations(candidates, 2):
            (name, wa, pa), sa, da, la, oa, ta = a
            (other, wb, pb), sb, db, lb, ob, tb = b
            # A paired fan has opposite offsets, two parallel runs and
            # a shared origin. Reject forks, switchbacks and ambiguous arms.
            if name != other or oa * ob >= 0 or da @ db < 0.995:
                continue
            if abs(la - lb) > 10 or abs(oa + ob) > max(4, 0.44 * abs(oa - ob)):
                continue
            if any(
                c is not a and c is not b and c[0][0] == name and c[2] @ da > 0.95
                for c in candidates
            ):
                continue
            if not clear_corner(buildings, pa[::sa], wa, ta) or not clear_corner(
                buildings, pb[::sb], wb, tb
            ):
                continue
            axis = (da + db) / np.linalg.norm(da + db)
            left, right = (
                (oa + wa / 2, ob - wb / 2) if oa < ob else (ob + wb / 2, oa - wa / 2)
            )
            # At Vallejo the gap between car routes contains a dedicated
            # busway and two boarding islands. Retain the shared graph
            # nodes, but only pave the BRT strokes between these curbs.
            section = (pa[0], pa[-1])
            if name == "Van Ness" and section in BUSWAY and {wa, wb} == BUSWAY[section][0]:
                for road, side, _, _, _, tip in (a, b):
                    change = changes.setdefault(road, [None, None, []])
                    change[0 if side == 1 else 1] = tip.tolist()
                    if side == 1 and road[2][1][0] < node[0]:
                        change[2] = BUSWAY[section][1]
                continue
            if right - left > min(9, 2 * min(wa, wb) - 4):
                continue
            fill = opening(curbs, marks, node, axis, left, right, (la + lb) / 2)
            if fill and len(
                buildings.query(
                    sh.LineString(fill[1]), predicate="dwithin", distance=fill[0] / 2
                )
            ):
                continue
            for road, side, _, _, _, tip in (a, b):
                change = changes.setdefault(road, [None, None, []])
                change[0 if side == 1 else 1] = tip.tolist()
            if fill:
                changes[a[0]][2].append(fill)
    return [[*road, *change] for road, change in sorted(changes.items())]


def surfaces(rows):
    for name, width, line, start, end, openings in rows:
        path = tuple(map(tuple, line))
        yield (
            (name, width, path),
            (tuple(start or path[0]), *path[1:-1], tuple(end or path[-1])),
            openings,
        )


def fit_crossings(detail, routes, rows, nodes):
    # Reclip the existing crossing axes to the same asphalt as the game.
    # Limit the search to a few metres around each end. Never bridge two
    # separate pieces of pavement or invent a new crossing.
    changes = {r: r[2] for r in routes}
    for key, line, openings in surfaces(rows):
        changes[key] = line
        for w, p in openings:
            changes[("", w, tuple(map(tuple, p)))] = p
    bands = [sh.LineString(p).buffer(w / 2 - 0.32) for (_, w, _), p in changes.items()]
    bands.extend(
        sh.LineString(p).buffer(w / 2 - 0.32) for _, w, p, *_ in detail["roads"]
    )
    asphalt = sh.STRtree(bands)
    centers = sh.STRtree(sh.points(list(nodes)))
    adjusted = list(detail["marks"])
    ends = Counter(tuple(m[k : k + 2]) for m in adjusted for k in (0, 2))
    for i, (x, z, u, v, kind) in enumerate(detail["marks"]):
        # Preserve the separate legs of crossings that meet at a refuge.
        if ends[x, z] > 1 or ends[u, v] > 1:
            continue
        a, b = np.array([x, z]), np.array([u, v])
        mid = sh.Point((a + b) / 2)
        node = centers.geometries[centers.nearest(mid)]
        if mid.distance(node) > 22:
            continue
        length = np.linalg.norm(b - a)
        axis = (b - a) / length
        normal = np.array([-axis[1], axis[0]])
        if normal @ (a - node.coords[0]) < 0:
            normal *= -1
        # If the widened intersection swallowed both landings, move the
        # band out along the approach just until both curbs are reachable.
        area = sh.LineString([a, b]).buffer(6)
        pavement = sh.union_all([bands[k] for k in sorted(asphalt.query(area))])
        for shift in range(5):
            ray = sh.LineString(
                [a - axis * 5 + shift * normal, b + axis * 5 + shift * normal]
            )
            hit = ray.intersection(pavement)
            if (
                hit.geom_type != "LineString"
                or hit.is_empty
                or not max(2.5, 0.55 * length) <= hit.length <= 2 * length
            ):
                continue
            p, q = sh.get_coordinates(hit)[[0, -1]]
            if max(np.linalg.norm(p - a), np.linalg.norm(q - b)) > 4.9:
                continue
            if shift or max(np.linalg.norm(p - a), np.linalg.norm(q - b)) > 0.35:
                adjusted[i] = [*np.round([*p, *q], 2).tolist(), kind]
            break
    trims = compatible_trims(detail["marks"], adjusted)
    # Also save any new shared-ramp paint insets on adjacent, unchanged marks.
    return [
        [original, adjusted[i], trims.get(i)]
        for i, original in enumerate(detail["marks"])
        if original != adjusted[i] or detail["trims"].get(str(i)) != trims.get(i)
    ]


def compatible_trims(originals, adjusted):
    # A longer crossing can run through a neighbouring stripe band at a
    # shared ramp. Retain the mapped paths for just the conflicting group.
    # Each retry restores at least one path, or fails on invalid source data.
    while True:
        try:
            return crossing_trims(adjusted)
        except CrossingConflict as conflict:
            restore = [i for i in conflict.indices if adjusted[i] != originals[i]]
            if not restore:
                raise
            for i in restore:
                adjusted[i] = originals[i]


def write(path, rows):
    path.write_text(
        "[\n" + ",\n".join(json.dumps(r, separators=(",", ":")) for r in rows) + "\n]\n"
    )


def bake(roads, measured, additional, curbs, buildings, blocks, special):
    detail = json.loads(Path("public/world/street-detail.json").read_bytes())
    marks = sh.STRtree(
        [sh.LineString([(x, z), (u, v)]) for x, z, u, v, _ in detail["marks"]]
    )
    widths = [[*row, None, 0] for row in blocks]
    routes = list(fitted_routes(roads, measured, additional + widths))
    rows = junctions(routes, curbs, buildings, marks)
    nodes = {
        path[i]
        for _, _, path, start, end, _ in rows
        for i, point in [(0, start), (-1, end)]
        if point
    }
    print(
        len(rows),
        "carriageways at",
        len(nodes),
        "junctions on",
        len({r[0] for r in rows}),
        "streets",
    )
    nodes.update(path[i] for _, _, path, _ in blocks for i in (0, -1))
    routes.extend(fitted_routes(special, [], []))
    crossings = fit_crossings(detail, routes, rows, nodes)
    print(len(crossings), "crossing adjustments")
    write(OUTPUT, rows)
    write(CROSSINGS, crossings)
