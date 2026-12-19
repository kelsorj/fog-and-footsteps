import unittest

import shapely as sh

from shop_survey import shop_edges, single_floor


class RetailFrontage(unittest.TestCase):
    def test_projected_wall_faces_one_street(self):
        ring = sh.Polygon([(0, 0), (0, 16), (8, 16), (8, 0)])
        street = sh.LineString([(-5, -10), (20, -10)])
        self.assertEqual(shop_edges(ring, street, sh.STRtree([ring])), 1 << 3)
        self.assertEqual(shop_edges(ring, sh.LineString([(-8, -5), (-8, 24)]), sh.STRtree([ring])), 1)
        self.assertFalse(shop_edges(ring, sh.LineString([(0, -35), (20, -35)]), sh.STRtree([ring])))
        # An obstacle that misses a ray through the middle still masks a door.
        wall = sh.box(6, -5, 7, -4)
        self.assertFalse(shop_edges(ring, street, sh.STRtree([wall, ring])))

    def test_split_wall_skips_back_of_courtyard(self):
        ring = sh.Polygon([(0, 0), (0, 16), (12, 16), (12, 0), (8, 0), (8, 6), (4, 6), (4, 0)])
        street = sh.LineString([(-5, -10), (20, -10)])
        self.assertEqual(shop_edges(ring, street, sh.STRtree([ring])), (1 << 3) | (1 << 7))

    def test_no_upper_floor_removed_without_agreement(self):
        self.assertTrue(single_floor("Retail", 1, 5.3, 0.92))
        for args in [("Mixed retail", 1, 5, 1), ("Retail", None, 5, 1), ("Retail", 2, 5, 1),
                     ("Retail", 1, 6.5, 1), ("Retail", 1, 5.2, 1.9), ("Retail", 1, 5, 0.1)]:
            self.assertFalse(single_floor(*args))
