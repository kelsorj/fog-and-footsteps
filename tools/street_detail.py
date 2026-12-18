"""Build public street detail from the same ODbL extract as landscapes.py.

The city routing graph collapses divided carriageways into a common node.
Keep mapped carriageways continuous and match crossings to the pavement we
actually render. Use only mapped surface parking, never structures or garages.
"""

import json
from collections import defaultdict
from pathlib import Path

import numpy as np
import osmium
import shapely as sh
from freeway_routes import OVERPASSES
from geo import local
from street_rules import replaced
from west_approach import WAY_IDS, approach

freeway = {}
surface = []
banks = defaultdict(lambda: defaultdict(list))
bridge_names = {}
bridge_ids = {i for group in OVERPASSES.values() for i in group}

world = Path("public/world")
keys = set(json.loads((world / "index.json").read_text())["tiles"])
roads, crossings, promenade, parking, summit = [], [], [], [], {}
approaches = {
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
        or i in frontage
        or i in WAY_IDS
        or i in by_id
        or i in details.values()
        or i in paths | services | benches
    ):
        continue
    a = np.array([(p.lon, p.lat) for p in f.nodes])
    line = sh.LineString(np.column_stack(local(*a.T)))
    x, z = line.coords[0]
    if i not in WAY_IDS and f"{int(x // 250)}_{int(z // 250)}" not in keys:
        continue
    if i in WAY_IDS:
        if i in bridge_ids and t.get("name"):
            bridge_names[i] = t["name"]
        default = "2" if i in bridge_ids and t.get("oneway") != "yes" else "1"
        freeway[i] = (
            line,
            int(t.get("lanes", default).split(";")[0]),
            int(t.get("layer", "1" if "bridge" in t else "0")),
        )
    elif i in frontage:
        name, width = frontage[i]
        roads.append([name, width, coords(line), 1])
    elif i in by_id or waterfront:
        name = by_id.get(i, "The Embarcadero")
        lanes = int(t.get("lanes", "2").split(";")[0]) if waterfront else 0
        width = {
            "Sansome St": 11,
            "Chestnut St": 10,
            "Lombard St": 13,
            "Christmas Tree Point Rd": 6.4,
            "Twin Peaks Blvd": 6,
        }.get(name, round(3.2 * lanes + 2.5, 1))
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
asphalt = {}
obstacles = []
corridor = sh.STRtree([p for p, _, _ in freeway.values()])
for key in sorted(keys):
    tile = json.loads((world / (key + ".json")).read_text())
    i, j = map(int, key.split("_"))
    if len(
        corridor.query(
            sh.box(i * 250, j * 250, i * 250 + 250, j * 250 + 250),
            predicate="dwithin",
            distance=170,
        )
    ):
        obstacles.extend(sh.Polygon(lot["p"]) for lot in tile["b"])
    for name, w, p in tile["r"]:
        if replaced(name, p):
            continue
        asphalt[tuple(map(tuple, p))] = w
islands = json.loads((world / "islands.json").read_text())
roads.extend(islands["roads"])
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
data = {
    "source": "© OpenStreetMap contributors, ODbL 1.0 https://www.openstreetmap.org/copyright",
    "roads": roads,
    "approach": decks,
    "marks": marks,
    "walks": promenade,
    "parking": parking,
    "summit": summit,
}
print({k: len(v) for k, v in data.items()})
(world / "street-detail.json").write_text(
    json.dumps(data, separators=(",", ":")) + "\n"
)
