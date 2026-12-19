import unittest

import numpy as np
import shapely as sh
from entry_survey import approaches, main_houses


class ResidentialApproaches(unittest.TestCase):
    def test_one_main_house_with_a_small_shed(self):
        lots = {"house": ["Residential", 78, False, 1],
                "shed": ["Residential", 96, False, 1],
                "shop": ["Mixed retail", 95, False, 2],
                "overlap": ["Residential", 71, False, 3],
                "flat": ["Residential", 80, False, 4]}
        sizes = {"house": 100, "shed": 20, "shop": 100, "overlap": 120, "flat": 140}
        heights = {"house": 7, "shed": 3}
        def chosen():
            return list(main_houses(lots, sizes, heights, {1, 2, 3, 4}))
        self.assertEqual(chosen(), [("house", 1, True), ("flat", 4, False)])
        heights["shed"] = 6
        self.assertEqual(chosen(), [("flat", 4, False)])
        heights["shed"] = 3
        sizes["shed"] = 31
        self.assertEqual(chosen(), [("flat", 4, False)])

    def test_keep_the_full_opening_inside_its_parcel_and_respect_driveways(self):
        home = sh.Polygon([(0, 0), (0, 12), (9, 12), (9, 0)])
        args = np.array([home]), np.array([sh.LineString([(0, -9), (10, -9)])]), sh.STRtree([home])
        # The first bay center is inside but the right jamb is outside.
        parcel = np.array([sh.box(0, -2, 7.9, 12)])
        self.assertEqual(list(approaches(*args, parcel, np.array([3]))), [(0, 3, 1, 3)])
        self.assertEqual(list(approaches(*args, parcel, np.array([1]))), [])
        self.assertEqual(list(approaches(*args, np.array([sh.Polygon()]))), [])
        self.assertEqual(list(approaches(*args, np.array([None]))), [(0, 3, 0, 3)])

    def rows(self, others=(), street=((0, -9), (10, -9))):
        home = sh.Polygon([(0, 0), (0, 12), (9, 12), (9, 0)])
        return list(approaches(np.array([home]), np.array([sh.LineString(street)]),
                               sh.STRtree([home, *others])))

    def test_front_wall_and_first_bay(self):
        self.assertEqual(self.rows(), [(0, 3, 0, 3)])
        self.assertEqual(self.rows(street=((-8, 0), (-8, 15))), [(0, 0, 0, 4)])

    def test_whole_approach_must_be_clear(self):
        # The first center ray misses the thin obstacle, but the approach hits it.
        self.assertEqual(self.rows([sh.box(8.1, -6, 8.4, -5)]), [(0, 3, 1, 3)])
        self.assertEqual(self.rows([sh.box(-2, -6, 11, -4)]), [])

    def test_remote_and_oblique_views_have_no_match(self):
        self.assertEqual(self.rows(street=((0, -35), (10, -35))), [])
        self.assertEqual(self.rows(street=((25, -10), (40, -10))), [])

    def test_no_crossing_a_recessed_wing(self):
        lot = sh.Polygon([(0, 0), (0, 12), (11, 12), (11, 0), (8, 0), (8, 4), (3, 4), (3, 0)])
        street = np.array([sh.LineString([(-1, -7), (12, -7)])])
        rows = list(approaches(np.array([lot]), street, sh.STRtree([lot])))
        self.assertEqual(rows, [(0, 5, 0, 2)])
