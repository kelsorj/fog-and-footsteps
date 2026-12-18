"""Run a frozen SF photo queue on a trusted Linux host. There is only one SQLite writer."""

import argparse
import hashlib
import json
import multiprocessing as mp
import os
import re
import shutil
import time
from concurrent.futures import FIRST_COMPLETED, ProcessPoolExecutor, wait
from pathlib import Path

import photo_worker as w
from photo_archive import Archive, collect

SCRATCH = w.ROOT / "workers"
FINAL = w.ROOT / "delivery.json"
FIRST = w.ROOT / "first-pass"
BATCH_SIZE = 16


def setup(stop, gpu, retain):
    # This initializer runs in a new process, never in the coordinator.
    global halt
    halt = stop
    folder = SCRATCH / str(os.getpid())
    folder.mkdir(mode=0o700)
    w.ROOT, w.BATCH, w.IMAGES = folder, folder / "batch", folder / "images"
    w.INTERVAL = 0.1
    w.DOWNLOADS = 5
    os.environ["SF_RETAIN"] = "1" if retain else "0"
    w.screen = w.ScreeningServer(gpu)


def run_batch(rows, best):
    batch = w.Downloads()
    batch.stop = halt
    captures = []

    def store(candidates, folder):
        captures.extend(collect(candidates, folder))

    packet, pause = w.evaluate(None, rows, best, batch=batch, retain=store)
    return packet, (pause.status, pause.retry_after) if pause else None, captures


def unassigned(db, busy, priority=False):
    # In-flight rows stay pending on disk until their result commits. A killed
    # service therefore needs neither a lease timeout nor a recovery sweep.
    now = int(time.time())
    if priority:
        pool = db.execute(
            """SELECT c.id,c.x,c.z,c.views,c.tries
            FROM first_pass AS p CROSS JOIN camera AS c ON c.id=p.id
            WHERE p.done=0 AND (c.state='pending' OR (c.state='retry' AND c.due<=?))
            ORDER BY p.slot LIMIT ?""",
            (now, BATCH_SIZE + len(busy)),
        )
        available = [row for row in pool if row[0] not in busy][:BATCH_SIZE]
        if available:
            return available
    pool = w.pending(db, now, BATCH_SIZE + len(busy))
    return [row for row in pool if row[0] not in busy][:BATCH_SIZE]


def checksum(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def seal(first=False):
    # The receiver already has the original catalog and every unchanged texture.
    # No raw images, database, tokens, logs or staging files belong in the delivery.
    original = FIRST / "photos.json" if not first and FIRST.exists() else Path("base.json")
    if first:
        stage = FIRST.with_name("first-staging")
        if stage.exists():
            shutil.rmtree(stage)
        (stage / "photos").mkdir(parents=True)
        (stage / "photos.json").hardlink_to(w.MANIFEST)
    base = json.loads(original.read_text())["catalog"]
    current = json.loads(w.MANIFEST.read_text())["catalog"]
    files = {}
    for tile, faces in current.items():
        for key, face in faces.items():
            if not re.fullmatch(r"\d{7}-\d+", key):
                raise ValueError("Unexpected wall key")
            if face != base.get(tile, {}).get(key):
                src = w.WORLD / "photos" / (key + ".webp")
                files[key] = checksum(src)
                if first:
                    # publish() always replaces files, so these inodes stay
                    # stable even if a better photo wins during the transfer.
                    (stage / "photos" / src.name).hardlink_to(src)
    ticket = {"base": checksum(original), "manifest": checksum(w.MANIFEST), "files": files}
    if first:
        w.atomic(stage / "delivery.json", ticket)
        stage.rename(FIRST)
    else:
        w.atomic(FINAL, ticket)


def backoff(pause, failures):
    status, minimum = pause
    floor = 3600 if status in (401, 403) else 900 if status in (400, 429) else 0
    return max(minimum, floor, min(3600, 60 * 2 ** min(6, failures)))


def survey(db, workers, gpu, retain=False):
    if not Path("base.json").exists() or not (w.ROOT / "queue.sqlite3").exists():
        raise RuntimeError("Remote snapshot required")
    w.prepare(db)
    w.publish(db)
    # All actor caches can be discarded on restart. The durable source of
    # truth is the queue and committed changes inside its transactions.
    if SCRATCH.exists():
        shutil.rmtree(SCRATCH)
    SCRATCH.mkdir()
    manifest = json.loads(w.MANIFEST.read_text())
    best = {k: v["score"] for faces in manifest["catalog"].values() for k, v in faces.items()}
    del manifest
    stats = dict(db.execute("SELECT * FROM stats"))
    archive = Archive(w.ROOT / "recovery") if retain else None
    started = time.time()
    initial = stats["processed"]
    priority = db.execute("SELECT 1 FROM sqlite_master WHERE name='first_pass'").fetchone()
    total = db.execute("SELECT count(*) FROM first_pass").fetchone()[0] if priority else 0
    ready = FIRST.is_dir()

    def status(phase, pause=0):
        left = (
            db.execute("SELECT count(*) FROM first_pass WHERE done=0").fetchone()[0]
            if total and not ready
            else 0
        )
        fields = {
            "archive": archive.stats() if archive else None,
            "workers": workers,
            "gpu": gpu,
            "started": int(started),
            "initial_processed": initial,
            "first_total": total,
            "first_done": total - left,
            "first_ready": ready,
        }
        if pause:
            w.wait(db, phase, pause, **fields)
        else:
            w.status(db, phase, **fields)

    if FINAL.exists():
        status("complete")
        return
    if stats.get("resume_at", 0) > time.time():
        status("cooldown", max(1, int(stats["resume_at"] - time.time() + 1)))
        started = time.time()
    w.token()
    ctx = mp.get_context("spawn")
    halt = ctx.Event()
    futures = {}
    busy = set()
    failures = 0
    last_publish = last_status = 0
    pause = None
    status("starting")
    with ProcessPoolExecutor(
        workers, mp_context=ctx, initializer=setup, initargs=(halt, gpu, retain)
    ) as pool:
        while True:
            low = shutil.disk_usage(w.ROOT).free < w.RESERVE
            if (
                total
                and not ready
                and not low
                and not db.execute("SELECT 1 FROM first_pass WHERE done=0 LIMIT 1").fetchone()
            ):
                w.publish(db)
                seal(first=True)
                ready = True
                status("screening")
            while not low and not halt.is_set() and not pause and len(futures) < workers:
                rows = unassigned(db, busy, total and not ready)
                if not rows:
                    break
                scores = {
                    key: best[key]
                    for row in rows
                    for ref in row[3].split(",")
                    if (key := ref.split(":")[1]) in best
                }
                ids = {row[0] for row in rows}
                futures[pool.submit(run_batch, rows, scores)] = ids
                busy.update(ids)
            if not futures:
                w.publish(db)
                if pause or halt.is_set():
                    pause = pause or (0, 0)
                    delay = backoff(pause, failures)
                    failures += 1
                    status("HTTP " + str(pause[0]) if pause[0] else "offline", delay)
                    pause = None
                    halt.clear()
                    continue
                if low:
                    status("low disk", 600)
                    continue
                due = db.execute("SELECT min(due) FROM camera WHERE state='retry'").fetchone()[0]
                if due is not None:
                    status("retrying", max(1, due - int(time.time())))
                    continue
                counts = dict(db.execute("SELECT * FROM stats"))
                if counts["processed"] != counts["eligible"] or w.pending(db, int(time.time())):
                    raise RuntimeError("Incomplete remote survey")
                status("verifying")
                seal()
                status("complete")
                return
            done, _ = wait(futures, return_when=FIRST_COMPLETED)
            for future in done:
                packet, reason, captures = future.result()
                busy.difference_update(futures.pop(future))
                if archive:
                    # Save before advancing the queue. Replay is idempotent.
                    archive.save(captures, {row[0] for row in packet[3]}, best)
                    del captures
                w.commit(db, best, packet)
                if reason:
                    if not pause or backoff(reason, failures) > backoff(pause, failures):
                        pause = reason
                    halt.set()
                elif not halt.is_set():
                    failures = 0
            now = time.monotonic()
            if now - last_publish > 180:
                w.publish(db)
                last_publish = now
            if now - last_status > 3:
                status("screening")
                last_status = now


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--workers", type=int, choices=range(1, 17), default=8)
    parser.add_argument("--gpu", action="store_true")
    parser.add_argument("--retain", action="store_true")
    args = parser.parse_args()
    if not Path("base.json").is_file():
        raise SystemExit("Run from a private remote survey directory.")
    with w.lock(), w.database() as db:
        try:
            survey(db, args.workers, args.gpu, args.retain)
        except Exception as exc:
            w.status(db, "restarting", error=type(exc).__name__)
            raise
