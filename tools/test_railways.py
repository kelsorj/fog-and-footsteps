"""Exercise the topology audit without downloading a new OSM extract."""

import json
import unittest

import shapely as sh
from railways import WORLD, audit, frame


class RailContinuity(unittest.TestCase):
    def test_city_network(self):
        data = json.loads((WORLD / "railways.json").read_text())
        paths = [
            (kind, role, list(map(tuple, points)), key)
            for kind, role, points, key in data["paths"]
        ]
        stops, portals = audit(paths, frame())
        self.assertEqual(json.loads(json.dumps(stops)), data["stops"])
        self.assertEqual(json.loads(json.dumps(portals)), data["portals"])

    def test_missing_track_is_not_a_terminal(self):
        area = sh.box(0, -10, 100, 10)
        lines = [
            ("cable", "main", [(0, 0), (49, 0)], 1),
            ("cable", "main", [(51, 0), (100, 0)], 2),
        ]
        with self.assertRaisesRegex(ValueError, "Unclassified cable end"):
            audit(lines, area)
        # Even a track passing through the same point cannot join a
        # different gauge.
        lines.append(("tram", "main", [(49, 0), (51, 0)], 3))
        with self.assertRaisesRegex(ValueError, "Unclassified cable end"):
            audit(lines, area)
        lines[-1] = ("cable", "main", [(49, 0), (51, 0)], 3)
        self.assertEqual(audit(lines, area), ([], []))
