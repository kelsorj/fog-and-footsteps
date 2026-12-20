"""Look for missing stands in DataSF park properties using 2023 USGS lidar.

Run after world.py, the streets, grounds and planting bakes, and the individual
hill surveys. Positions and heights are canopy estimates in game meters.
"""

import json
from collections import OrderedDict
from itertools import chain
from pathlib import Path

import numpy as np
import osmium
import shapely as sh
from geo import local, utm
from mount_sutro import crowns, survey_areas
from render_survey import sample_image
from street_survey import WORLD, read

PARKS = Path(".cache/all-parks.json")
TREES = Path("src/parkCanopy.json")
REPORT = Path("docs/park-canopy.json")
# Keep the dedicated trunk layouts for the hill walks, parkway and island.
RESERVED = {
    "John McLaren Park",
    "Bernal Heights Park",
    "Crocker Amazon Playground",
    "Park Presidio Blvd",
    "Yerba Buena Natural Areas",
}
# Allow wider gaps near custom plantings, fairways and park facilities.
WIDE = {
    "Lake Merced Park",
    "Lincoln Park",
    "San Francisco Zoo",
    "Yacht Harbor and Marina Green",
}


def properties():
    west, north, w, d, step = read(WORLD / "index.json")["grid"]
    scene = sh.box(west, north, west + (w - 1) * step, north + (d - 1) * step)
    parks = {}
    for record in read(PARKS):
        area = sh.transform(
            sh.geometry.shape(record["shape"]), local, interleaved=False
        ).buffer(0)
        if area.intersects(scene):
            parks[record["property_name"]] = area.intersection(scene)
    return dict(sorted(parks.items()))


def spacing(name):
    if name in RESERVED:
        return None
    return 16 if name in WIDE or name.startswith("Golden Gate Park -") else 8


def peaks(areas):
    region = sh.union_all(list(areas.values()))
    x, z, u, v = region.bounds
    bounds = tuple(
        int(2 * t)
        for t in (np.floor(x / 2), np.floor(z / 2), np.ceil(u / 2), np.ceil(v / 2))
    )
    sites = [sh.transform(p, utm, interleaved=False) for p in areas.values()]
    # EPT's hierarchy root ends at level six. Fetch child manifests only
    # for tiles intersecting the target park polygons.
    samples = chain(survey_areas(sites, range(7)), survey_areas(sites, [7]))
    return crowns(samples, region, bounds)


def mapped_paths():
    """Reserve additional OSM paths, service ways and ponds absent from game tiles."""
    tags = osmium.filter.TagFilter(
        *[
            ("highway", k)
            for k in ("footway", "path", "steps", "cycleway", "service", "pedestrian")
        ],
        ("natural", "water"),
        ("amenity", "parking"),
    )
    ways = (
        osmium.FileProcessor(".cache/SanFrancisco.osm.pbf")
        .with_locations()
        .with_filter(osmium.filter.EntityFilter(osmium.osm.WAY))
        .with_filter(tags)
    )
    for way in ways:
        if len(way.nodes) < 2 or not all(n.location.valid() for n in way.nodes):
            continue
        start = way.nodes[0]
        if not (-122.53 < start.lon < -122.35 and 37.7 < start.lat < 37.83):
            continue
        coords = np.column_stack(
            local(*np.array([(n.lon, n.lat) for n in way.nodes]).T)
        )
        if way.tags.get("highway"):
            yield sh.LineString(coords).buffer(
                5 if way.tags["highway"] == "service" else 3, quad_segs=2
            )
        elif way.is_closed() and len(coords) > 3:
            yield sh.Polygon(coords).buffer(3, quad_segs=2)


def surroundings():
    """Check the same streets, trees and recreation surfaces seen by a walker."""
    open_space = read(WORLD / "open-spaces.json")
    land = read(WORLD / "landscapes.json")
    sites = land["features"]
    street = read(WORLD / "street-detail.json")
    plan = read(WORLD / "planting.json")
    retired = set(map(tuple, plan["park"]))
    trees = [
        p
        for p in land["planting"]
        + open_space["trees"]
        + read(WORLD / "islands.json")["trees"]
        if tuple(p) not in retired
    ]
    trees.extend(p[:2] for p in read(Path("src/parkPresidioTrees.json")))
    for name in ("mountSutro", "bernalHill", "mclarenPark"):
        trees.extend(p[:2] for p in read(Path("src") / (name + ".json"))["trees"])

    streets = {}
    buildings = []
    for key in read(WORLD / "index.json")["tiles"]:
        tile = read(WORLD / (key + ".json"))
        removed = set(map(tuple, plan["remove"].get(key, [])))
        trees.extend(p for p in tile["t"] if tuple(p) not in removed)
        trees.extend(plan["add"].get(key, []))
        buildings.extend(sh.Polygon(b["p"]) for b in tile["b"])
        for _, width, line in tile["r"]:
            path = tuple(map(tuple, line))
            streets[path] = max(width, streets.get(path, 0))
    for _, width, line, _ in street["roads"] + street["paths"]:
        streets[tuple(map(tuple, line))] = width

    walks = [
        sh.LineString(p)
        for group in (
            open_space["walk"],
            open_space["steps"],
            sites["trail"],
            sites["path"],
            sites["cartpath"],
            sites["promenade"],
        )
        for p in group
        if len(p) > 1
    ]
    paving = [sh.Polygon(p) for p in street["parking"] if len(p) >= 3]
    for layer in (
        "parking",
        "fairway",
        "tee",
        "bunker",
        "green",
        "court",
        "diamond",
        "field",
        "soccer",
        "plaza",
        "stadium",
        "track",
        "garden",
        "flowers",
    ):
        paving.extend(sh.Polygon(p) for p in sites[layer] if len(p) >= 3)
    for layer in ("playMat", "parking", "play", "paving", "pool", "wetland", "garden"):
        paving.extend(sh.Polygon(p[0]) for p in open_space[layer])
    for area in open_space["fields"] + open_space["tracks"] + land["basins"]:
        paving.append(sh.Polygon(area["rings"][0]))
    pavement = [
        sh.LineString(p).buffer(w / 2 + 3, quad_segs=2) for p, w in streets.items()
    ]
    pavement.extend(mapped_paths())
    # Leave the custom gate, palms and canopy on the zoo frontage intact.
    paving.append(sh.box(-9440, 4850, -9130, 4960))
    return sh.points(np.unique(trees, axis=0)), [
        (buildings, 6),
        (pavement, 0),
        (walks, 3.2),
        (paving, 4),
    ]


def vegetation(rgb):
    """Allow a blue cast in shaded canopy. Reject pale roofs and bare pavement."""
    r, g, b = np.asarray(rgb, dtype=np.int16).transpose(2, 0, 1)
    sun = (g > r + 3) & (g > b + 2) & (g < 180)
    shade = (g > r + 10) & (g > b - 7) & (g < 101)
    return (sun | shade).sum(axis=1) >= 14


def aerial(rows):
    """Check each possible crown against a seven-meter NAIP neighborhood."""
    cache = OrderedDict()
    u, v = np.meshgrid(np.arange(-3, 4), np.arange(-3, 4))
    rgb = np.zeros((len(rows), 49, 3), dtype=np.uint8)
    tiles = rows[:, :2] // 250
    for tile in np.unique(tiles, axis=0):
        subset = (tiles == tile).all(axis=1)
        x, z = rows[subset, :2].T
        a = (x[:, None] + u.ravel()).ravel()
        b = (z[:, None] + v.ravel()).ravel()
        rgb[subset] = sample_image(a, b, cache).reshape(-1, 49, 3)
    if (rgb.max(axis=(1, 2)) == 0).any():
        raise ValueError("Missing NAIP imagery for park survey")
    return vegetation(rgb)


def infill(places, candidates, existing, blockers, check=aerial):
    """Keep groups of high returns clear of mapped features and other trees."""
    rows = np.asarray(candidates).reshape(-1, 3)
    points = sh.points(rows[:, :2])

    def inside(distance, margin):
        shapes = [p for k, p in places.items() if spacing(k) == distance]
        return sh.contains_xy(sh.union_all(shapes).buffer(margin), *rows[:, :2].T)

    wide = inside(16, -4)
    ok = (wide | inside(8, -4)) & ~inside(None, 4)
    proximity = sh.STRtree(existing)
    ok[
        proximity.query(points, predicate="dwithin", distance=np.where(wide, 16, 8))[0]
    ] = False
    for shapes, distance in blockers:
        hits, _ = sh.STRtree(shapes).query(
            points, predicate="dwithin", distance=distance
        )
        ok[hits] = False
    rows = rows[ok]
    rows = rows[check(rows)]
    points = sh.points(rows[:, :2])
    # Avoid lone returns from light standards and isolated structures.
    a, b = sh.STRtree(points).query(points, predicate="dwithin", distance=20)
    ok = np.bincount(a[a != b], minlength=len(rows)) > 0
    return rows[ok].tolist()


def inventory(parks, existing, trees, candidates):
    old = sh.STRtree(existing)
    new = sh.STRtree(sh.points(np.asarray(trees).reshape(-1, 3)[:, :2]))
    survey = sh.STRtree(sh.points(np.asarray(candidates)[:, :2]))
    return {
        name: {
            "existing": len(old.query(p, predicate="contains")),
            "added": len(new.query(p, predicate="contains")),
            "canopyPeaks": len(survey.query(p, predicate="contains")),
            "clearanceMeters": spacing(name),
        }
        for name, p in parks.items()
    }


def write(parks, candidates):
    existing, blockers = surroundings()
    trees = infill(parks, candidates, existing, blockers)
    stats = inventory(parks, existing, trees, candidates)
    print(
        len(trees),
        "new crowns across",
        sum(row["added"] > 0 for row in stats.values()),
        "parks",
    )
    TREES.write_text(json.dumps(trees, separators=(",", ":")) + "\n")
    REPORT.write_text(json.dumps(stats, indent=2) + "\n")


if __name__ == "__main__":
    parks = properties()
    write(parks, peaks(parks))
