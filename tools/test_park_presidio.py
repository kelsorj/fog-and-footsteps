import json
import unittest
from pathlib import Path

import numpy as np
import shapely as sh
from park_presidio import crowns, planting_area, strip
from scipy.spatial.distance import pdist


class TestParkPresidio(unittest.TestCase):
    def test_clearance(self):
        rows = np.array(json.loads(Path("src/parkPresidioTrees.json").read_text()))
        x, z, height = rows.T
        self.assertTrue(sh.contains_xy(planting_area(), x, z).all())
        self.assertTrue(np.all((height >= 8) & (height < 36)))
        self.assertTrue(pdist(rows[:, :2]).min() >= 8.5)
        self.assertGreater(len(rows), 350)
        for side in [-1, 1]:
            self.assertGreater(np.count_nonzero((x - strip(0, z)[0]) * side > 0), 100)

    def test_multiple_returns_and_spacing(self):
        ground = [[x, y, 50, 2, 1, 1] for x in range(-8, 9, 2) for y in (-2, 0, 2)]
        canopy = [[x, 0, 65, 1, 1, 2] for x in (0, 2) for _ in range(12)]
        # Isolated hits, wires, and points with no nearby ground reference.
        noise = (
            [[-8, 0, 81, 1, 1, 2]]
            + [[8, 0, 82, 1, 1, 1]] * 20
            + [[50, 0, 79, 1, 1, 2]] * 20
        )
        area = sh.box(-10, -10, 60, 10)
        self.assertEqual(crowns(np.array(ground + noise), area), [])
        self.assertEqual(
            crowns(np.array(ground + canopy + noise), area), [[0, 0, 15.0]]
        )
        self.assertEqual(crowns(np.array(ground + canopy), sh.box(4, 4, 8, 8)), [])
