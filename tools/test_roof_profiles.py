import unittest

import numpy as np
import shapely as sh

from roof_profiles import SAMPLES, fit, mesh, validate


class RoofShapes(unittest.TestCase):
    half = np.array([4, 7])

    def data(self, hip=False):
        pts = np.zeros(11 * 17, dtype=SAMPLES)
        u, w = np.meshgrid(np.linspace(-3.3, 3.3, 11), np.linspace(-6.3, 6.3, 17))
        x = 4 - np.abs(u)
        heights = np.minimum(x, 7 - np.abs(w)) if hip else x
        pts['u'], pts['w'], pts['z'] = u.ravel(), w.ravel(), 25 + 0.5 * heights.ravel()
        return pts

    def test_robust_fit_distinguishes_gable_and_hip(self):
        for hip in [False, True]:
            pts = self.data(hip)
            pts['z'][4:7] += 1.9
            result = fit(pts, self.half, 26, 8)
            self.assertEqual(result[0], 2 if hip else 0)
            self.assertAlmostEqual(result[1], 25, places=4)
            self.assertAlmostEqual(result[2], 0.5, places=4)
            self.assertIsNotNone(validate(self.data(hip), self.half, result))

    def test_flat_one_sided_and_disagreeing_samples(self):
        points = self.data()
        profile = fit(points, self.half, 26, 8)
        self.assertIsNone(validate(points[points['u'] > 0], self.half, profile))
        self.assertIsNone(validate(points[:34], self.half, profile))
        self.assertIsNone(fit(points[:12], self.half, 26, 8))
        points['z'][:] = 26
        self.assertIsNone(validate(points, self.half, profile))
        self.assertIsNone(fit(points, self.half, 26, 8))

    def test_closed_notched_roof_on_rotated_negative_coordinates(self):
        ring = np.array([[-4, -7], [-1, -7], [-1, -5], [1, -5], [1, -7],
                         [4, -7], [4, 7], [-4, 7]])
        c, s = np.cos(0.39), np.sin(0.39)
        center = np.array([-4203.6, 1243.9])
        for axes in [np.array([[c, s], [-s, c]]), np.array([[c, s], [s, -c]])]:
            lot = sh.Polygon(center + ring @ axes)
            for mode in [0, 1, 2]:
                shape = mesh(lot, self.half, center, axes, (mode, 23, 0.6))
                points = np.asarray(shape['points'])[:, [0, 2]]
                triangles = sh.polygons(points[shape['faces']])
                self.assertTrue(np.all(sh.is_valid(triangles)))
                self.assertFalse(np.any(sh.is_ccw(sh.get_exterior_ring(triangles))))
                self.assertLess(lot.symmetric_difference(sh.union_all(triangles)).area, 0.005)


if __name__ == '__main__':
    unittest.main()
