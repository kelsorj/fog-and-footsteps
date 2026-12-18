"""Run inside the offline audit container with the pinned OpenCV dependencies."""

import unittest

import numpy as np
from car_masks import vehicle_mask


class TestMasks(unittest.TestCase):
    def test_visible_obstructions_only(self):
        alpha = np.full((48, 64), 255, "uint8")
        prob = np.zeros((48, 64, 6), "float32")
        self.assertEqual(vehicle_mask(prob, alpha), [])
        prob[23:32, 12:27, 3] = 0.92
        prob[32:34, 13:16, 3] = 0.2
        prob[0, 1, 3] = 0.99
        contours = vehicle_mask(prob, alpha)
        self.assertEqual(len(contours), 1)
        self.assertTrue(all(type(v) is int and 0 <= v <= 1000 for v in contours[0]))
        self.assertLess(min(contours[0][::2]), 12 * 1000 / 63)
        self.assertGreater(max(contours[0][1::2]), 33 * 1000 / 47)
        self.assertEqual(vehicle_mask(prob, alpha * 0), [])

    def test_border(self):
        alpha = np.full((40, 40), 255, "uint8")
        prob = np.zeros((40, 40, 6), "float32")
        prob[35:, :, 3] = 0.8
        [contour] = vehicle_mask(prob, alpha)
        self.assertEqual(max(contour[::2]), 1000)
        self.assertEqual(min(contour[::2]), 0)
        self.assertEqual(max(contour[1::2]), 1000)


if __name__ == "__main__":
    unittest.main()
