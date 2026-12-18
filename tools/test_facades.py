"""Offline geometry and provider tests for the optional Python data pipeline."""

import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

import imagery
import numpy as np
import shapely as sh
from facades import city, mapillary_source, match, still_visible, walls
from geo import local


class Matching(unittest.TestCase):
    @patch("facades.city_pages")
    def test_sloat_canopy_correction_only_applies_to_original_measurement(self, pages):
        ring = [
            [-122.4793, 37.7357], [-122.4792, 37.7357], [-122.4792, 37.7358],
            [-122.4793, 37.7358], [-122.4793, 37.7357],
        ]
        original = {
            "shape": {"type": "MultiPolygon", "coordinates": [[ring]]},
            "sf16_bldgid": "sf.0075945",
            "gnd_min_m": 32.63,
            "hgt_median_m": 51.87,
        }
        pages.return_value = [[
            original,
            dict(original, sf16_bldgid="sf.0070956"),
            dict(original, hgt_median_m=6),
            dict(original, gnd_min_m=30),
        ]]
        buildings, _ = city()
        self.assertEqual([b["top"] for b in buildings], [36.89, 84.50, 38.63, 81.87])

    def test_corrected_pose_and_zero_heading(self):
        pose = {
            "computed_geometry": {"coordinates": [-122.41, 37.79]},
            "geometry": {"coordinates": [-122.42, 37.78]},
            "computed_compass_angle": 0,
            "compass_angle": 167,
            "computed_rotation": [np.pi / 2, 0, 0],
            "captured_at": 1609459200000,
        }
        camera = mapillary_source("123", pose, {})
        self.assertEqual(camera["heading"], 0)
        self.assertEqual(camera["date"], "2021-01-01")
        np.testing.assert_allclose([camera["x"], camera["z"]], local(-122.41, 37.79), atol=0.005)
        frame = np.array(camera["frame"]).reshape(3, 3)
        np.testing.assert_allclose(frame @ [0, 1, 0], [0, -1, 0], atol=1e-7)
        angle = np.deg2rad(9.04)
        np.testing.assert_allclose(frame @ [np.sin(angle), 0, -np.cos(angle)], [0, 0, 1], atol=1e-7)
        pose["computed_rotation"] = [0, 0, 0]
        self.assertNotIn("frame", mapillary_source("123", pose, {}))
        pose["computed_compass_angle"] = None
        self.assertEqual(mapillary_source("123", pose, {})["heading"], 167)

    def test_large_tilt_can_be_previewed_without_affecting_wall_textures(self):
        pose = {
            "geometry": {"coordinates": [-122.48, 37.73]},
            "compass_angle": 82,
            "computed_rotation": [0.66247, -1.16597, 0.63026],
            "captured_at": 1609459200000,
        }
        for kind in ("spherical", "equirectangular", "perspective", "fisheye"):
            pose["camera_type"] = kind
            normal = mapillary_source("123", pose, {})
            self.assertNotIn("frame", normal)
            self.assertNotIn("tiltedFrame", normal)
            preview = mapillary_source("123", pose, {}, survey_preview=True)
            if kind in ("spherical", "equirectangular"):
                frame = np.array(preview.pop("tiltedFrame")).reshape(3, 3)
                np.testing.assert_allclose(frame @ frame.T, np.eye(3), atol=1e-7)
                self.assertAlmostEqual(frame[1, 1], -0.750, places=3)
            self.assertEqual(normal, preview)

    def test_adjusted_camera_must_still_face_wall(self):
        building = {"p": [[0, 0], [0, 16], [16, 16], [16, 0]]}
        tree = sh.STRtree([sh.Polygon(building["p"])])
        self.assertTrue(still_visible(building, 3, {"x": 8, "z": -12}, tree))
        self.assertFalse(still_visible(building, 3, {"x": 8, "z": 12}, tree))
        blocked = sh.STRtree([sh.box(0, -5, 16, -2)])
        self.assertFalse(still_visible(building, 3, {"x": 8, "z": -12}, blocked))

    def test_visible_face_only(self):
        target = sh.box(0, 0, 16, 16, ccw=False)
        poly = np.array([target])
        cameras = np.array([[8, -12], [8, -6], [0, -60]])
        result = list(match(poly, walls(poly), cameras, np.ones(3)))
        self.assertEqual(len(result), 1)
        _, edge, image = result[0]
        self.assertEqual(image, 0)
        self.assertEqual(target.exterior.coords[edge][1], 0)
        self.assertEqual(target.exterior.coords[edge + 1][1], 0)

    def test_occlusion_at_edge(self):
        target = sh.box(0, 0, 16, 16, ccw=False)
        # An obstruction intersects only the left probe, not the centre.
        poly = np.array([target, sh.box(1, -3, 4, -1, ccw=False)])
        result = list(match(poly, walls(poly), np.array([[8, -12]]), np.ones(1)))
        self.assertFalse(result)

    def test_wall_length_eligibility(self):
        p = sh.box(0, 0, 3, 76)
        self.assertEqual(len(walls([p])[0]), 0)

    def test_metadata_only_allowlisted_mount(self):
        key = "5d534ce6-e01c-4d77-aa48-034478d78cb2"
        p = {
            "license": imagery.LICENSE,
            "geovisio:producer": "LowestPotential",
            "pers:interior_orientation": {"field_of_view": 360},
            "view:azimuth": 0,
        }
        f = {
            "properties": p,
            "assets": {"hd": {"href": "https://pano.locus.sbs/api/pictures/" + key + "/hd.jpg"}},
            "id": key,
        }
        self.assertTrue(imagery.permitted(f))
        p["license"] = "unknown"
        self.assertFalse(imagery.permitted(f))
        p["license"] = imagery.LICENSE
        p["pers:interior_orientation"]["field_of_view"] = 72
        self.assertFalse(imagery.permitted(f))

    @patch.dict(os.environ, MAPILLARY_ACCESS_TOKEN="test")
    @patch("imagery.requests.get")
    def test_half_turn_is_opt_in_for_previews_even_after_cache_hit(self, get):
        key = "123456789123456789"
        photo = {
            "id": key,
            "camera_type": "perspective",
            "camera_parameters": [0.75, 0.01, 0.02],
            "computed_rotation": [0, -1.8, 2.5],
            "exif_orientation": 3,
            "width": 4032,
            "height": 3024,
            "creator": {"username": "photographer"},
            "thumb_2048_url": "https://sample.fbcdn.net/image",
        }
        response = Mock(status_code=200)
        response.json.return_value = photo
        get.side_effect = [response, Mock(status_code=200, content=b"\xff\xd8jpeg"), response, response, response]
        with tempfile.TemporaryDirectory() as folder, patch.object(imagery, "CACHE", Path(folder)):
            for _ in range(2):
                _, meta, _ = imagery.mapillary_photo(key, preview=True, allow_flat=True, allow_half_turn=True)
                self.assertEqual(meta["exif_orientation"], 3)
            self.assertEqual(get.call_count, 2)
            with self.assertRaisesRegex(ValueError, "Unsupported camera"):
                imagery.mapillary_photo(key, preview=True, allow_flat=True)
            with self.assertRaisesRegex(ValueError, "Unsupported camera"):
                imagery.mapillary_photo(key, allow_flat=True, allow_half_turn=True)
            photo["exif_orientation"] = 6
            photo["id"] = "12345"
            with self.assertRaisesRegex(ValueError, "Unsupported camera"):
                imagery.mapillary_photo("12345", preview=True, allow_flat=True, allow_half_turn=True)

    @patch.dict(os.environ, MAPILLARY_ACCESS_TOKEN="only-for-graph")
    @patch("imagery.requests.get")
    def test_graph_credentials_and_credit(self, get):
        key = "123456789123456789"
        photo = {
            "id": key,
            "camera_type": "spherical",
            "creator": {"username": "Jane Doe"},
            "thumb_original_url": "https://sample.fbcdn.net/image?temporary_url",
        }
        response = Mock(status_code=200)
        response.json.return_value = photo
        get.side_effect = [response, Mock(status_code=200, content=b"\xff\xd8mock")]
        with tempfile.TemporaryDirectory() as folder, patch.object(imagery, "CACHE", Path(folder)):
            path, _meta, credit = imagery.mapillary_photo(key)
            self.assertTrue(path.exists())
            self.assertIn(key, credit["source"])
            self.assertNotIn("temporary_url", str(credit))
            self.assertEqual(credit["by"], "Jane Doe")
            self.assertTrue(credit["profile"].endswith("/Jane%20Doe"))
            cache = path.with_suffix(".json").read_text()
            self.assertNotIn("temporary_url", cache)
            self.assertNotIn("only-for-graph", cache)
            self.assertEqual(imagery.mapillary_photo(key)[2], credit)
        api, cdn = get.call_args_list
        self.assertTrue(api.args[0].startswith("https://graph.mapillary.com/"))
        self.assertEqual(api.kwargs["headers"]["Authorization"], "OAuth only-for-graph")
        self.assertNotIn("headers", cdn.kwargs)
        self.assertNotIn("only-for-graph", str(cdn))
        self.assertFalse(api.kwargs["allow_redirects"])

    @patch.dict(os.environ, MAPILLARY_ACCESS_TOKEN="only-for-graph")
    @patch("imagery.requests.get")
    def test_quota_and_bad_license_metadata_stop_retrieval(self, get):
        get.return_value = Mock(status_code=429)
        with self.assertRaises(SystemExit):
            imagery.mapillary_photo("123456")
        get.return_value = Mock(status_code=200)
        get.return_value.json.return_value = {"id": "123456", "camera_type": "perspective"}
        with self.assertRaises(ValueError):
            imagery.mapillary_photo("123456")
        self.assertEqual(get.call_count, 2)


if __name__ == "__main__":
    unittest.main()
