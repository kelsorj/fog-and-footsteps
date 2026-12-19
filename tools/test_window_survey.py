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
