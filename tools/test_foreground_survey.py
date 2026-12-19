import unittest

import numpy as np
from foreground_survey import SIZE, extensive, obscured, proposals


class ForegroundSurveyTests(unittest.TestCase):
    def setUp(self):
        self.image = np.full((SIZE, SIZE, 4), 255, dtype=np.uint8)
        self.mask = np.zeros((SIZE, SIZE), dtype=np.uint8)
        self.stop = [5000, 5000, 2000, 2000, 6100, 7200] + [0] * 9

    def run_boxes(self, rows, old=()):
        return obscured(self.image, self.mask, proposals(rows), old)

    def test_octagon_requires_color_and_both_words(self):
        self.assertFalse(self.run_boxes([self.stop]))
        self.image[64:96, 64:96, 1:3] = 48
        self.assertFalse(self.run_boxes([self.stop[:5] + [0] * 10]))
        ((kind, poly),) = self.run_boxes([self.stop] * 2)
        self.assertEqual(kind, 0)
        self.assertEqual(len(poly), 16)
        self.assertFalse(self.run_boxes([self.stop], [poly]))
        self.image[:, :, 3] = 0
        self.assertFalse(self.run_boxes([self.stop]))

    def test_foreground_requires_obstruction_and_visibility(self):
        light = [5000, 5000, 1500, 2200] + [0] * 7 + [6500, 7200, 0, 0]
        self.assertFalse(self.run_boxes([light]))
        self.mask[61:99, 66:95] = 9
        ((kind, poly),) = self.run_boxes([light])
        self.assertEqual(kind, 3)
        self.assertEqual(len(poly), 8)
        self.assertFalse(extensive([poly]))

    def test_large_or_clipped_detections(self):
        self.image[:, :, 1:3] = 32
        ((_, poly),) = self.run_boxes([[8000, 1500, 6700, 7400] + self.stop[4:]])
        self.assertEqual(min(poly), 0)
        self.assertEqual(max(poly), 1000)
        self.assertTrue(extensive([poly]))
        self.assertFalse(self.run_boxes([[50, 30, 100, 100] + self.stop[4:]]))
        for invalid in [self.stop[:-1], [-5] + self.stop[1:]]:
            with self.assertRaises(ValueError):
                self.run_boxes([invalid])
