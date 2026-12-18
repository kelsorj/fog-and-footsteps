"""The offline GPU runner receives no credentials. Exercise its job and receipt logic locally."""

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

import photo_archive as a
import remote_delivery as d
from remote import recover, recovery_service


class Recovery(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = root = Path(temp.name)
        self.archive = a.Archive(root / "cache", reserve=0)
        self.addCleanup(self.archive.db.close)
        self.world = root / "world"
        self.out = root / "recovered"
        self.world.mkdir()
        self.out.mkdir()
        self.key = "0000001-0"
        self.job = {"tile": "-1_2", "key": self.key, "a": [0, 0], "b": [4, 0], "angle": 0, "rank": 80}
        self.pose = {
            "x": 10,
            "z": 10,
            "id": "12",
            "license": "CC-BY-SA-4.0",
            "by": "author",
            "date": "2025-05-10",
            "source": "https://www.mapillary.com/app/?pKey=12",
            "profile": "https://www.mapillary.com/app/user/author",
        }
        self.input = (12, self.pose, [self.job], b"private-jpeg")
        self.manifest = {"catalog": {}, "summary": {"accepted": 0}, "changes": "Test."}
        self.live = self.world / "photos.json"
        d.write(self.live, self.manifest)
        d.write(
            self.world / "-1_2.json", {"b": [{"id": "0000001", "p": [[0, 0], [4, 0], [4, 4], [0, 4]]}]}
        )
        self.review = {"catalog": {}, "excluded": {}}

    def test_prune_and_replay_unlink_only_last_reference(self):
        self.input[2].append({**self.job, "key": "0000001-1"})
        for _ in range(2):
            self.archive.save([self.input], set(), {})
        self.assertEqual(self.archive.stats(), {"images": 1, "views": 2, "bytes": 12, "skipped": 0})
        self.archive.save([], {self.key}, {})
        self.assertEqual(self.archive.stats()["images"], 1)
        self.archive.save([], {"0000001-1"}, {})
        self.assertEqual(self.archive.stats()["images"], 0)
        self.archive.save([self.input], {"0000001-1"}, {self.key: 92})
        self.assertEqual(self.archive.stats()["views"], 0)

    def test_storage_cap_preserves_survey(self):
        self.archive.capacity = 100
        self.archive.save([self.input], set(), {})
        self.assertEqual(self.archive.stats()["images"], 0)
        self.assertEqual(self.archive.stats()["skipped"], 1)

    def test_diverse_views_beat_near_duplicates(self):
        rows = [(i, 90 - i / 10, 0, 1, 1) for i in range(10)]
        kept = a.choose(rows + [(55, 67, 0.55, 2, 3)])
        self.assertEqual(len(kept), a.LIMIT)
        self.assertIn(55, kept)
        self.assertIn(0, kept)

    def test_gate_requires_full_delivery_and_no_pending_work(self):
        (self.root / "first-pass").mkdir()
        d.write(self.root / "first-pass/delivery.json", {})
        self.assertFalse(recovery_service.ready(self.root))
        d.write(self.root / "delivery.json", {})
        for phase, remaining, staged, want in [
            ("screening", 0, 0, False),
            ("complete", 1, 0, False),
            ("complete", 0, 1, False),
            ("complete", 0, 0, True),
        ]:
            d.write(
                self.root / "status.json", {"phase": phase, "remaining": remaining, "staged": staged}
            )
            self.assertEqual(recovery_service.ready(self.root), want)

    def recovered(self, records):
        face = dict(
            self.pose,
            photo="12",
            score=92,
            w=150,
            h=200,
            recovery={
                "method": "upernet-v1",
                "coverage": 0.83,
                "certainty": 0.94,
                "drift": 0.015,
                "donors": [],
            },
        )
        return "accepted", (face, b"RIFF1234WEBPdone")

    def prepare(self):
        self.archive.save([self.input], set(), {})
        self.archive.db.close()
        return (self.archive.path, self.world, self.out, {"manifest": d.digest(self.live)}, self.review)

    def test_stalled_native_work_exits_and_normal_work_disarms_timer(self):
        command = """
import sys, time
from remote.recover import watchdog
watchdog(time.sleep, timeout=0.25)(float(sys.argv[1]))
time.sleep(0.4)
"""
        for delay, expected in [(0, 0), (5, 1)]:
            child = subprocess.run(
                [sys.executable, "-c", command, str(delay)],
                cwd=Path(__file__).parent,
                capture_output=True,
                timeout=4,
            )
            self.assertEqual(child.returncode, expected, child.stderr)
            if expected:
                self.assertIn(b"Timeout", child.stderr)

    def test_checkpoint_restart_and_sealed_delivery(self):
        args = self.prepare()
        recover.recover(*args, self.recovered)
        recover.recover(*args, Mock(side_effect=AssertionError))
        self.assertNotIn("private-jpeg", (self.out / "photos.json").read_text())
        files = json.loads((self.out / "delivery.json").read_bytes())["files"]
        self.assertEqual(set(files), {self.key})
        self.assertEqual(d.digest(self.live), args[3]["manifest"])
        manifest = json.loads((self.out / "photos.json").read_bytes())
        self.assertEqual(d.checked_assets(self.manifest, manifest, files, recovery=True), {self.key})
        face = manifest["catalog"]["-1_2"][self.key]
        face["recovery"]["donors"] = [dict(self.pose, photo="12", by="")]
        with self.assertRaises(ValueError):
            d.checked_assets(self.manifest, manifest, files, recovery=True)
        face["recovery"]["donors"] = []
        with self.assertRaises(ValueError):
            d.checked_assets(
                {"catalog": {"-1_2": {self.key: {"score": 86}}}}, manifest, files, recovery=True
            )

    def test_existing_wall_not_overwritten(self):
        self.manifest["catalog"] = {"-1_2": {self.key: {"score": 90}}}
        d.write(self.live, self.manifest)
        recover.recover(*self.prepare(), Mock(side_effect=AssertionError))
        self.assertEqual(json.loads((self.out / "delivery.json").read_bytes())["files"], {})

    def test_receiver_chains_after_survey(self):
        survey, first, done, marker = [
            self.root / (name + ".json") for name in ["full", "first", "done", "marker"]
        ]
        d.write(marker, {"base": "a"})
        calls = []

        def capture(tickets, assets, receipt, base):
            calls.append((assets, base))
            d.write(receipt, {"manifest": base + "a"})

        with patch.multiple(d, SURVEY=survey, FIRST=first, DONE=done, MARKER=marker, transfer=capture):
            s = {
                "phase": "screening",
                "remaining": 1,
                "first_ready": True,
                "recovery": {"phase": "waiting"},
            }
            self.assertFalse(d.receive(s))
            s.update(phase="complete", remaining=0)
            self.assertFalse(d.receive(s))
            self.assertFalse(d.receive(s))
            s["recovery"]["phase"] = "complete"
            self.assertTrue(d.receive(s))
            self.assertTrue(d.receive(s))
        self.assertEqual(
            calls,
            [
                (d.PIPELINE + "first-pass/", "a"),
                ("public/world/", "aa"),
                (d.PIPELINE + "recovered/", "aaa"),
            ],
        )
