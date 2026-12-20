import unittest

import numpy as np
import shapely as sh
from park_canopy import REPORT, TREES, infill, read, vegetation


class ParkCanopyTest(unittest.TestCase):
    def test_green_neighborhood(self):
        rgb = np.array(
            [
                [[65, 88, 90]],
                [[110, 135, 87]],
                [[150, 156, 162]],
                [[105, 140, 180]],
                [[255, 254, 255]],
            ],
            dtype="u1",
        ).repeat(49, axis=1)
        self.assertEqual(vegetation(rgb).tolist(), [True, True, False, False, False])
        rgb[0, 13:] = 0
        self.assertFalse(vegetation(rgb)[0])

    def test_buffers_and_isolation(self):
        # The first two survive in an ordinary park. The third is by a
        # trail, the fourth is unconfirmed, the fifth lacks a neighbor.
        candidates = [
            [15, 10, 9],
            [25, 10, 12],
            [35, 10, 12],
            [40, 10, 9],
            [77, 10, 12],
            [99, 10, 20],
        ]
        trees = sh.points([[5, 10]])
        guards = [([sh.LineString([(34, 0), (34, 30)])], 3)]

        def run(name):
            return infill(
                {name: sh.box(0, 0, 100, 25)},
                candidates,
                trees,
                guards,
                lambda rows: rows[:, 0] != 40,
            )

        self.assertEqual(run("Buena Vista Park"), candidates[:2])
        self.assertEqual(run("Lincoln Park"), [])
        self.assertEqual(run("John McLaren Park"), [])

    def test_inventory(self):
        stats = read(REPORT)
        trees = read(TREES)
        self.assertEqual(len(stats), 253)
        self.assertGreater(stats["Glen Canyon Park"]["added"], 500)
        self.assertGreater(stats["Mt. Davidson Park"]["added"], 300)
        self.assertGreater(stats["Buena Vista Park"]["added"], 400)
        self.assertEqual(stats["49 S Van Ness Avenue"]["added"], 0)
        for site in stats.values():
            self.assertLessEqual(site["added"], site["canopyPeaks"])
            if site["clearanceMeters"] is None:
                self.assertEqual(site["added"], 0)
        self.assertTrue(all(7 <= h <= 58 for x, z, h in trees))
        self.assertEqual(len(trees), len({(x, z) for x, z, h in trees}))
        self.assertEqual(len(trees), sum(site["added"] for site in stats.values()))
