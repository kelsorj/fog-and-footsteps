import hashlib
import tempfile
import unittest
import zlib
from pathlib import Path
from unittest.mock import patch

import numpy as np
import window_survey as survey
from PIL import Image


class WindowSurveyTests(unittest.TestCase):
    def setUp(self):
        self.face = {
            "a": [0, 0],
            "b": [8, 0],
            "roof": 10,
            "bottom": 2,
            "w": 320,
            "h": 320,
        }
        self.boxes = [[x, 2500, 2000, 2000, 5170, 90, 80, 75] for x in (2400, 6700)]
        self.layers = np.zeros((2, 160, 160), np.uint8)
        self.layers[1] = 15

    def measure(self, *extra):
        return survey.measurements(
            self.face, self.boxes + list(extra), zlib.compress(self.layers.tobytes())
        )

    def test_metric_band_and_competing_detections(self):
        self.assertEqual(self.measure(), [[200, 160, 112, 272, 456, 616]])
        self.assertEqual(self.measure(self.boxes[1]), self.measure())
        self.assertFalse(self.measure([2400, 2500, 2200, 2000, 240, 5010, 180, 90]))
        self.assertFalse(self.measure([6700, 2500, 2100, 2200, 240, 90, 180, 5010]))
        self.boxes[1][1] = 8000
        self.assertFalse(self.measure())

    def test_insufficient_detail_and_obstructions(self):
        self.layers[1, :, :61] = 255
        self.assertFalse(self.measure())
        self.layers[1] = 2
        self.assertFalse(self.measure())
        self.layers[1] = 15
        self.face["w"] = 86
        self.assertFalse(self.measure())
        with self.assertRaises(ValueError):
            self.face["w"] = 320
            self.measure([2400, 2500, 0, 2200, 120, 110, 400, 100])

    def test_invalid_or_transparent_source(self):
        with (
            tempfile.TemporaryDirectory() as tmp,
            patch.object(survey, "WORLD", Path(tmp)),
        ):
            p = Path(tmp) / "photos" / "k.webp"
            p.parent.mkdir()
            image = Image.new("RGBA", (320, 320), "white")
            image.paste((0, 0, 0, 0), (0, 0, 110, 136))
            image.save(p)
            raw = hashlib.sha256(p.read_bytes()).hexdigest()
            rows = self.measure() + [[510, 120, 134, 291]]
            self.assertEqual(survey.clear_pixels(self.face, "k", raw, rows), rows[1:])
            with self.assertRaises(ValueError):
                survey.clear_pixels(self.face, "k", "stale", rows)

    def test_garage_competing_openings_and_obstructions(self):
        prediction = [3500, 7500, 3750, 2500, 130, 155, 6100, 30]

        def door(p):
            return survey.opening(self.face, [p], zlib.compress(self.layers.tobytes()))

        self.assertEqual(door(prediction), [280, 300, 700])
        self.assertIsNone(door([800, *prediction[1:]]))
        self.assertIsNone(door([*prediction[:5], 5100, 6100, 30]))
        self.assertIsNone(door([*prediction[:6], 3900, 30]))
        self.layers[1, 115:, 40:70] = 255
        self.assertIsNone(door(prediction))

    def test_garage_requires_unused_curb_and_clear_approach(self):
        import garage_openings as g

        centers = np.array([[3.0, 7.0], [3.0, -3.0], [7.0, 7.0]])

        def match(used):
            return list(
                g.align(
                    self.face,
                    [300, 280, 700],
                    g.cKDTree(centers),
                    centers,
                    np.tile([0.0, -1.0], (3, 1)),
                    [3.0, 3.0, 3.0],
                    ["here", "rear", "side"],
                    used,
                )
            )

        [(zone, path)] = match(set())
        self.assertEqual(zone, "here")
        self.assertFalse(match({"here"}))

        def free(obstacles=(), trees=(), reserved=()):
            return g.free_paths(
                np.array([path]),
                np.array([0]),
                np.array([g.sh.box(0, -5, 8, 0), *obstacles]),
                [],
                reserved,
                trees,
            )[0]

        self.assertTrue(free())
        self.assertFalse(free([g.sh.box(3, 3, 4, 4)]))
        self.assertFalse(free(trees=[[4.6, 3.0]]))
        self.assertTrue(free(trees=[[6.0, 3.0]]))
        self.assertFalse(free(reserved=[path + [1, 0]]))
