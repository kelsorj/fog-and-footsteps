import unittest

import numpy as np
from PIL import Image
from wall_tones import eligible, paint, sample


class WallToneTests(unittest.TestCase):
    def test_paint_ignores_lower_street_and_dark_glass(self):
        wall = np.full((256, 256, 3), (187, 152, 128), dtype=np.uint8)
        wall[65:125, 57:108] = (44, 47, 61)
        wall[65:125, 152:203] = (44, 47, 61)
        wall[192:] = (114, 124, 137)
        color, error = paint(Image.fromarray(wall))
        self.assertEqual(color.tolist(), [187, 152, 128])
        self.assertEqual(error, 0)

    def test_narrow_partial_opaque_signal_and_sky_have_no_color(self):
        for color in [(114, 180, 243, 255), (39, 45, 43, 255), (182, 172, 158, 0)]:
            self.assertIsNone(paint(Image.new("RGBA", (256, 256), color)))
        narrow = Image.new("RGBA", (256, 256))
        narrow.paste((173, 129, 120, 255), (76, 10, 116, 245))
        self.assertIsNone(paint(narrow))

    def test_disjoint_strips_require_agreement(self):
        data = np.full((96, 96, 3), (210, 191, 182), dtype=np.int16)
        data[:, (np.arange(96) // 12) % 2 == 1] = (100, 103, 113)
        valid = np.ones((96, 96), dtype=bool)
        self.assertGreater(np.ptp([sample(data, valid, i)[0] for i in (0, 1)]), 100)
        canvas = Image.new("RGB", (110, 174))
        canvas.paste(Image.fromarray(data.astype(np.uint8)), (7, 24))
        self.assertIsNone(paint(canvas))

    def test_fragment_only_is_eligible_but_rejected_images_stay_out(self):
        face = {
            "photo": "3",
            "license": "CC-BY-SA-4.0",
            "w": 400,
            "h": 300,
            "a": [0, 0],
            "b": [5, 0],
            "bottom": 1,
            "roof": 6,
        }

        def passes(reasons, **more):
            return eligible(
                "wall", face, dict(hidden={"wall": ["3", *reasons]}, **more), {}
            )

        self.assertTrue(passes(["fragment"]))
        self.assertFalse(passes(["fragment", "sky"]))
        self.assertFalse(passes(["fragment"], masks={"wall": True}))
        self.assertFalse(eligible("wall", face, {"hidden": {}}, {"wall": ["3"]}))
        self.assertFalse(
            eligible("wall", dict(face, license="unknown"), {"hidden": {}}, {})
        )
