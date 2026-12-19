import tempfile
import unittest
from collections import OrderedDict
from pathlib import Path
from unittest.mock import patch

import numpy as np
import render_survey as audit
import shapely as sh
from PIL import Image


class RenderSurveyTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.folder = Path(tmp.name)
        self.size = audit.SIZE

    def test_read_four_matching_pixels_and_reject_wrong_resolution(self):
        path = self.folder / "tile.png"
        image = np.zeros((2 * self.size, 2 * self.size, 3), dtype=np.uint8)
        image[8:10, 4:6] = [20, 60, 160]
        image[9, 4] = [100, 40, 0]
        Image.fromarray(image).save(path)
        np.testing.assert_equal(
            audit.sample_render(path, np.array([4, 2]), np.array([2, 4])),
            [[40, 55, 120], [0, 0, 0]],
        )
        Image.fromarray(image[:2]).save(path)
        with self.assertRaises(ValueError):
            audit.capture(path)

    def test_seam_between_negative_and_positive_tile(self):
        rings = np.array([sh.box(-2, 4, 3, 8), sh.box(6, 10, 7, 11)])
        tree = sh.STRtree(rings)
        west = audit.mask(rings, tree, -self.size, 0)
        east = audit.mask(rings, tree, 0, 0)
        self.assertEqual((west == 1).sum(), 8)
        self.assertEqual((east == 1).sum(), 12)
        self.assertEqual(east[10, 6], 2)
        self.assertTrue((west[4:8, -2:] == 1).all())
        self.assertTrue((east[4:8, :3] == 1).all())

    def test_source_projection_and_neighbor_fallback(self):
        # Source tiles are north-up. Only the western tile with its margin exists.
        path = self.folder / "0_0.jpg"
        path.touch()
        image = np.zeros((8, 8, 3), dtype=np.uint8)
        image[2, 6] = [12, 23, 34]
        image[4, 5] = [56, 67, 78]
        with patch.multiple(
            audit, CACHE=self.folder, STEP=4, PAD=2, utm=lambda x, y: (x, y)
        ):
            actual = audit.sample_image(
                np.array([4.2, 3.3, 8.5]),
                np.array([3.6, 1.3, 1.3]),
                OrderedDict([(path, image)]),
            )
        np.testing.assert_equal(actual, [[12, 23, 34], [56, 67, 78], [0, 0, 0]])

    def test_area_and_point_sites_are_disjoint(self):
        rings = np.array(
            [
                sh.box(-3, 3, 3, 7),
                sh.box(-1, 1, -0.4, 1.3),
                sh.box(3, 3, 3.1, 3.1),
                sh.box(242, 15, 254, 26),
            ]
        )
        image = np.full((2 * self.size, 2 * self.size, 3), 123, np.uint8)
        image[2, -2] = [25, 35, 55]
        Image.fromarray(image).save(self.folder / "-1_0.png")
        Image.fromarray(image).save(self.folder / "0_0.png")
        with (
            patch.object(audit, "read", return_value={"tiles": ["-1_0", "0_0", "1_0"]}),
            patch.object(
                audit,
                "sample_image",
                side_effect=lambda x, z, _: np.full((len(x), 3), 120, np.uint8),
            ),
        ):
            with self.assertRaises(FileNotFoundError):
                audit.metrics(rings, [self.folder])
            n, count, ref, data, (sites, _, probes) = audit.metrics(
                rings, [self.folder], partial=True
            )
        self.assertEqual(n, 2)
        self.assertEqual(count[3], 0)
        np.testing.assert_equal(sites, [1, 2])
        np.testing.assert_equal(probes[0, 0], [25, 35, 55])
        np.testing.assert_equal(count[sites], [0, 0])
        self.assertEqual(
            audit.summarize(count, ref, data[0], count > 0),
            {"sites": 1, "mean": 3.0, "median": 3.0, "p90": 3.0},
        )

    def test_small_samples_are_excluded(self):
        data = np.zeros((2, 3))
        self.assertEqual(
            audit.summarize(np.array([8, 9]), data, data, np.array([True, False])),
            {"sites": 0},
        )
