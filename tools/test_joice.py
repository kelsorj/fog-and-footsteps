"""Check the service-door walk on the actual game mesh at Joice and Sacramento."""

import unittest
from pathlib import Path

import numpy as np
import trimesh


class JoiceWalkTest(unittest.TestCase):
    def test_west_curb_clears_posts_and_drops_at_shutter(self):
        district = Path(__file__).resolve().parents[1] / "public/city"
        scene = trimesh.load_scene(district / "block-2-0.glb", process=False)
        verts = scene.geometry["curb"].vertices
        west = verts[(verts[:, 0] > 70) & (verts[:, 0] < 72)]
        road = set(map(tuple, scene.geometry["asphalt"].vertices))
        walk = set(map(tuple, scene.geometry["concrete"].vertices))
        # Joice wall x=69.98, bollards x=70.43. Check the shared low
        # and high edges, including the garage apron between the walks.
        for start, end, rise in [(-97.3, -92.2, 0.15), (-92, -86.5, 0.02), (-86, -74, 0.15)]:
            section = west[(west[:, 2] > start) & (west[:, 2] < end)]
            self.assertGreaterEqual(len(section), 6)
            self.assertTrue(np.all((section[:, 0] > 70.93) & (section[:, 0] < 71.06)))
            for z in np.unique(section[:, 2]):
                pair = section[section[:, 2] == z]
                self.assertEqual(len(pair), 2)
                a, b = pair[pair[:, 1].argsort()]
                self.assertIn(tuple(a), road)
                self.assertIn(tuple(b), walk)
                self.assertAlmostEqual(b[1] - a[1], rise, places=4)
