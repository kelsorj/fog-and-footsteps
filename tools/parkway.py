"""Presidio Parkway grade separations. IDs refer to the local OSM extract."""

import numpy as np
import shapely as sh
from shapely.ops import substring

RETIRED = {
    # Superseded Lincoln alignment cuts across the parkway bank. The
    # surviving route follows the curve via (-4043,-1762) to the south.
    (-4002, -1744, -4105, -1790),
    (-5552, -2554, -5466, -2598),  # covered Toll Plaza Tunnel
    (-5552, -2554, -5507, -2484),
    (-3462, -1833, -3710, -1860),  # former Doyle Drive and Marina junction
    (-3320, -1649, -3710, -1860),
    (-3320, -1649, -3462, -1833),
    (-3462, -1833, -3556, -1771),
    (-3179, -1931, -3462, -1833),
    (-3629, -1694, -3556, -1771),
    (-3471, -1711, -3556, -1771),
}
# Old survey 0001323 joins the patrol building and canopy. The obsolete
# shed 0006698 intersects Girard and bridge 1094419695.
OMIT = ["0001323", "0006698"]
PATROL = 112072211
BOOTHS = range(1387335714, 1387335722)
ISLANDS = range(1560010121, 1560010129)
TUNNEL = 1525327158
# Distinct single lanes split before the toll and merge back beyond it.
FAN = [
    1560010117,
    1560010120,
    1560010129,
    1560010130,
    1560010131,
    1560010132,
    1560010133,
    1560010134,
]
EXIT = [
    1568134554,
    1568134555,
    1568134556,
    1568134557,
    1564594100,
    1568134558,
    1568134559,
    1568134560,
]
# Road name, width, lane count, ordered ways. Join consecutive ways to
# avoid seams at changes of tags and duplicate tunnel facades.
SURFACE = [
    ("Merchant Rd", 7, 2, [1525327147, 1525327150]),
    ("Hwy 101 Southbound", 12, 3, [364469663, 778988059]),
    ("Hwy 101 Northbound", 9, 2, [349663308, 778988058]),
    ("Hwy 101 Southbound Ramp", 8, 2, [364469664, 778988052]),
    ("Girard Rd exit", 8, 2, [238749618, 510976347]),
    ("Girard Rd exit", 4, 1, [423460322, 1418637346, 562765692]),
    ("Girard Rd", 5, 1, [792996600, 546027250, 135116225, 1418637345]),
    ("Girard Rd", 5, 1, [349736600]),
    ("Girard Rd", 9, 3, [355526646]),
    ("Girard Rd", 7, 2, [546027240, 792996606, 364472579, 478789266]),
    ("Girard Rd", 7, 2, [478789265, 355526648, 546027235, 546027232]),
    ("Girard Rd", 7, 2, [546027238, 167952608]),
    ("Gorgas Ave", 7, 2, [1418625821, 546027257, 498269730]),
    ("Girard Rd", 4, 1, [514139249]),
    ("Girard Rd", 4, 1, [364472581]),
    ("Marina Blvd Ramp", 4, 1, [167952606, 792996608]),
    ("Marina Blvd Ramp", 4, 1, [510976348, 792996607]),
    ("Marina Blvd Ramp", 4, 1, [355526645, 546027230]),
    ("Girard Rd Ramp", 4, 1, [360397229]),
    ("Presidio Parkway Ramp", 4, 1, [349663311]),
]
# Extend the elevated stations into the approach embankments. Endpoints
# land flush with pavement, leaving Girard completely open underneath.
BRIDGES = [
    ("Presidio Parkway Southbound", 12, 3, [349663309, 197885220, 778988065, 778988055]),
    (
        "Presidio Parkway Northbound",
        9,
        2,
        [792996610, 167952615, 1153993073, 944184384, 778988067, 778988056, 349663310],
    ),
    ("Presidio Parkway Northbound Ramp", 6, 1, [1418637347, 546027231, 167952607, 926618292]),
    ("Presidio Parkway Southbound Ramp", 8, 2, [349663312]),
]
WAYS = {
    PATROL,
    TUNNEL,
    *BOOTHS,
    *ISLANDS,
    *FAN,
    *EXIT,
    *(i for *_, ids in SURFACE + BRIDGES for i in ids),
}


def build(ways, roads):
    assert WAYS == ways.keys(), WAYS - ways.keys()

    def chain(ids):
        points = list(ways[ids[0]].coords)
        for i in ids[1:]:
            assert points[-1] == ways[i].coords[0], i
            points.extend(list(ways[i].coords)[1:])
        return sh.LineString(points)

    def coords(line):
        return np.round(line.coords, 2).tolist()

    for name, width, lanes, ids in SURFACE:
        p = coords(chain(ids))
        # Tie the ends back into the existing centimetre survey graph.
        if ids[0] == 1525327147:
            p[-1] = [-5507.2, -2484.3]
        if ids[0] == 792996600:
            p[-1] = [-3629, -1694]
        if ids[0] == 349736600:
            p[0] = [-3629, -1694]
        if ids[0] == 478789265:
            p.insert(0, [-3179, -1931])
        roads.append([name, width, p, lanes])
    for start, end in zip(FAN, EXIT):
        p = coords(chain([start, end]))
        # The shared abutment route in street_detail uses decimetre precision.
        p[0] = np.round(ways[start].coords[0], 1).tolist()
        p[-1] = [-5496.08, -2545.69]
        roads.append(["Golden Gate Toll Plaza", 3.7, p, 1])

    spans = []
    for name, width, lanes, ids in BRIDGES:
        line = chain(ids)
        if ids[0] == 349663309:
            limit = ways[349663309].length + 83
            p = coords(substring(line, limit, line.length))
            p[-1] = [-3219.02, -1507.28]
            roads.append([name, width, p, lanes])
            line = substring(line, 0, limit)
        if ids[0] == 792996610:
            start = line.project(sh.Point(-3320, -1649))
            limit = line.length - ways[349663310].length - 82
            p = coords(substring(line, start, limit))
            p[0] = [-3320, -1649]
            roads.append([name, width, p, lanes])
            line = substring(line, limit, line.length)
        spans.append((name, width, lanes, line))
    return {
        "patrol": coords(ways[PATROL])[:-1],
        "booths": [coords(ways[i])[:-1] for i in BOOTHS],
        "islands": [coords(ways[i])[:-1] for i in ISLANDS],
        "tunnel": coords(ways[TUNNEL]),
    }, spans


def decks(spans, roads, ground):
    nearby = sh.union_all(
        [
            sh.LineString(p).buffer(w / 2)
            for _, w, p, _ in roads
            if -3900 < p[0][0] < -3100 and -2010 < p[0][1] < -1480
        ]
    )
    result = []
    for name, width, lanes, line in spans:
        a, b = ground(*line.coords[0]), ground(*line.coords[-1])
        # Elevations are estimates between sampled ground and the high
        # point over Girard. The short exit structure crosses a low swale.
        peak = 10.65 if "Ramp" not in name else 5.05 if line.length < 60 else 7.8
        ramp = min(94 if "Ramp" not in name else 63, line.length / 2)
        points, supports = [], []
        last = 0
        for d in np.linspace(0, line.length, int(np.ceil(line.length / 4)) + 1):
            p = line.interpolate(d)
            height = min(
                peak,
                a + (peak - a) * d / ramp,
                b + (peak - b) * (line.length - d) / ramp,
            )
            points.append(
                [
                    round(p.x, 2),
                    round(p.y, 2),
                    round(float(height), 2),
                    width / 2,
                    lanes,
                    3,
                ]
            )
            if (
                d - last >= 32
                and height - ground(p.x, p.y) > 4.5
                and p.distance(nearby) > 3
            ):
                supports.append([len(points) - 1, 0, 0])
                last = d
        result.append({"name": name, "points": points, "supports": supports})
    return result
