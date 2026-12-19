"""Regression checks for the two different street models."""

import json
import unittest
from pathlib import Path

import numpy as np
import shapely as sh
import trimesh
from planting import planting


class PlantingTest(unittest.TestCase):
    def test_nob_hill_trunks_clear_asphalt_across_block_edges(self):
        root = Path(__file__).resolve().parents[1] / "public" / "city"
        trees, pavement = [], []
        for tile in json.loads((root / "district.json").read_text())["tiles"]:
            block = root / tile["id"]
            trees.extend(json.loads(block.with_suffix(".json").read_text())["trees"])
            scene = trimesh.load_scene(block.with_suffix(".glb"))
            triangles = scene.geometry["asphalt"].triangles
            pavement.extend(sh.polygons(triangles[:, :, [0, 2]]))

        self.assertTrue(trees and pavement)
        self.assertEqual(len(trees), len({(x, z) for x, z, _ in trees}))
        positions = np.array(trees)
        # The base diameter of the trunk in src/trees.ts is 0.33 m times scale.
        overlaps, _ = sh.STRtree(pavement).query(
            sh.points(positions[:, :2]),
            predicate="dwithin",
            distance=0.165 * positions[:, 2],
        )
        self.assertEqual(positions[np.unique(overlaps)].tolist(), [])

    def test_move_across_tile_boundary_and_recheck_destination(self):
        roads = {((247, 0), (247, 100)): 8}
        streets = {"summit": {"drives": []}, "marks": [], "parking": []}
        landscape = {
            "features": {"drive": [], "aisle": []},
            "basins": [],
            "planting": [[247, 50], [270, 50]],
        }
        islands = {"ground": {"service": []}, "trees": [], "lots": []}
        lots = [[[252, 25], [260, 25], [260, 35], [252, 35]]]
        # Duplicate near the curb, ambiguous side, blocked by a building, clear.
        trees = [[249, 10], [249, 10], [247, 20], [249, 30], [260, 40]]
        kept, edits = planting(trees, roads, lots, streets, landscape, islands)
        self.assertEqual(edits["park"], [[247, 50]])
        self.assertEqual(edits["remove"], {"0_0": [[249, 10], [247, 20], [249, 30]]})
        (moved,) = edits["add"]["1_0"]
        self.assertAlmostEqual(moved[0], 252.05, delta=0.051)
        self.assertEqual(moved[1], 10)
        self.assertCountEqual(kept.tolist(), [[260, 40], moved])

    def test_wall_moves_clear_both_sides_of_a_tile_boundary(self):
        roads = {((243, 0), (243, 80)): 7}
        streets = {"summit": {"drives": []}, "marks": [], "parking": []}
        landscape = {
            "features": {"drive": [], "aisle": []},
            "basins": [],
            "planting": [[254, 45], [275, 40]],
        }
        islands = {"ground": {"service": []}, "trees": [], "lots": []}
        # A trunk just inside and a second one just outside the wall should
        # both move west. Keep the deep one and a competing duplicate out.
        wall = [[250, 5], [262, 5], [262, 70], [250, 70]]
        trees = [[251, 10], [249.9, 20], [256, 30], [252, 10], [265, 50]]
        kept, edits = planting(trees, roads, [wall], streets, landscape, islands)
        self.assertEqual(edits["park"], [[254, 45]])
        self.assertCountEqual(edits["add"]["0_0"], [[249.2, 10], [249.2, 20]])
        self.assertCountEqual(kept.tolist(), [[249.2, 10], [249.2, 20], [265, 50]])

    def test_wall_move_cannot_land_on_a_road_or_inside_a_second_building(self):
        roads = {((245, 0), (245, 80)): 8}
        streets = {"summit": {"drives": []}, "marks": [], "parking": []}
        landscape = {
            "features": {"drive": [], "aisle": []},
            "basins": [],
            "planting": [[270, 50]],
        }
        islands = {"ground": {"service": []}, "trees": [], "lots": []}
        lots = [
            [[250, 5], [260, 5], [260, 50], [250, 50]],
            [[260, 5], [272, 5], [272, 50], [260, 50]],
        ]
        trees = [[251, 20], [259, 30], [275, 60]]
        kept, edits = planting(trees, roads, lots, streets, landscape, islands)
        self.assertEqual(edits["add"], {})
        self.assertEqual(kept.tolist(), [[275, 60]])
