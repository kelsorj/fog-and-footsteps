"""Offline tests for the city survey. Never touch the running queue or texture set."""

import json
import tempfile
import time
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

import imagery
import photo_inventory as inventory
import photo_worker as worker


class SurveyTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        world = self.root / "world"
        world.mkdir()
        self.manifest = world / "photos.json"
        self.manifest.write_text(
            json.dumps(
                {
                    "catalog": {"0_0": {"0000001-1": {"score": 90}}},
                    "summary": {"total": 1, "reasons": {}},
                }
            )
        )
        for obj, opts in [
            (inventory, {"ROOT": self.root}),
            (
                worker,
                {
                    "ROOT": self.root,
                    "WORLD": world,
                    "MANIFEST": self.manifest,
                    "STATUS": self.root / "status.json",
                    "BATCH": self.root / "batch",
                    "IMAGES": self.root / "images",
                },
            ),
        ]:
            p = patch.multiple(obj, **opts)
            p.start()
            self.addCleanup(p.stop)
        self.db = db = inventory.database()
        self.addCleanup(db.close)
        worker.prepare(db)
        with db:
            db.executemany("INSERT INTO camera(id,rank,state) values(?,?,'pending')", [(1, 50), (2, -2)])
            inventory.bump(db, "eligible", 2)

    def test_rollback_retries_and_exhaustion(self):
        db = self.db
        self.assertEqual([r[0] for r in worker.pending(db, 0)], [2, 1])
        with self.assertRaises(ValueError), db:
            worker.record(db, 2, 0, "checked")
            raise ValueError()
        self.assertEqual(len(worker.pending(db, 0)), 2)
        with db:
            worker.record(db, 2, 0, "retry")
        self.assertEqual([r[0] for r in worker.pending(db, 0)], [1])
        rows = worker.pending(db, time.time() + 86400)
        self.assertEqual([r[0] for r in rows], [2, 1])
        with db:
            worker.record(db, 2, len(worker.RETRIES), "retry")
            worker.record(db, 1, 0, "checked", "checked", 4, 2)
        self.assertFalse(worker.pending(db, time.time() + 86400))
        stats = dict(db.execute("SELECT * FROM stats"))
        self.assertEqual(
            (stats["processed"], stats["failed"], stats["tested"], stats["passing_views"]), (2, 1, 4, 2)
        )

    def test_recessed_panel_needs_clear_sight_across_tiles(self):
        ring = [[0, -10], [0, 0], [5, 0], [5, -1], [8, -1], [8, -10]]
        b = {"id": "0027417", "p": ring, "base": 0, "top": 10}
        obstacle = {"p": [[5, 5], [8, 5], [8, 6], [5, 6]]}
        lots = {"0_0": {b["id"]: b}, "1_0": {}}
        with (
            patch.object(worker, "lots", side_effect=lots.get),
            patch.object(worker, "world_grid", return_value=(10, set(lots))),
        ):
            self.addCleanup(worker.blockers.cache_clear)
            worker.blockers.cache_clear()

            def keys():
                return [job["key"] for job in worker.jobs_for("0_0:0027417-1", {}, {"x": 6, "z": 15})]

            self.assertEqual(keys(), ["0027417-1", "0027417-3"])
            lots["1_0"]["other"] = obstacle
            worker.blockers.cache_clear()
            self.assertEqual(keys(), ["0027417-1"])

    def test_publication_replays_after_interruption(self):
        db = self.db
        with db:
            db.execute(
                "INSERT INTO changes VALUES (?,?,?,?)", ("0000002-2", "0_1", '{"score":99}', b"webp")
            )
            worker.record(db, 2, 0, "checked", "checked", 1, 1)
        with patch.object(worker, "atomic", side_effect=OSError), self.assertRaises(OSError):
            worker.publish(db)
        self.assertEqual(db.execute("SELECT count(*) FROM changes").fetchone()[0], 1)
        worker.publish(db)
        before = self.manifest.read_bytes()
        worker.publish(db)
        self.assertEqual(before, self.manifest.read_bytes())
        data = json.loads(before)
        self.assertEqual(data["summary"]["accepted"], 2)
        self.assertEqual(data["catalog"]["0_0"]["0000001-1"]["score"], 90)
        self.assertEqual((self.manifest.parent / "photos/0000002-2.webp").read_bytes(), b"webp")
        self.assertEqual(
            json.loads((self.manifest.parent / "revision.json").read_text())["revision"],
            data["revision"],
        )

    def test_empty_queue_finishes_without_network_or_key(self):
        with self.db:
            self.db.execute("UPDATE camera SET state='geometry'")
        with patch.object(worker, "build"), patch.object(worker, "token", side_effect=AssertionError):
            worker.worker(self.db)
        self.assertEqual(json.loads(worker.STATUS.read_text())["phase"], "complete")

    def test_pause_does_not_consume_camera(self):
        for code, expected in [(190, 401), (4, 429)]:
            response = Mock(status_code=400, headers={"Retry-After": "7200"})
            response.json.return_value = {"error": {"code": code}}
            with self.assertRaises(imagery.MapillaryPause) as exc:
                imagery.check_response(response, graph=True)
            self.assertEqual(exc.exception.status, expected)
            self.assertEqual(exc.exception.retry_after, 7200)
            rows = worker.pending(self.db, 0)
            with patch.object(worker, "fetch", side_effect=exc.exception):
                self.assertEqual(worker.process(self.db, rows, {}).status, expected)
            self.assertEqual(worker.pending(self.db, 0), rows)
        response.json.return_value = {"error": {"code": 100, "error_subcode": 33}}
        with self.assertRaises(ValueError):
            imagery.check_response(response, graph=True)

    def test_one_lookup_for_preview_and_original(self):
        worker.clear()
        client = Mock()
        response = Mock(status_code=200)
        response.json.return_value = {
            "id": "53",
            "camera_type": "spherical",
            "creator": {"username": "Contributor"},
            "thumb_2048_url": "https://example.fbcdn.net/temporary-preview",
            "thumb_original_url": "https://example.fbcdn.net/temporary-original",
        }
        client.get.side_effect = [
            response,
            Mock(status_code=200, content=b"\xff\xd8preview"),
            Mock(status_code=200, content=b"\xff\xd8full"),
        ]
        batch = worker.Downloads()
        with (
            patch.object(imagery, "token", return_value="graph-only"),
            patch.object(worker.Downloads, "client", return_value=client),
            patch.object(worker, "CACHE", self.root),
        ):
            preview, _, credit = worker.fetch(53, True, batch)
            full, _, full_credit = worker.fetch("53", False, batch)
        self.assertEqual(credit, full_credit)
        self.assertNotEqual(preview.read_bytes(), full.read_bytes())
        self.assertEqual(batch.requests, 1)
        graph, small, large = client.get.call_args_list
        for key in ("thumb_2048_url", "thumb_original_url"):
            self.assertIn(key, graph.kwargs["params"]["fields"])
        for call, path in [(small, preview), (large, full)]:
            self.assertNotIn("headers", call.kwargs)
            self.assertNotIn("graph-only", str(call))
            cache = path.with_suffix(".json").read_text()
            self.assertNotIn("temporary-", cache)
            self.assertNotIn("graph-only", cache)

    def test_quota_stops_waiting_downloads_and_preserves_pending(self):
        client = Mock()
        client.get.return_value = Mock(status_code=429, headers={"Retry-After": "750"})
        rows = worker.pending(self.db, 0)
        with (
            patch.object(imagery, "token", return_value="test"),
            patch.object(worker.Downloads, "client", return_value=client),
            patch.object(worker, "CACHE", self.root),
        ):
            pause = worker.process(self.db, rows, {})
        self.assertEqual(pause.status, 429)
        self.assertEqual(pause.retry_after, 750)
        self.assertEqual(client.get.call_count, 1)
        self.assertEqual(worker.pending(self.db, 0), rows)

    def exercise_prefetch(self, throttle):
        rows = worker.pending(self.db, 0)
        ahead = worker.Downloads(self.root / "ahead")
        best = {}

        def download(key, preview, batch):
            if key == 1 and throttle:
                raise imagery.MapillaryPause(Mock(status_code=429, headers={}))
            path = batch.folder / f"mly-{key}-preview.jpg"
            path.write_bytes(b"jpeg")
            return path, {}, {}

        def screen(probe):
            files = list(worker.BATCH.glob("*.json"))
            self.assertEqual(len(files), 1)
            entry = json.loads(files[0].read_text())
            self.assertTrue(Path(entry["path"]).is_file())
            k = files[0].stem
            wall = f"000000{k}-1"
            if not probe:
                (worker.BATCH / (wall + ".webp")).write_bytes(b"webp")
            return {
                "catalog": {"0_0": {wall: {"photo": k, "score": 96}}},
                "reasons": {},
                "results": {k: {"status": "checked", "tested": 1, "passed": 1}},
            }

        with (
            patch.object(worker, "fetch", side_effect=download) as fetch,
            patch.object(worker, "pose_for", return_value={}),
            patch.object(worker, "jobs_for", return_value=[]),
            patch.object(worker, "screen", side_effect=screen),
            patch.object(worker, "RESERVE", 0),
        ):
            pause = worker.process(self.db, rows[:1], best, ahead=ahead)
            self.assertEqual(worker.pending(self.db, 0), rows[1:])
            self.assertEqual(best, {"0000002-1": 96})
            if throttle:
                self.assertEqual(pause.status, 429)
                self.assertFalse(ahead.tasks)
                self.assertFalse(list(ahead.folder.iterdir()))
            else:
                self.assertIsNone(pause)
                self.assertEqual(list(ahead.tasks.values()), rows[1:])
                self.assertIsNone(worker.process(self.db, rows[1:], best, batch=ahead))
                self.assertFalse(worker.pending(self.db, 0))
                self.assertEqual([c.args[0] for c in fetch.call_args_list if c.args[1]], [2, 1])
                self.assertEqual(len(best), 2)
                self.assertFalse(list(ahead.folder.iterdir()))

    def test_prefetch_reuses_downloads_in_next_batch(self):
        self.exercise_prefetch(False)

    def test_prefetch_quota_pauses_after_committing_completed_work(self):
        self.exercise_prefetch(True)

    def test_repeated_network_failure_keeps_batch(self):
        with self.db:
            self.db.execute("INSERT INTO camera(id,rank,state) VALUES(3,0,'pending')")
        rows = worker.pending(self.db, 0)
        with patch.object(worker, "fetch", side_effect=imagery.TemporaryFailure):
            self.assertEqual(worker.process(self.db, rows, {}).status, 0)
        self.assertEqual(worker.pending(self.db, 0), rows)

    def test_single_writer(self):
        with worker.lock(), self.assertRaises(SystemExit):
            worker.lock()


if __name__ == "__main__":
    unittest.main()
