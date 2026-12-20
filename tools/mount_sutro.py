"""Mount Sutro canopy, forest floor and paths for the SF walking map.

Run from the repo root with the SanFrancisco.osm.pbf used by landscapes.py.
© OpenStreetMap contributors, ODbL 1.0. Tree tops estimated from USGS
CA_SanFrancisco_1_B23 levels 0–7 above the game's metric relief grid.
"""

import json
from collections import defaultdict
from pathlib import Path

import laspy
import numpy as np
import osmium
import shapely as sh
from geo import C, E, N, S, geometry, local, utm
from lidar_survey import fetch, nodes
from pyproj import Transformer
from scipy.ndimage import map_coordinates, median_filter
from street_survey import WORLD, read

BOUNDS = (-5500, 2400, -4200, 4200)
# Keep the gap at Rotary Meadow along the Nike Road loop. Approximate edges
# from the break in the high returns and the 2022 NAIP mosaic.
MEADOW = sh.Polygon(
    [
        (-4889, 3089),
        (-4879, 3073),
        (-4838, 3065),
        (-4829, 3042),
        (-4792, 3024),
        (-4757, 3034),
        (-4760, 3070),
        (-4774, 3086),
        (-4847, 3084),
    ]
)
# Woods surrounding the reserve, including the slope above Laguna Honda.
COVER = {
    1300650498,
    85930056,
    810070344,
    810070345,
    1423796296,
    1351218237,
    640366728,
    640366729,
    1423796619,
    362493890,
    1351218238,
    1351218235,
}
WATER = 30969894


def survey(bounds=BOUNDS, levels=range(8)):
    area = sh.transform(sh.box(*bounds), utm, interleaved=False)
    yield from survey_areas([area], levels)


def survey_areas(areas, levels):
    """Read first returns for EPT tiles intersecting any UTM survey area."""
    inverse = Transformer.from_crs(3857, 26910, always_xy=True).transform
    for key in nodes(read(fetch("ept.json")), levels, areas):
        las = laspy.read(
            fetch(f"ept-data/{key}.laz"), laz_backend=laspy.LazBackend.Lazrs
        )
        valid = (
            ~np.asarray(las.withheld, dtype=bool)
            & (np.asarray(las.return_number) == 1)
            & (np.asarray(las.number_of_returns) > 1)
            & (np.asarray(las.classification) == 1)
        )
        e, n = inverse(las.x[valid], las.y[valid])
        e -= E
        n -= N
        yield e * C + n * S, e * S - n * C, np.asarray(las.z[valid])


def outlines():
    factory = osmium.geom.GeoJSONFactory()
    area = sh.box(*BOUNDS)
    shapes = {}
    ways = []
    for obj in (
        osmium.FileProcessor(".cache/SanFrancisco.osm.pbf")
        .with_locations()
        .with_areas()
    ):
        if obj.is_area() and not obj.from_way() and obj.orig_id() == 3307684:
            shapes["reserve"] = geometry(json.loads(factory.create_multipolygon(obj)))
        if not obj.is_way() or len(obj.nodes) < 2 or not obj.nodes[0].location.valid():
            continue
        n = obj.nodes[0]
        if not (37.738 < n.lat < 37.770 and -122.476 < n.lon < -122.438):
            continue
        if obj.id not in COVER and obj.id != WATER and not obj.tags.get("highway"):
            continue
        line = sh.LineString(
            np.column_stack(local(*np.array([(n.lon, n.lat) for n in obj.nodes]).T))
        )
        if obj.id in COVER or obj.id == WATER:
            shapes[obj.id] = sh.Polygon(line).buffer(0)
        elif area.intersects(line):
            ways.append((dict(obj.tags), line))
    ground = sh.union_all([shapes["reserve"], *(shapes[i] for i in sorted(COVER))])
    ground = ground.difference(shapes[WATER].buffer(2))
    return ground, ways


def layout():
    ground, ways = outlines()
    # Use both networks. The road width and placement in the game can
    # differ from the OSM centerline, and the game lacks many service ways.
    keep_out = [MEADOW.buffer(3)]
    # Retain the established trees around Sutro Tower and the water's edge.
    for trees in (
        read(WORLD / "landscapes.json")["planting"],
        read(WORLD / "open-spaces.json")["trees"],
    ):
        keep_out.extend(
            sh.Point(x, z).buffer(6)
            for x, z, *_ in trees
            if -5510 < x < -4190 and 2390 < z < 4210
        )
    hardscape = []
    paths = defaultdict(list)
    for i in range(-23, -15):
        for j in range(9, 18):
            tile = read(WORLD / f"{i}_{j}.json")
            for _, width, points in tile["r"]:
                road = sh.LineString(points)
                if road.distance(ground) < width / 2 + 6:
                    hardscape.append(road.buffer(width / 2 + 1.3))
                    keep_out.append(road.buffer(width / 2 + 4.5))
            for b in tile["b"]:
                building = sh.Polygon(b["p"]).buffer(0)
                if building.distance(ground) < 8:
                    hardscape.append(building.buffer(1.5))
                    keep_out.append(building.buffer(6))
            keep_out.extend(
                sh.Point(p[:2]).buffer(5)
                for p in tile["t"]
                if sh.Point(p[:2]).distance(ground) < 6
            )
    for tags, line in ways:
        if line.distance(ground) > 10:
            continue
        kind = tags["highway"]
        trail = kind in {"path", "track", "footway", "steps", "bridleway", "cycleway"}
        keep_out.append(line.buffer(2.8 if trail and kind != "bridleway" else 5.5))
        key = (
            "road"
            if tags.get("name") == "Nike Road" or kind == "service"
            else "trail"
            if trail and tags.get("access") != "private"
            else None
        )
        if key:
            for part in sh.get_parts(line.intersection(ground.buffer(4))):
                if part.length > 1:
                    paths[key].append(coords(part))
    floor = ground.difference(sh.union_all(hardscape)).buffer(0)
    planting = floor.buffer(-1).difference(sh.union_all(keep_out))
    return floor, planting, paths


def coords(line):
    return np.round(sh.get_coordinates(line.simplify(0.45)), 1).tolist()


def crowns(samples, mask, bounds=BOUNDS):
    left, top, right, bottom = bounds
    west, north, w, d, step = read(WORLD / "index.json")["grid"]
    terrain = np.fromfile(WORLD / "relief.bin", "<i2").reshape(d, w).astype("f4") / 100
    high = np.zeros(((bottom - top) // 2, (right - left) // 2), dtype="f4")
    for x, z, y in samples:
        use = (x >= left) & (x < right) & (z >= top) & (z < bottom)
        x, z, y = x[use], z[use], y[use]
        h = y - map_coordinates(
            terrain, [(z - north) / step, (x - west) / step], order=1
        )
        h[(h > 58) | (h < 4)] = 0
        np.maximum.at(
            high, (((z - top) / 2).astype(int), ((x - left) / 2).astype(int)), h
        )
    # Require high returns in five of nine nearby cells. A single high
    # reflection (e.g. an overhead wire) cannot generate a tree.
    canopy = median_filter(high, 3)
    j, i = np.nonzero((canopy >= 7) & (high >= 7))
    x, z = left + i * 2 + 1, top + j * 2 + 1
    sh.prepare(mask)
    ok = sh.contains_xy(mask, x, z)
    candidates = np.column_stack((x[ok], z[ok], np.rint(canopy[j[ok], i[ok]]))).astype(
        int
    )
    # Retain the tallest local peaks, with tighter spacing for lower stands.
    cells = defaultdict(list)
    trees = []
    for x, z, h in sorted(candidates.tolist(), key=lambda p: -p[2]):
        i, j = x // 12, z // 12
        r = min(5.9, 2.5 + 0.08 * h)
        if any(
            (x - a) ** 2 + (z - b) ** 2 < (r + other) ** 2
            for u in range(i - 1, i + 2)
            for v in range(j - 1, j + 2)
            for a, b, other in cells[u, v]
        ):
            continue
        cells[i, j].append((x, z, r))
        trees.append([x, z, h])
    return sorted(trees, key=lambda p: (p[1], p[0]))


if __name__ == "__main__":
    floor, mask, paths = layout()
    trees = crowns(survey(), mask)
    rings = [
        coords(r)
        for p in sh.get_parts(floor)
        if p.area > 6
        for r in [p.exterior, *p.interiors]
    ]
    data = dict(floor=rings, meadow=coords(MEADOW.exterior), **paths, trees=trees)
    print(
        len(trees),
        "crown estimates,",
        len(paths["trail"]),
        "trail segments,",
        round(floor.area),
        "m² of ground",
    )
    Path("src/mountSutro.json").write_text(
        json.dumps(data, separators=(",", ":")) + "\n"
    )
