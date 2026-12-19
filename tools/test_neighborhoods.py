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

    def test_vicente_full_scan_only_replaces_the_original_fallback(self):
        row = {
            "sf16_bldgid": "201006.0176132", "gnd_min_m": "18.65",
            "hgt_median_m": "1.70", "peak_1st_m": "21.63",
        }
        lot = {"id": "0176132", "base": 18.65, "top": 27.65}
        self.assertEqual(low_structures([[row]], [lot]), {"0176132": 1.70})
        self.assertEqual(low_structures([[row]], [dict(lot, top=22)]), {})
        self.assertEqual(low_structures([[dict(row, peak_1st_m="23")]], [lot]), {})
        self.assertEqual(low_structures([[dict(row, hgt_median_m="1.9")]], [lot]), {})

    def test_small_roof_needs_a_low_peak_and_independent_lidar_support(self):
        def resolve(peak=12.4, area=8, n=10, median=11.7, spread=1.4, top=19):
            pages = [[{
                "sf16_bldgid": "sf.0172628", "gnd_min_m": "10",
                "hgt_median_m": "1.95", "peak_1st_m": str(peak),
            }]]
            lot = {"id": "0172628", "base": 10, "top": top,
                   "p": [[0, 0], [area / 2, 0], [area / 2, 2], [0, 2]]}
            return low_structures(pages, [lot], {"0172628": [n, median, spread, 7.3]})

        self.assertEqual(resolve(), {"0172628": 1.95})
        self.assertEqual(resolve(peak=12.61), {})
        self.assertEqual(resolve(peak=13.5, n=20), {"0172628": 1.95})
        self.assertEqual(resolve(peak=13.51, n=20), {})
        self.assertEqual(resolve(peak=13.5, n=20, area=11), {})
        self.assertEqual(resolve(peak=13.5, n=20, spread=1.81), {})
        self.assertEqual(resolve(peak=13.5, n=20, median=10.5), {})
        self.assertEqual(resolve(area=31), {})
        self.assertEqual(resolve(top=15), {})
        self.assertEqual(resolve(n=7), {})
        self.assertEqual(resolve(n=0, median=None, spread=None), {})
        self.assertEqual(resolve(median=13.1), {})
        self.assertEqual(resolve(median=9), {})
        self.assertEqual(resolve(spread=3.1), {})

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
