import unittest

import numpy as np
from roof_sections import boundary, fit, packed


class RoofSectionsTest(unittest.TestCase):
    def test_closing_edge_and_order_of_finishes(self):
        ring = np.array([[0, 0], [5, 0], [5, 20], [0, 20]])
        axis = np.array([0, 1])
        self.assertEqual(boundary(ring, axis, 7), ([1, 0.35, 3, 0.65], False))
        self.assertEqual(boundary(ring, -axis, -7), ([1, 0.35, 3, 0.65], True))
        self.assertIsNone(boundary(ring, axis, 0.05))
        split = np.array(
            [[0, 0], [5, 0], [5, 5], [4, 5], [4, 1], [1, 1], [1, 5], [0, 5]]
        )
        self.assertIsNone(boundary(split, axis, 3))

    def test_both_sides_must_hold_across_width(self):
        u, v = np.indices((28, 8)).reshape(2, -1)
        v = v - 3.5
        train = (u + v + 3.5) % 3 != 0
        colors = np.where((u < 13)[:, None], [99.0, 95.0, 92.0], [183.0, 186.0, 188.0])
        reason, (cut, left, right) = fit(u, v, colors, train)
        self.assertEqual(reason, "accepted")
        self.assertEqual(cut, 13)
        self.assertEqual((packed(left), packed(right)), (0x635F5C, 0xB7BABC))
        colors[(v > 0) & ~train] = left
        self.assertEqual(fit(u, v, colors, train), ("inconsistent width", None))
        colors[:] = right
        self.assertIsNone(fit(u, v, colors, train)[1])
        colors[u > 16] = [48, 93, 50]
        self.assertEqual(fit(u, v, colors, train), ("obstructed", None))


if __name__ == "__main__":
    unittest.main()
