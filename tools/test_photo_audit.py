import json
import tempfile
import unittest
from pathlib import Path

import photo_audit as audit

CLEAR = {
    "traffic": 0,
    "sky": 0,
    "roofSky": 0,
    "trees": 0,
    "blocked": 0,
    "road": 0,
    "lean": 0,
    "slope": 0,
    "structure": 0.98,
    "center": 0.97,
    "side": 0.96,
    "confidence": 0.95,
    "visible": 1,
}
RING = [[0, 0], [4, 0], [4, 1], [12, 1], [12, 16], [0, 16]]


def face(i, w):
    return {
        "a": RING[i],
        "b": RING[i + 1],
        "roof": 8,
        "bottom": 0,
        "h": 160,
        "w": w * 20,
        "photo": "47",
    }


class PhotoAudit(unittest.TestCase):
    def test_recessed_bays(self):
        left = (face(0, 4), CLEAR)
        self.assertEqual(audit.decide(RING, {0: left}), {0: ["fragment"]})
        self.assertEqual(
            audit.decide(RING, {0: left, 2: (face(2, 8), CLEAR)}), {0: [], 2: []}
        )
        self.assertEqual(audit.decide(RING, {3: (face(3, 15), CLEAR)}), {3: []})
        self.assertIn(
            "fragment",
            audit.decide(RING, {0: left, 2: (face(2, 8), dict(CLEAR, traffic=0.11))})[
                0
            ],
        )

    def test_car_trim(self):
        mask = [[0, 849, 420, 850, 420, 1000, 0, 1000]]
        stats = dict(CLEAR, traffic=0.07)
        panel = face(3, 15)
        trim = audit.low_obstruction(panel, stats, mask)
        self.assertGreater(trim, 0.15)
        self.assertEqual(audit.decide(RING, {3: (panel, stats)}, {3: trim})[3], [])
        self.assertEqual(audit.decide(RING, {3: (panel, stats)})[3], ["traffic"])
        self.assertIn(
            "sky", audit.decide(RING, {3: (panel, dict(stats, sky=0.12))}, {3: trim})[3]
        )
        self.assertFalse(audit.low_obstruction(panel, stats, []))
        self.assertFalse(
            audit.low_obstruction(panel, stats, [[0, 700, 90, 901, 10, 1000]])
        )
        self.assertFalse(audit.low_obstruction(panel, dict(stats, traffic=0.13), mask))
        self.assertFalse(audit.low_obstruction(panel, dict(stats, center=0.6), mask))

    def test_visual(self):
        for measure, reason in [
            ("slope", "tilt"),
            ("lean", "tilt"),
            ("blocked", "obstruction"),
            ("sky", "sky"),
            ("road", "street"),
        ]:
            self.assertIn(reason, audit.visual_reasons({**CLEAR, measure: 0.24}))
        self.assertIn("structure", audit.visual_reasons(dict(CLEAR, center=0.55)))
        with self.assertRaises(ValueError):
            audit.visual_reasons(dict(CLEAR, center=float("nan")))

    def test_evidence_bound_to_photo(self):
        with tempfile.TemporaryDirectory() as out:
            path = Path(out)
            (path / "photos").mkdir()
            (path / "0_1.json").write_text(
                json.dumps({"b": [{"id": "0000001", "p": RING}]})
            )
            key = "0000001-0"
            wall = path / "photos" / (key + ".webp")
            wall.write_bytes(b"test")
            catalog = {"0_1": {key: face(0, 4)}}
            rows = {key: ["47", audit.digest(wall), CLEAR]}
            self.assertEqual(
                audit.review(catalog, rows, path)["hidden"][key], ["47", "fragment"]
            )
            with self.assertRaises(ValueError):
                audit.review(catalog, {}, path)
            with self.assertRaises(ValueError):
                audit.review(catalog, {key: ["48", audit.digest(wall), CLEAR]}, path)
            wall.write_bytes(b"changed")
            with self.assertRaises(ValueError):
                audit.review(catalog, rows, path)
