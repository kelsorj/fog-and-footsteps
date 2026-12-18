"""Extract local map detail. Run from repo root with osmium installed.

Source: https://download.bbbike.org/osm/bbbike/SanFrancisco/SanFrancisco.osm.pbf
© OpenStreetMap contributors. Output database under ODbL 1.0.
"""

import json
from pathlib import Path

import numpy as np
import osmium
import shapely as sh
from geo import geometry, local
from golden_gate import collect, park_data, water_surface
from lands_end import lands_end

source = ".cache/SanFrancisco.osm.pbf"
features = {}
park = []
western = []
factory = osmium.geom.GeoJSONFactory()
# Reviewed open water beyond the main park extracts. Keep separate rings for
# islands and sample each basin independently, including the upland reservoirs.
water_ids = {
    16650677,
    24295266,
    24569473,
    30969894,
    31860201,
    55953943,
    5695999,
    427296593,
    6399236,
}
other_water = {}
lake = olympic = None
for f in osmium.FileProcessor(source).with_locations().with_areas():
    collect(park, western, f, factory)
    if f.is_area() and f.orig_id() in water_ids and f.tags.get("natural") == "water":
        other_water[f.orig_id()] = (
            f.tags.get("name"),
            geometry(json.loads(factory.create_multipolygon(f))),
        )
    if f.is_area() and not f.from_way() and f.orig_id() == 16308125:
        lake = geometry(json.loads(factory.create_multipolygon(f)))
    elif f.is_area() and not f.from_way() and f.orig_id() == 3573537:
        olympic = geometry(json.loads(factory.create_multipolygon(f)))
    elif f.is_way() and len(f.nodes) > 1 and f.nodes[0].location.valid():
        n = f.nodes[0]
        if not (
            37.693 < n.lat < 37.739
            and -122.511 < n.lon < -122.47
            or 37.750 < n.lat < 37.761
            and -122.46 < n.lon < -122.44
        ):
            continue
        if not any(
            k in f.tags
            for k in (
                "golf",
                "highway",
                "amenity",
                "natural",
                "building",
                "leisure",
                "landuse",
            )
        ):
            continue
        a = np.array([(n.lon, n.lat) for n in f.nodes])
        p = sh.LineString(np.column_stack(local(*a.T)))
        features[f.id] = (dict(f.tags), p)


def polygon(key):
    return sh.Polygon(features[key][1]).buffer(0)


def coords(p, tolerance=0.55):
    return np.round(p.simplify(tolerance).coords, 1).tolist()


assert lake and len(lake.geoms) == 3
site = polygon(16753068)
assert olympic
courses = sh.union_all(
    [site, olympic, polygon(1417078425), polygon(16753994)]
).intersection(sh.box(-9990, 5000, -6600, 8750))
grounds = polygon(147002139)
wood = sh.union_all(
    [
        polygon(i)
        for i in (
            887426181,
            903227595,
            903227596,
            338699472,
            338699614,
            362493890,
            1351218238,
            1351218233,
            1351218235,
        )
    ]
)
yard = polygon(1351218230)
beds = {
    "course": [coords(p.exterior) for p in sh.get_parts(courses)],
    "forest": [coords(p.exterior) for p in sh.get_parts(wood)],
    "yard": [coords(yard.exterior)],
    "retail": [coords(grounds.exterior)],
}
# Keep parking spaces outside the game's city street polygons, including
# unnamed driveways that follow different alignments than mapped aisles.
roadways = []
left, top, right, bottom = grounds.bounds
for x in range(int(left // 250), int(right // 250) + 1):
    for z in range(int(top // 250), int(bottom // 250) + 1):
        tile = Path(f"public/world/{x}_{z}.json")
        for _, width, points in json.loads(tile.read_text())["r"]:
            line = sh.LineString(points)
            if line.intersects(grounds):
                roadways.append(line.buffer(width / 2 + 2.5, quad_segs=3))
streets = sh.union_all(roadways)
poles = []
exclude = [courses.boundary, lake, yard, sh.Point(-9020, 6025).buffer(92)]
for t, g in features.values():
    key = t.get("golf")
    if key and g.intersects(courses):
        if key == "hole":
            if g.intersects(site):
                poles.append(np.round(g.coords[-1], 1).tolist())
            exclude.append(g.buffer(15))
            continue
        if key not in (
            "fairway",
            "bunker",
            "green",
            "tee",
            "cartpath",
            "path",
            "driving_range",
        ):
            continue
        exclude.append(sh.Polygon(g).buffer(0) if g.is_ring else g)
    elif (
        t.get("amenity") == "parking"
        and not t.get("building")
        and g.is_ring
        and g.intersects(grounds)
    ):
        for area in sh.get_parts(sh.Polygon(g).buffer(0).difference(streets)):
            if area.area > 12:
                beds.setdefault("parking", []).append(coords(area.exterior))
        continue
    elif t.get("highway") == "service" and grounds.contains(g.centroid):
        key = "aisle" if t.get("service") == "parking_aisle" else "drive"
    elif t.get("highway") and (g.distance(lake) < 100 or g.intersects(wood)):
        exclude.append(
            g.buffer(
                4
                if t.get("highway")
                in ["service", "secondary", "primary", "residential"]
                else 1
            )
        )
        if t["highway"] not in ["path", "footway", "cycleway"] or g.distance(lake) > 50:
            continue
        key = "path"
    elif t.get("building") and (g.distance(lake) < 100 or g.intersects(wood)):
        if g.is_ring:
            exclude.append(sh.Polygon(g).buffer(2))
        continue
    else:
        continue
    beds.setdefault(key, []).append(coords(g))
# Deterministic illustrative cypress stands, leaving the mapped playing areas clear.
grove = sh.union_all([wood, site, lake.buffer(32)]).difference(
    sh.union_all(exclude).buffer(5)
)
sh.prepare(grove)
rng = np.random.default_rng(833)
trees = []
for p in sh.get_parts(grove):
    if p.area < 150:
        continue
    x, z, right, bottom = p.bounds
    for a in np.arange(x, right, 13):
        for b in np.arange(z, bottom, 13):
            u, v = np.round([a, b] + rng.uniform(-5, 5, 2), 1)
            if rng.random() < 0.6 and sh.contains_xy(grove, u, v):
                trees.append([u, v])
basins, bridges = park_data(park, beds, trees, coords)
for p in lake.geoms:
    basins.append(
        {"name": "Lake Merced", "level": 5.86, "rings": [coords(p.exterior, 1.25)]}
    )
west = lands_end(western, beds, trees, basins, coords)
assert other_water.keys() == water_ids, water_ids - other_water.keys()
world = Path("public/world")
grid = json.loads((world / "index.json").read_text())["grid"]
dem = np.fromfile(world / "relief.bin", dtype="<i2").reshape(grid[3], grid[2]) / 100
for name, parts in other_water.values():
    for p in parts.geoms:
        basins.append(
            {
                "name": name,
                "level": water_surface(p, grid, dem),
                "rings": [coords(ring) for ring in [p.exterior, *p.interiors]],
            }
        )
data = {
    "west": west,
    "basins": basins,
    "bridges": bridges,
    "source": "© OpenStreetMap contributors, ODbL 1.0 https://www.openstreetmap.org/copyright",
    "features": beds,
    "flags": poles,
    "planting": trees,
}
print({k: len(v) for k, v in beds.items()}, len(poles), len(trees))
assert len(poles) == 27
Path("public/world/landscapes.json").write_text(
    json.dumps(data, separators=(",", ":")) + "\n"
)
