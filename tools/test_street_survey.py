import unittest

import numpy as np
import shapely as sh
from karta_survey import reliable
from parcel_survey import category
from roof_survey import classify
from scipy.spatial import cKDTree
from story_survey import decision
from street_survey import (
    additional_sightlines,
    assign,
    corner_views,
    sample,
    street_gaps,
    upper_views,
)


class StreetSurvey(unittest.TestCase):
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
