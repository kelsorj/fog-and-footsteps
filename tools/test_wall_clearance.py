import unittest

import numpy as np
import shapely as sh

from wall_clearance import spans


class WallClearance(unittest.TestCase):
    def rows(self, lots, heights, ids=None):
        ids = ids or [str(k) for k in range(1, len(lots) + 1)]
        values = np.array(heights)
        result = {}
        for batch in spans(ids, np.array(lots), values, 100 + values):
            for key, packed in batch:
                result.setdefault(divmod(int(key), 256), []).append(
                    ((packed & 1023) / 1023, (packed >> 10 & 1023) / 1023, (packed >> 20) / 10)
                )
        return result

    def test_wall_portions_and_vertical_extent(self):
        wall = sh.box(0, 0, 10, 10)
        neighbor = sh.box(10.2, 1, 15, 5)
        upper = sh.box(10.1, 5, 15, 10)
        result = self.rows([wall, neighbor, upper], [10, 4.18, 6.7])
        clips = sorted(result[1, 0])
        self.assertEqual(len(clips), 2)
        self.assertAlmostEqual(clips[0][0], 0.1, places=3)
        self.assertAlmostEqual(clips[0][1], 0.5, places=3)
        self.assertEqual(clips[0][2], 104.1)
        self.assertEqual(clips[1][1:], (1, 106.7))
        self.assertEqual(result[2, 2][0][2], 110)

    def test_winding_large_ids_and_narrow_gaps(self):
        wall = sh.reverse(sh.box(0, 0, 10, 10))
        result = self.rows([wall, sh.box(10.3, 2, 15, 6)], [7, 4], ["9000078", "0000042"])
        interval = result[9000078, 3][0]
        self.assertAlmostEqual(interval[0], 0.4, places=3)
        self.assertAlmostEqual(interval[1], 0.8, places=3)

    def test_clear_walk_corner_and_low_shed_leave_wall_intact(self):
        wall = sh.box(0, 0, 10, 10)
        for other, height in [(sh.box(10.9, 0, 15, 10), 5),
                              (sh.box(10, 9.8, 14, 14), 4),
                              (sh.box(10, 0, 15, 8), 1.9)]:
            self.assertEqual(self.rows([wall, other], [10, height]), {})
