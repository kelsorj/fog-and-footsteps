"""Check the district ground the walker actually uses on Miller Place."""

import unittest
from pathlib import Path

import numpy as np
import shapely as sh
import trimesh

TILE = Path(__file__).resolve().parents[1] / "public/city/block-2-0.glb"


class MillerPlaceTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.scene = trimesh.load_scene(TILE, process=False)

    def test_mouth_midblock_and_blind_end(self):
        triangles = np.concatenate([
            self.scene.geometry[k].triangles[:, :, [0, 2]] for k in ("asphalt", "paved")
        ])
        self.assertTrue(sh.coverage_union_all(sh.polygons(
            self.scene.geometry["paved"].triangles[:, :, [0, 2]]
        )).covers(sh.box(28, -153.95, 33.3, -112)))
        road = sh.coverage_union_all(sh.polygons(triangles))
        self.assertTrue(road.covers(sh.box(28, -153.95, 33.3, -104)))
        self.assertFalse(road.covers(sh.Point(31, -154.1)))
        for z, west, east in [
            (-111, 27.12, 34.89),
            (-118, 27.89, 33.4),
            (-142, 27.8, 33.4),
            (-153, 27.75, 33.49),
        ]:
            cut = road.intersection(sh.LineString([(25, z), (37, z)]))
            np.testing.assert_allclose(cut.bounds, [west, z, east, z], atol=0.01)

    def test_surface_edges_and_raised_walks_join(self):
        # Include both sides of the local triangulation boundary. Every
        # projected edge must have two faces. At a height discontinuity,
        # the vertical curb must have exactly the same top and bottom.
        edges = {}
        for name in ("asphalt", "paved", "concrete", "apron"):
            for face in self.scene.geometry[name].triangles:
                for a, b in zip(face, face[[1, 2, 0]]):
                    x, _, z = (a + b) / 2
                    if 25 < x < 37 and -157 < z < -110:
                        edge = tuple(sorted(((a[0], a[2]), (b[0], b[2]))))
                        edges.setdefault(edge, []).append((name, tuple(a), tuple(b)))
        curb = set(map(tuple, self.scene.geometry["curb"].vertices))
        transitions = 0
        for pair in edges.values():
            self.assertEqual(len(pair), 2)
            (first, a, b), (second, c, d) = pair
            if (first in ("concrete", "apron")) == (second in ("concrete", "apron")):
                self.assertEqual((a, b), (d, c))
            else:
                transitions += 1
                self.assertTrue({a, b, c, d}.issubset(curb))
                for bottom, top in ((a, d), (b, c)):
                    self.assertAlmostEqual(abs(top[1] - bottom[1]), 0.15, places=4)
        self.assertGreater(transitions, 60)


if __name__ == "__main__":
    unittest.main()
