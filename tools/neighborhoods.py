"""Recent street and residential changes south of downtown."""

import math

import numpy as np
import shapely as sh

RETIRED = {
    (323, 4522, 312, 4648),  # Arkansas service drive
    (1617, 6523, 1661, 6645),  # Memory Lane at Fairfax
    (1661, 6645, 1585, 6719),
    (2599, 6127, 1204, 5391),  # Amador / Pier 96
}
ROUTES = [
    ("Arkansas St", 5, [1435843069]),
    ("Memory Ln", 7, [1151374873, 1292771817, 8916746]),
]

# Superseded rows within Hunters View Phase III and Potrero blocks A/B.
# Leave houses on the opposite sides of Middle Point and Connecticut intact.
OMIT = [
    "0008307",
    "0008338",
    "0008930",
    "0010046",
    "0010284",
    "0010347",
    "0010379",
    "0010693",
    "0010724",
    "0012512",
    "0012587",
    "0012705",
    "0031462",
    "0041691",
    "0042173",
    "0051668",
    "0055992",
    "0056501",
    "0095294",
    "0131277",
    "0142402",
    "0008247",
    "0010297",
    "0014862",
    "0008357",
    "0010247",
    "0010414",
    "0010427",
    "0010569",
    # The island already uses the newer road network. The former tank
    # now overlaps Macalla and parking 1228080324. The old small Healy
    # footprint cuts across both the private drive and footway 864160255.
    "0005331",
    "0092140",
    # Two low survey returns centered in through streets (median heights
    # 0.61 m and 0.10 m), also crossed by ways 23798318 and 29482568.
    "0163985",
    "0164922",
    # Unconfirmed 2010 box at Rankin. Both street datasets put Kirkwood
    # through its middle. Keep the current through route, no invented shed.
    "0158481",
    # Backyard outlines on 46th and 47th. The 2023 point cloud sees
    # ground through the centers, with no continuous roof. Keep their
    # source records for review but leave the yards open in the game.
    "0175658",
    "0162756",
    "0173877",
    "0172511",
    "0164903",
    # Vicente yards. The 2023 scan shows low, open centers and elevated
    # returns only around the edges, with no raised roof spanning the lot.
    "0174979",
    "0175352",
    "0171802",
    "0172615",
    # Ulloa yards. The 2023 scan reaches grade across both centers.
    # Returns along the narrow boundary of 0174851 do not span a roof.
    "0174894",
    "0174851",
    # Taraval yards. Inset first and last returns are within 0.3 m of
    # grade across both centers. No returns support these roofs.
    "0170485",
    "0174006",
    # Santiago yards. The 2023 ground points cover both interiors,
    # including the raised grade along the slope at 0173236.
    "0173236",
    "0165438",
    # Low ground through the interior, with a narrow ridge on the north edge.
    "0167863",
]

# The old 9 m box covers open ground and the west edge of a small roof.
# The scan shows a 1.8–2.1 m roof centered farther east in the same yard.
YARD_ROOFS = {
    "0176169": {
        "height": 2.0,
        "p": [
            [-8818.08, 3973.61],
            [-8818.45, 3976.45],
            [-8816.29, 3976.73],
            [-8815.91, 3973.90],
        ],
    },
    # The eastern end of the roof extends beyond the old 45 cm outline.
    "0173389": {
        "height": 2.44,
        "p": [
            [-9187.97, 3987.75],
            [-9188.27, 3990.54],
            [-9185.68, 3990.81],
            [-9185.39, 3988.02],
        ],
    },
}
BLOCKS = {1569608993: "eve", 1503472415: "north", 1503472416: "south"}


def building_plans(shells):
    assert shells.keys() == BLOCKS.keys()
    plans = {}
    for key, name in BLOCKS.items():
        p = shells[key]
        if name == "eve":
            # The map has a single outer ring. Model the two wings and
            # courtyard within it. The setback dimensions are estimates.
            def court(left, right, start, end):
                return sh.Polygon(
                    [
                        (361 + u - v * 0.079, 4588 + v + u * 0.079)
                        for u, v in (
                            (left, start),
                            (left, end),
                            (right, end),
                            (right, start),
                        )
                    ]
                )

            p = p.difference(court(-16, 16, -31, 31)).difference(court(-55, 55, -3, 3))
        for i, q in enumerate(sorted(sh.get_parts(p), key=lambda a: a.centroid.y)):
            # World walls use a clockwise exterior.
            q = sh.orient_polygons(q.simplify(0.42), exterior_cw=True)
            assert q.is_valid and not q.interiors
            plans[name + str(i)] = np.round(q.exterior.coords[:-1], 2).tolist()
    assert set(plans) == {"eve0", "eve1", "north0", "south0"}
    return plans


def low_structures(pages, lots, lidar=None, dense=None, shallow=None):
    # Do not downgrade a tall building based solely on its median, which
    # can include a courtyard. Require an independent low first-return peak.
    confirmed = {}
    small = {}
    candidates = {}
    for page in pages:
        for row in page:
            h = float(row.get("hgt_median_m") or 0)
            if not 0 < h <= 2 or not row.get("peak_1st_m") or not row.get("gnd_min_m"):
                continue
            peak = round(float(row["peak_1st_m"]) - float(row["gnd_min_m"]), 2)
            key = row["sf16_bldgid"].split(".")[-1]
            # A separate full-density check of the Vicente outbuilding
            # found a median of 1.67 m in 225 inset last returns. The
            # citywide first-return sample only has 15 points here.
            if key == "0176132" and round(h, 2) == 1.70 and peak == 2.98:
                confirmed[key] = 1.70
            elif h <= peak <= 2:
                confirmed[key] = round(h, 2)
            elif 2 < peak <= 3.5:
                small[key] = round(h, 2), peak
            if shallow and 2 < peak <= 8:
                candidates[key] = round(h, 2), peak

    result = {}
    for b in lots:
        if b["id"] in YARD_ROOFS:
            continue
        if not math.isclose(b["top"] - b["base"], 9, abs_tol=0.01):
            continue
        key = b.get("sourceId", b["id"])
        if key in confirmed:
            result[b["id"]] = confirmed[key]
        elif key in small and lidar and b["id"] in lidar:
            # A low roof can have a ridge above 2 m. Only extend the rule
            # to small footprints with independent support from 2023. The
            # final column (model minus median) depends on this adjustment.
            count, median, spread, _ = lidar[b["id"]]
            if count < 8 or spread > 3 or not 0 <= median - b["base"] <= 3:
                continue
            ring = sh.Polygon(b["p"])
            if not ring.is_valid or not 0 < ring.area <= 30:
                continue
            height, peak = small[key]
            # Near walls or foliage the peak can be well above the median.
            # For these tiny roofs require denser, consistent returns and
            # agreement between the two surveys before replacing a fallback.
            if peak > 2.6 and not (
                ring.area <= 10 and count >= 20 and spread <= 1.8
                and abs(median - b["base"] - height) <= 1.25
            ):
                continue
            result[b["id"]] = height
    for survey, measurements in ((dense, small), (shallow, candidates)):
        if not survey:
            continue
        # Keep the original rules first. A changed ring, recorded ground
        # or city measurement invalidates the extra lidar comparison.
        for b in lots:
            key = b["id"]
            record = survey.get(key)
            if not record or key in result or key in YARD_ROOFS:
                continue
            if (measurements.get(b.get("sourceId", key)) == (record["median"], record["peak"])
                    and [b["base"], b["top"], b["p"]] == record["source"]
                    and math.isclose(b["top"] - b["base"], 9, abs_tol=0.01)
                    and 0 < record["height"] <= 2):
                result[key] = record["height"]
    return result


def pier_access(survey, line):
    # Preserve the full surveyed approach up to the gate. Continue along
    # way 1351426232 past the small gatehouse, allowing 3 m to its wall.
    points = [(x, z + 1.4) for x, z in line.coords]
    return ["Amador", 5.6, [*survey[:2], *reversed(points), *survey[2:]], 1]
