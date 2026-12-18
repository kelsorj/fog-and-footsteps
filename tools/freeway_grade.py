"""Estimate pavement levels from the relief grid, OSM layers and shared nodes."""

import itertools
from collections import defaultdict

import numpy as np
import shapely as sh
from freeway_routes import FREEWAYS, OVERPASSES

NETWORK = FREEWAYS | OVERPASSES
WAY_IDS = {i for ids in NETWORK.values() for i in ids}
MAIN = {
    "I-80 Westbound",
    "I-80 Eastbound",
    "I-280 Southbound",
    "I-280 Northbound",
    "US 101 Southbound",
    "US 101 Northbound",
    "Central Freeway Southbound",
    "Central Freeway Northbound",
}


def aprons(path, streets):
    # Follow the actual banks, including curved and divided streets. Stop
    # at the first intersection where the same street no longer continues.
    for side in (0, -1):
        if side == 0:
            path.reverse()
        left = 125
        while left > 0:
            a, b = map(np.array, path[-2:])
            v = b - a
            v /= np.linalg.norm(v)
            best = 0.65
            add = None
            for edge in streets[tuple(b)]:
                d = np.subtract(edge[1], b)
                dot = v @ d / np.linalg.norm(d)
                if dot > best:
                    add = edge
                    best = dot
            if not add:
                break
            for p, q in itertools.pairwise(add):
                length = np.linalg.norm(np.subtract(q, p))
                if length >= left:
                    path.append(tuple(p + np.subtract(q, p) * left / length))
                    left = 0
                    break
                path.append(q)
                left -= length
        if side == 0:
            path.reverse()
    return path


def sections(name, ways, streets, ground):
    """Densify each way independently, retaining even interior merge nodes."""
    path = []
    counts = []
    layers = []
    for i in NETWORK[name]:
        route, n, layer = ways[i]
        raw = list(route.coords)
        if name in OVERPASSES and i in (NETWORK[name][0], NETWORK[name][-1]):
            raw = aprons(raw, streets[i])
        assert not path or path[-1] == raw[0], (name, i, path[-1], raw[0])
        p = list(sh.LineString(raw).segmentize(5).coords)
        if path:
            p = p[1:]
        path.extend(p)
        layers.extend([layer] * len(p))
        counts.extend([n] * len(p))
    # The two border crossings run past the limit of the terrain. Trim only
    # outward ends at the SF line, leaving inland water crossings intact.
    for i in (0, -1):
        outside = None
        while path[i][1] > 8300 and ground(*path[i]) < 0:
            outside = np.array(path.pop(i))
            counts.pop(i)
            layers.pop(i)
        if outside is not None:
            # Follow the final segment up to the actual edge of the
            # land mask, including the short stubs south of Alana Way.
            inside = np.array(path[i])
            for _ in range(12):
                mid = (inside + outside) / 2
                if ground(*mid) < 0:
                    outside = mid
                else:
                    inside = mid
            if np.linalg.norm(inside - path[i]) > 0.1:
                j = 0 if i == 0 else len(path)
                path.insert(j, tuple(inside))
                counts.insert(j, counts[i])
                layers.insert(j, layers[i])
    xy = np.array(path)
    run = np.r_[0, np.cumsum(np.hypot(*np.diff(xy, axis=0).T))]
    assert np.all(np.diff(run) > 0), name
    lanes = np.array(counts)
    width = lanes * 1.76 + (0.82 if name in MAIN else 0.91)
    width = np.mean([np.interp(run + i, run, width) for i in range(-16, 17, 2)], axis=0)
    levels = np.asarray([ground(*p) for p in path]) + 0.19
    layer = np.array(layers)
    # Maintain a viaduct above city streets on the long elevated sections.
    # At short crossings the grid already includes much of the embankment.
    if name in MAIN or name in ("6th St entrance", "6th St exit"):
        high = layer > 0
        transitions = np.flatnonzero(np.diff(np.r_[False, high, False]))
        for a, b in transitions.reshape(-1, 2):
            d = run[a:b]
            length = d[-1] - d[0]
            if length < 70:
                continue
            ramp = np.minimum(
                d - d[0] if a else length, d[-1] - d if b < len(run) else length
            )
            levels[a:b] += np.clip(ramp / 95, 0, 1) * 8.3
    if name in ("I-80 Westbound", "I-80 Eastbound"):
        edge = run if name == "I-80 Westbound" else run[-1] - run
        levels = levels * (np.minimum(edge / 75, 1)) + (
            14 if name == "I-80 Westbound" else 9.95
        ) * np.maximum(0, 1 - edge / 75)
    return np.column_stack((xy, levels, width, lanes)), sh.LineString(path), run, layer


def profiles(ways, streets, ground, surface):
    """Propagate clearance and maximum grade constraints along the graph.

    Layer numbers describe local order, not a fixed height above terrain.
    Where two routes share a node, lift both equally. At a crossing without
    a junction, lift only the upper road. Spread each rise back along both
    approaches until all profiles agree, including multi-level interchanges.
    """
    roads = {name: sections(name, ways, streets, ground) for name in NETWORK}
    nodes = defaultdict(list)
    for name, (points, line, run, layer) in roads.items():
        for i, p in enumerate(line.coords):
            nodes[p].append((name, i))
    # Preserve clearance above the mapped street network. City routing
    # tiles also contain paper streets crossing freeway cuts, so use the
    # actual OSM intersections with tagged elevated ways for this step.
    for name, ids in FREEWAYS.items():
        points, line, run, _ = roads[name]
        for k in ids:
            raw, _, layer = ways[k]
            if layer <= 0:
                continue
            for j in surface.query(raw, predicate="crosses"):
                for q in sh.get_parts(raw.intersection(surface.geometries[j])):
                    if q.geom_type != "Point" or q.distance(line) > 0.05:
                        continue
                    along = line.project(q)
                    sel = abs(run - along) < 7
                    points[sel, 2] = np.maximum(points[sel, 2], ground(q.x, q.y) + 7.9)
        # The two 280 viaducts straddle the low warehouses at 25th.
        # The Central Freeway also clears the structure at Potrero.
        if name in ("I-280 Northbound", "I-280 Southbound"):
            sel = (points[:, 1] > 4560) & (points[:, 1] < 4800)
            points[sel, 2] = np.maximum(points[sel, 2], 24.8)
        if name == "US 101 Southbound":
            sel = (points[:, 0] > -365) & (points[:, 0] < -300) & (points[:, 1] < 2600)
            points[sel, 2] = np.maximum(points[sel, 2], 18.4)
        if name == "25th St exit":
            sel = (points[:, 1] > 4380) & (points[:, 1] < 4420)
            points[sel, 2] = np.maximum(points[sel, 2], 20.1)
        if name == "Cesar Chavez exit from I-280 North":
            sel = (points[:, 1] > 5460) & (points[:, 1] < 5500)
            points[sel, 2] = np.maximum(points[sel, 2], 12.2)
    # At a gore the carriageways share pavement before their centrelines
    # meet. Keep both grades within a few centimetres of one another until
    # the two road widths clear. A bridge over another road shares no node.
    shared = []
    for name, (points, line, run, _) in roads.items():
        if name in OVERPASSES:
            continue
        for end in (0, -1):
            for other, _ in nodes[line.coords[end]]:
                if name == other or other in OVERPASSES:
                    continue
                parent, road, dist, _ = roads[other]
                probe = points[:: 1 if end == 0 else -1][:65]
                pts = sh.points(probe[:, :2])
                t = sh.line_locate_point(road, pts)
                gap = (
                    sh.distance(road, pts)
                    - np.interp(t, dist, parent[:, 3])
                    - probe[:, 3]
                )
                stop = np.flatnonzero(gap > 0)
                limit = stop[0] if len(stop) else len(probe)
                for p, d in zip(probe[1:limit], t[1:limit]):
                    j = np.argmin(abs(dist - d))
                    shared.append((p, parent[j], 0.04 + 0.086 * abs(dist[j] - d)))
    joints = [group for group in nodes.values() if len(group) > 1]
    spans = []
    for name, (points, line, run, layer) in roads.items():
        for other, (p, road, d, levels) in roads.items():
            if name >= other or not line.intersects(road):
                continue
            for q in sh.get_parts(line.intersection(road)):
                if q.geom_type != "Point" or len(nodes[(q.x, q.y)]) > 1:
                    continue
                s, t = line.project(q), road.project(q)
                i, j = np.argmin(abs(run - s)), np.argmin(abs(d - t))
                if min(s, t, run[-1] - s, d[-1] - t) < 0.02:
                    continue
                if layer[i] == levels[j]:
                    continue
                low, high = (
                    (points[i], p[j]) if layer[i] < levels[j] else (p[j], points[i])
                )
                spans.append((low, high))

    for iteration in range(35):
        change = 0
        for group in joints:
            rows = [roads[name][0][i] for name, i in group]
            top = max(p[2] for p in rows)
            for p in rows:
                change = max(change, top - p[2])
                p[2] = top
        for p, q, tolerance in shared:
            low, high = (p, q) if p[2] < q[2] else (q, p)
            change = max(change, high[2] - low[2] - tolerance)
            low[2] = max(low[2], high[2] - tolerance)
        for low, high in spans:
            gap = low[2] + 7.8 - high[2]
            if gap > 0:
                high[2] += gap
                change = max(change, gap)
        for name, (points, line, run, _) in roads.items():
            y = points[:, 2]
            slope = run * (
                0.064
                if name in MAIN
                else 0.16
                if name == "Mariposa St entrance"
                else 0.087
            )
            y[:] = np.maximum.accumulate(y + slope) - slope
            y[:] = np.maximum.accumulate((y - slope)[::-1])[::-1] + slope
        if iteration and change < 0.001:
            break
    else:
        raise ValueError("Conflicting freeway grades")
    # Match the relief exactly at street mouths on steep hills. Only
    # approach the ground outside the last merge or grade separation.
    for name, (points, line, run, _) in roads.items():
        if (
            name
            not in (
                "Mariposa St entrance",
                "Mariposa to Pennsylvania fork",
                "San Jose Ave to I-280 South",
                "San Jose Ave exit from I-280 North",
            )
            and name not in OVERPASSES
        ):
            continue
        for end in (0, -1):
            if len(nodes[line.coords[end]]) > 1:
                continue
            d = run if end == 0 else run[-1] - run
            length = min(50.0, run[-1] * 0.4)
            if name == "Baden St over I-280":
                length = 27.0
            mouth = points[end]
            extra = mouth[2] - ground(*mouth[:2]) - 0.19
            if extra < 0.05:
                continue
            sel = d < length
            floor = np.array([ground(x, z) + 0.19 for x, z in points[sel, :2]])
            points[sel, 2] = np.maximum(
                floor, points[sel, 2] - extra * (1 - d[sel] / length)
            )
    return {n: row[:3] for n, row in roads.items()}
