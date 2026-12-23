"""Regression checks for the intersection calibration and independent mesh audit."""

import struct
import unittest

import numpy as np
import shapely as sh
from block_widths import measure
from corner_curbs import arcs, encode
from surveyed_arcs import encode_arcs
from curb_survey import Curbs
from intersection_audit import crossing_counts, edges, inventory, safe_change, score
from crossing_insets import fit
from junctions import compatible_trims


def line(y, start=0, end=100):
    return sh.LineString([(start, y), (end, y)])


class IntersectionSurveyTest(unittest.TestCase):
    def test_surveyed_turn_survives_four_tile_seam(self):
        data = encode_arcs([((-250.14, 250.25), 4.12, -2.48, 0.75)])
        self.assertEqual(len(data), 4 * 16)
        tiles = set()
        for magic, i, j, count, x, z, shape in struct.iter_unpack("<IbbHHHI", data):
            tiles.add((i, j))
            self.assertEqual((magic, count), (0x53464131, 1))
            self.assertEqual((i * 25000 + x - 800, j * 25000 + z - 800), (-25014, 25025))
            self.assertEqual(shape & 1023, 412)
            self.assertEqual(((shape >> 10) & 16383) - 8192, -6200)
            self.assertEqual(shape >> 24, 150)
        self.assertEqual(tiles, {(-2, 0), (-2, 1), (-1, 0), (-1, 1)})

    def test_extended_returns_require_both_scores_and_preserve_passing_nodes(self):
        baseline = ("within-tolerance", 45, 50, 94, 90)
        self.assertTrue(safe_change(baseline, (*baseline[:3], 94, 93)))
        self.assertFalse(safe_change(baseline, (*baseline[:3], 93, 97)))
        self.assertFalse(safe_change(baseline, ("discrepancy", *baseline[1:])))

    def test_paint_stays_inside_both_landings_and_skips_ambiguous_curbs(self):
        curb = lambda x: sh.LineString([(x, -2), (x, 2)])
        model = edges([curb(0.7), curb(9.4)])
        survey = edges([curb(0.6), curb(9.5)])
        mark = [0, 0, 10, 0, 0]
        inset = fit(mark, None, model, survey)
        self.assertGreaterEqual(inset[0], 0.7)
        self.assertGreaterEqual(inset[1], 0.6)
        self.assertEqual(fit([10, 0, 0, 0, 0], None, model, survey), inset[::-1])
        self.assertIsNone(fit(mark, [1, 1], model, survey))
        self.assertIsNone(fit(mark, None, model, edges([curb(0.7)])))
        self.assertIsNone(fit(mark, None, model, edges([curb(2.2), curb(9.4)])))
        self.assertIsNone(fit(mark, None, np.vstack([model, edges([curb(4)])]), survey))

    def test_width_is_reversible_and_protects_each_building(self):
        curbs = Curbs([(line(7), "CURBS"), (line(-7), "CURBS")])
        for path in (line(0), line(0, 100, 0)):
            self.assertEqual(measure(curbs, path, 9, sh.STRtree([])), 14)
            self.assertAlmostEqual(
                measure(curbs, path, 9, sh.STRtree([line(7.6)])), 12, delta=0.011
            )
            self.assertIsNone(measure(curbs, path, 9, sh.STRtree([line(-6)])))

    def test_interrupted_curb_is_distinct_from_a_pinched_road_or_island(self):
        rows = [
            (line(-6), "CURBS"),
            (line(6, 0, 44), "CURBS"),
            (line(6, 56, 100), "CURBS"),
        ]
        empty = sh.STRtree([])
        self.assertEqual(measure(Curbs(rows), line(0), 9, empty), 12)
        for extra in [(line(4, 45, 55), "CURBS"), (line(0.7), "ISLANDS")]:
            self.assertIsNone(measure(Curbs(rows + [extra]), line(0), 9, empty))
        self.assertIsNone(measure(Curbs(rows[:2]), line(0), 9, empty))

    def test_wide_street_needs_uninterrupted_evidence(self):
        limits = [(line(-10), "CURBS"), (line(10), "CURBS")]
        self.assertEqual(measure(Curbs(limits), line(0), 9, sh.STRtree([])), 20)
        gap = [limits[0], (line(10, 0, 45), "CURBS"), (line(10, 55, 100), "CURBS")]
        self.assertIsNone(measure(Curbs(gap), line(0), 9, sh.STRtree([])))

    def test_a_wide_mouth_cannot_inherit_a_narrow_midblock(self):
        road = [(line(-4), "CURBS"), (line(4), "CURBS")]
        self.assertEqual(measure(Curbs(road), line(0), 9, sh.STRtree([])), 8)
        bend = sh.LineString([(0, 6), (14, 6), (17, 4), (100, 4)])
        self.assertIsNone(
            measure(Curbs([road[0], (bend, "CURBS")]), line(0), 9, sh.STRtree([]))
        )

    def test_accepted_mark_is_not_counted_at_a_second_close_node(self):
        points = {"10": ((0, 0), {"A", "B"}), "20": ((25, 0), {"C", "B"})}
        counts = crossing_counts(
            points, [[6, 1, 14, 1, 0], [20, 2, 30, 2, 1], [70, 0, 80, 0, 0]]
        )
        self.assertEqual(counts["10"], 1)
        self.assertEqual(counts["20"], 0)

    def test_tangent_arc_and_encoding_on_either_side_of_a_tile_boundary(self):
        a = np.linspace(0, np.pi / 2, 9)
        p = np.stack([4 * np.cos(a), 4 * np.sin(a)], axis=1)
        curve = sh.LineString([(4, -10), *p, (-10, 4)])
        for shape in (curve, sh.reverse(curve)):
            ((mid, r),) = arcs(shape)
            self.assertAlmostEqual(r, 4)
            np.testing.assert_allclose(mid, [np.sqrt(8)] * 2)
        p[4] += 0.3
        self.assertFalse(list(arcs(sh.LineString([(4, -10), *p, (-10, 4)]))))
        data = encode([((250, 20), 4)])
        self.assertEqual(len(data), 32)
        for i in range(2):
            sig, x, z, count, word, pad = struct.unpack_from("<IbbHII", data, i * 16)
            self.assertEqual((sig, x, z, count, pad), (0x53464A31, i, 0, 2, 0))
            self.assertEqual(2500 * x + (word & 4095) - 60, 2500)
            self.assertEqual(((word >> 12) & 4095) - 60, 200)

    def test_paint_conflict_only_restores_affected_crossings(self):
        original = [[0, 0, 6, 0, 0], [10, 0, 16, 0, 0], [40, 0, 46, 0, 0]]
        changed = [[0, 0, 3, 0, 0], [0, 0, 3, 0, 0], [40, 0, 47, 0, 0]]
        self.assertEqual(compatible_trims(original, changed), {})
        self.assertEqual(changed[:2], original[:2])
        self.assertEqual(changed[2][2], 47)

    def test_node_inventory_rejects_conflicting_coordinates(self):
        row = {"cnntext": "42", "the_geom": {"coordinates": [3, 5]}, "st_name": "LAKE"}
        other = dict(row, st_name="PARK", st_type="ST")
        identity = lambda x, y: (x, y)
        self.assertEqual(
            inventory([row, row, other], identity),
            {"42": ((3, 5), {"LAKE", "PARK ST"})},
        )
        with self.assertRaises(ValueError):
            inventory([row, dict(other, the_geom={"coordinates": [4, 5]})], identity)

    def test_score_requires_enough_matching_length_in_both_directions(self):
        a = edges([line(0, -17, 17)])
        b = edges([line(0.8, -17, 17)])
        extra = edges([line(5, -17, 17)])
        empty = a[:0]
        self.assertEqual(score(a, b, (0, 0))[0], "within-tolerance")
        for one, two in [(a, np.vstack([a, extra])), (np.vstack([a, extra]), a)]:
            self.assertEqual(score(one, two, (0, 0))[0], "discrepancy")
        self.assertEqual(score(a[:16], a, (0, 0))[0], "partial")
        self.assertEqual(score(empty, a, (0, 0))[0], "insufficient-survey")
        self.assertEqual(score(a, empty, (0, 0))[0], "insufficient-game")
