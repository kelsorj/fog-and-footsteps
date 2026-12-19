import unittest
from unittest.mock import patch

import numpy as np
import shapely as sh
from roof_insets import estimate, sample


class RoofInsets(unittest.TestCase):
    def test_asphalt_and_white_wings_share_one_supported_color(self):
        pixels = np.array([[100, 106, 118], [187, 188, 190]] * 40, dtype=np.uint8)
        status, color = estimate(pixels, np.ones(len(pixels), bool))
        self.assertEqual(status, "additional tint")
        self.assertEqual(color, 0x90939A)

    def test_world_grid_does_not_fill_holes_or_use_edges(self):
        shape = sh.box(0, 0, 21, 21).difference(sh.box(6, 6, 15, 15))

        def read(x, z, cache):
            self.assertTrue(np.all(sh.contains_xy(shape, x, z)))
            return np.tile([120, 124, 130], (len(x), 1))

        with patch("roof_insets.sample_image", read):
            self.assertEqual(sample(shape, {}), ("additional tint", 0x787C82))
            self.assertEqual(sample(sh.box(0, 0, 8, 2), {})[1], 0)

    def test_taller_nested_roof_cannot_tint_the_outer_ring(self):
        outer = sh.box(0, 0, 12, 12)
        inner = sh.box(2.5, 2.5, 9.5, 9.5)

        def read(x, z, cache):
            self.assertFalse(sh.intersects_xy(inner, x, z).any())
            return np.tile([106, 111, 110], (len(x), 1))

        with patch("roof_insets.sample_image", read):
            self.assertEqual(sample(outer, {}, [inner]), ("additional tint", 0x6A6F6E))
            self.assertEqual(sample(outer, {}, [outer])[1], 0)

    def test_unsafe_interior_and_unstable_edges_are_rejected(self):
        for color in [[35, 38, 32], [72, 101, 68], [251, 250, 251], [90, 173, 195]]:
            self.assertEqual(estimate(np.tile(color, (33, 1)), slice(None))[1], 0)
        colors = np.repeat([[60, 60, 60], [200, 200, 200]], 25, axis=0)
        self.assertEqual(estimate(colors, slice(None))[0], "high variation")
        self.assertEqual(estimate(colors, slice(25, None))[0], "inconsistent edges")
        self.assertEqual(estimate(colors, slice(10))[0], "small interior")

    def test_missing_source_is_never_painted(self):
        with patch("roof_insets.sample_image", return_value=np.zeros((16, 3))):
            self.assertEqual(sample(sh.box(0, 0, 6, 6), {}), ("missing coverage", 0))
