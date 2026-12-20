import unittest
from pathlib import Path

import numpy as np
import shapely as sh
from mclaren import layout
from street_survey import read


class TestMcLaren(unittest.TestCase):
    def test_baked_map(self):
        baked = read(Path("src/mclarenPark.json"))
        trees = np.asarray(baked.pop("trees"))
        source, allowed = layout()
        self.assertEqual(baked, source)
        self.assertGreater(len(trees), 6000)
        self.assertTrue(sh.contains_xy(allowed, *trees[:, :2].T).all())
        self.assertTrue((trees[:, 2] >= 7).all())
        self.assertEqual(len(baked["fairway"]), 9)
        self.assertEqual(len(baked["green"]), 9)
        self.assertGreater(len(baked["trail"]), 300)
        self.assertGreater(len(baked["steps"]), 20)
        self.assertEqual(len(baked["stage"]), 1)
        self.assertEqual(len(baked["seating"]), 1)
        for key in ("fairway", "soccer", "tennis", "green", "stage", "seating"):
            for ring in baked[key]:
                self.assertFalse(
                    sh.contains_xy(sh.Polygon(ring), *trees[:, :2].T).any()
                )
