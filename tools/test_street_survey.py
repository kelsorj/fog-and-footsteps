import hashlib
import sqlite3
import unittest
from pathlib import Path
from unittest.mock import patch

import numpy as np
import shapely as sh
from geo import E, N, utm
from karta_survey import reliable
from lidar_survey import elevation_check, summarize
from parcel_survey import category
from roof_survey import aerial_record, classify
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation
from side_survey import select_frames, stations
from story_survey import decision
from street_angles import add_angle, faces_wall, fill_weak_angles
from street_preview import position_shift, preview, registered_preview, upright_camera
from street_survey import (
    additional_sightlines,
    assign,
    camera_priority,
    corner_views,
    long_frontages,
    sample,
    street_gaps,
    upper_views,
    wall_priority,
)
from survey_sightlines import panel_views


class StreetSurvey(unittest.TestCase):
    @patch("street_preview.preview")
    def test_supplemental_view_requires_exact_building_and_nearby_camera(self, load):
        db = sqlite3.connect(":memory:")
        self.addCleanup(db.close)
        db.execute("CREATE TABLE camera (id INTEGER, x REAL, z REAL)")
        db.executemany("INSERT INTO camera VALUES(?,?,?)", [(82, 0, 0), (81, 7, 3), (80, 51, 3)])
        view = dict(ref="registered/0000012", x=0, z=0, yaw=0)
        views = {"0000012": view, "0000013": view}
        for building, key in [("0000012", "80"), ("0000012", "79"), ("0000013", "81"), ("0000014", "81")]:
            view["source"] = hashlib.sha256(key.encode()).hexdigest()
            with self.assertRaises(ValueError):
                registered_preview(building, views, db)
        load.assert_not_called()
        self.assertEqual(registered_preview("0000012", views, db), load.return_value)
        load.assert_called_once()
        self.assertEqual(load.call_args.args[0], "81")
        self.assertEqual(load.call_args.kwargs, {})
        view["levelCamera"] = True
        registered_preview("0000012", views, db)
        self.assertEqual(load.call_args.kwargs, {"level_camera": True})

    @patch("street_preview.preview")
    def test_displaced_camera_still_requires_source_digest_and_original_location(self, load):
        db = sqlite3.connect(":memory:")
        self.addCleanup(db.close)
        db.execute("CREATE TABLE camera (id INTEGER, x REAL, z REAL)")
        db.executemany("INSERT INTO camera VALUES(?,?,?)", [(81, 1, 0), (80, 105, 3), (79, 199, 3)])
        view = dict(ref="registered/0000012", x=2, z=1, yaw=0, originalGPS=True)
        for key in ["79", "82"]:
            view["source"] = hashlib.sha256(key.encode()).hexdigest()
            with self.assertRaises(ValueError):
                registered_preview("0000012", {"0000012": view}, db)
        load.assert_not_called()
        view["source"] = hashlib.sha256(b"80").hexdigest()
        registered_preview("0000012", {"0000012": view}, db)
        self.assertEqual(load.call_args.args[0], "80")
        self.assertEqual(load.call_args.kwargs, {"check_gps_at": (2, 1)})

    @patch("street_preview.mapillary_photo")
    def test_displaced_preview_rejects_unconfirmed_original_gps(self, load):
        a = {"coordinates": [-122.374614, 37.737958]}
        b = {"coordinates": [-122.375013, 37.7390]}
        for meta in [{}, {"geometry": a, "computed_geometry": a}, {"geometry": a, "computed_geometry": b}]:
            load.return_value = None, meta, None
            with self.assertRaisesRegex(ValueError, "displacement|Original GPS"):
                preview("80", 0, 0, check_gps_at=(0, 0))

    def test_camera_shift_uses_planar_meters_and_tolerates_missing_metadata(self):
        recorded = {"coordinates": [-122.374614, 37.737958, 10]}
        computed = {"coordinates": [-122.375013, 37.739772, 80]}
        meta = {"geometry": recorded, "computed_geometry": computed}
        self.assertAlmostEqual(position_shift(meta), 204, delta=1)
        self.assertEqual(position_shift(dict(meta, geometry=computed)), 0)
        for invalid in [None, {}, {"coordinates": [1]}, {"coordinates": [1, None]}]:
            self.assertIsNone(position_shift(dict(meta, geometry=invalid)))

    def test_half_turn_is_in_camera_space_only(self):
        frame = Rotation.from_rotvec([0.15, -1.8, 2.55])
        meta = {
            "camera_type": "perspective",
            "exif_orientation": 3,
            "computed_rotation": frame.as_rotvec().tolist(),
        }
        adjusted = upright_camera(meta)
        actual = Rotation.from_rotvec(adjusted["computed_rotation"]).as_matrix()
        np.testing.assert_allclose(
            actual, np.diag([-1, -1, 1]) @ frame.as_matrix(), atol=1e-8
        )
        self.assertEqual(meta["exif_orientation"], 3)
        self.assertEqual(adjusted["exif_orientation"], 1)
        self.assertIs(upright_camera(adjusted), adjusted)
        with self.assertRaisesRegex(ValueError, "rotation"):
            upright_camera(dict(meta, computed_rotation=None))

    def test_dense_sequences_do_not_hide_a_forward_view(self):
        self.assertTrue(faces_wall(0, 0, [15, 0], 80.96))
        self.assertFalse(faces_wall(0, 0, [15, 0], 170.96))
        self.assertFalse(faces_wall(0, 0, [15, 0], float("nan")))
        self.assertFalse(faces_wall(0, 0, [0, 0], 80.96))
        p = np.array([sh.box(10, -3, 15, 3)])
        t = cKDTree([[0, 0]] * 32 + [[-10, 0], [-11, 0]])
        keys = np.arange(34)
        heading = np.array([170.96] * 32 + [110.96, 80.96])
        self.assertFalse(additional_sightlines(p, [0], t, keys, heading, neighbors=1))
        self.assertFalse(additional_sightlines(p, [0], t, keys, heading))
        self.assertEqual(
            additional_sightlines(p, [0], t, keys, heading, neighbors=128), {0: 32}
        )
        found = additional_sightlines(
            p, [0], t, keys, heading, neighbors=128, half_angle=24
        )
        self.assertEqual(found, {0: 33})

    def test_rechecked_camera_respects_wall_exclusions(self):
        source = hashlib.sha256(b"123").hexdigest()
        self.assertLess(
            camera_priority(123, 1, (), source), camera_priority(1, 1, (), source)
        )
        self.assertGreater(
            camera_priority(123, 1, ["123"], source), camera_priority(1, 0, (), None)
        )

    def test_outline_uses_rounded_center_and_screen_coordinates(self):
        roof = sh.box(500000.2, 4170000.7, 500003.2, 4170004.7)
        row = aerial_record(roof, [500001.7, 4170002.7], "test", None)
        self.assertEqual(row[:4], [500002, 4170003, "test", None])
        self.assertEqual(len(row[4]), 4)
        np.testing.assert_allclose(
            sorted(row[4]), [[-1.8, -1.7], [-1.8, 2.3], [1.2, -1.7], [1.2, 2.3]]
        )

    def test_primary_wall_view_prioritizes_orientation_within_flat_frames(self):
        ring = [(10, -3), (10, 3)]

        def rank(heading, priority=1, edge=0):
            return wall_priority(priority, 0, 0, heading, ring, edge)

        self.assertLess(rank(260, -1), rank(260, 0))
        self.assertLess(rank(260, 0), rank(80))
        self.assertLess(rank(80), rank(110))
        self.assertLess(rank(110), rank(170))
        self.assertEqual(rank(170), rank(float("nan")))
        self.assertEqual(rank(170), rank(80, edge=99))
        self.assertLess(rank(170), rank(80, 2))
        aim = long_frontages(
            ["home"], [sh.Polygon([*ring, (15, 0)])], {"home": (1, 5, 10, 0)}
        )
        np.testing.assert_allclose(aim[0], utm(10, 0), atol=0.006, rtol=0)

    def test_long_pier_aims_at_recorded_wall(self):
        pier = sh.Polygon([(0, 0), (0, 8), (430, 8), (430, 0)])
        match = (0, -500, 101, 0)
        aim = long_frontages(
            ["pier", "compact", "other", "obsolete"],
            [pier, sh.box(0, 0, 12, 15), pier, pier],
            {"pier": match, "compact": match, "obsolete": (0, 1, 102, 99)},
        )
        self.assertEqual(set(aim), {0})
        np.testing.assert_allclose(aim[0], utm(0, 4), atol=0.006, rtol=0)

    def test_legacy_panorama_and_calibrated_camera(self):
        with (
            patch("street_preview.mapillary_photo") as get,
            patch("street_preview.mapillary_source", return_value={"x": 0, "z": 0}),
            patch("street_preview.pose_for", return_value={"lens": [1]}) as pose,
        ):
            get.return_value = (Path(__file__), {}, {})
            self.assertTrue(preview("100", E + 3, N)["panorama"])
            pose.assert_not_called()
            with self.assertRaisesRegex(ValueError, "outside the block"):
                preview("100", E + 200, N)
            get.return_value = (Path(__file__), {"camera_type": "perspective"}, {})
            result = preview("100", E + 3, N)
            self.assertFalse(result["panorama"])
            self.assertIsNone(result["positionShift"])
            self.assertIn("lens", result["photo"])
            pose.assert_called_once()

    def test_level_preview_preserves_lens_without_promoting_a_bad_rotation(self):
        # Eastward flat frame, with the reconstruction tilted far above the road.
        from photo_worker import pose_for

        source = {"x": 0, "z": 0, "heading": 80.96}
        meta = dict(camera_type="perspective", camera_parameters=[0.59, -0.31, 0.08],
                    width=1920, height=1080, exif_orientation=1)
        with (
            patch("street_preview.mapillary_photo", return_value=(Path(__file__), meta, {})),
            patch("street_preview.mapillary_source", side_effect=lambda *args, **kw: source.copy()),
            patch("photo_worker.mapillary_source", return_value=source.copy()),
        ):
            with self.assertRaisesRegex(ValueError, "calibration"):
                pose_for("100", 0, 0, meta, {})
            result = preview("100", E + 3, N)
            self.assertFalse(result["panorama"])
            photo = result["photo"]
            self.assertNotIn("lens", photo)
            self.assertNotIn("frame", photo)
            level = photo["level"]
            self.assertEqual(level["lens"]["parameters"], meta["camera_parameters"])
            self.assertAlmostEqual(level["lens"]["aspect"], 16 / 9)
            np.testing.assert_allclose(level["frame"], [0, 0, 1, 0, -1, 0, 1, 0, 0])
            calibrated = dict(source, frame=[0, 0.6, 0.8, 0, -0.8, 0.6, 1, 0, 0])
            with patch("photo_worker.mapillary_source", side_effect=lambda *args: calibrated.copy()):
                self.assertNotIn("level", preview("100", E + 3, N)["photo"])
                alternate = preview("100", E + 3, N, level_camera=True)["photo"]
                self.assertEqual(alternate["frame"], calibrated["frame"])
                self.assertEqual(alternate["level"], level)
                self.assertEqual(alternate["lens"], level["lens"])
            for bad in ({"exif_orientation": 6}, {"height": 0},
                        {"camera_parameters": [0.59, float("nan"), 0]}):
                with patch.dict(meta, bad):
                    self.assertNotIn("level", preview("100", E + 3, N)["photo"])

    def test_angular_width_and_unobstructed_panel(self):
        def match(distance, depth, heading, extra=(), hill=0):
            lot = sh.box(distance, -depth / 2, distance + 2, depth / 2)
            return panel_views(
                np.array([lot, *extra]),
                [0],
                np.array([[0.0, 0.0]]),
                np.array([42]),
                np.array([heading]),
                lambda p: np.where((p[:, 0] > 15) & (p[:, 0] < 30), hill, 0.0),
                {},
            )

        self.assertEqual(match(90, 8, 80.96), {0: 42})
        self.assertFalse(match(90, 4, -999))
        self.assertFalse(match(90, 8, 260.96))
        self.assertFalse(match(90, 8, 80.96, [sh.box(16, 0.2, 17, 0.4)]))
        self.assertFalse(match(90, 8, 80.96, hill=5))
        # A close range panorama can fit a panel outside a normal lens.
        self.assertTrue(match(1.8, 2.4, -999))
        self.assertFalse(match(1.8, 2.4, 80.96))

    def test_upper_panel_clears_only_short_obstacles(self):
        def lookup(top, hill=0):
            return panel_views(
                np.array([sh.box(90, -4, 93, 4), sh.box(45, 0.6, 47, 1)]),
                [0],
                np.array([[0.0, 0.0]]),
                np.array([88]),
                np.array([80.96]),
                lambda pts: np.where((pts[:, 1] > 0.6) & (pts[:, 0] > 20), hill, 0.0),
                {},
                tops=np.array([14.0, top]),
            )

        self.assertEqual(lookup(4), {0: 88})
        self.assertFalse(lookup(7))
        self.assertFalse(lookup(4, hill=10))

    def test_small_opening_between_obstacles_requires_subdivision(self):
        def lookup(subdivide, extra=()):
            return panel_views(
                np.array(
                    [
                        sh.box(10, -4, 13, 4),
                        sh.box(5, -0.2, 6, 0.2),
                        sh.box(5, 1.7, 6, 3),
                        sh.box(5, -3, 6, -1.7),
                        *extra,
                    ]
                ),
                [0],
                np.array([[0.0, 0.0]]),
                np.array([74]),
                np.array([80.96]),
                lambda pts: np.zeros(len(pts)),
                {},
                subdivide=subdivide,
            )

        self.assertFalse(lookup(False))
        self.assertEqual(lookup(True), {0: 74})
        self.assertFalse(lookup(True, [sh.box(4, -3, 5, 3)]))

    def test_both_street_sides_and_occlusion(self):
        street = sh.LineString([(-9, 0), (9, 0)])
        for line in [street, sh.reverse(street)]:
            obs = sh.STRtree([])
            count, center, normal, targets, usable = stations(np.array([line]), obs)
            self.assertEqual(count.tolist(), [1])
            np.testing.assert_allclose(targets, [[0, -9], [0, 9]])

            def frames(
                headings,
                obstacles=obs,
                center=center,
                normal=normal,
                targets=targets,
                usable=usable,
            ):
                return select_frames(
                    center,
                    normal,
                    targets.copy(),
                    usable,
                    obstacles,
                    np.zeros((len(headings), 2)),
                    np.array(headings),
                    lambda p: np.zeros(len(p)),
                )

            self.assertEqual(frames([-999]).tolist(), [0, 0])
            self.assertEqual(frames([350.96]).tolist(), [0, -1])
            self.assertEqual(frames([170.96]).tolist(), [-1, 0])
            obs = sh.STRtree([sh.box(-2, -5, 2, -2)])
            self.assertEqual(frames([-999], obs).tolist(), [-1, 0])
            self.assertEqual(
                stations(np.array([line]), obs)[-1].tolist(), [False, True]
            )

    def test_wall_end_must_have_visible_width(self):
        # Clockwise, with the visible west wall along x=10.
        lot = sh.Polygon([(10, -6), (10, 6), (18, 6), (18, -6)])

        def at(size):
            return corner_views(
                np.array([lot, sh.box(5, -size, 5.01, size)]),
                [0],
                np.array([[0.0, 0.0]]),
                np.array([42]),
                np.array([-999]),
                partial=True,
            )

        self.assertEqual(at(1), {0: 42})
        # The ray to the end sample still passes, but less than 2m is visible.
        self.assertFalse(at(2.1))

    def test_consistent_direction(self):
        frames = [
            [str(i), "78", str(i), -122.45 + i * 0.00006, 37.72, 90, "2016-07-01"]
            for i in range(3)
        ]
        self.assertEqual(reliable(frames)[0][2], "karta/78/1/1/2016-07-01")
        frames[1][5] = 170
        self.assertFalse(reliable(frames))
        frames[1][5] = 90
        frames[-1][1] = "79"
        self.assertFalse(reliable(frames))

    def test_alternate_views(self):
        selected = []
        points = [("9007199254740992", 0, 0)]
        for camera, x in [
            ("9007199254740992", 10),  # Same frame.
            ("2", 4.99),  # Same position.
            ("9007199254740993", 5),
            ("3", 9),
            ("4", 10),
            ("5", 15),
            ("6", 20),  # Fourth alternate.
        ]:
            add_angle(selected, points, camera, x, 0, (117, -93))
        self.assertEqual([a[0] for a in selected], ["9007199254740993", "4", "5"])
        np.testing.assert_allclose(selected[0][1:], utm(117, -93), atol=0.006, rtol=0)

    def test_springfield_clipped_edge(self):
        # The original 1.5 m strip subtends only 2.59 degrees. The whole
        # garage leaves the frame, but a 1.75 m strip just fits.
        lot = sh.Polygon(
            [
                (-7911.67, 5366.05),
                (-7911.27, 5362.41),
                (-7924.86, 5361.05),
                (-7925.78, 5369.38),
                (-7909.4, 5371.09),
                (-7908.94, 5366.31),
            ]
        )
        args = (
            np.array([lot]),
            [0],
            np.array([[-7902.83, 5381.79]]),
            np.array([42]),
            np.array([356.0633]),
            lambda p: np.zeros(len(p)),
        )
        self.assertFalse(panel_views(*args, {}))
        aim = {}
        self.assertEqual(panel_views(*args, aim, edge_widths=(1.5, 1.75)), {0: 42})
        np.testing.assert_allclose(aim[0], [545093.75, 4176319.03], atol=0.006, rtol=0)

    def test_weak_angles_skip_ineligible_cameras_and_preserve_existing_views(self):
        def lookup(weak="1", prior=(), blocked=False):
            views = {"lot": list(prior)}
            candidates = np.array(
                [
                    (1, 15, 0, True),
                    (2, 12, 0, True),
                    (3, 10, 0, True),
                    (4, 8, 0, False),
                    (9007199254740993, 0, 0, False),
                ],
                dtype=[("id", "i8"), ("x", "f8"), ("z", "f8"), ("pano", "?")],
            )
            polys = [sh.box(25, -3, 30, 3)]
            if blocked:
                polys.append(sh.box(18, -6, 19, 6))
            fill_weak_angles(
                ["lot"],
                np.array(polys),
                {"lot": weak},
                views,
                {"lot": [("1", 15, 0)]},
                {("lot", "3")},
                candidates,
                np.array([0, 0, 0, -1, 80.96]),
                lambda p: np.zeros(len(p)),
            )
            return views["lot"]

        self.assertEqual([v[0] for v in lookup()], ["9007199254740993"])
        self.assertFalse(lookup(blocked=True))
        self.assertFalse(lookup(weak="stale"))
        self.assertEqual(lookup(prior=[["existing", 7, 8]]), [["existing", 7, 8]])

    def test_visibility(self):
        p = np.array([sh.box(10, -3, 15, 3), sh.box(5, -1, 6, 1)])
        t = cKDTree([[0, 0]])
        ids = np.array([42])
        hits = []

        def collect(row, camera, end):
            hits.append((row, camera, tuple(end)))

        self.assertFalse(additional_sightlines(p, [0], t, ids, visit=collect))
        self.assertFalse(hits)
        additional_sightlines(p[:1], [0], t, ids, visit=collect)
        self.assertEqual(hits, [(0, 0, (10, 0))])
        self.assertEqual(
            additional_sightlines(p[:1], [0], t, ids, np.array([80.96])), {0: 42}
        )
        self.assertFalse(additional_sightlines(p[:1], [0], t, ids, np.array([260.96])))
        lines = np.array([sh.LineString([(0, -1), (0, 1)])])
        self.assertFalse(street_gaps(p, [0], lines))
        self.assertIn(0, street_gaps(p[:1], [0], lines))

    def test_upper_wall_has_to_clear_roof_and_hill(self):
        obstacles = sh.STRtree([sh.box(12, -2, 14, 2), sh.box(30, -4, 38, 4)])
        source = np.array([[0.0, 0.0]])
        end = np.array([[29.85, 0.0]])
        lines = sh.linestrings(np.stack([source, end], axis=1))

        def visible(roof, hill):
            return upper_views(
                obstacles,
                lines,
                source,
                end,
                np.array([1]),
                np.array([False]),
                np.array([roof, 16]),
                lambda p: np.where((p[:, 0] > 10) & (p[:, 0] < 20), hill, 0.0),
            )[0]

        self.assertTrue(visible(4, 0))
        self.assertFalse(visible(8, 0))
        self.assertFalse(visible(4, 10))

    def test_sides_do_not_flip_with_road_direction(self):
        p = np.array([sh.box(1, -9, 3, -6), sh.box(2, 2, 5, 3)])
        road = sh.LineString([(-20, 0), (22, 0)])
        for line in (road, sh.reverse(road)):
            lines = np.array([line])
            _, gap, side, _ = assign(lines, p)
            self.assertEqual(list(side), ["N", "S"])
            self.assertEqual(list(gap), [6, 2])
            n, a, b = sample(lines, cKDTree([[0, 0]]), cKDTree([[100, 100]]))
            self.assertEqual([n.item(), a.item(), b.item()], [3, 3, 0])

    def test_roof_statistics_and_review_thresholds(self):
        owners = np.array([2, 0, 2, 2, 0, 2, 2, 2, 2, 2])
        z = np.array([3, 10, 1, 5, 14, 7, 4, 2, 6, 8])
        count, median, spread = summarize(3, owners, z)
        self.assertEqual(count.tolist(), [2, 0, 8])
        self.assertTrue(np.isnan(median[1]))
        self.assertEqual(median[[0, 2]].tolist(), [12, 4.5])
        np.testing.assert_allclose(spread[[0, 2]], [3.2, 5.6])
        self.assertEqual(elevation_check(0, None, None), "no sample")
        self.assertEqual(elevation_check(7, 0.4, 6), "sparse")
        self.assertEqual(elevation_check(8, 1.81, -6), "mixed heights")
        self.assertEqual(elevation_check(8, 1.8, -3), "check elevation")
        self.assertEqual(elevation_check(8, 1.8, 2.99), "within tolerance")

    def test_exclude_bad_roof_samples(self):
        self.assertEqual(classify([], 2), ("no pixels", 0))
        pixels = np.array([[101, 101, 101]] * 20)
        self.assertEqual(classify(pixels, 9), ("tone estimate", 0x656565))
        self.assertEqual(classify(pixels[:3], 4)[1], 0)
        self.assertEqual(classify(pixels, 65)[1], 0)
        pixels[:, 1] = 190
        self.assertEqual(classify(pixels, 9)[1], 0)

    def test_ambiguous_uses_and_floor_counts(self):
        self.assertEqual(category({"pdr": "3", "retail": "3"}), 12)
        self.assertEqual(category({"resunits": 2, "retail": 100}), 2)
        self.assertEqual(category({"garage": True}), 9)
        self.assertEqual(decision(1.0, 6, "Residential"), "possible raised base")
        self.assertEqual(decision(2.0, 6, "Office"), "compatible")
        self.assertEqual(decision(1.0, 6, "Office"), "review")
