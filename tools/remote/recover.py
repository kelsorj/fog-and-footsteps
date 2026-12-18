"""Resumable, offline pass over sealed survey inputs. Never edit a previous delivery."""

import datetime as dt
import faulthandler
import fcntl
import hashlib
import json
import re
import shutil
import sqlite3
import time
from collections import Counter
from functools import lru_cache
from pathlib import Path


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def write(path, data):
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, separators=(",", ":"), allow_nan=False))
    tmp.replace(path)


@lru_cache(maxsize=64)
def buildings(world, tile):
    if not re.fullmatch(r"-?\d+_-?\d+", tile):
        raise ValueError("Invalid tile")
    return {b["id"]: b["p"] for b in json.loads((world / (tile + ".json")).read_bytes())["b"]}


def valid_wall(world, key, job):
    building, edge = key.split("-")
    ring = buildings(world, job["tile"]).get(building)
    i = int(edge)
    return (
        job["key"] == key
        and ring
        and i < len(ring)
        and job["a"] == ring[i]
        and job["b"] == ring[(i + 1) % len(ring)]
    )


def watchdog(restore, timeout=180):
    """Exit a stalled native call so systemd can resume at the last committed wall."""
    def guarded(records):
        # The native timer works even if an image or GPU operation holds the
        # GIL. Keep it disarmed during SQLite writes and delivery checks.
        faulthandler.dump_traceback_later(timeout, exit=True)
        try:
            return restore(records)
        finally:
            faulthandler.cancel_dump_traceback_later()

    return guarded


def recover(source, world, out, ticket, review, restore):
    original = world / "photos.json"
    base = digest(original)
    if base != ticket["manifest"]:
        raise ValueError("Survey snapshot changed")
    manifest = json.loads(original.read_bytes())
    catalog = manifest["catalog"]
    known = {k for faces in catalog.values() for k in faces}
    known.update(k for faces in review["catalog"].values() for k in faces)
    existing = {k.split("-")[0] for k in known}
    archive = sqlite3.connect("file:" + str(source) + "?mode=ro&immutable=1", uri=True)
    db = sqlite3.connect(out / "progress.sqlite3")
    db.executescript("""
        CREATE TABLE IF NOT EXISTS run(base TEXT PRIMARY KEY);
        CREATE TABLE IF NOT EXISTS result(wall TEXT PRIMARY KEY,reason TEXT,tile TEXT,face TEXT,sha TEXT);
    """)
    if db.execute("SELECT base FROM run").fetchall() not in ([], [(base,)]):
        raise ValueError("Wrong recovery checkpoint")
    with db:
        db.execute("INSERT OR IGNORE INTO run VALUES(?)", (base,))
    textures = out / "photos"
    textures.mkdir(exist_ok=True)
    done = set()
    counts = Counter()
    gained = set()
    for wall, reason, sha in db.execute("SELECT wall,reason,sha FROM result"):
        if sha:
            path = textures / (wall + ".webp")
            if not path.is_file() or digest(path) != sha:
                continue
            gained.add(wall.split("-")[0])
        counts[reason] += 1
        done.add(wall)
    # Give each unseen building one attempt before revisiting its other sides.
    priorities = {}
    jobs = []
    for wall, rank in archive.execute("SELECT wall,max(rank) FROM view GROUP BY wall"):
        if wall in known:
            continue
        if not re.fullmatch(r"\d{7}-\d+", wall):
            raise ValueError("Invalid wall")
        building = wall.split("-")[0]
        priorities[building] = max(rank, priorities.get(building, -1e6))
        jobs.append((building, wall, rank))
    jobs.sort(key=lambda row: (row[0] in existing, row[2] != priorities[row[0]], -row[2], row[1]))

    def progress(phase):
        write(
            out / "status.json",
            {
                "phase": phase,
                "updated": dt.datetime.now(dt.UTC).isoformat(timespec="seconds"),
                "total": len(jobs),
                "checked": sum(counts.values()),
                "added": counts["accepted"],
                "new_footprints": len(gained - existing),
                "outcomes": dict(counts),
            },
        )

    progress("recovering")
    stamp = time.monotonic()
    for i, (building, wall, _) in enumerate(jobs):
        if wall in done:
            continue
        if i % 50 == 0 and shutil.disk_usage(out).free < 12 * 1024**3:
            progress("low disk")
            raise OSError("Low recovery disk space")
        records = []
        for job, pose, jpeg in archive.execute(
            """SELECT v.job,i.pose,i.jpeg FROM view v
           JOIN image i ON i.id=v.id WHERE v.wall=? ORDER BY v.rank DESC,v.id""",
            (wall,),
        ):
            job = json.loads(job)
            pose = json.loads(pose)
            if not valid_wall(world, wall, job):
                raise ValueError("Unmatched wall")
            if pose["id"] in review["excluded"].get(wall, []):
                continue
            records.append((pose, job, jpeg))
        reason, result = restore(records) if records else ("excluded", None)
        tile = face = sha = None
        if result:
            item, data = result
            tile = records[0][1]["tile"]
            if reason != "accepted" or item["score"] < 84 or wall in known:
                raise ValueError("Invalid promotion")
            path = textures / (wall + ".webp")
            tmp = path.with_suffix(".tmp")
            tmp.write_bytes(data)
            tmp.replace(path)
            sha = hashlib.sha256(data).hexdigest()
            face = json.dumps(item, allow_nan=False)
            gained.add(building)
        with db:
            db.execute(
                "INSERT OR REPLACE INTO result VALUES(?,?,?,?,?)", (wall, reason, tile, face, sha)
            )
        counts[reason] += 1
        if time.monotonic() - stamp > 10:
            progress("recovering")
            stamp = time.monotonic()
    if sum(counts.values()) != len(jobs):
        raise ValueError("Incomplete recovery")
    files = {}
    for wall, tile, face, sha in db.execute(
        "SELECT wall,tile,face,sha FROM result WHERE sha IS NOT NULL"
    ):
        if wall in known or digest(textures / (wall + ".webp")) != sha:
            raise ValueError("Invalid recovery file")
        catalog.setdefault(tile, {})[wall] = json.loads(face)
        files[wall] = sha
    manifest["revision"] = str(time.time_ns())
    manifest["summary"].update(
        accepted=sum(map(len, catalog.values())), tiles=len(catalog), recovered=len(files)
    )
    manifest["changes"] += (
        " Recovered walls use semantic masks, geometric realignment and credited image composites."
    )
    write(out / "photos.json", manifest)
    write(out / "delivery.json", {"base": base, "manifest": digest(out / "photos.json"), "files": files})
    progress("complete")
    db.close()
    archive.close()


if __name__ == "__main__":
    from reconstruct import Segmenter, cv, restore

    cv.setNumThreads(2)
    out = Path("/output")
    with (out / "lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        model = Segmenter()
        recover(
            Path("/input/views.sqlite3"),
            Path("/world"),
            out,
            json.loads(Path("/ticket.json").read_bytes()),
            json.loads(Path("/review.json").read_bytes()),
            watchdog(lambda records: restore(records, model)),
        )
