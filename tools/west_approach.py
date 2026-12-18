"""Build the Bay Bridge west approach and the connecting SF freeway network.

Heights in local metres are design estimates. The fixed bridge profiles meet
the terrain and interchange profiles from freeway_grade at 6th Street.
"""

import numpy as np
import shapely as sh
from freeway_grade import MAIN, profiles
from freeway_grade import WAY_IDS as EXTENSION

# Each row gives the starting level followed by (OSM way, end level).
# None ties a street end to the relief grid. The upper deck carries traffic
# into SF. The lower deck carries it to Oakland. They fan out around 3rd.
ROUTES = {
    "I-80 Westbound": (
        45,
        (1343738800, 44),
        (120813417, 44),
        (202485364, 34),
        (1343730967, 33),
        (617730080, 25),
        (510583844, 14),
    ),
    "I-80 Eastbound": (
        9.95,
        (394443190, 14),
        (859701761, 15),
        (394443187, 22),
        (394443189, 25),
        (513706009, 27.5),
        (31129771, 30),
        (839972870, 33),
        (123741452, 35.5),
        (661905443, 35.7),
        (739661211, 35.9),
        (50690291, 36),
    ),
    "Harrison St exit": (
        44,
        (31129372, 29.5),
        (60319196, 24.0),
        (394443197, 22.5),
        (513707464, None),
    ),
    "Fremont St exit": (
        44,
        (619027325, 41),
        (110361656, 30),
        (417400771, 27.4),
        (111319423, 20),
        (27397919, 16.3),
        (712552382, 9.4),
    ),
    "Fremont St fork": (9.4, (667824727, None)),
    "Folsom St fork": (9.4, (397108538, None)),
    "1st St entrance": (None, (1021031302, 30), (468201421, 35.5)),
    "Essex St entrance": (None, (1122562271, 25.9), (1122562272, 29), (27772070, 35.5)),
    "Sterling St entrance": (
        None,
        (397094812, 20.7),
        (175354957, 24.3),
        (423425773, 27),
        (397094805, 31),
        (397094807, 34.6),
        (839972871, 35.1),
        (661905445, 35.6),
        (179235237, 35.9),
    ),
    "5th St exit": (
        25,
        (8915062, 9),
        (417400772, 7.7),
        (839813778, 7),
        (28824888, 5),
        (394443192, None),
    ),
    "5th St entrance": (
        None,
        (394443195, 5.4),
        (26779600, 8.5),
        (839813777, 9.5),
        (1118881224, 10.5),
        (394443196, 12.1),
        (28825281, 25),
    ),
    "4th St exit": (
        14,
        (8915415, 13.9),
        (754401925, 10),
        (754401924, 9.5),
        (31560837, 8),
        (754401923, None),
    ),
    "4th St entrance": (None, (8915151, 10), (31609103, 14.7), (876616474, 14)),
    # Dedicated Transbay ramps lead to the raised bus level at the terminal.
    "Transbay from I-80": (41, (616216464, 32.5), (616220994, 29.8)),
    "Transbay bus ramp": (
        19,
        (616216461, 21),
        (736646995, 27),
        (616220997, 29.8),
        (616218750, 29.8),
        (616216460, 29.8),
        (616220993, 29.8),
        (616216457, 30),
        (616217227, 31),
        (859408224, 33),
    ),
    "Transbay to terminal": (
        19,
        (616216465, 18),
        (617826953, 18),
        (681687033, 18),
        (681687006, 18),
        (681687004, 18),
        (681687003, 18),
        (681687002, 18),
        (681687001, 18),
    ),
    "Transbay from terminal": (
        18,
        (681687014, 18),
        (681687013, 18),
        (681687011, 18),
        (681687010, 18),
        (681687009, 18),
        (681687007, 18),
        (617826952, 18),
        (377918797, 19),
    ),
    "Transbay turnaround": (22.13, (616216455, 19)),
    "Transbay to Harrison": (29.8, (616216459, 24.65), (616220996, None)),
    "Transbay to 3rd": (
        30,
        (616216462, 29),
        (616218749, 25.5),
        (617825978, 19),
        (617731167, None),
    ),
    "Transbay return": (29, (616216456, 29), (616216463, 30), (616220995, 29.8)),
}
WAY_IDS = EXTENSION | {i for _, *ways in ROUTES.values() for i, _ in ways}


def match_merge(child, parent, transition=120):
    """Meet a wider road at grade for the full width of a fork.

    The two OSM lines meet at a node, but the road surfaces begin to overlap
    some distance before it. Follow the parent grade across the overlap and
    ease into the ramp profile after the parapets separate.
    """
    ramp, path, run = child
    main, line, stations = parent
    forward = line.distance(sh.Point(path.coords[0])) < 0.04
    rows = ramp if forward else ramp[::-1]
    distance = run if forward else run[-1] - run[::-1]
    points = sh.points(rows[:, :2])
    along = sh.line_locate_point(line, points)
    gap = (
        sh.distance(line, points) - np.interp(along, stations, main[:, 3]) - rows[:, 3]
    )
    limit = np.flatnonzero(gap > 0.2)
    if not len(limit):
        return
    i = limit[0]
    rows[: i + 1, 2] = np.interp(along[: i + 1], stations, main[:, 2])
    # Rejoin the unmodified slope outside the shared pavement. Blending
    # against the continuing mainline grade here would steepen the ramp.
    j = min(len(rows) - 1, np.searchsorted(distance, distance[i] + transition))
    rows[i:j, 2] = np.interp(distance[i:j], distance[[i, j]], rows[[i, j], 2])


def clear_span(k, ends, height, lines, strips):
    # A longer crossbeam must also clear adjacent ramps, including
    # the stretch on the far side of a merge.
    beam = sh.LineString(ends)
    for j, other_line in enumerate(lines):
        if j == k or not sh.dwithin(beam, other_line, 15):
            continue
        _, other, along, _ = strips[j]
        foot = sh.Point(sh.shortest_line(other_line, beam).coords[0])
        d = other_line.project(foot)
        if beam.distance(foot) < np.interp(d, along, other[:, 3]) + 0.7:
            gap = height - np.interp(d, along, other[:, 2])
            if 0.4 < gap < 7.2:
                return False
    return True


def approach(ways, west, ground, obstacles, streets, surface):
    """Build cross sections and precompute rail openings and pier locations."""
    assert WAY_IDS <= ways.keys(), WAY_IDS - ways.keys()
    anchor = west[0]
    lines, strips = [], []
    by_name = {}
    for name, (start, *parts) in ROUTES.items():
        main = name.startswith("I-80")
        path = []
        levels = []
        lanes = []
        for i, end in parts:
            raw, count, _ = ways[i]
            p = list(raw.simplify(0.18).coords)
            if i == 1343738800:
                p.insert(0, anchor)
            if i == 50690291:
                p[-1] = anchor
            assert not path or path[-1] == p[0], (name, i)
            # No bend is replaced by a shortcut. Subdivide straights for
            # grade interpolation, dash spacing and portal placement.
            line = sh.LineString(p).segmentize(5)
            a = start if start is not None else ground(*p[0]) + 0.12
            b = end if end is not None else ground(*p[-1]) + 0.12
            xy = np.asarray(line.coords)
            dist = np.cumsum(np.hypot(*np.diff(xy, axis=0).T))
            if not path:
                levels.append(a)
                path.append(p[0])
                lanes.append(count)
            controls = [(0, a), (line.length, b)]
            if i == 617731167:
                controls.insert(1, (line.length * 0.35, 16))
            levels.extend(np.interp(dist, *zip(*controls)))
            lanes.extend([count] * len(dist))
            path.extend(line.coords[1:])
            start = end

        line = sh.LineString(path)
        xy = np.array(path)
        run = np.r_[0, np.cumsum(np.hypot(*np.diff(xy, axis=0).T))]
        # Ease width changes over about twenty metres on either side.
        widths = np.array(lanes) * 1.78 + (1.48 if main else 1.04)
        if name == "I-80 Westbound":
            # Narrow the shoulder beside the 2nd Street frontage.
            widths -= np.clip(1 - abs(xy[:, 0] - 1140) / 55, 0, 1) * 1.15
        width = np.mean(
            [np.interp(run + i, run, widths) for i in range(-16, 17, 2)], axis=0
        )
        if main:
            d = run if name == "I-80 Westbound" else run[-1] - run
            width += (10.8 - width) * np.maximum(0, 1 - d / 50)
            # At 6th the OSM lines converge. Reduce the shoulders, retaining
            # the median and the grade on each side through the narrow part.
            width -= np.clip((290 - xy[:, 0]) / 55, 0, 1) * 0.95
        points = np.column_stack((xy, levels, width, lanes))
        by_name[name] = (points, line, run)
        lines.append(line)
        strips.append((name, points, run, main))

    # Keep the double deck profiles tied to the new sections at the two
    # shared nodes, without duplicating a station on either carriageway.
    for name, (points, line, run) in profiles(ways, streets, ground, surface).items():
        if name in by_name:
            k = next(j for j, r in enumerate(strips) if r[0] == name)
            old = by_name[name][0]
            a, b = (old, points) if name == "I-80 Westbound" else (points, old)
            assert np.allclose(a[-1, :3], b[0, :3]), (name, a[-1], b[0])
            points = np.vstack([a[:-1], b])
            line = sh.LineString(points[:, :2])
            run = np.r_[0, np.cumsum(np.hypot(*np.diff(points[:, :2], axis=0).T))]
            lines[k] = line
            strips[k] = (name, points, run, True)
        else:
            lines.append(line)
            strips.append((name, points, run, name in MAIN))
        by_name[name] = (points, line, run)

    for parent, children in [
        (
            "I-80 Westbound",
            ("Harrison St exit", "Fremont St exit", "5th St exit", "4th St entrance"),
        ),
        (
            "I-80 Eastbound",
            (
                "1st St entrance",
                "Essex St entrance",
                "Sterling St entrance",
                "5th St entrance",
                "4th St exit",
                "Transbay bus ramp",
            ),
        ),
        ("Fremont St exit", ("Transbay from I-80",)),
    ]:
        for child in children:
            match_merge(by_name[child], by_name[parent])

    # The I-80 merge blends into the bus ramp. Use its final profile
    # for the two branches and the crossing in the middle of the loop.
    bus, path, stations = by_name["Transbay bus ramp"]
    for name in ("Transbay from I-80", "Transbay to Harrison", "Transbay to 3rd"):
        match_merge(by_name[name], by_name["Transbay bus ramp"], 78)
    loop, _, run = by_name["Transbay return"]
    junction = ways[616217227][0].coords[-1]
    j = np.argmin(np.hypot(*(loop[:, :2] - junction).T))
    height = np.interp(path.project(sh.Point(junction)), stations, bus[:, 2])
    branch, road, dist = by_name["Transbay to 3rd"]
    start = np.interp(road.project(sh.Point(loop[0, :2])), dist, branch[:, 2])
    end = np.argmin(np.hypot(*(loop[:, :2] - ways[616216456][0].coords[-1]).T))
    loop[:end, 2] = np.interp(
        run[:end], [0, run[j], run[end]], [start, height, loop[end, 2]]
    )

    # Open only the touching edges of same-level forks. A crossing below a
    # ramp is never a break in its parapet. Columns also have to clear the
    # streets below, including places where the two carriageways overlap.
    fixed = sh.STRtree(obstacles)
    # Index individual segments. Projecting every footprint against a
    # twelve-kilometre carriageway at each of eleven offsets is quadratic.
    segments = []
    owners = []
    sections = []
    for k, (_, p, _, _) in enumerate(strips):
        segments.extend(sh.linestrings(np.stack([p[:-1, :2], p[1:, :2]], axis=1)))
        owners.extend([k] * (len(p) - 1))
        sections.extend(np.stack([p[:-1, 2:4], p[1:, 2:4]], axis=1))
    idx = sh.STRtree(segments)
    owners = np.asarray(owners)
    sections = np.asarray(sections)
    result = []
    for k, (name, points, run, main) in enumerate(strips):
        xy = points[:, :2]
        step = np.diff(xy, axis=0)
        step /= np.hypot(*step.T)[:, None]
        tangent = np.vstack([step[0], step[:-1] + step[1:], step[-1]])
        normal = np.column_stack((-tangent[:, 1], tangent[:, 0]))
        normal /= np.hypot(*normal.T)[:, None]
        # Force an exact transverse match to the suspension deck at Beale.
        if name in ("I-80 Westbound", "I-80 Eastbound"):
            dx, dz = np.subtract(west[1], anchor)
            outgoing = name == "I-80 Eastbound"
            normal[-1 if outgoing else 0] = (
                np.array([-dz, dx]) / np.hypot(dx, dz) * (1 if outgoing else -1)
            )
        edges = np.full(len(xy), 3, dtype=int)
        # A straddle bent may need to reach outside the lower deck on a
        # curve. Search for the closest clear footing on each side.
        centre = np.zeros(len(xy), dtype=bool)
        legs = np.zeros((len(xy), 2))
        for side, offset in [(0, 0)] + [
            (side, gap) for gap in (1.65, 4, 6.5, 9, 12) for side in (-1, 1)
        ]:
            probe = xy + normal * side * (points[:, 3:4] + offset)
            occupied = np.zeros(len(xy), dtype=bool)
            pts = sh.points(probe)
            edge = sh.points(xy + normal * side * points[:, 3:4])
            a, j = idx.query(pts, predicate="dwithin", distance=16)
            keep = owners[j] != k
            a, j = a[keep], j[keep]
            seg = idx.geometries[j]
            t = sh.line_locate_point(seg, pts[a], normalized=True)[:, None]
            level, w = (sections[j, 0] * (1 - t) + sections[j, 1] * t).T
            gap = sh.distance(seg, pts[a]) - w
            rise = points[a, 2] - level
            occupied[a[(gap < 1.4) & (rise > -4)]] = True
            if offset == 1.65:
                bit = 1 if side < 0 else 2
                gap = sh.distance(seg, edge[a]) - w
                edges[a[(gap < 0.25) & (abs(rise) < 2.25)]] &= ~bit
            occupied[fixed.query(pts, predicate="dwithin", distance=1.45)[0]] = True
            if not side:
                centre = ~occupied
            else:
                column = legs[:, 0 if side < 0 else 1]
                free = ~occupied & (column == 0)
                column[free] = side * (points[free, 3] + offset)

        # Span a lower roadway with an outside bent. Use a hammerhead
        # beneath a single deck where no ramp or street passes underneath.
        supports = []
        last = 0
        for i, (x, z, y, w, n) in enumerate(points):
            if run[i] - last < (41 if main else 29) or run[-1] - run[i] < 12:
                continue
            if y - ground(x, z) < 4:
                continue
            if centre[i]:
                supports.append([i, 0, 0])
            elif legs[i].all() and clear_span(
                k, xy[i] + legs[i, :, None] * normal[i], y, lines, strips
            ):
                supports.append([i, *np.round(legs[i], 2)])
            else:
                continue
            last = run[i]
        result.append(
            {
                "name": name,
                "points": np.round(np.column_stack([points, edges]), 2).tolist(),
                "supports": supports,
            }
        )
    return result
