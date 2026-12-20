import json
import unittest
from pathlib import Path

import numpy as np
import shapely as sh
from mount_sutro import crowns, layout
from scipy.spatial import cKDTree
from street_survey import WORLD, read


class TestMountSutro(unittest.TestCase):
    def test_clearances_and_spacing(self):
        data = json.loads(Path("src/mountSutro.json").read_text())
        _, mask, _ = layout()
        trees = np.asarray(data["trees"])
        x, z, h = trees.T
        self.assertTrue(sh.contains_xy(mask, x, z).all())
        distances, indices = cKDTree(trees[:, :2]).query(trees[:, :2], k=2)
        radii = np.minimum(5.9, 2.5 + 0.08 * h)
        self.assertTrue(np.all(distances[:, 1] >= radii + radii[indices[:, 1]]))

    def test_canopy_peaks_reject_wires_noise_and_road_returns(self):
        west, north, width, _, step = read(WORLD / "index.json")["grid"]
        terrain = np.fromfile(WORLD / "relief.bin", "<i2").reshape(-1, width)
        # Locations well inside the study area, on a hillside, with the
        # central candidate cells constrained to these specific points.
        mask = sh.union_all(
            [sh.Point(x, 2915).buffer(0.6) for x in (-4915, -4909, -4875, -4835)]
        )

        def cluster(x, height):
            ground = terrain[(2915 - north) // step, (x - west) // step] / 100
            return np.array(
                [
                    (x + i, 2915 + j, ground + height)
                    for i in (-2, 0, 2)
                    for j in (-2, 0, 2)
                ]
            ).T

        samples = [
            cluster(-4915, 34),
            cluster(-4909, 22),  # overlapping crowns
            cluster(-4875, 94),  # outlier
            cluster(-4835, 28)[:, 3:6],  # single row of returns
            cluster(-4815, 35),  # outside mask
        ]
        self.assertEqual(crowns(samples, mask), [[-4915, 2915, 34]])
