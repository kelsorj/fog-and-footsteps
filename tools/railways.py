"""Build physical rail alignments independently of timetable runs.

Read the same local OpenStreetMap extract as street_detail.py. Keep tunnel
segments for vehicle matching and topology checks but never paint them on
the ground. Coordinates and gauge widths are in the city's metric frame.
"""

import itertools
import json
from collections import Counter, defaultdict
from pathlib import Path

import osmium
import shapely as sh
from geo import local

WORLD = Path("public/world")
SOURCE = Path(".cache/SanFrancisco.osm.pbf")
TYPES = {
    "tram": "tram",
    "light_rail": "metro",
    "rail": "rail",
    "subway": "bart",
    "miniature": "miniature",
}
# Local equivalents of turntables 197974389, 197979144 and 667569434.
# Use the existing Hallidie Plaza model's center for the first one.
TABLES = [
    # center, approach junction
    ((0, 824.5), (0, 818.7)),
    ((-787.3, -1810.55), (-785.45, -1808.59)),
    ((-297.67, -1531.07), (-297.32, -1529.08)),
]
CALIFORNIA = {142961070, 142961076, 144783747, 775883305}
POWELL = {
    144344606,
    144344607,
    775883291,
    775883297,
    775883298,
    775883299,
    772766520,
    772766521,
    775883295,
}
HYDE = {197979146, 197979147, 144346227, 197979143, 706527720, 197979148}


def split(points, axis, marks):
    # Long, straight OSM segments can cross an entire transition in one step.
    yield points[0]
    for a, b in itertools.pairwise(points):
        u, v = a[axis], b[axis]
        for m in sorted(marks, reverse=u > v):
            if min(u, v) < m < max(u, v):
                f = (m - u) / (v - u)
                yield tuple(x + (y - x) * f for x, y in zip(a, b))
        yield b


def aligned(key, p):
    # The hand-built Nob Hill district is rectified along the two street
    # axes. Ease into its fixed 3.5 m track spacing on the adjoining blocks.
    x, z = p
    if key in CALIFORNIA or key == 198001185:
        if key == 198001185:
            z = -1.75 + 3.5 * (z + 2.233) / (0.944 + 2.233)
        else:
            a = max(0, 1 - max(-400 - x, x - 80, 0) / 68)
            z += ((1.75 if key == 142961070 else -1.75) - z) * a
    if key in POWELL:
        a = max(0, 1 - max(abs(z) - 160, 0) / 84, 1 - max(732 - z, 0) / 90)
        x += (
            (1.75 if key in (144344606, 775883291, 775883299, 772766521) else -1.75) - x
        ) * a
    if key in HYDE:
        a = max(0, 1 - max(abs(z + 599) - 21, 0) / 38)
        x += (
            (-734 + (1.75 if key in (197979146, 706527720, 197979148) else -1.75)) - x
        ) * a
    return round(x, 2), round(z, 2)


def fit(key, points):
    if key in (680987099, 680987100):
        # Merge both slots before the leading rim. The table carries a
        # single set of rails straight across the rotating timber deck.
        if key == 680987099:
            return [(-1.75, 814.74), (-1.4, 815.9), (-0.48, 817.6), (0, 818.7)]
        return [(0, 818.7), (0.48, 815.3), (1.4, 811.8), (1.75, 808), (1.75, 804.13)]
    if key == 680987101:
        points[-1] = TABLES[1][1]
    # Interlaced Hyde siding and Duboce surface junction. Join only these
    # reviewed ends, never snap arbitrary nearby parallel tracks together.
    if key == 772506988:
        points[0] = (-736.24, -461.7)
    if key == 142843527:
        points[0] = (-1957.72, 2211.25)
    if key in CALIFORNIA:
        points = split(points, 0, [-468, -400, 80, 148])
    if key in POWELL:
        points = split(points, 1, [-244, -160, 160, 244, 642, 732])
    if key in HYDE:
        points = split(points, 1, [-658, -620, -578, -540])
    return [aligned(key, p) for p in points]


def frame():
    info = json.loads((WORLD / "index.json").read_text())
    tiles = info["tiles"]
    blocks = sh.coverage_union_all(
        [
            sh.box(i * 250, j * 250, (i + 1) * 250, (j + 1) * 250)
            for i, j in (map(int, k.split("_")) for k in tiles)
        ]
    )

    # The southernmost tiles include several hundred metres of empty sea
    # beyond the land survey. Close small slivers between neighborhood
    # polygons before backing off the last wet elevation sample.
    south = (
        sh.union_all([sh.Polygon(p).buffer(0) for _, p in info["areas"]])
        .buffer(40)
        .buffer(-47)
    )
    return blocks.intersection(sh.box(-10000, -4250, 5000, 8000).union(south))


class Rails(osmium.SimpleHandler):
    def __init__(self, area):
        super().__init__()
        self.bounds = area
        self.paths = []
        self.forward = set()

    def way(self, way):
        t = way.tags
        kind = TYPES.get(t.get("railway"))
        if not kind:
            return
        if t.get("gauge") == "1067":
            kind = "cable"
        role = "tunnel" if t.get("tunnel") == "yes" else t.get("service") or "main"
        points = [
            tuple(round(float(n), 3) for n in local(p.lon, p.lat)) for p in way.nodes
        ]
        if len(points) < 2:
            return
        line = sh.LineString(fit(way.id, points))
        if not self.bounds.intersects(line):
            return
        if not self.bounds.covers(line):
            line = line.intersection(self.bounds)
        for part in sh.get_parts(line):
            if part.length < 0.01:
                continue
            path = []
            for x, z in part.coords:
                p = (round(x, 2), round(z, 2))
                if not path or p != path[-1]:
                    path.append(p)
            if len(path) > 1:
                self.paths.append([kind, role, path, way.id])
                if t.get("railway:preferred_direction") == "forward":
                    self.forward.add(way.id)


def gauge(kind):
    return "metro" if kind == "tram" else kind


def audit(paths, area):
    # Count interior vertices too. Switches often attach to the middle of
    # another way. A shared map node can also be a grade-separated crossing.
    edges = defaultdict(set)
    portals = defaultdict(list)
    stops = []
    for kind, role, points, _ in paths:
        for a, b in itertools.pairwise(points):
            edges[gauge(kind), a].add(b)
            edges[gauge(kind), b].add(a)
            for p, q in [(a, b), (b, a)]:
                portals[gauge(kind), p].append((role, q))
    border = area.boundary
    counts = Counter()
    for kind, role, points, key in paths:
        for p in (points[0], points[-1]):
            if len(edges[gauge(kind), p]) > 1:
                continue
            if border.distance(sh.Point(p)) < 0.02:
                label = "city boundary"
            elif role in ("yard", "spur", "siding", "table"):
                label = role
            elif role == "tunnel" and key in (56042551, 56042561, 675076107, 773647080):
                label = "underground spur"
            elif role == "tunnel" and key in (1115468659, 1115468660):
                label = "Central Subway tail"
            elif key in (30035709, 142961068):
                label = "California terminal"
            elif kind == "rail" and 935 < p[0] < 994 and 1880 < p[1] < 1950:
                label = "4th and King"
            elif key in (25025892, 427294308):
                label = "Mission Bay tail"
            else:
                raise ValueError(f"Unclassified {kind} end at {p} on way {key}")
            counts[label] += 1
            if label in (
                "4th and King",
                "Mission Bay tail",
                "California terminal",
            ):
                stops.append((kind, p, points[1] if p == points[0] else points[-2]))
    print("Rail ends:", dict(counts))
    mouths = []
    for (kind, p), links in portals.items():
        surface = [q for role, q in links if role != "tunnel"]
        if len(surface) == 1 and len(links) > 1:
            mouths.append((kind, p, surface[0]))
    return stops, mouths


def clearance(paths):
    # The Pier 39 footbridge and the Balboa Park yard overhang appear in
    # the footprint survey as ground-level walls. Clear the track corridor.
    result = {}
    for tile, key in (("0_-8", "0000037"), ("-19_28", "0002051")):
        lots = json.loads((WORLD / (tile + ".json")).read_text())["b"]
        shell = sh.Polygon(next(lot["p"] for lot in lots if lot["id"] == key)).buffer(0)
        lines = [
            sh.LineString(p)
            for k, r, p, _ in paths
            if r == "main" and k in ("metro", "tram")
        ]
        crossing = sh.union_all(
            [line.buffer(3.2) for line in lines if line.distance(shell) < 3.2]
        )
        result[key] = [
            [(round(x, 2), round(z, 2)) for x, z in part.exterior.coords[:-1]]
            for part in sh.get_parts(shell.difference(crossing))
            if part.area > 5
        ]
    return result


def main():
    area = frame()
    reader = Rails(area)
    reader.apply_file(str(SOURCE), locations=True)
    paths = reader.paths
    for (x, z), (u, v) in TABLES:
        paths.append(
            [
                "cable",
                "table",
                [(u, v), (x, z), (round(2 * x - u, 2), round(2 * z - v, 2))],
                0,
            ]
        )
    stops, portals = audit(paths, area)
    for kind in sorted({k for k, *_ in paths}):
        rows = [
            sh.LineString(p).length
            for k, r, p, _ in paths
            if k == kind and r != "tunnel"
        ]
        print(kind, len(rows), "surface ways", round(sum(rows) / 1000, 2), "km")
    data = {
        "source": "© OpenStreetMap contributors, ODbL 1.0",
        "paths": paths,
        "stops": stops,
        "forward": sorted(reader.forward),
        "portals": portals,
        "clearance": clearance(paths),
    }
    (WORLD / "railways.json").write_text(json.dumps(data, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    main()
