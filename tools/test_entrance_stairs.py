import unittest

import numpy as np
from entrance_stairs import estimate


def points(section):
    # Ground returns on the approach to the right of a stair.
    drive = [[0, 5, v, 72.3, 2] for v in np.arange(1, 5.6, 0.13)]
    return np.array(
        drive
        + [
            [0, x, v, 72.3 + section(v), 1]
            for x in np.arange(1.52, 2.49, 0.12)
            for v in np.arange(0.4, 5.5, 0.15)
        ]
    )


def stairs(v):
    return np.clip(np.round((4.2 - v) / 0.26), 0, 13) * 0.17


class TestStairs(unittest.TestCase):
    def test_treads(self):
        data = points(stairs)
        x, rise, run = estimate(data, 5, 2.7, 1, 8, 5)
        self.assertLess(abs(x / 20 - 2), 0.21)
        self.assertLess(abs(rise / 20 - 2.21), 0.15)
        self.assertLess(abs(run / 20 - 4.2), 0.15)
        # Wrong side, short sidewalk setback and missing ground reference.
        self.assertIsNone(estimate(data, 5, 2.7, 2, 8, 5))
        self.assertIsNone(estimate(data, 5, 2.7, 1, 8, 3))
        self.assertIsNone(estimate(data[data[:, 4] != 2], 5, 2.7, 1, 8, 5))

    def test_not_flights(self):
        for section in [
            lambda v: 0,
            lambda v: 0.17 * (5 - v),
            lambda v: 1.6 if 1 < v < 4.1 else 0,
            lambda v: 2.2 if v < 3.5 else 0,
            lambda v: 2.2 - stairs(v),
        ]:
            self.assertIsNone(estimate(points(section), 5, 2.7, 1, 8, 5))
        data = points(stairs)
        self.assertIsNone(
            estimate(data[(data[:, 2] < 2) | (data[:, 2] > 3.2)], 5, 2.7, 1, 8, 5)
        )


if __name__ == "__main__":
    unittest.main()
