import struct
import unittest

import numpy as np
from curb_openings import encode, project


class OpeningsTest(unittest.TestCase):
    road = ("Rankin", 9, [[0, 0], [200, 0]], True)

    def match(self, drive, extra=(), name="RANKIN", source=(48, 0)):
        return project(
            [self.road, *extra], np.array([name]), np.array([drive]), np.array([source])
        )

    def test_approach_from_either_side(self):
        for side in (-1, 1):
            a = [46, side * 6]
            b = [50, side * 6]
            for line in ([a, b], [b, a]):
                i, p, n, w = self.match(line)
                np.testing.assert_array_equal(i, [0])
                np.testing.assert_allclose(p, [[48, side * 4.5]])
                np.testing.assert_allclose(n, [[0, side]])
                np.testing.assert_allclose(w, [4])

    def test_median_and_too_far_away(self):
        drive = [[46, 7], [50, 7]]
        # The nearer surface on the opposite carriageway faces the wrong way.
        self.assertFalse(self.match(drive, source=(48, 10))[0].size)
        self.assertFalse(self.match([[46, 15], [50, 15]])[0].size)
        self.assertFalse(self.match([[46, 4], [50, 6]])[0].size)
        self.assertFalse(self.match(drive, name="PALOU")[0].size)
        self.assertFalse(
            self.match(drive, [("Palou", 9, [[49, 0], [49, 180]], True)])[0].size
        )

    def test_broad_avenue(self):
        drive = [[46, 12], [50, 12]]
        self.assertEqual(self.match(drive)[0].size, 1)
        self.assertFalse(self.match([[46, 12], [50, 12.8]])[0].size)
        self.assertFalse(
            self.match(drive, [("Alley", 3, [[10, 9], [100, 9]], False)])[0].size
        )

    def test_seam(self):
        buf, n = encode(
            np.array([[-0.25, 40]]), np.array([[0, 1]]), np.array([3]), {"-1_0", "0_0"}
        )
        self.assertEqual(n, 2)
        for index in range(n):
            magic, i, j, count, x, z, theta, width = struct.unpack_from(
                "<IbbH4H", buf, index * 16
            )
            self.assertEqual((magic, i, j, count), (0x53464331, index - 1, 0, 1))
            self.assertEqual((x + 25000 * i, z, theta, width), (975, 5000, 16384, 300))


if __name__ == "__main__":
    unittest.main()
