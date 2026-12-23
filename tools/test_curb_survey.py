"""Check the measurements independently from the precomputed game layer."""

import json
import math
import unittest

import block_widths
import shapely as sh
from curb_survey import (
    OUTPUT,
    SEGMENTS,
    WORLD,
    Curbs,
    fit,
    paired_runs,
    single_fit,
    split_fit,
)
from junctions import junctions, reserve_walks


def line(y, start=-10, end=110):
    return sh.LineString([(start, y), (end, y)])


def street(y):
    return ([(0, 0), (10, y), (90, y), (100, 0)], 18)


class CurbSurveyTest(unittest.TestCase):
    def test_only_opposed_parallel_lanes_at_a_junction_are_extended(self):
        empty = sh.STRtree([])
        left = ("Main", 8, ((0, 0), (12, -5), (85, -5)))
        right = ("Main", 8, ((78, 5), (11, 5), (0, 0)))
        side = ("Cross", 9, ((0, -60), (0, 0)))
        curbs = Curbs([(sh.LineString([(14, -1), (14, 1)]), "ISLANDS")])
        rows = junctions([left, right, side], curbs, empty, empty)
        self.assertEqual(len(rows), 2)
        self.assertEqual(rows[0][3:5], [[0, -5], None])
        self.assertEqual(rows[1][3:5], [None, [0, 5]])
        ((width, cap),) = rows[0][-1]
        self.assertAlmostEqual(max(x for x, _ in cap) + width / 2, 14)
        self.assertEqual(junctions([left, right], curbs, empty, empty), [])
        fork = ("Main", 8, ((0, 0), (11, 5), (50, 28)))
        self.assertEqual(junctions([left, fork, side], curbs, empty, empty), [])
        wall = sh.STRtree([sh.box(3, 8, 5, 12)])
        self.assertEqual(junctions([left, right, side], curbs, wall, empty), [])

    def test_walk_clearance_is_reserved_for_the_whole_lane(self):
        runs = [[18, street(y)[0], 8, [(10, y), (90, y)]] for y in [5, -5]]
        reserve_walks([["Main", "island", *runs]], sh.STRtree([sh.box(5, 9.3, 6, 12)]))
        width, mid = runs[0][2:]
        for _, y in mid:
            self.assertGreaterEqual(9.3 - (y + width / 2), 1.5)
            self.assertAlmostEqual(y - width / 2, 1, delta=0.01)
        self.assertEqual(runs[1][2], 8)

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

    def test_split_lane_across_a_side_street(self):
        # One uninterrupted direction, two source segments in the other.
        # The second segment is digitized backwards. Its curb side flips.
        a = ((0, 0), (10, 4), (50, 4))
        b = ((100, 0), (90, 4), (50, 4))
        c = ((0, 0), (10, -4), (90, -4), (100, 0))
        paths = {a: 14, b: 14, c: 14, ((-10, 0), (0, 0)): 9, ((100, 0), (110, 0)): 9}
        (pair,) = paired_runs(paths)
        curbs = Curbs(
            [
                (line(10, -10, 45), "CURBS"),
                (line(10, 55, 110), "CURBS"),
                (line(-10), "CURBS"),
                (line(0.45), "ISLANDS"),
                (line(-0.45), "ISLANDS"),
            ]
        )
        walls = sh.STRtree([sh.box(20, 10.2, 30, 20)])
        rows = split_fit(curbs, walls, paths, pair)
        runs = {p: (span, q, side) for _, p, span, q, side in rows}
        self.assertEqual(set(runs), {a, b, c})
        self.assertEqual(runs[a][1][-1], runs[b][1][-1])
        self.assertEqual(runs[a][2], -runs[b][2])
        self.assertEqual(runs[a][1][0], (0, 0))
        self.assertEqual(runs[b][1][0], (100, 0))
        self.assertAlmostEqual(runs[a][1][1][1] + runs[a][0] / 2, 8.3)
        self.assertAlmostEqual(runs[a][1][1][1] - runs[a][0] / 2, 0.8)
        paths[b] = 11
        self.assertIsNone(split_fit(curbs, walls, paths, pair))

    def test_single_street_needs_consistent_edges_and_no_island(self):
        path = ((0, 0), (100, 0))
        both = [(line(3.4), "CURBS"), (line(-3.6), "CURBS")]
        self.assertEqual(single_fit(Curbs(both), path, 9), 7)
        for survey in [
            both[:1],
            both + [(line(0.8), "ISLANDS")],
            both + [(line(2.5, 42, 58), "CURBS")],
        ]:
            self.assertIsNone(single_fit(Curbs(survey), path, 9))
        self.assertIsNone(single_fit(Curbs(both), path, 6))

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

        before.clear()
        after.clear()
        for name, w, p, span, q, side in json.loads(SEGMENTS.read_bytes()):
            self.assertEqual(bool(q), bool(side))
            q = q or p
            for x, y in zip(p, q, strict=True):
                self.assertLessEqual(math.dist(x, y) + span / 2, w / 2 + 1e-6)
            for path, radius, found in [(p, w / 2, before), (q, span / 2, after)]:
                hits = buildings.query(
                    sh.LineString(path), predicate="dwithin", distance=radius
                )
                found.update(lots[i]["id"] for i in hits)
            if name == "Guerrero":
                self.assertFalse(
                    buildings.query(
                        sh.LineString(q), predicate="dwithin", distance=span / 2 + 1.5
                    ).size
                )
        self.assertFalse(after - before)
        self.assertGreaterEqual(len(before - after), 1600)

        for name, w, path, span in json.loads(block_widths.OUTPUT.read_bytes()):
            if span > w:
                self.assertFalse(
                    buildings.query(
                        sh.LineString(path), predicate="dwithin", distance=span / 2 + 1.59
                    ).size,
                    (name,path),
                )
