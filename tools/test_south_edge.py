"""Check how southern streets connect to the ends of the DataSF network."""

import unittest

import shapely as sh
from south_edge import extent, surface_streets


class SouthEdgeTests(unittest.TestCase):
    def setUp(self):
        self.x, self.z = extent().representative_point().coords[0]
        self.neighborhoods = [sh.box(self.x - 80, self.z - 80, self.x, self.z + 80)]
        self.wall = sh.box(self.x + 20, self.z + 3.2, self.x + 30, self.z + 12)

    def roads(self, start, end, existing=()):
        street = sh.LineString([(self.x + start, self.z), (self.x + end, self.z)])
        ways = [("Risel Avenue", "residential", 2, street)]
        return list(surface_streets(ways, existing, [self.wall], self.neighborhoods))

    def test_respects_city_limit_and_room_between_buildings(self):
        self.assertFalse(self.roads(-40, -10))
        [(name, width, path, lanes)] = self.roads(-25, 40)
        self.assertEqual((name, lanes), ("Risel Avenue", 2))
        self.assertAlmostEqual(path[0][0], self.x, delta=0.01)
        self.assertGreaterEqual(
            self.wall.distance(sh.LineString(path)) - width / 2, 0.35
        )

    def test_connects_at_existing_stub_without_double_paving(self):
        stub = sh.LineString([(self.x - 12, self.z + 1), (self.x + 15, self.z + 1)])
        old = [("Risel", stub)]
        self.assertEqual(self.roads(-25, 10, old), [])
        [(_, _, path, _)] = self.roads(-25, 45, old)
        self.assertLess(sh.Point(path[0]).distance(sh.Point(stub.coords[-1])), 0.01)


if __name__ == "__main__":
    unittest.main()
