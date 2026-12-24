"""Individual survey blocks superseded by mapped streets, paths and new sites.

The inset keeps the original point order but rounds to meters and expands
street suffixes. Use both junctions as the key. Check uniqueness and the
presence of every source way at bake time, before publishing replacements.
"""

import math

import hillside_routes
import neighborhoods
import numpy as np
import parkway as presidio
import pier70
import shapely as sh
import sunnydale


def endpoints(line):
    return tuple(math.floor(v + 0.5) for p in (line[0], line[-1]) for v in p)


RETIRED = {
    (-33, -203, -32, -303),  # Codman Place stops at the stairs above Washington.
    *hillside_routes.RETIRED,
    *presidio.RETIRED,
    *neighborhoods.RETIRED,
    *pier70.RETIRED,
    *sunnydale.RETIRED,
    (-333, -1979, -530, -2212),  # Pier 45 valley road
    # Jefferson Street is the north end of Jones. Hyde continues on foot.
    (-441, -1864, -441, -1940),
    (-735, -1864, -735, -1968),
    (-735, -1968, -735, -1999),
    (-735, -1968, -588, -1969),  # Tonquin survey line across the harbor
    (-587, -1864, -588, -1969),  # Leavenworth
    (-465, -1864, -608, -2010),  # Al Scoma
    # North Beach and Russian Hill
    (-295, -973, -345, -1026),  # Redfield
    (-473, -1026, -473, -1057),  # Attridge
    (-338, -1390, -441, -1394),  # Houston
    (288, -1195, 206, -1195),  # Edgardo
    (383, -710, 384, -766),  # San Antonio
    (448, -795, 448, -815),  # Reno
    # Western Addition, Pacific Heights, Presidio and Presidio Heights
    (-3798, 4, -3801, 50),  # Locust
    (-3801, 50, -3800, 78),
    (-3798, -475, -3945, -462),  # Pacific
    (-3651, -488, -3798, -475),
    (-2161, -159, -2161, -201),  # Goldberg
    (-2937, -601, -2938, -707),  # Broderick
    (-2986, 844, -3040, 854),  # Pinar
    (-1298, 998, -1319, 998),  # Elm garage entrance below the building
    (-4483, -1310, -4506, -1106),  # Thomas
    (-3130, 5906, -3045, 5975),  # Glen Park path
    (-3788, 3825, -3845, 3821),  # Vista
    (-3845, 3821, -3895, 3839),
    # The last two US 101 segments continue onto the bridge, above the fort.
    (-5614, -3058, -5496, -2546),
    (-5478, -2558, -5604, -3057),
    (-5129, -2668, -5537, -2977),  # Marine Drive and its parking loop
    (1261, 353, 1219, 383),  # Beale service entrance at Park Tower
    (514, -370, 503, -342),  # Ils Lane
    (503, -342, 468, -342),
    (-699, 593, -733, 593),  # Mabel Alley
    (-2046, 738, -2145, 739),  # Ellis at Webster
    (-2199, 739, -2152, 739),
    (-4144, 8406, -4121, 8552),  # Service lane between Brunswick and Hanover
    (-4121, 8552, -4113, 8596),
    # Embarcadero Center, The East Cut and SoMa
    (821, -154, 717, -154),  # Commercial
    (398, 212, 397, 107),  # Saint George
    (768, -815, 768, -867),  # Icehouse
    (768, -871, 768, -919),  # Icehouse
    (-203, 1784, -181, 1768),  # Decker
    # Tulip ends in a driveway off Natoma. Boyd is on the I-80 approach.
    # East Tehama is inside the former Transbay terminal site.
    (-208, 1379, -241, 1402),  # Tulip
    (-73, 1969, -106, 1992),  # Boyd
    (-106, 1992, -138, 2016),  # Boyd
    (1386, 431, 1299, 494),  # East Tehama
    # Chinatown, North Beach, Nob Hill and Russian Hill
    (250, -352, 250, -402),  # Saint Louis
    (144, -763, 93, -763),  # Card
    (186, -402, 186, -437),  # Pontiac
    (-506, -921, -506, -974),  # Black
    (-806, -202, -806, -241),  # Torrens
    (-735, -1599, -780, -1599),  # Bergen
    (-148, -891, -200, -891),  # Webb
    (288, -1097, 261, -1097),  # Jack Micheline
    (288, -1170, 208, -1170),  # Edith
    (-1392, -1073, -1391, -1127),  # Imperial
    (476, -551, 423, -551),  # Nottingham
    (322, -711, 322, -783),  # Margrave
    (564, -959, 530, -959),  # School
    (261, -815, 261, -840),  # Bannan
    (261, -840, 260, -920),  # Bannan
    (-221, -972, -295, -973),  # Aladdin
    (336, -1130, 336, -1165),  # Child
    (336, -1165, 334, -1234),  # Child
    # Civic Center, Western Addition, cross-campus paths and the Presidio
    (-654, 593, -680, 593),  # Amity
    (-732, 1260, -878, 1260),  # Fulton
    (-585, 1261, -586, 1156),  # Leavenworth
    (-2104, 319, -2104, 214),  # Cottage
    (-5432, -1972, -5368, -2114),  # Ralston
    (-5454, -1672, -5424, -1777),  # Wool
    (-4178, 807, -4096, 806),  # Lone Mountain
    (-4254, 807, -4178, 807),  # Lone Mountain
    (-4331, 807, -4254, 807),  # Lone Mountain
    (-3504, 3, -3465, 230),  # Walnut
    # Mission and Mission Bay. Long Bridge bends west around MB360.
    (-1992, 3657, -2006, 3834),  # Quane
    (-2006, 3834, -2021, 4012),  # Quane
    (-2021, 4012, -2036, 4188),  # Quane
    (-1273, 4430, -1288, 4608),  # Virgil
    (-1358, 4245, -1373, 4422),  # Cypress
    (-1373, 4422, -1387, 4599),  # Cypress
    (-1466, 4414, -1480, 4592),  # Lilac
    (-1383, 4783, -1389, 4831),  # Emmett
    (-1294, 4885, -1306, 4903),  # Bessie
    (1001, 2438, 926, 2531),  # Long Bridge
    (926, 2531, 922, 2581),  # Long Bridge
    (1031, 2416, 1001, 2438),  # Long Bridge
    (1060, 2395, 1031, 2416),  # Long Bridge
    (1219, 2281, 1060, 2395),  # Long Bridge
    (922, 2581, 914, 2681),  # Sixth
    (914, 2681, 905, 2785),  # Sixth
    # Pier 96 recycling building, I-280 south of 25th and Kirkwood at Rankin
    (2565, 6269, 2063, 6256),  # India
    (836, 4564, 825, 4705),  # Iowa
    (825, 4705, 814, 4837),  # Iowa
    (361, 5804, 299, 5743),  # Kirkwood
    # Stonestown, City College and the western hills
    (-6954, 6204, -7163, 6029),  # Winston
    (-4737, 6878, -4747, 6997),  # Ccsf Parking Lot
    (-4737, 6878, -4763, 6993),  # Ccsf Parking Lot
    (-3306, 3382, -3243, 3313),  # Acme
    (-3354, 3425, -3306, 3382),  # Acme
    (-3619, 3838, -3694, 3826),  # Argent
    (-1694, 7132, -1683, 7172),  # Campus
    (-5834, 3217, -5877, 3275),  # Selma
    (-4614, 7586, -4652, 7639),  # Otega
    (-4652, 7639, -4685, 7685),  # Otega
    (-4931, 3367, -4925, 3420),  # Blairwood
    (-4925, 3420, -4911, 3476),  # Blairwood
    (-4911, 3476, -4897, 3535),  # Blairwood
    (-3488, 4997, -3473, 4960),  # Opalo
    (-6593, 5799, -6606, 5842),  # Gladiolus
    (-8671, 5587, -8743, 5601),  # Bonnie Brae
    (-5018, 3101, -5085, 3117),  # Oakhurst
    (-5085, 3117, -5166, 3139),  # Oakhurst
    (-3884, 3186, -3913, 3213),  # Pemberton
    (-3856, 3159, -3884, 3186),  # Pemberton
    (-3328, 5670, -3173, 5617),  # Poppy
    (-3975, 7447, -4019, 7433),  # Sunbeam
    (-5972, 3328, -5945, 3248),  # Cascade
    (-5967, 3460, -6043, 3493),  # Aerial
    (-6784, -641, -6909, -673),  # Automobile
    (-5694, 4098, -5690, 4169),  # Unnamed 031
    (-5735, 4021, -5723, 4091),  # Unnamed 030
    (-5700, 4177, -5696, 4267),  # Unnamed 032
    (-4240, 8421, -4214, 8568),  # Unnamed 068
    (-3979, 8237, -3956, 8375),  # Unnamed 071
    (-4166, 8272, -4144, 8406),  # Unnamed 069
}

# Display name, estimated width in meters, and source way IDs. The
# highway tag determines which pieces carry vehicles, steps or walks.
ROUTES = [
    *hillside_routes.ROUTES,
    *neighborhoods.ROUTES,
    ("Marine Dr", 7, [419755777, 106042063]),
    ("Marine Dr", 5.2, [370505354, 307398208, 370505358]),
    ("", 2.5, [258565518, 592969581, 592969627, 307398212, 443955920]),
    ("Hwy 101 Southbound", 11, [1560010118]),
    ("Hwy 101 Northbound", 11, [620247385, 867886311, 26968360]),
    *pier70.ROUTES,
    ("Pier 45", 7, [27104689]),
    ("West Access Rd", 7.3, [1365136405]),
    ("Sunnydale Ave", 9, [224373761]),
    ("Brookdale Ave", 7.5, [8921777]),
    ("Blythdale Ave", 7.5, [789153219]),
    ("Hyde Street Pier", 4.2, [675540396]),
    ("Hyde Street Pier", 3.4, [8920806, 25319880]),
    ("Leavenworth St", 6.4, [765359241, 765359242]),
    ("Al Scoma Way", 4.4, [765359239, 765359240]),
    ("Al Scoma Way", 3.2, [28518701]),
    ("", 3, [765152679, 1092478861]),
    ("", 4.2, [28518703, 562991089, 562991088]),
    ("", 1.8, [1092477923, 1092477925, 765359244, 765359243]),
    ("Redfield Aly", 1.55, [8918844, 97337251, 146156436]),
    ("Attridge Aly", 1.7, [8922034]),
    ("Houston St", 2.5, [8917305]),
    ("Houston St", 1.65, [31607842]),
    ("Edgardo Pl", 1.8, [8916284]),
    ("San Antonio Pl", 3, [807033749]),
    ("Reno Pl", 1.7, [8916577]),
    ("Locust St", 2.3, [25372027, 424694719, 424694717]),
    ("Pacific Ave", 6.6, [475767105, 475767103, 475767104]),
    ("Goldberg Ln", 1, [27471846]),
    ("Broderick St", 3.3, [480159318]),
    ("Broderick St", 1.8, [480159319, 30831509]),
    ("Thomas Ave", 4.3, [8916403]),
    ("", 1.5, [8915182]),
    ("Vista Ln", 1.5, [229252849]),
    ("", 3.2, [1089100479]),
    ("Ils Ln", 1.85, [8917972, 1384337268]),
    ("Mabel Aly", 1.55, [8915954]),
    ("Ellis St", 4.3, [508132324, 545443475]),
    ("", 2.8, [680673694, 680673695]),
    ("Commercial St", 3.2, [48211231]),
    ("Saint George Aly", 2.5, [1475421688, 8919757, 1475421687]),
    ("Icehouse Aly", 3, [8919524]),
    ("Decker Aly", 2.6, [8917221]),
    ("", 3, [787541974]),
    ("Saint Louis Aly", 1.55, [8921564]),
    ("Card Aly", 2, [8917849]),
    ("Pontiac St", 1.7, [8919415]),
    ("Black Pl", 2.9, [8917570]),
    ("Torrens Ct", 2.2, [8921097]),
    ("Bergen Aly", 2.4, [8917599]),
    ("Webb Pl", 1.6, [8917577]),
    ("Jack Micheline Pl", 1.9, [8919547, 146155940]),
    ("Edith St", 3.2, [8920160]),
    ("Imperial Aly", 3.1, [8917250]),
    ("Nottingham Pl", 2.7, [8921252]),
    ("Margrave Pl", 2.6, [563092533, 563092535, 8919737]),
    ("School Aly", 2.3, [8920272]),
    ("Bannam Pl", 3.1, [8917442]),
    ("Aladdin Ter", 2.6, [8919886]),
    ("Child St", 3, [48211053, 8916490]),
    ("Amity Aly", 2.6, [8921038]),
    (
        "Fulton St",
        2.6,
        [
            563926241,
            33789566,
            563926243,
            563926242,
            563926240,
            33789581,
            1469907643,
            1469907642,
            1469907644,
            1469907645,
        ],
    ),
    ("Leavenworth St", 4, [1470119061, 776062383, 128534059, 1470121220]),
    ("Cottage Row", 2.1, [8920567]),
    ("Ralston Ave", 5, [608185013]),
    ("Wool Ct", 4.2, [8918812]),
    (
        "Lone Mountain Ter",
        1.9,
        [
            1338657446,
            1338657444,
            1338657443,
            1338657445,
            8919733,
            1338657448,
            1338657447,
            1319136060,
            1319136059,
            1338655990,
            1338655989,
        ],
    ),
    ("", 3, [264430100, 563864255, 563864257, 264430106, 264430114, 264430107]),
    ("Quane St", 2.9, [8916734]),
    ("Virgil St", 3.8, [155373691, 483931208]),
    ("Cypress St", 3, [8920040]),
    ("Lilac St", 3, [26378103]),
    ("Emmett Ct", 2.7, [8916546]),
    ("Bessie St", 1.6, [8921890]),
    ("Long Bridge St", 8.3, [46594933, 620728085, 681500371, 739669218, 375747146]),
    ("", 4, [759487869, 807874998, 759487870, 807875003]),
    ("", 3.9, [944917857, 503951508, 503951509]),
    (
        "Winston Dr",
        6.8,
        [35156816, 35156817, 147000939, 28576816, 1409805547, 133856296, 147000951],
    ),
    ("", 2.2, [744203627, 744203628, 744203629, 744203630, 744203631, 182080720]),
    ("Acme Aly", 2.1, [32004135, 8919754, 548271653, 32004138, 908595650]),
    ("Argent Aly", 1.7, [8916730, 435742374]),
    ("Campus Ln", 1.8, [8918777]),
    ("Selma Way", 1.8, [827228552]),
    ("Otega Ave", 1.6, [8916712]),
    (
        "Blairwood Ln",
        1.8,
        [1123753313, 1123753314, 1123753315, 1123753316, 38851010, 8915983, 1116980444],
    ),
    ("Opalo Ln", 1.7, [8918155]),
    ("Gladiolus Ln", 1.8, [8917251]),
    ("Bonnie Brae Ln", 2, [8917060]),
    ("Oakhurst Ln", 1.9, [315102922]),
    ("Pemberton Pl", 2.3, [1197487774]),
    ("Poppy Ln", 3, [8919968]),
    ("Sunbeam Ln", 1.9, [8918363]),
    ("Cascade Walk", 1.8, [8917703]),
    ("Aerial Way", 1.8, [1213168564, 1213168559]),
    ("Automobile Dr", 4.2, [8919380]),
    ("", 2.1, [1208190239]),
    ("", 2, [8915671]),
    ("", 2, [8915273]),
    ("", 2.8, [680673692]),
    ("", 2.8, [8915348]),
    ("", 2.8, [8915011]),
]


def mall_ground(lots):
    # Winston Drive runs below the main gallery. Cut only the walls up
    # to the soffit. Keep the roof and the upper facade over both roads.
    c, s = math.cos(0.1965), math.sin(0.1965)
    cut = sh.Polygon(
        [
            (-6984 + u * c - v * s, 6126 + u * s + v * c)
            for u, v in [(-130, 60.92), (-30, 60.92), (-30, 78), (-130, 78)]
        ]
    )
    core = next(b for b in lots if b["id"] == "0000004")
    parts = sh.get_parts(sh.Polygon(core["p"]).buffer(0).difference(cut))
    assert len(parts) == 2
    return [np.round(p.exterior.coords[:-1], 2).tolist() for p in parts]


# The unsigned Pinar Lane has a municipal centerline but no matching
# way. Keep both junctions and follow the narrow gap between 950 and
# 960 Baker. The west end of Elm terminates at the garage portal.
SURVEY_PATHS = [
    *hillside_routes.PATHS,
    # OSM 66643532/3, fitted inside the narrow gap between the Clay buildings.
    ["Codman Pl", 1.1, [[-32.78, -208.02], [-32.78, -241.15], [-32.69, -244.68]], "footway"],
    ["Codman Pl", 1.86, [[-32.69, -244.68], [-32.15, -260.05]], "steps"],
    [
        "Pinar Ln",
        1.55,
        [[-2985.8, 844.45], [-2994.3, 852.5], [-3029.8, 852.7], [-3040, 854.1]],
        "footway",
    ],
]
SURVEY_ROADS = [
    *hillside_routes.ROADS,
    # OSM 8917140. DataSF curbs 136 and 137 are 3.2 m apart.
    ["Codman Pl", 3.2, [[-32.15, -260.05], [-32.24, -302.58]], 1],
    ["Elm St", 3.8, [[-1319.2, 998], [-1312, 998]], 1],
]


def align(way, line):
    line = hillside_routes.align(way, line)
    # Keep the named ways in the space between the surveyed walls.
    if way == 8916403:
        # The survey quarters sit on the inside edge of the Thomas curve.
        return sh.LineString(
            [
                (-4483, -1310),
                *line.offset_curve(0.87, join_style="round").coords,
                (-4506, -1106),
            ]
        )
    if way == 765359243:
        # A meter west of the surveyed eaves on the back of Scoma's.
        return sh.LineString(
            [
                (-554.7, -1999.9),
                (-556, -1993),
                (-556.8, -1989),
                (-557, -1985),
                line.coords[-1],
            ]
        )
    if way in (475767103, 475767104):
        return sh.LineString([(x, z - 3.4) for x, z in line.coords])
    if way == 475767105:
        # Preserve Pacific east of Locust up to the next city junction.
        return sh.LineString(
            [
                (-3651, -488),
                *((x, z - 1.55 - 1.85 * (x + 3704) / -162) for x, z in line.coords),
            ]
        )
    if way == 8918844:
        return sh.LineString(
            [
                (-295.5, -975),
                (-304, -976.3),
                (-314, -976.3),
                (-323, -976),
                (-346.7, -974.8),
            ]
        )
    if way == 97337251:
        return sh.LineString([line.coords[0], (-346.7, -974.8)])
    if way == 146156436:
        return sh.LineString([(-346.7, -974.8), (-346.7, -1020)])
    if way == 31607842:
        return sh.LineString(
            [line.coords[0], (-421, -1395.45), (-432, -1395.25), line.coords[-1]]
        )
    if way == 8922034:
        return sh.LineString(
            [
                line.coords[0],
                (-474.9, -1037),
                (-474.8, -1046),
                (-473.5, -1053),
                (-472.3, -1059.6),
            ]
        )
    if way == 8916284:
        return sh.LineString(
            [
                line.coords[0],
                (270, -1196.5),
                (246, -1197.3),
                (220, -1197.2),
                (215.6, -1197.2),
            ]
        )
    if way == 8916577:
        return sh.LineString([*line.coords, (459.4, -815)])
    if way == 8917305:
        return sh.LineString([(-338, -1390), *line.coords])
    if way == 30831509:
        return sh.LineString([(-2935, -601), *line.coords, (-2933, -707)])
    if way == 480159319:
        return sh.LineString([(-2946, -707), *line.coords])
    if way == 229252849:
        return sh.LineString([*line.coords, (-3788, 3825)])
    if way in (224373761, 8921777, 789153219):
        return sunnydale.align(way, line)
    # Tie the mapped approaches back into the city survey at the ramps.
    if way == 419755777:
        return sh.LineString([(-5129.12, -2668.3), *line.coords])
    if way == 620247385:
        return sh.LineString([(-5477.92, -2558.4), *line.coords])

    # Mabel's surveyed south wall is offset from way 71208641. Center the
    # footpath in the 1.8 m gap to the north wall rather than on its edge.
    if way == 8915954:
        return sh.LineString([(x, 591.45) for x, z in line.coords])
    if way == 1384337268:
        # The far end is private, inside the school. End at its entrance.
        return line.intersection(sh.box(468.3, -350, 515, -332))
    return line


# Survey roof outlines run across Locust's covered passage, the east
# edge of Goldberg Lane and the recessed stair at Reno Place.
RECESSES = {
    "0006129": (-3800.85, -3797.45, 19, 48),
    "0012532": (-2165, -2161.95, -193, -172),
    "0032969": (456, 460.45, -811, -793),
}


def ground_plans(lots, survey):
    # The old annex roof extends over the bend in Ils Lane. Keep the
    # recess of OSM way 256072722 in the wall at pedestrian height.
    assert survey.keys() == RECESSES.keys()
    revised = {}
    for key, (left, right, north, south) in RECESSES.items():
        pieces = (
            sh.Polygon(survey[key])
            .buffer(0)
            .difference(sh.box(left, north, right, south))
        )
        revised[key] = [
            np.round(a.exterior.coords[:-1], 2).tolist() for a in sh.get_parts(pieces)
        ]
        assert len(revised[key]) == (2 if key == "0006129" else 1)
    return {
        **revised,
        "0000004": mall_ground(lots),
        "0005230": [
            [
                [497.1, -341],
                [497.6, -311.6],
                [513, -311.1],
                [513, -345.1],
                [516.9, -348.2],
                [506.8, -358.9],
                [504.4, -358.4],
                [504.5, -341],
            ]
        ],
    }
