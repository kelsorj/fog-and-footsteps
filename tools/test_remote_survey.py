"""Check coverage, parallel commits and both deliveries without a real SSH host."""

import json
import shutil
import sqlite3
import tempfile
import unittest
from contextlib import chdir
from pathlib import Path
from unittest.mock import patch

import photo_worker
import remote_delivery as receiver
import remote_priority
import remote_survey


class Survey(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        self.db.executescript("""
            CREATE TABLE stats(key TEXT PRIMARY KEY,value INTEGER NOT NULL);
            INSERT INTO stats VALUES('initial',0);
            CREATE TABLE camera(id INTEGER PRIMARY KEY, x REAL,z REAL, pano INTEGER,
              views TEXT, rank INTEGER, state TEXT, tries INTEGER DEFAULT 0, due INTEGER DEFAULT 0, detail TEXT);
            INSERT INTO camera(id,rank,state) values(1,1,'pending'),(2,2,'pending'),(3,3,'retry');
        """)
        photo_worker.prepare(self.db)

    def test_disjoint_work_can_resume(self):
        self.assertEqual([r[0] for r in remote_survey.unassigned(self.db, {1, 3})], [2])
        self.assertEqual([r[0] for r in remote_survey.unassigned(self.db, set())], [3, 1, 2])
        self.assertEqual(remote_survey.unassigned(self.db, {1, 2, 3}), [])

    def test_distinct_buildings_then_extra_walls_then_alternates(self):
        self.db.executescript("""
            DELETE FROM camera;
            INSERT INTO camera(id,rank,pano,views,state) VALUES
              (1,1,0,'0_0:0000001-1,0_0:0000002-1,0_0:0000003-1','pending'),
              (2,2,1,'0_0:0000002-1,0_0:0000003-1','pending'),
              (3,3,1,'0_0:0000002-1,0_0:0000002-2,0_0:0000002-3','pending'),
              (4,4,1,'1_0:0000004-1','pending'),
              (5,5,1,'1_0:0000005-1','checked');
        """)
        prior = {"0_0": {"0000001-1": {}}}
        for limit in range(1, 5):
            ids, result = remote_priority.plan(self.db, prior, limit)
            self.assertEqual(ids, [2, 4, 3, 1][:limit])
            self.assertEqual(result["potential_new"], 2 if limit == 1 else 3)

    def test_priority_survives_retries_and_resumes_ordinary_work(self):
        db = self.db
        remote_priority.enqueue(db, [2])
        self.assertEqual([r[0] for r in remote_survey.unassigned(db, set(), True)], [2])
        self.assertEqual([r[0] for r in remote_survey.unassigned(db, {2}, True)], [3, 1])
        with db:
            photo_worker.record(db, 2, 0, "retry")
        self.assertEqual(db.execute("SELECT done FROM first_pass").fetchone()[0], 0)
        self.assertEqual([r[0] for r in remote_survey.unassigned(db, set(), True)], [3, 1])
        with db:
            db.execute("UPDATE camera SET due=0 WHERE id=2")
        self.assertEqual([r[0] for r in remote_survey.unassigned(db, set(), True)], [2])
        with db:
            photo_worker.record(db, 2, 1, "rejected")
        self.assertEqual(db.execute("SELECT done FROM first_pass").fetchone()[0], 1)
        self.assertEqual([r[0] for r in remote_survey.unassigned(db, set(), True)], [3, 1])

    def test_older_weaker_result_cannot_replace_a_better_view(self):
        best = {}
        for i, score in enumerate([95, 90, 95], 1):
            data = [("0000001-3", "-1_4", {"score": score, "photo": str(i)}, bytes([i]))]
            photo_worker.commit(self.db, best, ({}, [(i, 0, "checked", "checked", 1, 1)], {}, data))
        result = self.db.execute("SELECT face,webp FROM changes").fetchone()
        self.assertEqual(json.loads(result[0])["photo"], "1")
        self.assertEqual(result[1], b"\x01")
        self.assertEqual(best["0000001-3"], 95)
        self.assertFalse(remote_survey.unassigned(self.db, set()))

    def test_throttle_respects_retry_after(self):
        self.assertEqual(remote_survey.backoff((429, 7200), 2), 7200)
        self.assertGreaterEqual(remote_survey.backoff((401, 1), 1), 3600)


class Receipt(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.world = self.root / "world"
        self.incoming = self.root / "staging"
        for p in (self.world, self.incoming):
            (p / "photos").mkdir(parents=True)
        self.marker = self.root / "receipt.json"
        config = patch.multiple(
            receiver,
            ROOT=self.root,
            WORLD=self.world,
            DONE=self.marker,
            FIRST=self.root / "first.json",
            MARKER=self.root / "remote.json",
            INCOMING=self.root / "download",
        )
        config.start()
        self.addCleanup(config.stop)
        self.local = self.world / "photos.json"
        self.catalog = self.incoming / "photos.json"
        receiver.write(self.local, {"catalog": {}})
        self.wall = "1234567-2"
        self.face = {
            "photo": "98765",
            "score": 90,
            "by": "user",
            "profile": "https://www.mapillary.com/app/user/user",
            "source": "https://www.mapillary.com/app/?pKey=98765",
            "license": "CC-BY-SA-4.0",
            "w": 450,
            "h": 500,
        }
        self.manifest = {
            "revision": "new",
            "catalog": {"-10_5": {self.wall: self.face}},
            "summary": {"accepted": 1},
        }
        receiver.write(self.catalog, self.manifest)
        self.path = self.incoming / "photos" / (self.wall + ".webp")
        self.path.write_bytes(b"RIFF1234WEBPexample")
        self.ticket = {
            "manifest": receiver.digest(self.catalog),
            "base": receiver.digest(self.local),
            "files": {self.wall: receiver.digest(self.path)},
        }

    def test_audit_required_before_install(self):
        (self.root / "audit").mkdir()
        (self.root / "audit/enabled.json").write_text("{}")
        with patch("photo_audit.prepare",side_effect=ValueError("Waiting for completed visual checks")):
            with self.assertRaisesRegex(ValueError,"Waiting"):
                receiver.install(self.ticket,self.incoming,audit_stage="survey")
        self.assertEqual(receiver.digest(self.local), self.ticket["base"])
        self.assertFalse((self.world / "photos" / self.path.name).exists())
        with patch("photo_audit.prepare",return_value="a"*64):
            receiver.install(self.ticket,self.incoming,audit_stage="survey")
        status=json.loads((self.world/"revision.json").read_bytes())
        self.assertEqual(status["audit"],"a"*64)

    def test_no_download_until_sealed(self):
        with patch.object(receiver, "copy", side_effect=AssertionError):
            for s in (
                {"phase": "screening"},
                {"phase": "complete", "remaining": 1},
                {"phase": "complete", "remaining": 0, "staged": 1},
            ):
                self.assertFalse(receiver.receive(s))

    def test_mac_offline_until_final_installs_both_frozen_revisions(self):
        server = self.root / "server"
        server.mkdir()
        first = server / receiver.PIPELINE / "first-pass"
        first.parent.mkdir(parents=True)
        final = first.parent / "delivery.json"
        remote = server / "public/world"
        shutil.copytree(self.incoming, remote)
        receiver.write(receiver.MARKER, {"base": receiver.digest(self.local)})
        shutil.copyfile(self.local, server / "base.json")
        catalog = remote / "photos.json"
        with (
            chdir(server),
            patch.multiple(remote_survey, FIRST=first, FINAL=final),
            patch.multiple(photo_worker, WORLD=remote, MANIFEST=catalog),
        ):
            remote_survey.seal(first=True)
            self.face["score"] = 95
            self.manifest["revision"] = "final"
            receiver.write(catalog, self.manifest)
            asset = remote / "photos" / self.path.name
            replacement = asset.with_suffix(".tmp")
            replacement.write_bytes(b"RIFF1234WEBPimproved")
            replacement.replace(asset)
            remote_survey.seal()
        self.assertEqual((first / "photos.json").read_bytes(), self.catalog.read_bytes())
        self.assertEqual((first / "photos" / self.path.name).read_bytes(), self.path.read_bytes())
        self.assertEqual(json.loads(final.read_bytes())["base"], self.ticket["manifest"])

        def copy(relative, destination, extra=()):
            src = server / relative
            if src.is_dir():
                shutil.copytree(src, destination, dirs_exist_ok=True)
            else:
                shutil.copy(src, destination)

        with patch.object(receiver, "copy", side_effect=copy):
            self.assertTrue(receiver.receive({"phase": "complete", "first_ready": True, "remaining": 0}))
        self.assertEqual(json.loads(receiver.FIRST.read_bytes())["revision"], "new")
        self.assertEqual(json.loads(receiver.DONE.read_bytes())["revision"], "final")
        self.assertEqual((self.world / "photos" / asset.name).read_bytes(), asset.read_bytes())
        self.assertFalse(receiver.INCOMING.exists())

    def test_publish_and_resume_after_catalog_swap(self):
        receiver.install(self.ticket, self.incoming)
        self.assertEqual(self.local.read_bytes(), self.catalog.read_bytes())
        self.assertEqual((self.world / "photos" / self.path.name).read_bytes(), self.path.read_bytes())
        self.marker.unlink()
        receiver.install(self.ticket, self.incoming)
        self.assertEqual(json.loads(self.marker.read_text())["revision"], "new")

    def test_wrong_survey_does_not_replace_local_changes(self):
        self.local.write_text("{}")
        with self.assertRaises(ValueError):
            receiver.install(self.ticket, self.incoming)
        self.assertFalse(self.marker.exists())

    def test_corruption_and_missing_credit_leave_live_catalog_intact(self):
        self.path.write_bytes(b"bad")
        with self.assertRaises(ValueError):
            receiver.install(self.ticket, self.incoming)
        self.assertEqual(receiver.digest(self.local), self.ticket["base"])
        self.face["by"] = ""
        with self.assertRaises(ValueError):
            receiver.checked_assets({"catalog": {}}, self.manifest, self.ticket["files"])
        self.assertFalse(self.marker.exists())

    def test_rejects_unexpected_files_and_traversal(self):
        for key in ("../secrets", "foo.jpg", "1234567-1"):
            with self.assertRaises(ValueError):
                receiver.checked_assets({"catalog": {}}, self.manifest, {key: "hash"})
