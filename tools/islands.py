"""Bake the two islands and the visual Bay Bridge approaches from the local OSM extract.
The existing city survey still supplies relief and all unmodified buildings.
"""

import json
from collections import defaultdict
from pathlib import Path

import numpy as np
import osmium
import shapely as sh
from geo import geometry, local
from island_ground import candidates

root = Path("public/world")
factory = osmium.geom.GeoJSONFactory()
ways = {}
port_ids = (27234584, 27234629, 27234638, 27234676, 27234896, 27235121)
coast_ids = (157462336, 157462342, 157462335)

for f in (
    osmium.FileProcessor(".cache/SanFrancisco.osm.pbf").with_locations().with_areas()
):
    if f.is_area() and not f.from_way() and f.orig_id() == 19585233:
        plaza = geometry(json.loads(factory.create_multipolygon(f))).geoms[0]
    if not f.is_way() or len(f.nodes) < 2 or not f.nodes[0].location.valid():
        continue
    n = f.nodes[0]
    if not (-122.403 < n.lon < -122.27 and 37.781 < n.lat < 37.835):
        continue
    if not (
        -122.376 < n.lon < -122.35
        or f.tags.get("bridge:support")
        or f.tags.get("highway") == "motorway"
        or f.id in (*port_ids, *coast_ids)
    ):
        continue
    if not all(n.location.valid() for n in f.nodes):
        continue
    path = np.column_stack(local(*zip(*[(n.lon, n.lat) for n in f.nodes])))
    ways[f.id] = (dict(f.tags), sh.LineString(path))


def line(i):
    return ways[i][1]


def poly(i):
    return sh.Polygon(line(i)).buffer(0)


def coords(g, tol=0.35):
    return np.round(g.simplify(tol).coords, 1).tolist()


def center(i):
    return coords(line(i).centroid)[0]


def chain(*ids):
    result = []
    for i in ids:
        path = coords(line(abs(i)), 0.38)
        if i < 0:
            path.reverse()
        if result:
            assert result[-1] == path[0], i
            path = path[1:]
        result.extend(path)
    return result


# Follow each direction separately through the stacked-to-parallel transition.
span = {
    "west": [
        center(i)
        for i in (
            1136339258,
            432712476,
            432712477,
            236374789,
            432712478,
            432712479,
            1136339259,
        )
    ]
    + [coords(line(11415208))[-1]],
    "eastApproach": [
        chain(-839972875, -781148922, -32661309),
        chain(236348365, 839972874, 395419317, 930108605),
    ],
    "tower": center(237735191),
    "north": chain(-497579295, -929579737, -236348360, -236348361),
    "south": chain(52527662, 1212176124, 237731428),
    "ramps": [
        chain(322962944, 1178201287, 617825976, 617825975, 35536683, 839972873),
        chain(329394287),
        chain(1034687989, 1034687990, 1170347858, 1034687988, 1170347859),
    ],
    # A low, unplayable shoreline beyond the eastern edge of the SF elevation grid.
    "oakland": chain(*coast_ids) + [[12800, 2350], [12800, -5000], [9900, -5000]],
    "terminals": [coords(poly(i).exterior, 2)[:-1] for i in port_ids],
}
# Suggest parallel stacks inside mapped port parcels in the distant backdrop.
# These are illustrative strips. They don't describe individual containers.
stacks = []
for i in port_ids:
    interior = poly(i).buffer(-45)
    for z in range(-2100, 900, 36):
        section = sh.LineString([(6000, z), (9700, z)]).intersection(interior)
        for segment in sh.get_parts(section):
            if segment.length > 55:
                stacks.append([round(segment.bounds[0]), round(segment.bounds[2]), z])
span["stacks"] = stacks
island = poly(29399800)
hill = poly(26767311)
ground = defaultdict(list)
ground["plaza"].append(coords(plaza.exterior))
ground["hill"].append(coords(hill.exterior))
roads = []
walks = []
piers = []
boundary = island.buffer(15)
sh.prepare(boundary)
for i, (t, g) in ways.items():
    if (
        t.get("man_made") == "pier"
        and g.distance(island) < 100
        and g.length > 13
        and i != 28353131
    ):
        piers.append([i, coords(g)])
        continue
    if not boundary.contains(g.centroid):
        continue
    h = t.get("highway")
    land = t.get("landuse")
    leisure = t.get("leisure")
    natural = t.get("natural")
    if (
        h
        in (
            "residential",
            "tertiary",
            "tertiary_link",
            "unclassified",
            "secondary",
            "living_street",
            "service",
        )
        and t.get("area") != "yes"
    ):
        name = t.get("name", "")
        if h == "service" and not name:
            if g.length > 9:
                ground["service"].append(coords(g))
        else:
            roadWidth = 10 if h == "tertiary" else 5.2 if h == "service" else 7
            roads.append([name, roadWidth, coords(g), 1])
        walks.append(g.buffer(6))
    elif (
        h in ("footway", "path", "pedestrian", "cycleway", "steps")
        and not t.get("bridge")
        and t.get("area") != "yes"
    ):
        ground["trail" if h in ("path", "steps", "footway") else "promenade"].append(
            coords(g)
        )
        walks.append(g.buffer(2.2))
    elif g.is_ring:
        key = None
        if (
            leisure in ("park", "dog_park", "garden", "playground", "common")
            or land == "grass"
        ):
            key = "lawn"
        if i == 1428380754:
            key = "plaza"
        if natural in ("beach", "sand"):
            key = "sand"
        if natural == "scrub":
            key = "scrub"
        if land == "industrial" or t.get("man_made") == "wastewater_plant":
            key = "industrial"
        if land == "construction":
            key = "earth"
        if t.get("amenity") == "parking" and t.get("parking") != "underground":
            key = "parking"
        if t.get("amenity") == "college":
            key = "campus"
        if leisure == "pitch" or (
            leisure == "sports_centre" and t.get("sport") == "baseball"
        ):
            key = {
                "baseball": "baseball",
                "soccer": "soccer",
                "tennis": "court",
                "basketball": "court",
                "skateboard": "plaza",
            }.get(t.get("sport"), "field")
            if i == 1561749820:
                key = "field"
        if key:
            ground[key].append(coords(g))
# Sample the same relief grid used by the game for the new building bases.
west, north, nx, nz, step = json.loads((root / "index.json").read_text())["grid"]
terrain = np.fromfile(root / "relief.bin", dtype="<i2").reshape(nz, nx) / 100


def elevation(x, z):
    return terrain[round((z - north) / step), round((x - west) / step)]


lots = []
for x in range(12, 20):
    for path in sorted(root.glob(f"{x}_-*.json")):
        lots.extend(json.loads(path.read_text())["b"])
new = []
for i in (
    1249412094,
    1249412093,
    1272162518,
    1212173437,
    813225688,
    24274434,
    34313540,
    34313513,
):
    t, g = ways[i]
    p = coords(g)[:-1]
    y = [elevation(x, z) for x, z in p]
    levels = int(t["building:levels"])
    height = float(t.get("height", 3.15 * levels + 1))
    new.append(
        {
            "id": "island-" + str(i),
            "name": t["name"],
            "p": p,
            "levels": levels,
            "base": min(y) - 2,
            "top": round(np.mean(y) + height, 2),
        }
    )

# Building One retains the concave 1930s outline from the city survey.
terminal = next(b for b in lots if b["id"] == "0000394")
new.append(dict(terminal, name="Building One", levels=3))
conflicts = sh.union_all(
    [sh.Polygon(b["p"]).buffer(0) for b in new]
    + [poly(i) for i in (1561749820, 1428380753, 1232534975, 1232534974)]
)
# Keep the source rows for stable audit IDs. Suppress their meshes only
# where the dense survey sees ground and no mapped building touches it.
cleared = candidates(
    lots,
    island,
    [
        poly(i)
        for i, (tags, g) in ways.items()
        if tags.get("building") not in (None, "no") and len(g.coords) >= 4
    ],
)
exclude = set()
existing = []
for b in lots:
    shape = sh.Polygon(b["p"]).buffer(0)
    # The older survey block at Marina Plaza spans Seven Seas Avenue and its new paths.
    if (
        shape.intersection(conflicts).area > min(10, shape.area * 0.25)
        or b["id"] == "0000182"
    ):
        exclude.add(b["id"])
    else:
        existing.append(shape)
exclude.update(cleared)
assert {"0000394", "0000095", "0000022", "0001404", "0001645", "0002896"} <= exclude
# Planting is indicative. Leave the beach, summit, trails and buildings clear.
trees = []
rng = np.random.default_rng(418)
cover = hill.buffer(-14).intersection(sh.box(3550, -1930, 4450, -1000))
cover = cover.difference(
    sh.union_all(
        [g.buffer(4) for g in existing]
        + [conflicts.buffer(6), *walks]
        + [
            poly(i).buffer(4)
            for i in (
                1222731629,
                1232534975,
                1232534974,
                1428380756,
                1034691149,
                1249412147,
            )
        ]
    )
)
sh.prepare(cover)
for x in range(3600, 4450, 11):
    for z in range(-1900, -996, 11):
        a, b = np.round(rng.uniform(-4, 4, 2) + [x, z], 1)
        if elevation(a, b) > 5 and sh.contains_xy(cover, a, b) and rng.random() < 0.72:
            trees.append([a, b])
for i in (1428380753, 1428380754, 1428380762, 1098437870):
    g = poly(i).buffer(-4).difference(sh.union_all(walks))
    if g.is_empty:
        continue
    for a, b in rng.uniform(g.bounds[:2], g.bounds[2:], (100, 2)):
        if sh.contains_xy(g, a, b) and not any(
            (a - x) ** 2 + (b - z) ** 2 < 100 for x, z in trees[-50:]
        ):
            trees.append([round(a, 1), round(b, 1)])


# Illustrative yard finishes around the retained north-end housing. Never
# use these as evidence that a park or a playing field exists.
def housing_yards(houses):
    return sh.union_all(
        [
            g.buffer(10, join_style="mitre", mitre_limit=1.25)
            for g in houses
            if g.centroid.x < 3770 and g.centroid.y < -3170
        ]
    ).intersection(island.buffer(-12))


yards = housing_yards(
    [sh.Polygon(b["p"]).buffer(0) for b in lots if b["id"] not in exclude]
)
for patch in sh.get_parts(yards):
    if patch.area > 200:
        ground["yard"].append(coords(patch.exterior, 1))
avoid = sh.union_all(
    [g.buffer(4) for g in existing]
    + [conflicts.buffer(6), *walks]
    + [
        sh.Polygon(p).buffer(3)
        for k in ("earth", "parking", "field", "soccer", "baseball", "court")
        for p in ground[k]
    ]
)
# Preserve the seeded tree positions around retained houses. Filtering
# before the random draw would reshuffle every subsequent tree.
groves = housing_yards(existing).union(poly(1252737750)).difference(avoid)
retained = yards.union(poly(1252737750))
sh.prepare(retained)
sh.prepare(groves)
for x in range(3200, 4100, 16):
    for z in range(-3900, -2350, 16):
        a, b = np.round(rng.uniform(-5, 5, 2) + [x, z], 1)
        if (
            sh.contains_xy(groves, a, b)
            and rng.random() < 0.53
            and sh.contains_xy(retained, a, b)
        ):
            trees.append([a, b])
result = {
    "source": "© OpenStreetMap contributors, ODbL 1.0 https://www.openstreetmap.org/copyright",
    "span": span,
    "ground": ground,
    "roads": roads,
    "piers": piers,
    "breakwater": coords(line(1011830371)),
    "trees": trees,
    "lots": new,
    "omit": sorted(exclude),
}
print(
    "Bridge",
    span["west"],
    span["tower"],
    "trees",
    len(trees),
    "roads",
    len(roads),
    "piers",
    len(piers),
    "omitted lots",
    sorted(exclude),
)
print({k: len(v) for k, v in ground.items()})
(root / "islands.json").write_text(json.dumps(result, separators=(",", ":")))
