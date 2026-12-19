import unittest

import numpy as np
import shapely as sh

from flat_roofs import compatible, supports_level
from roof_profiles import SAMPLES


class FlatRoofs(unittest.TestCase):
    def test_validating_samples_must_span_entire_roof(self):
        points = np.zeros(36, dtype=SAMPLES)
        points["u"], points["w"] = np.indices((6, 6)).reshape(2, -1) - 2.5
        points["z"] = 17
        self.assertTrue(supports_level(points, [3, 3], 17.01))
        self.assertFalse(supports_level(points, [3, 3], 15))
        points["u"] = abs(points["u"])
        self.assertFalse(supports_level(points, [3, 3], 17))

    def test_continuous_plane_needs_compatible_neighbors(self):
        rings = np.array([sh.box(x, 0, x + 5, 8) for x in (0, 5, 10, 40)])
        args = (rings, [10]*4, [14]*4, [30]*4)
        self.assertEqual(compatible(*args, range(4)), {0, 1, 2, 3})
        self.assertEqual(compatible(*args, [0, 1, 3]), {3})
        self.assertEqual(compatible(rings, [10]*4, [14, 10, 10, 10], [30]*4, [0]), {0})
