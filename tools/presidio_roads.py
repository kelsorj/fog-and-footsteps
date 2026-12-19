"""Golden Gate south approaches. Stationing runs with traffic.

The key for each leg is the way ID in the local OpenStreetMap extract.
Each tuple is (way, lanes, half width in metres, evenly spaced elevations).
Control heights follow 2023 USGS ground and class 17 bridge returns. The
tunnel floors interpolate between the portals, not the hillside returns.
"""

from math import ceil, hypot

import numpy as np
import shapely as sh

# Follow both forks, including the separate ramps between CA 1 and the Marina.
ROUTES = {
    "Presidio Viaduct Southbound": [
        (1560010119, 3, 6.5, [55, 55]),
        (28412293, 4, 8, [55, 55.1]),
        (792329687, 4, 8, [55.1, 56.4]),
        (155000227, 4, 8, [56.4, 57.1, 56.3]),
        (28412412, 4, 8, [56.3, 56]),
        (49922864, 3, 6.6, [56, 53.7, 49.3, 45.8]),
        (161493574, 3, 6.6, [45.8, 38.6]),
        (778988051, 3, 6.6, [38.6, 38.5]),
        (778988063, 4, 8.1, [38.5, 30.4]),
        (619568399, 4, 8.1, [30.4, 28.7]),
        (155000230, 4, 8.1, [28.7, 26.7]),
    ],
    "Presidio Viaduct Northbound": [
        (619568400, 3, 6.6, [23.8, 27.8]),
        (778988053, 3, 6.6, [27.8, 35.4]),
        (167952620, 3, 6.6, [35.4, 37.9]),
        (778988062, 3, 6.6, [37.9, 38.1]),
        (778988054, 3, 6.6, [38.1, 45.9]),
        (167952623, 3, 6.6, [45.9, 50.7]),
        (791435103, 3, 6.6, [50.7, 55.1]),
        (778988071, 3, 6.6, [55.1, 56.2, 56.5, 55.9]),
        (26765956, 4, 8, [55.9, 55.1]),
        (28412298, 4, 8, [55.1, 55]),
        (1338264427, 4, 8, [55, 55]),
        (397086247, 4, 8, [55, 55]),
        (90536393, 5, 9.3, [55, 55]),
    ],
    "CA 1 Southbound · 19th Avenue": [
        (161493573, 2, 4.4, [56, 54.7, 52.8, 50.8, 47.7, 43.7, 40.9, 40.7, 42.5]),
        (59766629, 2, 3.85, [42.5, 49.8]),
        (59766617, 2, 3.85, [49.8, 55.9]),
        (59766616, 2, 3.85, [55.9, 68.7]),
        (59766615, 2, 3.7, [68.7, 71.5, 73.5, 74.2]),
        (59766608, 2, 3.67, [74.2, 65.7]),
        (59766570, 2, 3.7, [65.7, 53.6]),
        (59766528, 2, 3.7, [53.6, 50.6]),
        (59766456, 2, 4.1, [50.6, 46.4, 43.8, 43.4, 43.5, 43.9]),
        (730868015, 3, 5.7, [43.9, 44.35]),
    ],
    "CA 1 Northbound · Golden Gate Bridge": [
        (59764940, 3, 5.7, [44.35, 43.7]),
        (730868014, 2, 4.1, [43.7, 43.3, 43.3, 43.75, 46.35, 50.8]),
        (28412306, 2, 3.7, [50.8, 53.7]),
        (33764603, 2, 3.7, [53.7, 65.7]),
        (23874453, 2, 3.67, [65.7, 74.2]),
        (59763339, 2, 3.7, [74.2, 73.5, 71.5, 68.7]),
        (59763602, 2, 3.85, [68.7, 55.9]),
        (59763350, 2, 3.85, [55.9, 49.8]),
        (59763232, 2, 3.85, [49.8, 42.5]),
        (791435106, 2, 4.3, [42.5, 39.7, 37.6, 36.2]),
        # This carriageway passes UNDER the three viaducts here.
        (59763351, 2, 4.3, [36.2, 36.6, 37.4, 38.7, 40.8, 43.6, 46.2]),
        (791435104, 2, 4.3, [46.2, 50.1, 53.4, 55.3, 56.1, 56, 55.9]),
    ],
    "Marina Boulevard exit": [
        (135116277, 1, 2.7, [49.8, 42.4]),
        (778988057, 1, 2.7, [42.4, 40.8]),
        (778988075, 1, 2.7, [40.8, 40.2, 38.8]),
        (778988073, 1, 2.7, [38.8, 38.7]),
        (778988066, 1, 2.7, [38.7, 30.4]),
    ],
    "US 101 to 19th Avenue": [
        (167952612, 1, 2.8, [35.4, 37.8]),
        (778988072, 1, 2.8, [37.8, 38.2]),
        (791435107, 1, 2.8, [38.2, 42.9]),
        (778988068, 1, 2.8, [42.9, 44.8]),
        (167952622, 1, 2.8, [44.8, 44.4, 43.9]),
        (155000226, 1, 2.8, [43.9, 43.7]),
        (648873171, 1, 2.8, [43.7, 43.6]),
        (648873170, 1, 2.8, [43.6, 43.8]),
        (251506307, 1, 2.8, [43.8, 42.5, 40, 40.6, 42.5]),
    ],
    # The uncovered roadway between Battery and Main Post still needs
    # its own grade. The old survey painted a lane on the embankment.
    "Hwy 101 Southbound": [
        (155000229, 4, 8.1, [17.2, 16.7]),
        (778988061, 4, 8, [16.7, 15.4, 14.2, 12.8, 11.4, 10, 8.6, 7.2, 5.9]),
        (778988069, 4, 8, [5.9, 5.6]),
    ],
    "Hwy 101 Northbound": [
        (167952610, 3, 6.3, [4.25, 4.45]),
        (778988064, 3, 6.6, [4.45, 4.6, 5.4, 6.3, 7.5, 8.9, 10.1, 11.4, 12.8, 14.4]),
        (778988074, 3, 6.6, [14.4, 14.6]),
    ],
}
# The surface layer resumes at the Girard interchange. The last branch is
# the fork inside Main Post. Only its east end has an exterior portal.
TUNNELS = {
    "Battery Tunnel Southbound": [(251506305, 4, 8.1, [26.7, 21.1, 17.2])],
    "Battery Tunnel Northbound": [(167952618, 3, 6.6, [14.6, 18.9, 23.8])],
    "Main Post Tunnel Southbound": [
        (167952609, 4, 8, [5.6, 3.5, 2.8]),
        (167952621, 3, 6, [2.8, 2.6]),
    ],
    "Main Post Tunnel Northbound": [(167952611, 3, 6.3, [2.6, 2.9, 4.25])],
    "Main Post Tunnel Girard exit": [(167952616, 2, 4.25, [2.8, 2.7])],
}
WAYS = {leg[0] for legs in (ROUTES | TUNNELS).values() for leg in legs}


def tunnels(ways):
    result = []
    for name, legs in TUNNELS.items():
        road = profile(name, legs, ways)
        points = road["points"]
        road["covered"] = [0, len(points) - 1]
        # Use a common face when both openings share a 5 m terrain cell.
        for p in (points[0], points[-1]):
            if -4387 < p[0] < -4384:
                p[0] = -4385.5
            if -3730 < p[0] < -3726:
                p[0] = -3727.5
        if legs[0][0] == 167952616:
            road["fork"] = True
        result.append(road)
    return result


BORES = {59766608, 23874453}
# Tie into the previously modeled toll fan and the two Battery portals.
TIES = {
    1560010119: (0, [-5496.08, -2545.69]),
    90536393: (-1, [-5477.9, -2558.4]),
    155000229: (0, [-4385.5, -1762.03]),
    778988074: (-1, [-4385.5, -1787.43]),
    730868015: (-1, [-5622.5, -252.6]),
    59764940: (0, [-5614.4, -251.5]),
}


def profile(name, legs, ways):
    points = []
    covered = None
    for key, lanes, width, levels in legs:
        line = ways[key]
        if key in TIES:
            coords = list(line.coords)
            end, coord = TIES[key]
            if key == 90536393:
                # The original lane continues past our toll fan. Turn
                # toward its tie-in without doubling back on the last bend.
                coords = [coords[0], coord]
            else:
                coords[end] = coord
            line = sh.LineString(coords)
        if points:
            assert (
                points[-1][:2] == np.round(line.coords[0], 2).tolist()
                and levels[0] == points[-1][2]
            ), key
        n = ceil(line.length / 4)
        if key in BORES:
            covered = [len(points) - 1, len(points) - 1 + n]
        prev = points[-1][3] if points else width
        for step in range(int(bool(points)), n + 1):
            t = step / n
            p = line.interpolate(t, normalized=True)
            y = np.interp(t, np.linspace(0, 1, len(levels)), levels)
            w = prev + (width - prev) * min(1, t * line.length / 22)
            points.append(
                [
                    round(p.x, 2),
                    round(p.y, 2),
                    round(float(y), 2),
                    round(w, 2),
                    lanes,
                    3,
                ]
            )
    road = {"name": name, "points": points, "supports": []}
    if covered:
        road["covered"] = covered
    return road


def join_grade(parent, ramp):
    """Keep the pavement flush for the entire width of a fork."""
    main = np.array(parent)
    line = sh.LineString(main[:, :2])
    stations = np.r_[0, np.cumsum(np.linalg.norm(np.diff(main[:, :2], axis=0), axis=1))]
    offset = shared_lanes = 0
    for i, point in enumerate(ramp):
        p = sh.Point(point[:2])
        s = line.project(p)
        gap = line.distance(p) - np.interp(s, stations, main[:, 3])
        if gap > point[3]:
            break
        if gap < 0:
            shared_lanes = i + 1
        y = float(np.interp(s, stations, main[:, 2]))
        offset = y - point[2]
        point[2] = round(y, 2)
    else:
        return shared_lanes
    # Fade the last correction over a short stretch of independent roadway.
    distance = 0
    for j in range(i, len(ramp)):
        a, b = ramp[j - 1], ramp[j]
        distance += hypot(b[0] - a[0], b[1] - a[1])
        t = distance / 45
        if t >= 1:
            break
        b[2] = round(float(b[2] + offset * (1 - t) ** 2 * (1 + 2 * t)), 2)
    return shared_lanes


def build(ways, ground, obstacles):
    routes = [profile(name, legs, ways) for name, legs in ROUTES.items()]
    # Only a shared end node is a junction. Nearby crossings stay separated.
    # Process the main decks before the branches and then the two loop ramps.
    through = {}
    forks = []
    for i, road in enumerate(routes):
        points = road["points"]
        for direction in (1, -1):
            leg = points[::direction]
            joint = through.get(tuple(leg[0][:2]))
            if joint is None:
                continue
            parent, station = joint
            shared = join_grade(routes[parent]["points"], leg)
            if leg[0][4] > 1:
                # The through lanes already carry dashes in the overlap.
                start, end = 0, len(points) - 1
                road["stripeRange"] = (
                    [shared, end] if direction > 0 else [start, end - shared]
                )
            forks.append((i, direction, parent, station))
        for j, point in enumerate(points[1:-1], 1):
            through[tuple(point[:2])] = i, j
    # Remove parapets on shared pavement at merges, not on overpasses.
    # Keep support columns out of local streets and other carriageways.
    centers = []
    spans = []
    for i, r in enumerate(routes):
        start, end = r.get("covered", (-1, -1))
        for j, p in enumerate(r["points"]):
            if start <= j <= end:
                continue
            centers.append(p[:2])
            spans.append((i, j, *p))
    index = sh.STRtree(sh.points(centers))
    blocked = sh.STRtree(obstacles)
    for i, r in enumerate(routes):
        last = 0
        pts = r["points"]
        start, end = r.get("covered", (-1, -1))
        for j, (x, z, y, w, _, _) in enumerate(pts):
            if start <= j <= end:
                continue
            a, b = pts[max(0, j - 1)], pts[min(j + 1, len(pts) - 1)]
            dx, dz = b[0] - a[0], b[1] - a[1]
            length = hypot(dx, dz)
            clear = True
            for k in index.query(sh.Point(x, z), predicate="dwithin", distance=20):
                owner, _, u, v, h, radius, *_ = spans[k]
                if owner == i:
                    continue
                if hypot(x - u, z - v) < radius + 2.1:
                    clear = False
                if abs(h - y) > 0.95:
                    continue
                for side, mask in ((-1, 1), (1, 2)):
                    if (
                        hypot(
                            x - side * w * dz / length - u,
                            z + side * w * dx / length - v,
                        )
                        < radius + 0.5
                    ):
                        pts[j][5] &= ~mask
            if (
                j > 0
                and j < len(pts) - 1
                and j - last >= 9
                and clear
                and y - ground(x, z) > 4.6
                and not len(
                    blocked.query(sh.Point(x, z), predicate="dwithin", distance=2.8)
                )
            ):
                r["supports"].append([j, 0, 0])
                last = j
    # The six right-hand exits and merges share an outside parapet. Join
    # the exposed ends across the gap left where both edge masks are off.
    for i, direction, parent, station in forks:
        ramp, main = routes[i]["points"], routes[parent]["points"]
        a = next(j for j in range(len(ramp))[::direction] if ramp[j][5] & 2)
        b = station
        while 0 <= b + direction < len(main) and main[b + direction][5] & 2:
            b += direction
        assert (
            main[b][5] & 2
            and hypot(ramp[a][0] - main[b][0], ramp[a][1] - main[b][1]) < 25
        )
        routes[i].setdefault("barrierLinks", []).append([a, parent, b])
    return routes
