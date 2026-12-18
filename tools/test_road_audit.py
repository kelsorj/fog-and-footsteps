"""Small fixtures for the street and building screen in npm run audit:city."""

import unittest

import shapely as sh
from road_audit import RoadAudit


class RoadScreen(unittest.TestCase):
    def test_tile_seams_exclusions_and_threshold(self):
        audit = RoadAudit(["former"])
        tile = {
            "r": [
                ["Minna", 9, [[33, 0], [112, 0]]],
                ["Robert C Levy", 9, [[20, 0], [120, 0]]],
                ["Access", 6, [[40, 0], [55, 0]]],
                ["Access", 6, [[55, 0], [70, 0]]],
                ["Short", 6, [[40, 1], [47.99, 1]]],
            ],
            "b": [
                {"id": key, "p": [[44, -3], [65, -3], [65, 3], [44, 3]]}
                for key in ("former", "now")
            ],
        }
        audit.tile(tile)
        audit.tile(tile)
        result = audit.report(
            [["Minna St", 6.5, [[40, -1], [48, -1]], 0]],
            [("District", sh.box(0, -10, 80, 10))],
        )
        self.assertEqual(result["streets"], 4)
        self.assertEqual(result["buildings"], 1)
        self.assertEqual(result["segments"], 3)
        self.assertEqual(
            [(r["id"], r["length"], r["name"]) for r in result["locations"]],
            [("road-now-access", 21, "District"), ("road-now-minna-st", 4, "District")],
        )

    def test_repeated_section_measures_distance_once(self):
        audit = RoadAudit([])
        audit.tile(
            {
                "b": [{"id": "a", "p": [[0, 0], [10, 0], [10, 10], [0, 10]]}],
                "r": [["03Rd", 12, [[0, 5], [10, 5]]], ["03Rd", 12, [[8, 5], [2, 5]]]],
            }
        )
        (row,) = audit.report([], [])["locations"]
        self.assertEqual((row["label"], row["length"]), ("3rd", 10))

    def test_ground_passage_does_not_hide_other_overlaps(self):
        audit = RoadAudit(["mall"])
        tile = {
            "b": [{"id": "mall", "p": [[0, 0], [20, 0], [20, 20], [0, 20]]}],
            "r": [
                ["Tunnel", 4, [[0, 10], [20, 10]]],
                ["Blocked", 4, [[0, 5], [20, 5]]],
            ],
        }
        ground = {
            "mall": [
                [[0, 0], [20, 0], [20, 7], [0, 7]],
                [[0, 13], [20, 13], [20, 20], [0, 20]],
            ]
        }
        audit.tile(tile, ground)
        result = audit.report([], [])
        self.assertEqual(result["buildings"], 2)
        (row,) = result["locations"]
        self.assertEqual((row["label"], row["length"]), ("Blocked", 20))
