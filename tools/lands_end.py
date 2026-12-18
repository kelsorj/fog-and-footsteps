"""Project Lincoln Park, Fort Miley and the Sutro coast into the walking map."""

import json
from pathlib import Path

import numpy as np
import shapely as sh
from golden_gate import water_surface


def lands_end(records, beds, trees, basins, coords):
    world = Path("public/world")
    grid = json.loads((world / "index.json").read_text())["grid"]
    dem = np.fromfile(world / "relief.bin", "<i2").reshape(grid[3], grid[2]) / 100
    areas = {i: g for i, _, g in records if g.geom_type == "MultiPolygon"}
    hospital = areas[2142027]
    course = areas[2142043]
    lincoln = areas[8510184]
    coast = areas[2142026]
    heights = areas[160025743]
    ruins = areas[32776564]
    museum = areas[21115818]
    cliff_house = areas[168942988]
    garage = areas[32441852]
    # Mapped bluff edge and retaining wall around the Cliff House terrace.
    coast_edges = {
        i: g
        for i, _, g in records
        if g.geom_type == "LineString"
        and i in (1378438807, 168942994, 41230541, 160030097)
    }
    wall = coast_edges[168942994].intersection(sh.box(-9400, -40, -9300, 103))
    shore = sh.line_merge(sh.union_all([coast_edges[41230541], coast_edges[160030097]]))
    assert shore.geom_type == "LineString"
    region = sh.union_all(
        [
            lincoln,
            course,
            coast,
            hospital,
            heights,
            ruins,
            cliff_house.buffer(30),
            areas[168942985],
            areas[168942995],
            areas[168942991],
        ]
    )
    sh.prepare(region)
    clear = [
        museum.convex_hull.buffer(8),
        cliff_house.buffer(14),
        sh.box(-9400, -100, -9327, 122),
        ruins.buffer(6),
        garage.buffer(5),
    ]
    holes, rocks, breaks, va = {}, [], [], []

    def add(key, g):
        for p in sh.get_parts(g):
            beds.setdefault(key, []).append(
                coords(p.exterior if p.geom_type == "Polygon" else p, 0.55)
            )

    for park in [coast, heights, lincoln]:
        add("headland", park)
    add("campus", hospital)
    add("course", course)
    add("ruin", ruins)
    for i, t, g in records:
        if (
            t.get("natural") == "bare_rock"
            and g.geom_type == "MultiPolygon"
            and g.centroid.x < -9300
        ):
            rocks.extend([coords(p.exterior) for p in g.geoms])
        if not region.intersects(g):
            continue
        if g.geom_type == "LineString":
            if t.get("man_made") == "breakwater" and g.distance(ruins) < 12:
                breaks.append(coords(g))
            if t.get("golf") == "hole" and course.intersects(g):
                holes[int(t["ref"])] = np.round(g.coords[-1], 1).tolist()
            road = t.get("highway")
            if not road or t.get("tunnel") or t.get("indoor") or road == "corridor":
                continue
            clear.append(g.buffer(4 if road in ("footway", "steps", "path") else 6))
            key = {
                "footway": "trail",
                "path": "trail",
                "steps": "trail",
                "cycleway": "promenade",
                "pedestrian": "promenade",
                "service": "aisle" if t.get("service") == "parking_aisle" else "drive",
            }.get(road)
            if key:
                for line in sh.get_parts(g.intersection(region)):
                    if line.length > 1:
                        add(key, line)
            continue
        if i in (32776535, 32776540, 250232832):
            p = g.geoms[0]
            basins.append(
                {
                    "name": {
                        32776535: "Sutro Baths north pool",
                        32776540: "Sutro Baths main pool",
                        250232832: "Legion of Honor fountain",
                    }[i],
                    "level": water_surface(p, grid, dem),
                    "rings": [coords(p.exterior, 0.15)],
                }
            )
            clear.append(g.buffer(5))
        if t.get("building"):
            clear.append(g.buffer(4))
        if not region.covers(g.centroid):
            continue
        key = None
        golf = t.get("golf")
        if golf in ("tee", "green", "bunker", "fairway"):
            key = golf
        elif t.get("amenity") == "parking":
            key = "parking"
        elif t.get("landuse") in ("grass", "meadow"):
            key = "lawn"
        elif t.get("natural") == "wood" or t.get("landuse") == "forest":
            key = "forest"
        elif t.get("natural") == "scrub":
            key = "scrub"
        elif t.get("leisure") == "garden":
            key = "garden"
        elif i in (21116466, 305583920):
            key = "plaza"
        if key:
            add(key, g)
            if key not in ("forest", "garden", "scrub"):
                clear.append(g.buffer(2.5))
    for x in range(-38, -29):
        for z in range(-4, 3):
            file = world / f"{x}_{z}.json"
            if not file.exists():
                continue
            tile = json.loads(file.read_text())
            for b in tile["b"]:
                p = sh.Polygon(b["p"])
                if hospital.covers(p.centroid):
                    va.append(b["id"])
                if region.intersects(p):
                    clear.append(p.buffer(4))
            for _, width, line in tile["r"]:
                clear.append(sh.LineString(line).buffer(width * 0.5 + 4, quad_segs=2))
    # Keep the fairways and two principal approaches open through the canopy.
    clear.extend(
        [
            sh.LineString([(-8077, -460), (-7982, -519)]).buffer(17),
            sh.LineString([(-9055, -116), (-9255, -128)]).buffer(8),
        ]
    )
    grove = region.buffer(-6).difference(sh.union_all(clear))
    sh.prepare(grove)
    rng = np.random.default_rng(1909)
    x, z = np.meshgrid(np.arange(-9400, -7440, 10), np.arange(-940, 453, 10))
    x = x.ravel() + rng.uniform(-4, 4, x.size)
    z = z.ravel() + rng.uniform(-4, 4, z.size)
    density = np.where(
        sh.contains_xy(hospital, x, z),
        0.38,
        np.where(sh.contains_xy(course, x, z), 0.57, 0.81),
    )
    ground = dem[
        np.rint((z - grid[1]) / grid[4]).astype(int),
        np.rint((x - grid[0]) / grid[4]).astype(int),
    ]
    valid = sh.contains_xy(grove, x, z) & (rng.random(x.size) < density) & (ground > 4)
    trees.extend(np.round(np.column_stack([x[valid], z[valid]]), 1).tolist())
    assert sorted(holes) == list(range(1, 19))
    print(
        "Lands End",
        len(holes),
        "holes,",
        len(va),
        "VA lots,",
        len(rocks),
        "rocks,",
        int(valid.sum()),
        "trees",
    )
    return {
        "campus": sorted(va),
        "garage": coords(garage.geoms[0].exterior),
        "cliff": coords(cliff_house.geoms[0].exterior, 0.28),
        "flags": [holes[i] for i in sorted(holes)],
        "rocks": rocks,
        "breakwaters": breaks,
        "shore": coords(shore, 0.55),
        "bluff": coords(coast_edges[1378438807], 0.35),
        "terrace": coords(wall, 0.35),
    }
