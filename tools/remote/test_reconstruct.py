"""Run in the recovery container. No network, source archive or GPU is required."""

import unittest

import cv2 as cv
import numpy as np
from reconstruct import combine, project, quality, rectify, register, slopes


class Reconstruction(unittest.TestCase):
    def setUp(self):
        cv.setNumThreads(1)
        self.img = np.full((320, 320, 3), 176, dtype=np.uint8)
        for x in range(15, 295, 35):
            for y in range(15, 295, 46):
                cv.rectangle(self.img, (x, y), (x + 23, y + 32), (47, 68, 90), -1)
                cv.line(self.img, (x, y + 10), (x + 23, y + 10), (185, 185, 180))
        self.probs = np.zeros((320, 320, 3), np.float32)
        self.probs[:, :, 0] = 0.95
        self.valid = np.ones((320, 320), bool)

    def test_partial_projection_and_camera_behind_facade(self):
        pose = {
            "x": 0,
            "z": 10,
            "frame": [1, 0, 0, 0, -1, 0, 0, 0, -1],
            "lens": {"type": "perspective", "aspect": 1, "parameters": [1, 0, 0]},
        }
        job = {"a": [0, 0], "b": [10, 0], "cameraY": 5, "roof": 10, "bottom": 0}
        _image, valid, pad = project(self.img, pose, job, (100, 100))
        self.assertFalse(valid[pad + 50, pad + 90])
        self.assertTrue(valid[pad + 50, pad + 30])
        self.assertAlmostEqual(valid[pad:-pad, pad:-pad].mean(), 0.5, delta=0.03)
        pose["z"] = -10
        self.assertFalse(project(self.img, pose, job, (100, 100))[1].any())

    def test_alignment_and_missing_edges(self):
        shear = np.array([[1, 0.12, -19.2], [0, 1, 0]])
        tilted = cv.warpAffine(self.img, shear, (320, 320))
        self.assertGreater(slopes(tilted, self.valid)[0], 0.09)
        self.assertEqual(quality(tilted, self.valid, self.probs[:, :, 0])[0], "tilt")
        frame = rectify(tilted, self.valid, 20, self.probs)
        self.assertLess(abs(slopes(frame[0], frame[1])[0]), 0.035)
        self.assertEqual(quality(*frame)[0], "accepted")
        self.valid[:, :170] = False
        self.assertEqual(quality(self.img, self.valid, self.probs[:, :, 0])[0], "coverage")

    def test_advertising_alone_is_not_a_facade(self):
        self.probs[:40, :, 0] = 0
        self.probs[:40, :, 2] = 0.98
        frame = rectify(self.img, self.valid, 0, self.probs)
        # Subpixel alignment leaves a narrow transparent border.
        self.assertTrue(frame[1][2:38, 2:-2].all())
        self.probs[:, :, 0] = 0.01
        self.probs[:, :, 2] = 0.98
        self.assertIsNone(rectify(self.img, self.valid, 0, self.probs))

    def test_occlusion_mask_and_feature_checked_donor(self):
        rng = np.random.default_rng(222)
        for i in range(180):
            x, y = rng.integers(1, 318, size=2)
            cv.circle(self.img, (int(x), int(y)), int(rng.integers(1, 7)), (34, 210, 172), -1)
        self.probs[:, :55, 1] = 0.91
        anchor = rectify(self.img, self.valid, 0, self.probs)
        self.assertFalse(anchor[1][:, :55].any())
        other = self.valid.copy()
        other[:, 248:] = False
        donor = (self.img.copy(), other, self.probs[:, :, 0].copy())
        _, mask, _, sources = combine([({"id": "a"}, anchor), ({"id": "b"}, donor)])
        self.assertTrue(mask.mean() > 0.98)
        self.assertEqual(len(sources), 2)
        self.assertIsNone(register(anchor, (np.zeros_like(self.img), other, donor[2])))
        self.assertIsNone(register(anchor, (np.roll(self.img, 100, axis=1), other, donor[2])))


if __name__ == "__main__":
    unittest.main()
