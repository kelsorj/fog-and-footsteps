"""Build public street detail from the same ODbL extract as landscapes.py.

The city routing graph collapses divided carriageways into a common node.
Keep mapped carriageways continuous and match crossings to the pavement we
actually render. Use only mapped surface parking, never structures or garages.
"""

import json
from collections import defaultdict
from pathlib import Path

import neighborhoods
import numpy as np
import osmium
import parkway as presidio
import presidio_roads
import shapely as sh
from crossings import crossing_trims
from freeway_routes import OVERPASSES
from geo import geometry, local
from hillside_routes import garden_extent, stair_gardens
from south_edge import surface_streets
from street_layers import RightsOfWay, city_layers
from street_revisions import (
    RECESSES,
    RETIRED,
    ROUTES,
    SURVEY_PATHS,
    SURVEY_ROADS,
    align,
    endpoints,
    ground_plans,
)
from street_rules import replaced
from transit import DATA
from west_approach import WAY_IDS, approach

pier_access = None
amador = None
parkway_lines = {}
golden_lines = {}
revisions = {i: (name, width) for name, width, ways in ROUTES for i in ways}
rights = RightsOfWay(city_layers())
retire = RETIRED | rights.blocks.keys()
walkways = []
freeway = {}
surface = []
southern_ways = []
banks = defaultdict(lambda: defaultdict(list))
bridge_names = {}
bridge_ids = {i for group in OVERPASSES.values() for i in group}

world = Path("public/world")
keys = set(json.loads((world / "index.json").read_text())["tiles"])
roads, crossings, promenade, parking, summit = [], [], [], [], {}
# Surface approaches stop at the Broadway tunnel mouths. Mapped lanes
# replace full-width survey streets, including two pedestrian passages.
alleys = {
    "Robert Kirk Ln": (3.0, [8917030]),
    "Mark Ln": (1.7, [8919703]),
    "Harlan Pl": (3.0, [8921110, 721174651]),
    "Emma St": (3.4, [8921336]),
    "Old Chinatown Ln": (1.8, [8917308]),
    "Ross Aly": (2.4, [8917474, 1559829851]),
    "Keyes Aly": (2.7, [8920879]),
    "Turk Murphy Ln": (3.4, [8918974, 693883748]),
    "Winter Pl": (2.9, [8916638]),
    "August Aly": (2.7, [8922665]),
}
upper_broadway = {
    8918983,
    8918992,
    26938257,
    26938293,
    26938338,
    30028988,
    72981813,
    87376666,
    563092519,
    1349389964,
    1349389965,
}
# Unnamed service alleys on the north side of Sloat. OSM has no sidewalks
# here. Estimate the pavement from the gaps between the rear garages.
# The eastern stub stops inside the block, short of Crestlake.
sloat_alleys = {
    39211261: 3.6,
    39211268: 2.5,
    39211347: 3.6,
    39211361: 3.6,
    39211369: 3.2,
}
approaches = {
    "Service alley": list(sloat_alleys),
    **{name: ids for name, (_, ids) in alleys.items()},
    "Broadway": [
        *upper_broadway,
        26938401,
        87297166,
        133376103,
        8921173,
        417092428,
        85644944,
        87297169,
        1553078909,
        1553078910,
        26938247,
    ],
    "Minna St": [693633429, 24306388],
    "Halleck St": [159831985],
    "Graham St": [854340576, 682030994],
    "French Ct": [8922752],
    "Sansome St": [997431147, 399156533, 1218560883],
    "Chestnut St": [997431149, 196831109],
    "Lombard St": [793183572, 88142685],
    "Christmas Tree Point Rd": [620169740, 1529986056, 60430757],
    "Twin Peaks Blvd": [
        1238141408,
        1558999975,
        1558999974,
        917310152,
        970235555,
        1386680301,
    ],
}
by_id = {i: name for name, ids in approaches.items() for i in ids}
details = {
    "wall": 101522936,
    "yard": 894143999,
    "station": 273892710,
    "north": 101523335,
    "inner": 46944752,
    "west": 894478070,
    "east": 894478071,
}
paths = {
    498743127,
    499804868,
    499804869,
    278917413,
    278919404,
    1002417081,
    24549250,
    225269886,
    225269882,
}
services = {46944751, 46944753}
frontage = {
    # The city graph carries only the opposite carriageway by the 3rd
    # Street split. Restore the missing southbound street and the short
    # connections at the other ramp mouths beyond the routing strokes.
    549278886: ("Bayshore Blvd", 5),
    26786450: ("Bayshore Blvd", 5),
    255351707: ("Bayshore Blvd", 8),
    525066119: ("Bayshore Blvd", 11),
    397094264: ("Bayshore Blvd", 8),
    397094263: ("Bayshore Blvd", 8),
    397094265: ("Bayshore Blvd", 8),
    397094266: ("Bayshore Blvd", 8),
    186398871: ("Hester Ave", 5),
    48196912: ("Bayshore Blvd", 8),
    27659928: ("5th St", 9),
    8916210: ("Jerrold Ave", 5),
    113511445: ("Sterling St", 5.5),
    135110259: ("Rincon St", 5.5),
    617731168: ("Transbay Bus Ramp", 3.8),
    617731169: ("Transbay Bus Ramp", 3.8),
}
benches = {1035898442, 1035898445, 1035898446, 1035898447, 1035898448}
summit.update(trails=[], drives=[], benches=[])


def coords(g, tolerance=0.22):
    return np.round(g.simplify(tolerance).coords, 1).tolist()


for f in osmium.FileProcessor(".cache/SanFrancisco.osm.pbf").with_locations():
    if not f.is_way() or len(f.nodes) < 2 or not f.nodes[0].location.valid():
        continue
    n = f.nodes[0]
    if not (-122.52 < n.lon < -122.355 and 37.7 < n.lat < 37.837):
        continue
    i, t = f.id, f.tags
    if (
        i not in WAY_IDS
        and n.lat < 37.784
        and not t.get("tunnel")
        and t.get("highway")
        in (
            "primary",
            "secondary",
            "tertiary",
            "residential",
            "unclassified",
            "primary_link",
            "trunk_link",
        )
    ):
        p = list(zip(*local(*zip(*[(q.lon, q.lat) for q in f.nodes]))))
        surface.append(sh.LineString(p))
        if t.get("name"):
            banks[t["name"]][p[0]].append(p)
            banks[t["name"]][p[-1]].append(p[::-1])
        if n.lat < 37.714 and t.get("name") and not t.get("bridge"):
            lanes = t.get("lanes", "")
            count = int(lanes) if lanes.isdigit() else (1 if t.get("oneway") == "yes" else 2)
            southern_ways.append((t["name"], t["highway"], max(1, min(5, count)), surface[-1]))
    cross = t.get("footway") == "crossing"
    lot = (
        t.get("amenity") == "parking"
        and t.get("parking") == "surface"
        and not t.get("building")
        and f.is_closed()
    )
    waterfront = t.get("name") == "The Embarcadero" and t.get("highway") in (
        "primary",
        "secondary",
        "tertiary",
        "residential",
        "unclassified",
    )
    walk = (
        t.get("name", "").startswith("Herb Caen Way") and t.get("highway") == "footway"
    )
    if not (
        lot
        or cross
        or waterfront
        or walk
        or i == 1351426232
        or i in presidio.WAYS
        or i in presidio_roads.WAYS
        or i in revisions
        or i in frontage
        or i in WAY_IDS
        or i in by_id
        or i in details.values()
        or i in paths | services | benches
    ):
        rights.collect(f, roads, walkways)
        continue
    a = np.array([(p.lon, p.lat) for p in f.nodes])
    line = sh.LineString(np.column_stack(local(*a.T)))
    x, z = line.coords[0]
    if i not in WAY_IDS and f"{int(x // 250)}_{int(z // 250)}" not in keys:
        continue
    if i == 1351426232:
        pier_access = line
    elif i in presidio_roads.WAYS:
        golden_lines[i] = line
    elif i in presidio.WAYS:
        parkway_lines[i] = line
    elif i in WAY_IDS:
        if i in bridge_ids and t.get("name"):
            bridge_names[i] = t["name"]
        default = "2" if i in bridge_ids and t.get("oneway") != "yes" else "1"
        freeway[i] = (
            line,
            int(t.get("lanes", default).split(";")[0]),
            int(t.get("layer", "1" if "bridge" in t else "0")),
        )
    elif i in revisions:
        name, width = revisions.pop(i)
        line = align(i, line)
        if t.get("highway") in ("steps", "footway", "pedestrian", "cycleway", "path"):
            walkways.append([name, width, coords(line, 0.07), t.get("highway")])
        else:
            lanes = 3 if name.startswith("Hwy 101 ") else 1
            roads.append([name, width, coords(line, 0.07), lanes])
    elif i in frontage:
        name, width = frontage[i]
        roads.append([name, width, coords(line), 1])
    elif i in by_id or waterfront:
        name = by_id.get(i, "The Embarcadero")
        lanes = int(t.get("lanes", "2").split(";")[0]) if waterfront else 0
        width = {
            "Halleck St": 9,
            "Graham St": 9,
            "French Ct": 7,
            "Sansome St": 11,
            "Chestnut St": 10,
            "Lombard St": 13,
            "Christmas Tree Point Rd": 6.4,
            "Twin Peaks Blvd": 6,
        }.get(name, round(3.2 * lanes + 2.5, 1))
        if name in alleys:
            width = alleys[name][0]
        if i in sloat_alleys:
            assert t.get("service") == "alley" and t.get("sidewalk") == "no"
            width, lanes = sloat_alleys[i], 1
        if name == "Broadway":
            width, lanes = (6.2, 0) if i in upper_broadway else (7.6, 2)
        if name == "Minna St":
            width = 6.5
            if i == 693633429:
                line = sh.LineString([*line.coords, (33.28, 1169.47)])
        roads.append([name, width, coords(line), lanes])
    elif cross:
        marking = t.get("crossing:markings")
        if (
            t.get("crossing") in ("no", "unmarked", "informal")
            or marking == "no"
            or t.get("bridge")
            or t.get("tunnel")
        ):
            continue
        if not marking and t.get("crossing") not in (
            "marked",
            "ladder",
            "zebra",
            "uncontrolled",
            "traffic_signals",
        ):
            continue
        crossings.append((line, marking in ("lines", "lines:paired")))
    elif walk:
        promenade.append(coords(line))
    elif i in details.values():
        summit[next(k for k, v in details.items() if i == v)] = coords(line)
    elif i in paths:
        summit["trails"].append(coords(line))
    elif i in services:
        summit["drives"].append(coords(line))
    elif i in benches:
        summit["benches"].append(coords(line))
    # Existing authored parking already covers the mall, parks and VA.
    elif (
        lot
        and line.is_ring
        and sh.Polygon(line).area > 90
        and not (
            (x < -6700 and 5350 < z < 7000)
            or (x < -7270 and -980 < z < 450)
            or (x < -4300 and 850 < z < 2150)
        )
    ):
        parking.append(coords(line, 0.5))
assert details.keys() <= summit.keys() and len(roads) > 110
# A second copy of a city segment may appear in each bordering tile.
assert not revisions, revisions
plaza, spans = presidio.build(parkway_lines, roads)
rights.finish(walkways)
walkways.extend(SURVEY_PATHS)
roads.extend(SURVEY_ROADS)
recesses = {}
retired = {}
# Some paper streets are entirely offshore and only occur in the inset.
retired_points = {
    code: (*p.coords[0], *p.coords[-1]) for code, (p, _) in rights.blocks.items()
}
asphalt = {}
obstacles = []
garden_walls = []
southern_walls, southern_roads = [], []
gardens = garden_extent(walkways)
sh.prepare(gardens)
corridor = sh.STRtree([p for p, _, _ in freeway.values()])
for key in sorted(keys):
    tile = json.loads((world / (key + ".json")).read_text())
    for lot in tile["b"]:
        if lot["id"] in RECESSES:
            recesses[lot["id"]] = lot["p"]
    i, j = map(int, key.split("_"))
    bounds = sh.box(i * 250, j * 250, i * 250 + 250, j * 250 + 250)
    if j >= 31:
        southern_walls.extend(sh.Polygon(lot["p"]) for lot in tile["b"])
        southern_roads.extend((name, sh.LineString(p)) for name, _, p in tile["r"])
    if sh.dwithin(gardens, bounds, 120):
        garden_walls.extend(lot["p"] for lot in tile["b"])
    if len(
        corridor.query(
            bounds,
            predicate="dwithin",
            distance=170,
        )
    ):
        obstacles.extend(sh.Polygon(lot["p"]) for lot in tile["b"])
    for name, w, p in tile["r"]:
        code = endpoints(p)
        if code == (2599, 6127, 1204, 5391):
            amador = p
        if code in RETIRED:
            assert retired.setdefault(code, name) == name
            retired_points[code] = (*p[0], *p[-1])
        if replaced(name, p, retire):
            continue
        asphalt[tuple(map(tuple, p))] = w
assert amador and pier_access is not None
roads.append(neighborhoods.pier_access(amador, pier_access))
assert retired.keys() == RETIRED, RETIRED - retired.keys()
# The inset rounds from full precision. A junction at 1719.50 m on the
# centimeter grid may round to 1719 m there, e.g. Humboldt at Delaware.
# Only alias an unambiguous match at both ends within the rounding error.
inset = {
    endpoints(line)
    for line in json.loads(Path("public/transit/map.json").read_text())["streets"]
}
inset_aliases = {}
for code in sorted(retire - inset):
    matches = [
        key
        for key in inset
        if all(abs(a - b) <= 0.5 for a, b in zip(key, retired_points[code]))
    ]
    assert len(matches) == 1 and matches[0] not in retire, (code, matches)
    key = ",".join(map(str, matches[0]))
    assert key not in inset_aliases
    inset_aliases[key] = ",".join(map(str, code))
islands = json.loads((world / "islands.json").read_text())
roads.extend(islands["roads"])
areas = json.loads((DATA / "neighborhoods.json").read_text())["features"]
roads.extend(surface_streets(
    southern_ways, southern_roads, southern_walls,
    [geometry(f["geometry"]).buffer(0) for f in areas],
))
for name, w, p, _ in roads:
    asphalt[tuple(map(tuple, p))] = w
west, north, nx, nz, res = json.loads((world / "index.json").read_text())["grid"]
relief = np.fromfile(world / "relief.bin", dtype="<i2").reshape(nz, nx) / 100


def ground(x, z):
    u, v = (x - west) / res, (z - north) / res
    i, j = int(u), int(v)
    a, b = u - i, v - j
    return (1 - b) * ((1 - a) * relief[j, i] + a * relief[j, i + 1]) + b * (
        (1 - a) * relief[j + 1, i] + a * relief[j + 1, i + 1]
    )


obstacles.extend(
    sh.LineString(p).buffer(w / 2)
    for p, w in asphalt.items()
    if len(corridor.query(sh.LineString(p), predicate="dwithin", distance=170))
)
streets = {i: banks[bridge_names.get(i)] for i in bridge_ids}
decks = approach(
    freeway, islands["span"]["west"], ground, obstacles, streets, sh.STRtree(surface)
)
summit["clearance"] = [
    p for p in asphalt if sh.LineString(p).intersects(sh.box(-4100, 3370, -3740, 3720))
]
surfaces = [
    sh.LineString(p).buffer(w / 2 - 0.32, quad_segs=3) for p, w in asphalt.items()
]
index = sh.STRtree(surfaces)
marks = []
for line, parallel in crossings:
    hits = index.query(line, predicate="intersects")
    if not len(hits):
        continue
    pieces = line.intersection(sh.union_all([surfaces[k] for k in sorted(hits)]))
    for part in sh.get_parts(pieces):
        if part.length < 2.5 or part.length > 70:
            continue
        # A refuge or rail median splits a crossing. Never extend across it.
        a, b = np.round([part.coords[0], part.coords[-1]], 1)
        if np.linalg.norm(a - b) < 0.94 * part.length:
            continue
        marks.append([*a, *b, int(parallel)])

# The last ten metres of the survey line cross the level intersection.
# End the steps and their rails at the first riser above the sidewalk.
for name, _, line, kind in walkways:
    if name == "Mandalay Ln" and kind == "steps" and len(line) == 2 and line[-1][0] == -6176.1:
        line[-1] = [-6165.95, 3660.1]
    # Ortega's upper lane continues past both flights. Stop the rails
    # on the uphill side of its sidewalk, clear of the traveled way.
    if kind == "steps" and name == "Aerial Way" and line[-1][0] == -5825.2:
        line[-1] = [-5829.2, 3430.5]
    if kind == "steps" and name == "Cascade Walk" and line[-1][0] == -5945.3:
        line[-1] = [-5946.4, 3252.8]

data = {
    "source": "© OpenStreetMap contributors, ODbL 1.0 https://www.openstreetmap.org/copyright",
    "roads": roads,
    "retired": sorted(retire),
    "insetAliases": inset_aliases,
    "paths": walkways,
    "stairGardens": stair_gardens(gardens, walkways, asphalt, garden_walls),
    "groundPlans": ground_plans(
        json.loads(Path("src/stonestown.json").read_text()), recesses
    ),
    "approach": decks,
    "parkway": presidio.decks(spans, roads, ground),
    "golden": presidio_roads.build(golden_lines, ground, [
        sh.LineString(p).buffer(w / 2)
        for p, w in asphalt.items()
        if any(-5700 < x < -4400 and -2600 < z < -200 for x,z in p)
    ]),
    "parkwayTunnels": presidio_roads.tunnels(golden_lines),
    "toll": plaza,
    "marks": marks,
    "trims": crossing_trims(marks),
    "walks": promenade,
    "parking": parking,
    "summit": summit,
}
# SFMTA lists a continental crossing at 21105000. October 2023
# Mapillary views 343377941399067 and 852637996439409 show the east
# arm. Keep the ramp axis beyond both gutters, insetting just the bars.
data["trims"][len(data["marks"])] = [1.21, 1.13]
data["marks"].append([-858.52, 5338.6, -860.94, 5353.22, 0])

# Mayflower ends in a garden behind the Bradford sidewalk. The survey
# connection continued into traffic. Approximate planting edges and the
# narrow timber entrance from the October 2023 Mapillary panoramas
# 3601030653550223 and 1423683854861242. Leave the pavement clear.
for index, (name, _, line, kind) in enumerate(data["paths"]):
    if name == "Mayflower St" and kind == "steps" and line == [[-928.6, 5427.5], [-886.1, 5436.6]]:
        data["paths"][index] = [
            name, 1.24, [line[0], [-917, 5429], [-906, 5430.5], [-893.2, 5433.1]], kind
        ]
        data["stairGardens"].extend([
            [[[-917, 5423.9], [-892.6, 5429.6], [-893.1, 5431.9], [-906, 5429.3], [-917, 5427.8]]],
            [[[-917, 5430.2], [-906, 5431.7], [-893.6, 5434.3], [-895, 5438.1], [-917, 5433.4]]],
            [[[-876.8, 5432.9], [-866.9, 5435], [-869.5, 5445], [-879.9, 5442.6]]],
        ])
        break
print({k: len(v) for k, v in data.items()})
(world / "street-detail.json").write_text(
    json.dumps(data, separators=(",", ":")) + "\n"
)
