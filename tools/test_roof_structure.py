import unittest

import numpy as np
import shapely as sh
from roof_structure import compare, edges, interior, transects


class TestStructure(unittest.TestCase):
    def test_same_mean_different_positions(self):
        a = np.array([[80] * 3] * 12 + [[200] * 3] * 12, dtype="u1")
        self.assertEqual(compare(a, a[::-1], 24)[-2], "pattern difference")
        self.assertEqual(
            compare(a, np.full_like(a, 140), 24)[-2], "less variation in game"
        )
        self.assertEqual(compare(a - 30, a, 24)[-2], "tone difference")
        self.assertEqual(compare(a, a, 24)[-2], "below thresholds")
        self.assertNotEqual(compare(a, a, 24)[-1], compare(a, a[::-1], 24)[-1])

    def test_abstention(self):
        a = np.full((128, 3), 160, dtype="u1")
        self.assertEqual(compare(a, a, 4)[-2], "small")
        a[0:45] = [90, 160, 80]
        self.assertEqual(compare(a, a, 128)[-2], "exposure/green")
        a[0] = 0
        with self.assertRaises(ValueError):
            compare(a, a, 128)

    def test_samples(self):
        site = sh.box(0, 0, 8, 8)
        x, z = interior(site)
        self.assertEqual(len(x), 36)
        self.assertTrue(sh.contains_xy(site.buffer(-0.8), x, z).all())
        self.assertEqual(len(interior(sh.box(-1, 2, -0.9, 2.3))[0]), 1)

    def test_outline(self):
        x, z = transects(sh.box(0, 0, 8, 4))
        self.assertEqual(len(x), 12 * 5)
        line = np.stack([x, z], axis=1).reshape(-1, 5, 2)
        np.testing.assert_allclose(np.linalg.norm(np.diff(line, axis=1), axis=2), 1)
        self.assertEqual(transects(sh.box(0, 0, 1, 1)).shape, (2, 0))
        pixels = np.empty((0, 3), dtype="u1")
        self.assertEqual(edges(pixels, pixels)[:4], [0, 0, 0, 0])

    def test_shift_and_missing_edge(self):
        photo = np.repeat(np.array([60, 180, 180, 180, 180], "u1")[:, None], 3, axis=1)
        self.assertEqual(edges(photo, 255 - photo)[:4], [1, 1, 1, 1])
        self.assertEqual(edges(photo, photo[::-1])[:4], [1, 1, 1, 0])
        self.assertEqual(edges(photo, np.full_like(photo, 160))[:4], [1, 1, 0, 0])
        self.assertEqual(edges(np.zeros_like(photo), photo)[:4], [0, 0, 0, 0])
