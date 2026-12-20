import unittest

import numpy as np
import shapely as sh
from bernal import FENCE, layout
from street_survey import read, WORLD
from pathlib import Path


class TestBernal(unittest.TestCase):
    def test_hill(self):
        baked = read(Path("src/bernalHill.json"))
        data, mask = layout()
        trees = np.asarray(baked.pop("trees"))
        self.assertEqual(baked, data)
        self.assertGreater(len(trees), 100)
        self.assertTrue(sh.contains_xy(mask, *trees[:, :2].T).all())
        self.assertTrue((trees[:, 2] >= 7).all())
        self.assertLess(sh.LineString(data["drive"]).distance(sh.Polygon(FENCE)), 0.1)
        self.assertEqual(data["drive"][0], data["loop"][0])
        self.assertEqual(data["drive"][-1], data["yard"][0])
        self.assertTrue(
            all(
                sh.LineString(p).intersection(sh.Polygon(FENCE)).length == 0
                for p in data["trails"]
            )
        )
        station = next(
            b for b in read(WORLD / "-6_21.json")["b"] if b["id"] == "0003030"
        )
        self.assertTrue(sh.Polygon(FENCE).contains(sh.Polygon(station["p"])))
        self.assertTrue(sh.contains_xy(mask, *np.array(baked["bunches"]).T).all())
