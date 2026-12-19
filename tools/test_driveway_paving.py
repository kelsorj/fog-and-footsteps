import struct
import unittest

import numpy as np
import shapely as sh
from driveway_paving import approach, tile_records, unobstructed


class DrivewayPaving(unittest.TestCase):
    def strip(self, curb=(0, 0), normal=(0, 1), center=5):
        return approach(
            np.array([5, 7]),
            np.array([-5, 7]),
            center,
            3,
            np.array(curb),
            np.array(normal),
            3.4,
        )

    def test_trim_to_lip(self):
        np.testing.assert_allclose(
            self.strip(), [[1.58, 7], [-1.58, 7], [-1.66, 0.38], [1.66, 0.38]]
        )
        self.assertIsNone(self.strip(normal=(0, -1)))
        self.assertIsNone(self.strip(normal=(0.6, 0.8)))
        self.assertIsNone(self.strip(center=1))
        self.assertIsNone(self.strip(curb=(2, 0)))
        self.assertIsNone(self.strip(curb=(0, 6)))
        self.assertIsNone(self.strip(curb=(0, -16)))

    def test_seam(self):
        buf, n = tile_records(np.array([self.strip()]), {"-1_0", "0_0"})
        self.assertEqual(n, 2)
        for start, x in [(0, -1), (24, 0)]:
            self.assertEqual(
                struct.unpack_from("<IbbH", buf, start), (0x53465031, x, 0, 1)
            )
            local = np.frombuffer(buf, dtype="<u2", count=8, offset=start + 8).reshape(
                4, 2
            )
            np.testing.assert_allclose(
                (local.astype(int) - 2500) / 100 + [250 * x, 0], self.strip()
            )

    def test_intervening_obstacles(self):
        source = sh.box(-5, 7, 5, 12)
        neighbor = sh.box(1, 2, 3, 4)
        road = ("Cross", 4, [[-8, 1], [8, 1]], False)
        p = self.strip()
        for blockers, roads, valid in [
            ([], [], True),
            ([neighbor], [], False),
            ([], [road], False),
        ]:
            self.assertEqual(
                unobstructed(
                    np.array([p]), np.array([0]), [source, *blockers], roads
                ).tolist(),
                [valid],
            )
        self.assertEqual(
            unobstructed(
                np.array([p, p + [2, 0]]), np.array([0, 0]), [source], []
            ).tolist(),
            [False, False],
        )


if __name__ == "__main__":
    unittest.main()
