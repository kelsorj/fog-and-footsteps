import unittest

import numpy as np
import shapely as sh

from entry_survey import approaches


class ResidentialApproaches(unittest.TestCase):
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
