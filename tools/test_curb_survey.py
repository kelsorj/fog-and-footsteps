"""Check the measurements independently from the precomputed game layer."""

import json
import math
import unittest

import shapely as sh
from curb_survey import OUTPUT, WORLD, Curbs, fit


def line(y, start=-10, end=110):
    return sh.LineString([(start, y), (end, y)])


def street(y):
    return ([(0, 0), (10, y), (90, y), (100, 0)], 18)


class CurbSurveyTest(unittest.TestCase):
    def test_asymmetric_median(self):
        curbs = Curbs(
            [
                (line(12), "CURBS"),
                (line(-11), "CURBS"),
                (line(-1), "ISLANDS"),
                (line(1), "ISLANDS"),
            ]
        )
        kind, a, b = fit(curbs, [street(7), street(-6)])
        self.assertEqual(kind, "island")
        self.assertEqual(a[2:], [11, [[10, 6.5], [90, 6.5]]])
        self.assertEqual(b[2:], [10, [[10, -6], [90, -6]]])

    def test_overlapping_survey_lines_do_not_create_an_island(self):
        curbs = Curbs([(line(9), "CURBS"), (line(-9), "CURBS")])
        kind, a, b = fit(curbs, [street(3), street(-3)])
        self.assertEqual(kind, "joined")
        self.assertEqual(a[2], b[2])
        self.assertEqual(a[2], 12)
        self.assertIsNone(fit(curbs, [street(6), street(-6)]))

    def test_check_between_the_vertices_of_both_tapers(self):
        # At the two bends, the opposite taper may be nearer than the
        # parallel line. Check the middle of the block as well.
        curves = Curbs([(line(11.5), "CURBS"), (line(-11.5), "CURBS")])
        kind, a, b = fit(curves, [street(6), street(-6)])
        self.assertEqual(kind, "joined")
        self.assertLess(a[3][0][1] - b[3][0][1], (a[2] + b[2]) / 2)
        self.assertAlmostEqual(a[3][0][1] + a[2] / 2, 11.5, places=2)

    def test_rejects_missing_inconsistent_and_one_sided_measurements(self):
        fixed = [(line(12), "CURBS"), (line(-12), "CURBS")]
        for data in [
            fixed[:1],
            fixed + [(line(1), "ISLANDS")],
            fixed + [(line(9, 40, 60), "CURBS")],
            fixed + [(line(1, 40, 60), "ISLANDS"), (line(-1), "ISLANDS")],
        ]:
            self.assertIsNone(fit(Curbs(data), [street(5), street(-5)]))

    def test_paint_clearance_in_actual_city_tiles(self):
        lots = []
        for key in json.loads((WORLD / "index.json").read_bytes())["tiles"]:
            lots.extend(json.loads((WORLD / (key + ".json")).read_bytes())["b"])
        buildings = sh.STRtree([sh.Polygon(lot["p"]) for lot in lots])
        before = set()
        after = set()
        for name, kind, a, b in json.loads(OUTPUT.read_bytes()):
            lanes = []
            for width, p, span, mid in (a, b):
                q = [p[0], *mid, p[-1]]
                # Every interpolated disk on a new stroke fits inside its
                # counterpart on the old one, including the end tapers.
                for x, y in zip(p, q):
                    self.assertLessEqual(math.dist(x, y) + span / 2, width / 2 + 1e-6)
                for path, r, found in [(p, width / 2, before), (q, span / 2, after)]:
                    found.update(
                        lots[i]["id"]
                        for i in buildings.query(
                            sh.LineString(path), predicate="dwithin", distance=r
                        )
                    )
                lanes.append(sh.LineString(mid))
            gap = lanes[0].distance(lanes[1]) - (a[2] + b[2]) / 2
            if kind == "island":
                self.assertGreaterEqual(gap, 0.4)
            else:
                self.assertLess(gap, 0)
        self.assertFalse(after - before)
        self.assertGreaterEqual(len(before - after), 389)
        self.assertIn("0123239", before - after)
        self.assertIn("0035035", before - after)
