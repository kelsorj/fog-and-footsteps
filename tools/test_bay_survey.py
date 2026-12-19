import unittest

import numpy as np
import shapely as sh
from bay_survey import bay_plan


class FrontageTest(unittest.TestCase):
    def setUp(self):
        self.road = sh.LineString([(-20, 12), (20, 12)])
        self.p = np.array(
            [[0, 0], [1, 1], [3, 1], [4, 0], [7, 0], [7, -12], [0, -12]],
            dtype=float,
        )

    def test_lower_wall_joins_party_walls_without_changing_the_upper_outline(self):
        for shift in range(len(self.p)):
            p = np.roll(self.p, shift, axis=0)
            before = p.copy()
            start, end, ground = bay_plan(p, self.road)
            self.assertEqual(start, shift)
            self.assertEqual(end, (shift + 4) % len(p))
            self.assertTrue(ground.equals(sh.box(0, -12, 7, 0)))
            np.testing.assert_array_equal(p, before)

    def test_rear_and_oblique_relief(self):
        self.assertIsNone(bay_plan(self.p, sh.LineString([(-20, -15), (20, -15)])))
        self.assertIsNone(bay_plan(self.p, sh.LineString([(20, -15), (20, 15)])))

    def test_recesses_porches_and_tapered_lots_are_not_upper_bays(self):
        for index, value in [
            (1, [1, -0.11]),
            (2, [3, 1.9]),
            (2, [0.3, 0.95]),
            (6, [5, -12]),
        ]:
            p = self.p.copy()
            p[index] = value
            self.assertIsNone(bay_plan(p, self.road))
