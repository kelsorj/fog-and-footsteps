"""Physical routes and nominal rights of way are separate layers."""

import unittest

import shapely as sh
from hillside_routes import garden_extent, stair_gardens
from street_layers import PAPER, RightsOfWay, stem


class StreetLayers(unittest.TestCase):
    def setUp(self):
        self.block = sh.LineString([(0, 0), (60, 0)])
        self.info = {"cnn": "42", "layer": "UPROW", "streetname": "FILBERT ST"}
        self.rights = RightsOfWay({(0, 0, 60, 0): (self.block, self.info)})
        self.roads = []
        self.walks = []

    def collect(self, kind, points, name="Filbert Street"):
        self.rights.match(
            self.block,
            self.info,
            sh.LineString(points),
            name,
            kind,
            self.roads,
            self.walks,
        )

    def test_address_only(self):
        for layer in PAPER | {"UPROW"}:
            self.info["layer"] = layer
            self.rights.finish(self.walks)
        self.assertEqual(self.walks, [])
        self.info["layer"] = "STREETS_PEDESTRI"
        self.rights.finish(self.walks)
        self.assertEqual(
            self.walks, [["Filbert St", 2.1, [[0, 0], [60, 0]], "footway"]]
        )

    def test_drive_ends_and_crossings(self):
        self.collect("residential", [(-60, 1), (6, 1)])
        self.collect("residential", [(0, 0), (60, 0)], "Different Street")
        self.collect("footway", [(30, 10), (30, -10)], "")
        self.collect("footway", [(-1, 5), (0, 4)], "")
        self.info["layer"] = "PAPER_WATER"
        self.collect("service", [(0, 1), (40, 1)], "")
        self.assertEqual((self.walks, self.roads), ([], []))

    def test_keep_short_links_and_landings(self):
        self.info["layer"] = "STREETS_PEDESTRI"
        self.collect("service", [(-1, 1), (6, 1)])
        self.collect("steps", [(15, 1), (6, 1)])
        self.collect("steps", [(6, 1), (15, 1)])
        self.collect("footway", [(15, 1), (17, 1)], "Filbert Steps")
        self.rights.finish(self.walks)
        self.assertEqual(self.roads, [["Filbert St", 3.8, [[0, 1], [6, 1]], 1]])
        self.assertEqual([w[3] for w in self.walks], ["steps", "footway"])
        self.assertEqual(stem("03rd St"), stem("3rd Street"))

    def test_gardens_respect_walls_steps_and_streets(self):
        wall = sh.box(18, 3, 26, 15)
        paths = [["Vulcan Stwy", 2, list(self.block.coords), "steps"]]
        road = ((50, -20), (50, 20))
        beds = stair_gardens(
            garden_extent(paths), paths, {road: 6}, [list(wall.exterior.coords)]
        )
        garden = sh.union_all([sh.Polygon(p[0], p[1:]) for p in beds])
        self.assertGreater(garden.area, 100)
        self.assertGreater(garden.distance(wall), 0.25)
        self.assertGreater(garden.distance(sh.LineString(road)), 6)
        self.assertGreater(garden.distance(self.block), 1)
