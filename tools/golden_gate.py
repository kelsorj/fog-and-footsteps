"""Extract Golden Gate Park in the game's street-aligned coordinate system."""

import json
from pathlib import Path

import numpy as np
import shapely as sh
from geo import geometry


def water_surface(polygon, grid, dem):
    """Find the typical surveyed water elevation inside this particular shoreline."""
    west, north, _w, _h, step = grid
    left, top, right, bottom = polygon.bounds
    i, j = np.meshgrid(
        np.arange(
            np.floor((left - west) / step),
            np.ceil((right - west) / step) + 1,
            dtype=int,
        ),
        np.arange(
            np.floor((top - north) / step),
            np.ceil((bottom - north) / step) + 1,
            dtype=int,
        ),
    )
    x, z = west + i * step, north + j * step
    wet = sh.contains_xy(polygon, x, z)
    if not wet.any():
        # Some garden pools fit between the 5 m terrain samples.
        center = polygon.representative_point()
        wet = np.hypot(x - center.x, z - center.y).argmin()
        return round(float(dem[j.flat[wet], i.flat[wet]]) + 0.1, 2)
    return round(float(np.median(dem[j[wet], i[wet]])) + 0.1, 2)


def park_data(records, beds, trees, coords):
    park = next(
        g for i, t, g in records if i == 158602261 and g.geom_type == "MultiPolygon"
    )
    sh.prepare(park)
    world = Path("public/world")
    grid = json.loads((world / "index.json").read_text())["grid"]
    dem = np.fromfile(world / "relief.bin", dtype="<i2").reshape(grid[3], grid[2]) / 100
    basins = []
    crossings = []
    clear = []

    def add(key, g):
        beds.setdefault(key, []).append(coords(g, 0.45))

    for i, t, g in records:
        if not park.intersects(g):
            continue
        if g.geom_type == "LineString":
            road = t.get("highway")
            if road and not t.get("tunnel") and road != "corridor":
                clear.append(
                    g.buffer(
                        3 if road in ["path", "steps", "footway", "cycleway"] else 6,
                        quad_segs=2,
                    )
                )
                if road in [
                    "path",
                    "steps",
                    "footway",
                    "cycleway",
                    "pedestrian",
                    "service",
                ]:
                    for segment in sh.get_parts(g.intersection(park)):
                        if segment.length > 1:
                            add(
                                "trail"
                                if road in ["path", "steps", "footway"]
                                else "promenade",
                                segment,
                            )
            if t.get("bridge") and road == "footway":
                crossings.append(g)
            if t.get("waterway") == "stream" and not t.get("tunnel"):
                add("creek", g)
                clear.append(g.buffer(3, quad_segs=2))
            continue
        if not park.covers(g.centroid):
            continue
        if t.get("natural") == "water":
            for p in g.geoms:
                outline = p.simplify(0.18 if p.area < 500 else 0.48)
                rings = [
                    np.round(r.coords, 2).tolist()
                    for r in [outline.exterior, *outline.interiors]
                ]
                assert sh.Polygon(rings[0], rings[1:]).is_valid
                basins.append(
                    {
                        "name": t.get("name", ""),
                        "level": water_surface(p, grid, dem),
                        "rings": rings,
                    }
                )
                clear.append(p.buffer(2.7))
            continue
        if t.get("building"):
            clear.append(g.buffer(5))
            continue
        use = t.get("landuse")
        leisure = t.get("leisure")
        kind = t.get("natural")
        golf = t.get("golf")
        key = None
        if leisure == "golf_course":
            key = "course"
        elif golf in ["bunker", "fairway", "tee", "green", "driving_range"]:
            key = golf
        elif leisure == "pitch":
            key = {
                "tennis": "court",
                "pickleball": "court",
                "soccer": "soccer",
                "baseball": "diamond",
            }.get(t.get("sport"), "field")
        elif leisure == "stadium":
            key = "stadium"
        elif leisure == "track":
            key = "track"
        elif leisure == "garden":
            key = "garden"
        elif use in ("grass", "meadow"):
            key = "lawn"
        elif use == "flowerbed":
            key = "flowers"
        elif kind == "wood" or use == "forest":
            key = "forest"
        elif kind == "sand":
            key = "sand"
        elif t.get("amenity") == "parking":
            # The Music Concourse garage extends below both museum approaches.
            # Leave that space clear of random trees, without painting asphalt.
            if (
                t.get("parking") in ("underground", "multi-storey")
                or t.get("location") == "underground"
            ):
                clear.append(g.buffer(2))
                continue
            key = "parking"
        elif i == 30899551:
            key = "plaza"
        if key:
            for p in g.geoms:
                add(key, p.exterior)
        if (
            key not in [None, "forest", "garden"]
            or leisure in ["playground", "sports_centre"]
            or use in ["plant_nursery", "industrial"]
        ):
            clear.append(g.buffer(2))
    # Avoid placing trees in the driving lanes or the game's surveyed building
    # footprints even where those differ from the OSM walkways.
    roads = set()
    for x in range(-38, -17):
        for z in range(3, 9):
            tile = world / f"{x}_{z}.json"
            if not tile.exists():
                continue
            data = json.loads(tile.read_text())
            for _, width, points in data["r"]:
                line = sh.LineString(points)
                if line not in roads and park.intersects(line):
                    roads.add(line)
                    clear.append(line.buffer(width / 2 + 4, quad_segs=2))
            for lot in data["b"]:
                shape = sh.Polygon(lot["p"])
                if park.intersects(shape):
                    clear.append(shape.buffer(4))
    # Leave open lawns between stands. Keep the tree pattern independent
    # of the order in which map features arrive from the extract.
    grove = park.buffer(-9).difference(sh.union_all(clear))
    sh.prepare(grove)
    rng = np.random.default_rng(1418)
    x, z = np.meshgrid(np.arange(-9280, -4260, 12), np.arange(865, 2200, 12))
    x = x.flatten() + rng.uniform(-5, 5, x.size)
    z = z.flatten() + rng.uniform(-5, 5, z.size)
    density = 0.66 + 0.14 * np.sin(x * 0.046) + 0.14 * np.cos(z * 0.061 + x * 0.031)
    valid = (rng.random(x.size) < density) & sh.contains_xy(grove, x, z)
    trees.extend(np.round(np.column_stack([x[valid], z[valid]]), 1).tolist())

    water = sh.union_all([sh.Polygon(p["rings"][0], p["rings"][1:]) for p in basins])
    bridges = []
    for path in crossings:
        if water.intersection(path).length < 0.7:
            continue
        a, b = np.round([path.coords[0], path.coords[-1]], 2).tolist()
        bridges.append([a, b])
    assert any(p["name"] == "Blue Heron Lake" and len(p["rings"]) > 1 for p in basins)
    print(
        "Golden Gate Park",
        len(basins),
        "water features,",
        len(bridges),
        "bridges,",
        int(valid.sum()),
        "trees",
    )
    return basins, bridges


def collect(records, western, feature, factory):
    # osmium assembles multipolygons before we clip anything. In particular,
    # never discard an island just because its way lacks a water tag.
    if feature.is_area():
        if not feature.num_rings()[0] or not any(
            k in feature.tags
            for k in (
                "natural",
                "building",
                "amenity",
                "landuse",
                "leisure",
                "golf",
                "historic",
                "tourism",
                "area:highway",
                "surface",
            )
        ):
            return
        n = next(iter(next(iter(feature.outer_rings()))))
        convert = factory.create_multipolygon
        key = feature.orig_id()
    elif (
        feature.is_way()
        and len(feature.nodes) > 1
        and any(
            k in feature.tags
            for k in ("highway", "waterway", "golf", "man_made", "barrier", "natural")
        )
    ):
        n = feature.nodes[0]
        convert = factory.create_linestring
        key = feature.id
    else:
        return
    if not n.location.valid():
        return
    x, y = n.location.lon, n.location.lat
    if 37.775 < y < 37.793 and -122.52 < x < -122.486:
        western.append(
            (key, dict(feature.tags), geometry(json.loads(convert(feature))))
        )
    if 37.760 < y < 37.778 and -122.515 < x < -122.43:
        records.append(
            (key, dict(feature.tags), geometry(json.loads(convert(feature))))
        )
