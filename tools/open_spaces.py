"""Bake public open space and outdoor playing surfaces from the local OSM extract.
© OpenStreetMap contributors, ODbL. All heights are metres in the game datum.
"""

import gzip
import json
from collections import defaultdict
from pathlib import Path

import alice_griffith
import neighborhoods
import numpy as np
import osmium
import parkway
import pier70
import shapely as sh
from shapely.affinity import rotate
import sunnydale
import surface_survey
import wharf
from fort_point import fort_plan, headlands
from geo import geometry, local
from imagery import city_pages
from park_cover import coast_cover
from street_rules import replaced, retired_segments

world = Path("public/world")


def read(name):
    return json.loads((world / (name + ".json")).read_text())


info = read("index")
city = sh.union_all([sh.Polygon(p).buffer(0) for _, p in info["areas"]])
sh.prepare(city)
# Hand-built parks already have detailed surfaces, trails and trees.
land = read("landscapes")["features"]
waterfront = read("waterfront")
special = sh.union_all(
    [
        sh.Polygon(p).buffer(0)
        for p in waterfront["parks"]
        + [
            p
            for k in ("field", "diamond", "soccer", "court", "stadium")
            for p in land[k]
        ]
    ]
)
sh.prepare(special)
skip = {
    27146063,
    32946958,
    224941774,
    148288769,
}  # Embarcadero, Huntington, Pioneer, elevated courtyard
paved = {25278818, 284764947, 28844805, 436484314, 261988292, 546510348}
roof_id = 8524888
parks = {}
reserved = []
shore_lots = {32399209, 120418895, 120418898, 120418905, 1052927679}
layers = defaultdict(list)
trails = []
points = []
sports = []
tracks = []
surfaces = {}
removed = {}
decks = []
gateway_pools = {436478200, 436478201, 1090805630}
# Bound the hardscape around mapped school courts to the school parcel.
yards = {
    "w162470882", "w162470884", "w162591430", "w226324839",
    "w573287803", "w602681551", "w690982861", "w69707492",
}
fac = osmium.geom.GeoJSONFactory()


def part(t):
    if t.get("leisure") == "track" and t.get("sport") == "running":
        return "track"
    if t.get("leisure") == "park":
        return "park"
    if t.get("leisure") == "pitch" or (
        t.get("leisure") == "sports_centre"
        and t.get("sport") == "baseball"
        and t.get("location") == "outdoor"
    ):
        return "field"
    if t.get("leisure") in ("playground", "dog_park"):
        return "play"
    if t.get("natural") in ("wood", "scrub", "wetland", "sand", "beach"):
        return t.get("natural")
    if t.get("landuse") == "forest":
        return "wood"
    if t.get("landuse") in ("grass", "meadow") or t.get("landcover") == "grass":
        return "grass"
    if t.get("leisure") == "garden" or t.get("landuse") == "flowerbed":
        return "garden"
    # Closed footways such as the Salesforce Park loop are centerlines.
    # Fill the interior only when the mapper explicitly tagged an area.
    if (
        t.get("highway") in ("footway", "pedestrian") and t.get("area") == "yes"
    ) or t.get("area:highway") in ("footway", "pedestrian"):
        return "paving"
    if t.get("water") == "pond" or t.get("amenity") == "fountain":
        return "pool"


def coords(line):
    return np.round(line.coords, 1).tolist()


def rings(p):
    q = p if sh.get_precision(p) else p.simplify(0.35)
    return [coords(q.exterior)[:-1], *[coords(i)[:-1] for i in q.interiors]]


def parts(p):
    return [a for a in sh.get_parts(p) if a.area > 3 and a.geom_type == "Polygon"]


def frame(p):
    # Long axis of the minimum enclosing rectangle. Keep paint within the actual footprint.
    r = p.minimum_rotated_rectangle
    a, b, c = list(r.exterior.coords)[:3]
    if sh.distance(sh.Point(a), sh.Point(b)) < sh.distance(sh.Point(b), sh.Point(c)):
        a, b = b, c
    dx, dy = b[0] - a[0], b[1] - a[1]
    w = np.hypot(dx, dy)
    return [
        round(r.centroid.x, 2),
        round(r.centroid.y, 2),
        round(w, 2),
        round(r.area / w, 2),
        round(np.arctan2(dy, dx), 5),
    ]


roof = museum = concourse = None
# Keep these as separate footprints. The site's land-use boundary spans
# Howard Street and the underground halls extend well beyond the lobbies.
soma_ways = {
    24306412: "west",
    109141774: "north",
    109141776: "south",
    426708093: "east",
    288716387: "ballroom",
    288716388: "creativity",
    109141788: "carousel",
    613665502: "square",
    1365384411: "expansion",
    1365384416: "annex",
}
fort = None
soma = {}
housing = {}
griffith = {}
cleared = []
yard = {}
harbor = wharf.Harbor()
works = {}
shore = None
yard_ways = pier70.SHELLS | pier70.GROUND
for f in (
    osmium.FileProcessor(".cache/SanFrancisco.osm.pbf").with_locations().with_areas()
):
    if f.is_way() or f.is_area():
        harbor.collect(f, fac)
    if f.is_node() and f.tags.get("natural") == "tree" and f.location.valid():
        if -122.52 < f.location.lon < -122.36 and 37.705 < f.location.lat < 37.816:
            points.append((f.location.lon, f.location.lat))
    elif f.is_way() and (f.id in pier70.WORKS or f.id == pier70.COVE):
        line = sh.LineString(
            np.column_stack(local(*zip(*[(n.lon, n.lat) for n in f.nodes])))
        )
        if f.id == pier70.COVE:
            # Coastal boundary from the slipway back to the north wall.
            shore = coords(
                line.intersection(sh.box(1390, 3385, 1490, 3510)).simplify(0.35)
            )
        else:
            assert f.tags.get("highway") == "construction"
            works[f.id] = coords(line.simplify(0.25))
    elif (
        f.is_way()
        and len(f.nodes) > 1
        and f.tags.get("highway")
        in ("footway", "steps", "pedestrian", "path", "cycleway")
    ):
        t = f.tags
        if (
            t.get("indoor") == "yes"
            or t.get("area") == "yes"
            or t.get("tunnel") == "yes"
            or t.get("footway") == "crossing"
        ):
            continue
        n = f.nodes[0]
        if (
            not n.location.valid()
            or not (-122.53 < n.lon < -122.36 and 37.702 < n.lat < 37.818)
            or not all(n.location.valid() for n in f.nodes)
        ):
            continue
        line = sh.LineString(
            np.column_stack(local(*zip(*[(n.lon, n.lat) for n in f.nodes])))
        )
        if t.get("level") in (None, "0", "1", "3"):
            trails.append((line, t.get("level"), t.get("highway")))
    elif f.is_area() and f.num_rings()[0]:
        t = f.tags
        ref = ("w" if f.from_way() else "r") + str(f.orig_id())
        if ref in surface_survey.AREAS:
            site = geometry(json.loads(fac.create_multipolygon(f))).buffer(0)
            surfaces[ref] = site
            if t.get("amenity") == "parking" or ref == "w807874996":
                decks.append(("parking", site))
            elif ref in {"w1292631339", "w24460896"}:
                decks.append(("yardPaving", site))
        if f.from_way() and f.orig_id() in {1108588303, 1202311110, 1202312170}:
            decks.append(("playMat", geometry(json.loads(fac.create_multipolygon(f))).buffer(0)))
        if f.from_way() and f.orig_id() in gateway_pools and t.get("leisure") == "swimming_pool":
            decks.append(("swimming", geometry(json.loads(fac.create_multipolygon(f))).buffer(0)))
        if not f.from_way() and f.orig_id() == 5504536:
            shell = geometry(json.loads(fac.create_multipolygon(f)))
            fort = fort_plan(max(parts(shell), key=lambda p: p.area))
        if f.from_way() and (f.orig_id() == alice_griffith.SITE or f.orig_id() in alice_griffith.CAPS):
            shell = geometry(json.loads(fac.create_multipolygon(f)))
            griffith[f.orig_id()] = max(parts(shell), key=lambda p: p.area).buffer(0)
        if f.from_way() and f.orig_id() in neighborhoods.BLOCKS:
            shell = geometry(json.loads(fac.create_multipolygon(f)))
            housing[f.orig_id()] = max(parts(shell), key=lambda p: p.area)
        if f.from_way() and f.orig_id() in yard_ways:
            shell = geometry(json.loads(fac.create_multipolygon(f)))
            shape = max(parts(shell), key=lambda p: p.area)
            yard[yard_ways[f.orig_id()]] = np.round(
                sh.orient_polygons(shape, exterior_cw=True).exterior.coords[:-1], 2
            ).tolist()
        if f.from_way() and f.orig_id() in soma_ways:
            shell = geometry(json.loads(fac.create_multipolygon(f)))
            soma[soma_ways[f.orig_id()]] = rings(
                max(parts(shell), key=lambda a: a.area)
            )[0]
        if not f.from_way() and f.orig_id() == 1652482:
            museum = max(
                parts(geometry(json.loads(fac.create_multipolygon(f)))),
                key=lambda p: p.area,
            )
        if f.from_way() and f.orig_id() == 30899551:
            concourse = geometry(json.loads(fac.create_multipolygon(f)))
        # Keep vegetation estimates off mapped water, active works and parking.
        if (
            (t.get("amenity") == "parking" and t.get("parking") != "underground")
            or t.get("landuse")
            in ("industrial", "landfill", "brownfield", "construction", "military")
            or t.get("natural") == "water"
        ):
            shape = geometry(json.loads(fac.create_multipolygon(f))).buffer(0)
            reserved.append(shape)
            if f.from_way() and f.orig_id() in shore_lots:
                layers["parking"].append((shape, None))
        k = part(t)
        if (
            not k
            or t.get("indoor") == "yes"
            or t.get("location") in ("indoor", "underground", "roof")
            or t.get("building")
        ):
            continue
        if t.get("level") not in (None, "0", "1", "3"):
            continue
        p = geometry(json.loads(fac.create_multipolygon(f))).buffer(0)
        if p.area < 3 or not city.contains(p.representative_point()):
            continue
        x, z = p.representative_point().coords[0]
        if x > 3000:
            continue
        i = f.orig_id()
        if i == roof_id and not f.from_way():
            roof = max(parts(p), key=lambda a: a.area)
        elif k == "park":
            if (
                i in skip
                or p.area < 200
                or t.get("level")
                or t.get("layer")
                or special.contains(p.representative_point())
            ):
                continue
            # Avoid double painting the custom landscape sectors.
            if (
                (-9300 < x < -4180 and 850 < z < 2225)
                or (-9800 < x < -7300 and -1000 < z < 400)
                or (-9450 < x < -7000 and 5350 < z < 8670 and p.area > 30000)
            ):
                continue
            parks[i] = p
        elif k == "track":
            # Require a mapped infield. Kezar and Rivera already have detailed tracks.
            if t.get("level") not in (None, "0") or ref in {"r7001625", "r7767876"}:
                continue
            lanes = t.get("lanes", "")
            for a in parts(p):
                if len(a.interiors) == 1 and not special.intersects(a):
                    tracks.append((a, int(lanes) if lanes.isdigit() else 0, i))
        elif k == "field":
            if (
                p.area < (12 if t.get("sport") == "four_square" else 64)
                or t.get("level")
                or special.contains(p.representative_point())
            ):
                continue
            for a in parts(p):
                sports.append((a, t.get("sport", "multi"), i))
        else:
            layers[k].append((p, t.get("level")))

assert roof is not None and museum is not None and concourse is not None
# Big park designations include neighborhoods, parking, roads and water. Keep
# only the mapped land cover and paths there instead of coloring the boundary.
mask = sh.union_all(list(parks.values()))
sh.prepare(mask)
data = defaultdict(list)
top = defaultdict(list)
for key, site in decks:
    data[key].extend(rings(a) for a in parts(site))
for i, p in parks.items():
    if p.area > 160000:
        continue
    key = "paving" if i in paved else "beach" if i == 2173408 else "park"
    data[key].extend(rings(a) for a in parts(p))
for k, items in layers.items():
    for p, level in items:
        if level == "3" and roof.intersects(p):
            top[k].extend(rings(a) for a in parts(p.intersection(roof)))
        elif level != "3" and mask.intersects(p):
            # Large lakes are already graded water meshes.
            if k == "pool" and p.area > 400:
                continue
            data[k].extend(rings(a) for a in parts(p.intersection(mask)))

for line, level, kind in trails:
    if level == "3" and line.intersects(roof):
        target, region = top, roof
    elif level != "3" and mask.intersects(line):
        target, region = data, mask
    else:
        continue
    for seg in sh.get_parts(line.intersection(region)):
        if seg.geom_type == "LineString" and seg.length > 1:
            target["walk" if kind != "steps" else "steps"].append(
                coords(seg.simplify(0.32))
            )
top["deck"] = [rings(roof)]
top["frame"] = frame(roof)

# Filter tree positions against paths, fields, structures and current survey
# rows. The overview bake checks all remaining trunks against road pavement.
trees = []
lots = []
low_candidates = []
roads = {}
detail = read("street-detail")
retired = retired_segments(detail)
parcel = griffith[alice_griffith.SITE]
sh.prepare(parcel)
for key in info["tiles"]:
    t = read(key)
    trees.extend(t["t"])
    low_candidates.extend(b for b in t["b"] if abs(b["top"]-b["base"]-9) < .01)
    for b in t["b"]:
        area = sh.Polygon(b["p"])
        if parcel.covers(area):
            cleared.append(b)
        elif b["id"] in surface_survey.SITES:
            removed[b["id"]] = b
        else:
            lots.append(area)
    for name, w, line in t["r"]:
        if replaced(name, line, retired):
            continue
        path = tuple(map(tuple, line))
        roads[path] = max(w, roads.get(path, 0))
for _, w, line, _ in detail["roads"] + detail["paths"]:
    roads[tuple(map(tuple, line))] = w
# The source also lists indoor courts and roof decks as outdoor fields.
# Defer those for inspection instead of painting through an occupied lot.
walls = sh.STRtree(lots)


def outdoor(p):
    hits = walls.query(p)
    if not len(hits):
        return True
    taken = sh.intersection(sh.buffer(walls.geometries.take(hits), 0), p)
    return sh.area(taken).sum() < p.area * 0.2


sports = [row for row in sports if row[2] != 500283910 and outdoor(row[0])]
tracks = [row for row in tracks if outdoor(row[0])]
# A paved apron extends between adjacent courts in the aerial views.
# Group nearby markings, excluding the grass fields and the stadium.
schools = [surfaces[ref] for ref in sorted(yards)]
for school in schools:
    hardscape = [
        p for p, sport, _ in sports
        if sport in {"tennis", "basketball", "four_square", "pickleball"}
        and school.covers(p.centroid)
    ]
    hardscape.extend(
        sh.Polygon(p.exterior) for p, _, i in tracks
        if i != 7767098 and school.covers(p.centroid)
    )
    # Parallel to the school block, even with a diagonal gap between courts.
    angle = frame(school)[4]
    for cluster in parts(sh.union_all([p.buffer(6.5) for p in hardscape])):
        box = rotate(cluster, -angle, origin=(0, 0), use_radians=True).envelope
        apron = rotate(box, angle, origin=(0, 0), use_radians=True).intersection(school.buffer(-2))
        data["yardPaving"].extend(rings(p) for p in parts(apron))
track_rows = []
for track, lanes, i in tracks:
    shell = sh.Polygon(track.exterior)
    width = 2 * track.area / track.length
    lines = []
    # Offset boundaries only where the mapped lane count fits the strip.
    if 1 < lanes <= 12 and 0.55 < width / lanes < 2:
        for j in range(1, lanes):
            for shape in parts(shell.buffer(-j * width / lanes)):
                lines.append(coords(shape.simplify(0.12).exterior)[:-1])
    track_rows.append({"rings": rings(track), "lines": lines, "id": i})
playing = [p for p, _, _ in sports + tracks] + [p for _, p in decks]
pts = sh.points(np.column_stack(local(*zip(*points))))
# The detailed Golden Gate Park bake already has the concourse paths and
# basins, but no survey trees inside its boundary.
pts = pts[sh.contains(mask, pts) | sh.contains(concourse, pts)]
elev = np.fromfile(world / "relief.bin", dtype="<i2").reshape(info["grid"][3], -1)
coastal_trees = coast_cover(
    parks,
    reserved + playing,
    walls,
    [(sh.LineString(path), w) for path, w in roads.items()],
    data,
    rings,
    np.concatenate((pts, sh.points(trees))),
    elev,
    info["grid"],
)
pts = np.concatenate((pts, coastal_trees))
# The mapped trees cover only part of the formal grove. Continue its rows
# on each side of the fountain axis, keeping the central and cross paths
# open. This is an illustrative planting pattern, not a tree inventory.
rows = []
for u in range(-96, 97, 8):
    for v in range(-32, 33, 8):
        if (
            not v
            or abs(u) < 8
            or (abs(u) < 16 and abs(v) < 16)
            or (abs(abs(u) - 48) < 8 and abs(v) < 14)
        ):
            continue
        rows.append(
            (
                -5445.8 + u * np.cos(0.572) + v * np.sin(0.572),
                1535.4 - u * np.sin(0.572) + v * np.cos(0.572),
            )
        )
# Illustrative plantings along the lawn edges at Crane Cove, clear of
# the slipway and beach, and on the outer edges of 22nd and Maryland.
rows.extend((1364 + i * 0.83, 3579 - 10 * i) for i in range(7))
rows.extend((1376 + i * 5.7, 3573 - 10 * i) for i in range(6))
rows.extend([(1395, 3433), (1402, 3454), (1422, 3460), (1383, 3418)])
rows.extend((1652 + i * 11, 4064 + i * 0.9) for i in range(7))
rows.extend((1655 - i * 0.96, 3902 + i * 11.9) for i in range(11))
rows = sh.points(rows)
nearby = sh.STRtree(pts).query(rows, predicate="dwithin", distance=5)[0]
pts = np.concatenate((pts, np.delete(rows, nearby)))
valid = np.ones(len(pts), dtype=bool)
for items, d in [
    (lots, 1.5),
    (sh.points(trees), 2.8),
    (playing, 1.2),
    ([sh.LineString(p) for p in data["walk"] + data["steps"]], 1.35),
    (
        [
            sh.LineString(p)
            for p in land["trail"]
            if len(p) > 1 and concourse.intersects(sh.LineString(p))
        ],
        1.35,
    ),
]:
    valid[sh.STRtree(items).query(pts, predicate="dwithin", distance=d)[0]] = False
pts = pts[valid]
# Remove duplicated survey locations and avoid placing trees in the water.
x, z, _, _, step = info["grid"]
seen = set()
for a, b in np.round(sh.get_coordinates(pts), 1):
    cell = (round(a / 3), round(b / 3))
    if cell in seen or elev[round((b - z) / step), round((a - x) / step)] < 40:
        continue
    seen.add(cell)
    data["trees"].append([a, b])
data["tracks"] = track_rows
data["fields"] = [
    {"rings": rings(p), "sport": s, "frame": frame(p), "id": i}
    for p, s, i in sorted(sports, key=lambda r: -r[0].area)
]
data["roof"] = dict(top)
# City Hall, Union Square monument and pavilions, Moscone North terrace,
# and two old worksite footprints under the west end of the bus deck.
assert set(yard) == set(yard_ways.values())
assert works.keys() == pier70.WORKS and shore
data["works"] = list(works.values())
data["yard"] = dict(yard, shore=shore)
assert fort
data["fort"] = fort
data["headlands"] = headlands()
data["harbor"] = harbor.record()
data["griffith"], previous = alice_griffith.plan(griffith, cleared)
data["sunnydale"] = sunnydale.plan()
data["housing"] = neighborhoods.building_plans(housing)
lidar = json.loads(gzip.decompress(Path("public/audit/lidar.json.gz").read_bytes()))
low_survey = json.loads(Path("docs/low-survey.json").read_bytes())
shallow = json.loads(Path("docs/shallow-survey.json").read_bytes())
data["low"] = neighborhoods.low_structures(
    city_pages(), low_candidates, lidar, low_survey["sites"], shallow["sites"]
)
data["yardRoofs"] = neighborhoods.YARD_ROOFS
data["omit"] = [
    *surface_survey.verify(removed, surfaces),
    *neighborhoods.OMIT,
    *parkway.OMIT,
    *sunnydale.OMIT,
    *previous,
    *wharf.OMIT,
    "0042980",  # low survey box across both Broderick stairs and drive
    "0000856",  # Fort Point with an open courtyard
    "0176306",  # Narrow sidewalk feature outside the wine shop on Clement
    *pier70.OMIT,
    # Embarcadero Center podiums, bridges, and the west bridge landing.
    "0000792",
    "0000158",
    "0000189",
    "0000734",
    "0166106",
    # Hotel and former pedestrian bridge across Kearny, Portsmouth
    # garage roof and the low buildings at the site of Park Tower.
    "0000664",
    "0000775",
    "0002719",
    "0024431",
    # Webster Street bridge, Grove Street between Davies and the Opera
    # House, and the old service shed on the Mission Bay parking aisles.
    "0006661",
    "0002499",
    "0003523",
    "0000041",
    "0170691",
    "0064206",
    "0070807",
    "0072637",
    "0072945",
    "0150242",
    "0000455",
    # Moscone West, South and its former overpass, museum, carousel and SFMOMA.
    "0000015",
    "0000028",
    "0000802",
    "0172506",
    "0001300",
    "0007865",
    "0000183",
    # The legacy surveys filled the space between facing buildings on
    # Minna and Emma. Both passages run between the remaining facades.
    "0004625",
    "0020270",
    "0001506",
    "0008413",
    # St. Mary’s nave, annex and forecourt, and the Peace Pagoda.
    "0000147",
    "0000375",
    "0000942",
    "0052027",
    # de Young, Academy of Sciences, Spreckels Temple of Music
    "0000063",
    "0000017",
    "0006337",
    # Former footprint across the east-west walk at Presidio Tunnel Tops.
    "0002752",
    # Parked cars and sidewalk on Quintara outside the school.
    "0157302",
]
data["museum"] = rings(museum)
assert len(soma) == len(soma_ways)
data["soma"] = soma
print(
    len(parks),
    "parks",
    {k: len(v) for k, v in data.items()},
    {k: len(v) for k, v in top.items()},
    top["frame"],
)
(world / "open-spaces.json").write_text(json.dumps(data, separators=(",", ":")))
