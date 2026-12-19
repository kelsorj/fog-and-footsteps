import sqlite3
import unittest

import numpy as np
from paint_survey import additions, eligible, measure, swatch
from PIL import Image


class SeparatedPaintTests(unittest.TestCase):
    def test_ignore_obstructed_pixels_and_refuse_single_patch(self):
        image = Image.new("RGBA", (320, 320), (148, 129, 111, 255))
        mask = np.ones((320, 320), dtype=np.uint8)
        mask[:, 125:175] = 0
        image.paste((31, 99, 134, 255), (125, 0, 175, 320))
        self.assertEqual(swatch(image, mask)[0], 0x94816F)
        self.assertIsNone(swatch(image, np.zeros_like(mask)))
        image.paste((255, 255, 255, 0), (0, 128, 320, 320))
        self.assertIsNone(swatch(image, mask))
        mask[128:] = 0
        self.assertIsNone(swatch(image, mask))

    def test_dont_recover_geometric_errors_or_unlicensed_surfaces(self):
        face = {
            "photo": "51",
            "license": "CC-BY-SA-4.0",
            "w": 350,
            "h": 400,
            "a": [0, 0],
            "b": [7, 0],
            "roof": 8,
            "bottom": 2,
        }
        report = {"hidden": {"edge": ["51", "obstruction", "traffic"]}}
        self.assertTrue(eligible("edge", face, report, {}))
        for alt in (
            {"photo": "52"},
            {"license": None},
            {"h": 1800},
            {"roof": 56},
            {"b": [1, 0]},
        ):
            self.assertFalse(eligible("edge", dict(face, **alt), report, {}))
        self.assertFalse(eligible("edge", face, report, {"edge": ["51"]}))
        for reason in ["geometry", "skew", "unknown"]:
            report["hidden"]["edge"].append(reason)
            self.assertFalse(eligible("edge", face, report, {}))
            report["hidden"]["edge"].pop()

    def test_keep_all_previously_painted_buildings_intact(self):
        data = {k: (0xAABBCC, 23, 1.1) for k in ["1-3", "1-5", "2-8"]}
        photos = {k: {"photo": "41"} for k in data}
        fresh, stats = additions(data, photos, {"colors": {"1-3": ["41", 0xAABBCF]}})
        self.assertEqual(fresh, {"2-8": ["41", 0xAABBCC, 23]})
        self.assertEqual(stats["overlap"], 1)
        self.assertEqual(stats["medianOverlapDifference"], 1)
        self.assertEqual(stats["newBuildings"], 1)

    def test_missing_or_stale_masks_cannot_publish(self):
        with sqlite3.connect(":memory:") as db:
            db.execute("CREATE TABLE paint(snapshot,version,wall,digest,size,mask)")
            db.execute("INSERT INTO paint VALUES('v',1,'wall','s',320,'data')")
            for snapshot in ["v", "stale"]:
                with self.assertRaisesRegex(ValueError, "Incomplete wall survey"):
                    measure(
                        db,
                        {"wall": {}, "missing": {}},
                        {"manifest": snapshot},
                        {},
                        False,
                    )
