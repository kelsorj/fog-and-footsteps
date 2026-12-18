import unittest

import shapely as sh
from neighborhoods import building_plans, low_structures


class NeighborhoodPlans(unittest.TestCase):
    def test_low_structures_need_both_measurements_and_a_fallback_tile(self):
        def survey(key, median, peak):
            return {
                "sf16_bldgid": f"201006.{key}",
                "gnd_min_m": "27",
                "hgt_median_m": median,
                "peak_1st_m": peak,
            }

        pages = [
            [survey("a", ".3", "28"), survey("b", "1.8", "42")],
            [
                survey("c", None, "27"),
                survey("d", "1", None),
                survey("e", ".4", "27.1"),
                survey("f", "2", "29"),
                survey("g", ".4", "27.8"),
            ],
        ]
        lots = [{"id": k, "base": 27, "top": 36} for k in "abcdef"]
        lots.extend(
            [
                {"id": "g", "base": 27, "top": 32},
                {"id": "part", "sourceId": "a", "base": 27, "top": 36},
            ]
        )
        self.assertEqual(low_structures(pages, lots), {"a": 0.3, "part": 0.3, "f": 2})

    def test_eve_keeps_a_court_and_crossing_on_the_slope(self):
        shapes = {
            1569608993: sh.box(325, 4536, 391, 4640),
            1503472415: sh.box(0, 0, 10, 10),
            1503472416: sh.box(0, 20, 10, 30),
        }
        plans = building_plans(shapes)
        wings = [sh.Polygon(plans[key]) for key in ("eve0", "eve1")]
        self.assertTrue(all(p.is_valid and not p.exterior.is_ccw for p in wings))
        self.assertGreater(wings[0].distance(wings[1]), 5)
        route = sh.LineString([(316, 4584), (359, 4588), (404, 4591.4)])
        self.assertTrue(all(not p.intersects(route) for p in wings))
        self.assertTrue(all(p.distance(sh.Point(361, 4588)) > 15 for p in wings))
