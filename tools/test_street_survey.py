import unittest

import numpy as np
import shapely as sh
from karta_survey import reliable
from lidar_survey import elevation_check, summarize
from parcel_survey import category
from roof_survey import classify
from scipy.spatial import cKDTree
from side_survey import select_frames, stations
from story_survey import decision
from street_survey import (
    additional_sightlines,
    assign,
    corner_views,
    sample,
    street_gaps,
    upper_views,
)
from survey_sightlines import panel_views


class StreetSurvey(unittest.TestCase):
    def test_angular_width_and_unobstructed_panel(self):
        def match(distance, depth, heading, extra=(), hill=0):
            lot = sh.box(distance, -depth / 2, distance + 2, depth / 2)
            return panel_views(
                np.array([lot, *extra]),
                [0],
                np.array([[0.0, 0.0]]),
                np.array([42]),
                np.array([heading]),
                lambda p: np.where((p[:, 0] > 15) & (p[:, 0] < 30), hill, 0.0),
                {},
            )

        self.assertEqual(match(90, 8, 80.96), {0: 42})
        self.assertFalse(match(90, 4, -999))
        self.assertFalse(match(90, 8, 260.96))
        self.assertFalse(match(90, 8, 80.96, [sh.box(16, 0.2, 17, 0.4)]))
        self.assertFalse(match(90, 8, 80.96, hill=5))
        # A close range panorama can fit a panel outside a normal lens.
        self.assertTrue(match(1.8, 2.4, -999))
        self.assertFalse(match(1.8, 2.4, 80.96))

    def test_both_street_sides_and_occlusion(self):
        street = sh.LineString([(-9, 0), (9, 0)])
        for line in [street, sh.reverse(street)]:
            obs = sh.STRtree([])
            count, center, normal, targets, usable = stations(np.array([line]), obs)
            self.assertEqual(count.tolist(), [1])
            np.testing.assert_allclose(targets, [[0, -9], [0, 9]])

            def frames(
                headings,
                obstacles=obs,
                center=center,
                normal=normal,
                targets=targets,
                usable=usable,
            ):
                return select_frames(
                    center,
                    normal,
                    targets.copy(),
                    usable,
                    obstacles,
                    np.zeros((len(headings), 2)),
                    np.array(headings),
                    lambda p: np.zeros(len(p)),
                )

            self.assertEqual(frames([-999]).tolist(), [0, 0])
            self.assertEqual(frames([350.96]).tolist(), [0, -1])
            self.assertEqual(frames([170.96]).tolist(), [-1, 0])
            obs = sh.STRtree([sh.box(-2, -5, 2, -2)])
            self.assertEqual(frames([-999], obs).tolist(), [-1, 0])
            self.assertEqual(
                stations(np.array([line]), obs)[-1].tolist(), [False, True]
            )

    def test_wall_end_must_have_visible_width(self):
        # Clockwise, with the visible west wall along x=10.
        lot = sh.Polygon([(10, -6), (10, 6), (18, 6), (18, -6)])

        def at(size):
            return corner_views(
                np.array([lot, sh.box(5, -size, 5.01, size)]),
                [0],
                np.array([[0.0, 0.0]]),
                np.array([42]),
                np.array([-999]),
                partial=True,
            )

        self.assertEqual(at(1), {0: 42})
        # The ray to the end sample still passes, but less than 2m is visible.
        self.assertFalse(at(2.1))

    def test_consistent_direction(self):
        frames = [
            [str(i), "78", str(i), -122.45 + i * 0.00006, 37.72, 90, "2016-07-01"]
            for i in range(3)
        ]
        self.assertEqual(reliable(frames)[0][2], "karta/78/1/1/2016-07-01")
        frames[1][5] = 170
        self.assertFalse(reliable(frames))
        frames[1][5] = 90
        frames[-1][1] = "79"
        self.assertFalse(reliable(frames))

    def test_visibility(self):
        p = np.array([sh.box(10, -3, 15, 3), sh.box(5, -1, 6, 1)])
        t = cKDTree([[0, 0]])
        ids = np.array([42])
        self.assertFalse(additional_sightlines(p, [0], t, ids))
        self.assertEqual(
            additional_sightlines(p[:1], [0], t, ids, np.array([80.96])), {0: 42}
        )
        self.assertFalse(additional_sightlines(p[:1], [0], t, ids, np.array([260.96])))
        lines = np.array([sh.LineString([(0, -1), (0, 1)])])
        self.assertFalse(street_gaps(p, [0], lines))
        self.assertIn(0, street_gaps(p[:1], [0], lines))

    def test_upper_wall_has_to_clear_roof_and_hill(self):
        obstacles = sh.STRtree([sh.box(12, -2, 14, 2), sh.box(30, -4, 38, 4)])
        source = np.array([[0.0, 0.0]])
        end = np.array([[29.85, 0.0]])
        lines = sh.linestrings(np.stack([source, end], axis=1))

        def visible(roof, hill):
            return upper_views(
                obstacles,
                lines,
                source,
                end,
                np.array([1]),
                np.array([False]),
                np.array([roof, 16]),
                lambda p: np.where((p[:, 0] > 10) & (p[:, 0] < 20), hill, 0.0),
            )[0]

        self.assertTrue(visible(4, 0))
        self.assertFalse(visible(8, 0))
        self.assertFalse(visible(4, 10))

    def test_sides_do_not_flip_with_road_direction(self):
        p = np.array([sh.box(1, -9, 3, -6), sh.box(2, 2, 5, 3)])
        road = sh.LineString([(-20, 0), (22, 0)])
        for line in (road, sh.reverse(road)):
            lines = np.array([line])
            _, gap, side, _ = assign(lines, p)
            self.assertEqual(list(side), ["N", "S"])
            self.assertEqual(list(gap), [6, 2])
            n, a, b = sample(lines, cKDTree([[0, 0]]), cKDTree([[100, 100]]))
            self.assertEqual([n.item(), a.item(), b.item()], [3, 3, 0])

    def test_roof_statistics_and_review_thresholds(self):
        owners = np.array([2, 0, 2, 2, 0, 2, 2, 2, 2, 2])
        z = np.array([3, 10, 1, 5, 14, 7, 4, 2, 6, 8])
        count, median, spread = summarize(3, owners, z)
        self.assertEqual(count.tolist(), [2, 0, 8])
        self.assertTrue(np.isnan(median[1]))
        self.assertEqual(median[[0, 2]].tolist(), [12, 4.5])
        np.testing.assert_allclose(spread[[0, 2]], [3.2, 5.6])
        self.assertEqual(elevation_check(0, None, None), "no sample")
        self.assertEqual(elevation_check(7, 0.4, 6), "sparse")
        self.assertEqual(elevation_check(8, 1.81, -6), "mixed heights")
        self.assertEqual(elevation_check(8, 1.8, -3), "check elevation")
        self.assertEqual(elevation_check(8, 1.8, 2.99), "within tolerance")

    def test_exclude_bad_roof_samples(self):
        self.assertEqual(classify([], 2), ("no pixels", 0))
        pixels = np.array([[101, 101, 101]] * 20)
        self.assertEqual(classify(pixels, 9), ("tone estimate", 0x656565))
        self.assertEqual(classify(pixels[:3], 4)[1], 0)
        self.assertEqual(classify(pixels, 65)[1], 0)
        pixels[:, 1] = 190
        self.assertEqual(classify(pixels, 9)[1], 0)

    def test_ambiguous_uses_and_floor_counts(self):
        self.assertEqual(category({"pdr": "3", "retail": "3"}), 12)
        self.assertEqual(category({"resunits": 2, "retail": 100}), 2)
        self.assertEqual(category({"garage": True}), 9)
        self.assertEqual(decision(1.0, 6, "Residential"), "possible raised base")
        self.assertEqual(decision(2.0, 6, "Office"), "compatible")
        self.assertEqual(decision(1.0, 6, "Office"), "review")
