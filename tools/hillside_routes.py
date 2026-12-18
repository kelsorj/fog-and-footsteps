"""Narrow passages, stairways and service drives between surveyed buildings.

Coordinates are meters in the city grid. The municipal lines define whole
blocks, including paper extensions. Preserve mapped landings and bends and
fit the center of each narrow section between the surveyed walls.
"""

import numpy as np
import shapely as sh

RETIRED = {
    (359, -352, 359, -401),  # Cooper
    (1313, 638, 1357, 697),  # Zeno
    (-1446, 3572, -1409, 3575),  # Catherine
    (-3216, 5660, -3262, 5811),  # Ohlone
    (-5909, 6595, -5864, 6531),  # Ingleside
    (-3640, 3390, -3598, 3362),  # Copper
    (-6939, 7181, -6973, 7193),  # Parkmerced
    (-3477, 5948, -3496, 5992),  # Hamerton
    (-1306, -1683, -1262, -1572),  # Fort Mason
    (-4072, 8256, -4050, 8391),
    (-4050, 8391, -4033, 8494),
    # Golding Lane is undeveloped on both sides of Corbett, with a wall
    # at Market and a gate on the west block. No paved through route.
    # https://sfgazetteer.com/unsigned-streets-of-san-francisco.html
    (-3659, 3958, -3692, 3933),
    (-3692, 3933, -3764, 3929),
    # The Telegraph Hill flights turn outside the nominal street corridor.
    (564, -1024, 472, -1020),
    (472, -1020, 420, -1026),
    (678, -1024, 642, -1024),
    (642, -1024, 601, -1024),
    (601, -1024, 574, -1024),
    (683, -1128, 563, -1129),
    (563, -1129, 476, -1129),
    (-3263, 3147, -3261, 3116),  # Lamson
    (-5355, 3110, -5450, 3110),  # Moraga
    (-3759, 2699, -3757, 2751),
    (-3747, 2743, -3757, 2751),
    (-3757, 2751, -3764, 2796),  # Monument
    (-576, 5487, -638, 5499),  # Cosgrove
    (-3420, -1633, -3491, -1686),  # Birmingham
    (-9017, 1123, -8874, 1166),  # Golden Gate Park golf course
    (-953, 3449, -955, 3472),  # Treat
}

ROUTES = [
    (
        "Filbert Steps",
        1.85,
        [
            24658014,
            940067365,
            940067366,
            30518788,
            1574895242,
            1574895241,
            1574895243,
            1574895245,
            1574895244,
            1574895246,
            146039442,
            940067368,
            940067369,
            1157768096,
            1157768091,
            1437026592,
            1437026593,
            231596854,
            1437026591,
            1437026590,
            1437026589,
            1437026588,
            1473740040,
        ],
    ),
    (
        "Greenwich Steps",
        1.8,
        [28839856, 1437026581, 37126530, 48162927, 48162926, 1437026583],
    ),
    ("Pioneer Park", 1.6, [486234334, 486234333]),
    ("Cooper Aly", 1.05, [998074600, 8917385]),
    ("Zeno Pl", 4.2, [324914568]),
    ("Catherine Ct", 1, [1467275611]),
    ("Ohlone Way", 3.6, [8920119]),
    ("Ingleside Path", 1.65, [8916325]),
    ("Copper Aly", 1.65, [8919280]),
    ("Hamerton Ave", 1.85, [31861191]),
    ("Fort Mason 19", 4.5, [302293979, 1469188504]),
    ("Fort Mason 20", 4, [400124652, 302293977, 360346107, 302293967, 302293956]),
    ("Fort Mason", 1.9, [400124655]),
    ("Unnamed 070", 3.5, [8915346]),
    ("Monument Way", 1.7, [8918721]),
    ("Cosgrove St", 4, [8919632]),
    ("Birmingham Rd", 4.5, [69019748, 1418625823]),
    ("Golf Course Access", 4.6, [8916644, 563907955, 563907954, 563907953]),
    # Adjacent parts of these footways are picked up by the UPROW matcher.
    ("Unnamed 186", 1.8, [508000521]),
    ("Coronado St", 1.5, [679294804]),
]
PATHS = [
    ["Lamson Ln", 1.4, [[-3263.8, 3147], [-3263.3, 3136], [-3261.6, 3116]], "footway"],
    [
        "Moraga St",
        1.75,
        [
            [-5354.9, 3109.9],
            [-5370, 3106.5],
            [-5390, 3104.4],
            [-5441, 3100.8],
            [-5449.7, 3109.8],
        ],
        "footway",
    ],
]
ROADS = [
    # OSM 8915012 + 564946949 bend around the apartment corner.
    [
        "Unnamed 084",
        3.5,
        [[-6939.6, 7181.4], [-6953, 7185], [-6964, 7190], [-6974, 7193.3]],
        1,
    ],
    # The last portion of 25821953 stops short of the end of the city block.
    ["Treat Ave", 6, [[-953, 3449], [-955.1, 3459.6]], 1],
]
OFFSETS = {
    8917385: 1.27,
    324914568: -2.67,
    8920119: 2.35,
    8916325: -1.4,
    8919280: -1.52,
    31861191: 1.7,
}


def align(way, line):
    if way == 998074600:
        # The 2.2 m projection on the west wall leaves just over a meter.
        return sh.LineString(
            [
                (358, -352.9),
                (358.1, -381),
                (358.46, -384.6),
                (358.46, -387.3),
                (358.13, -392),
                (358.2, -394.3),
            ]
        )
    if way == 231596854:
        # Clear the northeast corner of the building on the lower landing.
        return sh.LineString(
            [
                (681, -1016.5),
                (679.7, -1017.4),
                (672.9, -1017.3),
                (666.2, -1028.2),
                line.coords[-1],
            ]
        )
    if way == 1467275611:
        # Catherine Court narrows to a doorway at the private end.
        return sh.LineString([(-1419, 3573.0), (-1431, 3571.95), (-1447.9, 3570.5)])
    if way in OFFSETS:
        return line.offset_curve(OFFSETS[way])
    if way == 8915346:
        return sh.LineString(
            [
                line.coords[0],
                (-4073.6, 8265),
                (-4071.9, 8275),
                (-4068, 8284),
                *list(line.coords)[1:],
            ]
        )
    if way == 508000521:
        return sh.LineString([line.coords[0], (-739, 5024.2), (-730, 5021.1)])
    if way == 679294804:
        # The approach ends at the entrance, inside the parcel.
        return sh.LineString([(305.7, 8473.3), line.coords[-1]])
    return line


def garden_extent(paths):
    """Estimated planting beds along four garden stairways.

    Only the centerlines are measured. Clip the silhouettes to the space
    between facades and keep all foliage bases outside the walking routes.
    """
    beds = []
    for name, _, path, _ in paths:
        x, z = path[0]
        if name in ("Filbert Steps", "Greenwich Steps", "Vulcan Stwy"):
            radius = 10 if name != "Vulcan Stwy" else 7
        elif name == "Moraga St" and -6236 < x < -6151 and 3028 < z < 3037:
            radius = 13
        else:
            continue
        beds.append(sh.LineString(path).buffer(radius, quad_segs=4))
    return sh.union_all(beds)


def stair_gardens(zone, paths, asphalt, walls):
    """Exclude the pavement, sidewalks, paths and surveyed walls."""

    sh.prepare(zone)
    gaps = []
    for path, w in asphalt.items():
        p = sh.LineString(path)
        if sh.dwithin(zone, p, w / 2 + 3.3):
            gaps.append(p.buffer(w / 2 + 3.3))
    for _, w, path, _ in paths:
        p = sh.LineString(path)
        if sh.dwithin(zone, p, w / 2 + 0.4):
            gaps.append(p.buffer(w / 2 + 0.4))
    gaps.extend(
        sh.Polygon(p).buffer(0.35) for p in walls if sh.intersects(zone, sh.Polygon(p))
    )
    clear = zone.difference(sh.union_all(gaps)).simplify(0.12)
    return [
        [np.round(ring.coords, 2).tolist() for ring in sh.get_rings(p)]
        for p in sh.get_parts(clear)
        if p.area > 3
    ]
