"""Resume one finite survey. Only the queue and winning wall textures survive each batch."""

import fcntl
import json
import math
import os
import select
import shutil
import subprocess
import threading
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import UTC, datetime
from functools import lru_cache

import requests
import shapely as sh
from facades import mapillary_source, write
from imagery import CACHE, MapillaryPause, TemporaryFailure, mapillary_photo, token
from photo_inventory import ROOT, WORLD, ProviderError, build, bump, database

BATCH = ROOT / "batch"
IMAGES = ROOT / "images"
MANIFEST = WORLD / "photos.json"
STATUS = ROOT / "status.json"
INTERVAL = 0.25
DOWNLOADS = 4
BATCH_SIZE = 16
RESERVE = 8 * 1024**3
RETRIES = (120, 900, 3600, 21600)


def timestamp():
    return datetime.now(UTC).isoformat(timespec="seconds")


def atomic(path, data):
    tmp = path.with_suffix(".tmp")
    write(tmp, data)
    tmp.replace(path)


def lock():
    handle = (ROOT / "run.lock").open("a")
    try:
        fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        handle.close()
        raise SystemExit("A photo importer is already running.")
    return handle


def prepare(db):
    # Each accepted WebP and its credit are committed in the same transaction
    # as the camera result. A crash during export simply replays these changes.
    db.executescript("""
    CREATE TABLE IF NOT EXISTS changes (wall TEXT PRIMARY KEY,tile TEXT,face TEXT,webp BLOB);
    CREATE TABLE IF NOT EXISTS reasons (name TEXT PRIMARY KEY,n INTEGER);
    """)
    if not db.execute("SELECT 1 FROM stats WHERE key='initial'").fetchone():
        previous = json.loads(MANIFEST.read_text())["summary"]
        with db:
            bump(db, "initial", previous["total"])
            db.executemany("INSERT INTO reasons VALUES(?,?)", previous["reasons"].items())


def pending(db, now, limit=BATCH_SIZE):
    data = "SELECT id,x,z,views,tries FROM camera"
    rows = db.execute(
        data + " WHERE state='retry' AND due<=? ORDER BY due LIMIT ?", (now, limit)
    ).fetchall()
    if len(rows) < limit:
        rows += db.execute(
            data + " WHERE state='pending' ORDER BY rank,id LIMIT ?", (limit - len(rows),)
        ).fetchall()
    return rows


def record(db, key, tries, state, detail="", tested=0, passed=0):
    due = 0
    if state == "retry":
        if tries >= len(RETRIES):
            state = "failed"
        else:
            due = int(time.time()) + RETRIES[tries]
    db.execute(
        "UPDATE camera SET state=?,tries=tries+1,due=?,detail=? WHERE id=?", (state, due, detail, key)
    )
    if state != "retry":
        bump(db, state, 1)
        bump(db, "processed", 1)
        if tested:
            bump(db, "tested", tested)
        if passed:
            bump(db, "passing_views", passed)


def status(db, phase, **extra):
    stats = dict(db.execute("SELECT key,value FROM stats"))
    stats["remaining"] = stats.get("eligible", 0) - stats.get("processed", 0)
    stats["retrying"] = db.execute("SELECT COUNT(*) FROM camera WHERE state='retry'").fetchone()[0]
    stats["staged"] = db.execute("SELECT COUNT(*) FROM changes").fetchone()[0]
    atomic(STATUS, dict(phase=phase, updated=timestamp(), **stats, **extra))


def publish(db):
    if not db.execute("SELECT 1 FROM changes LIMIT 1").fetchone():
        return
    manifest = json.loads(MANIFEST.read_text())
    catalog = manifest["catalog"]
    out = WORLD / "photos"
    out.mkdir(exist_ok=True)
    for wall, tile, face, webp in db.execute("SELECT * FROM changes"):
        dest = out / (wall + ".webp")
        tmp = dest.with_suffix(".tmp")
        tmp.write_bytes(webp)
        tmp.replace(dest)
        catalog.setdefault(tile, {})[wall] = json.loads(face)
    stats = dict(db.execute("SELECT * FROM stats"))
    count = sum(map(len, catalog.values()))
    summary = {
        "total": stats["initial"] + stats.get("tested", 0),
        "accepted": count,
        "tiles": len(catalog),
        "reasons": dict(db.execute("SELECT * FROM reasons")),
    }
    revision = time.time_ns()
    manifest.update(summary=summary, pipeline=True, revision=str(revision))
    atomic(MANIFEST, manifest)
    atomic(WORLD / "revision.json", {"revision": str(revision), "accepted": count})
    with db:
        db.execute("DELETE FROM changes")
        db.execute("INSERT OR REPLACE INTO stats VALUES('published',?)", (count,))
        db.execute("INSERT OR REPLACE INTO stats VALUES('published_tiles',?)", (len(catalog),))


@lru_cache(maxsize=64)
def lots(tile):
    return {b["id"]: b for b in json.loads((WORLD / (tile + ".json")).read_text())["b"]}


@lru_cache(maxsize=96)
def blockers(tile):
    return sh.STRtree([sh.Polygon(b["p"]) for b in lots(tile).values()])


def short_fronts(ring, edge, pose):
    """Recover narrow panels omitted by the inventory's four metre cutoff."""
    n = len(ring)
    start, end = ring[edge], ring[(edge + 1) % n]
    length = math.dist(start, end)
    if not length:
        return
    x, z = pose["x"], pose["z"]
    for offset in (-2, -1, 1, 2):
        j = (edge + offset) % n
        a, b = ring[j], ring[(j + 1) % n]
        width = math.dist(a, b)
        if not 2 <= width < 4 or math.dist(*((end, a) if offset > 0 else (b, start))) > 1.6:
            continue
        dx, dz = (b[0] - a[0]) / width, (b[1] - a[1]) / width
        if (end[0] - start[0]) * dx + (end[1] - start[1]) * dz < 0.98 * length:
            continue
        depth = (z - a[1]) * dx - (x - a[0]) * dz
        if not 5 <= depth <= 38 or abs((x - a[0]) * dx + (z - a[1]) * dz - width / 2) > depth * 0.88:
            continue
        rays = [
            sh.LineString([(x, z), (a[0] + t * width * dx - 0.1 * dz, a[1] + t * width * dz + 0.1 * dx)])
            for t in (0.09, 0.5, 0.91)
        ]
        if all(
            not blockers(tile).query(rays, predicate="intersects").size for tile in nearby_tiles(a, x, z)
        ):
            yield j


@lru_cache(maxsize=1)
def world_grid():
    index = json.loads((WORLD / "index.json").read_bytes())
    return index["size"], set(index["tiles"])


def nearby_tiles(a, x, z):
    size, tiles = world_grid()
    for i in range(math.floor((min(x, a[0]) - 40) / size), math.floor((max(x, a[0]) + 40) / size) + 1):
        for j in range(
            math.floor((min(z, a[1]) - 40) / size), math.floor((max(z, a[1]) + 40) / size) + 1
        ):
            tile = f"{i}_{j}"
            if tile in tiles:
                yield tile


def jobs_for(views, best, pose=None):
    jobs = []
    refs = dict.fromkeys(views.split(","))
    if pose:
        for ref in list(refs):
            tile, key = ref.split(":")
            building, index = key.split("-")
            item = lots(tile).get(building)
            if item and int(index) < len(item["p"]):
                for edge in short_fronts(item["p"], int(index), pose):
                    refs[f"{tile}:{building}-{edge}"] = None
    for ref in refs:
        tile, key = ref.split(":")
        building, index = key.split("-")
        item = lots(tile).get(building)
        if not item or int(index) >= len(item["p"]):
            continue
        ring = item["p"]
        jobs.append(
            {
                "tile": tile,
                "key": key,
                "a": ring[int(index)],
                "b": ring[(int(index) + 1) % len(ring)],
                "top": item["top"],
                "base": item["base"],
                "best": best.get(key, 0),
            }
        )
    return jobs


def lens_for(meta):
    """Validate intrinsics independently of the reconstructed orientation."""
    try:
        params = [float(k) for k in meta["camera_parameters"]]
        aspect = meta["width"] / meta["height"]
    except (KeyError, TypeError, ZeroDivisionError) as exc:
        raise ValueError("calibration") from exc
    if (
        meta.get("camera_type") not in ("perspective", "fisheye")
        or len(params) != 3
        or not all(map(math.isfinite, params))
        or not 0.05 < params[0] < 8
        or not 0.2 < aspect < 5
        or meta.get("exif_orientation", 1) != 1
    ):
        raise ValueError("calibration")
    return {"type": meta["camera_type"], "parameters": params, "aspect": aspect}


def pose_for(key, x, z, meta, credit):
    pose = mapillary_source(str(key), meta, credit)
    if math.hypot(pose["x"] - x, pose["z"] - z) > 1.2:
        raise ValueError("shift")
    kind = meta.get("camera_type", "spherical")
    if kind in ("perspective", "fisheye"):
        if "frame" not in pose:
            raise ValueError("calibration")
        pose["lens"] = lens_for(meta)
    return pose


class Halted(Exception):
    """Leave unstarted work pending when another download pauses the batch."""


class Downloads:
    """Bounded I/O workers share one metadata budget. Only the main thread uses SQLite."""

    def __init__(self, folder=None):
        self.folder = folder or IMAGES
        self.tasks = {}
        self.lock = threading.Lock()
        self.stop = threading.Event()
        self.error_lock = threading.Lock()
        self.errors = 0
        self.pause = None
        self.sessions = threading.local()
        self.metadata = {}
        self.next_request = 0
        self.requests = 0

    def previews(self, pool, rows):
        self.tasks = {pool.submit(self._preview, row[0]): row for row in rows}

    def _preview(self, key):
        # Detect outages in completion order, including while the main thread
        # is busy baking a different batch.
        try:
            result = fetch(key, True, self)
        except MapillaryPause as exc:
            with self.error_lock:
                self.pause = exc
                self.stop.set()
            raise
        except TemporaryFailure:
            with self.error_lock:
                self.errors += 1
                if self.errors >= 3:
                    self.pause = self.pause or ProviderError()
                    self.stop.set()
            raise
        with self.error_lock:
            self.errors = 0
        return result

    def gate(self, graph):
        if self.stop.is_set():
            raise Halted()
        if graph:
            with self.lock:
                if self.stop.wait(max(0, self.next_request - time.monotonic())):
                    raise Halted()
                self.next_request = time.monotonic() + INTERVAL
                self.requests += 1

    def client(self):
        if not hasattr(self.sessions, "http"):
            self.sessions.http = requests.Session()
        return self.sessions.http


def fetch(key, preview, batch):
    variant = "-preview" if preview else ""
    name = f"mly-{key}{variant}.jpg"
    path = CACHE / name
    if path.exists() and path.with_suffix(".json").exists():
        return mapillary_photo(key, preview=preview, allow_flat=True)
    if batch.stop.is_set():
        raise Halted()
    try:
        return mapillary_photo(
            key,
            preview=preview,
            directory=batch.folder,
            allow_flat=True,
            client=batch.client(),
            metadata=batch.metadata.setdefault(str(key), {}),
            before_request=batch.gate,
        )
    except MapillaryPause:
        batch.stop.set()
        raise


class ScreeningServer:
    """Keep a private Node and optional CUDA context warm in a remote process."""

    def __init__(self, gpu):
        cmd = ["node", "--experimental-strip-types", "tools/screen.mjs", "--batch", "--serve"]
        if gpu:
            cmd.append("--gpu")
        self.process = subprocess.Popen(
            cmd,
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            text=True,
            env={**os.environ, "SF_SURVEY_DIR": str(ROOT)},
        )

    def __call__(self, probe):
        p = self.process
        print("probe" if probe else "bake", file=p.stdin, flush=True)
        if not select.select([p.stdout], [], [], 240)[0] or p.stdout.readline().strip() != "ready":
            p.kill()
            p.wait()
            raise RuntimeError("Screening process failed")
        return json.loads((ROOT / "result.json").read_text())


def screen(probe):
    cmd = ["node", "--experimental-strip-types", "tools/screen.mjs", "--batch"]
    if probe:
        cmd.append("--probe")
    subprocess.run(cmd, check=True, timeout=240)
    return json.loads((ROOT / "result.json").read_text())


def clear(*folders):
    for folder in folders or (BATCH, IMAGES):
        folder.mkdir(exist_ok=True)
        for path in folder.iterdir():
            if path.is_file():
                path.unlink()


def evaluate(db, rows, best, *, batch=None, ahead=None, retain=None):
    started = time.monotonic()
    batch = batch or Downloads()
    clear(BATCH)
    ready = {}
    outcomes = []
    pause = None
    with ThreadPoolExecutor(max_workers=DOWNLOADS) as pool:
        if not batch.tasks:
            clear(batch.folder)
            batch.previews(pool, rows)
        for task in as_completed(batch.tasks):
            key, x, z, views, tries = batch.tasks[task]
            try:
                path, meta, credit = task.result()
                pose = pose_for(key, x, z, meta, credit)
                jobs = jobs_for(views, best, pose)
                write(BATCH / f"{key}.json", {"pose": pose, "path": str(path), "jobs": jobs})
                ready[str(key)] = tries
            except Halted:
                continue
            except MapillaryPause as exc:
                batch.stop.set()
                pause = exc
            except TemporaryFailure:
                outcomes.append((key, tries, "retry", "network"))
            except (KeyError, TypeError, ValueError, ArithmeticError, IndexError, OSError) as exc:
                if isinstance(exc, OSError) and exc.errno:
                    raise
                reason = (
                    str(exc)
                    if str(exc) in ("calibration", "shift", "Unsupported camera", "Invalid camera pose")
                    else "metadata or JPEG"
                )
                outcomes.append(
                    (key, tries, "rejected" if reason != "metadata or JPEG" else "unavailable", reason)
                )
        pause = batch.pause or pause
        previews = time.monotonic()
        result = {"catalog": {}, "reasons": {}}
        processing = 0
        if ready:
            result = screen(True)
            if retain and result.get("candidates"):
                retain(result["candidates"], BATCH)
            processing = time.monotonic() - previews
            winners = {face["photo"] for walls in result["catalog"].values() for face in walls.values()}
            if winners:
                if pause is None:
                    upgrades = [
                        pool.submit(fetch, key, False, batch)
                        for key in sorted(winners)
                        if (batch.folder / f"mly-{key}-preview.jpg").exists()
                    ]
                    for task in as_completed(upgrades):
                        try:
                            task.result()
                        except MapillaryPause as exc:
                            batch.stop.set()
                            pause = exc
                        except (Halted, ValueError):
                            continue
                # Overlap the CPU-only bake with at most one more batch. The
                # previews are still pending in SQLite and can't affect scores
                # until after this transaction commits. Reuse the same pool.
                if ahead is not None and pause is None and shutil.disk_usage(ROOT).free >= RESERVE:
                    active = {row[0] for row in rows}
                    candidates = pending(db, int(time.time()), BATCH_SIZE + len(active))
                    upcoming = [r for r in candidates if r[0] not in active][:BATCH_SIZE]
                    clear(ahead.folder)
                    ahead.next_request = batch.next_request
                    ahead.previews(pool, upcoming)
                render = time.monotonic()
                result["catalog"] = screen(False)["catalog"]
                processing += time.monotonic() - render
            for key, tries in ready.items():
                info = result["results"][key]
                state = "checked" if info["status"] == "checked" else "unavailable"
                outcomes.append((int(key), tries, state, info["status"], info["tested"], info["passed"]))
    # A quota response during prefetch applies immediately. Discard the
    # speculative work and leave every one of those camera IDs pending.
    if ahead is not None:
        pause = ahead.pause or pause
        if pause:
            clear(ahead.folder)
            ahead.tasks.clear()
    # A global failure must not spend an individual camera's retry budget.
    if pause:
        outcomes = [row for row in outcomes if row[2] != "retry"]
    size = sum(p.stat().st_size for p in batch.folder.glob("*.jpg"))
    duration = time.monotonic() - started
    stats = {
        "batch_ms": round(duration * 1000),
        "batch_photos": sum(row[2] != "retry" for row in outcomes),
        "batch_graph": batch.requests,
        "batch_screen_ms": round(processing * 1000),
        "batch_mb": round(size / 1e6),
    }
    walls = [
        (wall, tile, face, (BATCH / (wall + ".webp")).read_bytes())
        for tile, faces in result["catalog"].items()
        for wall, face in faces.items()
    ]
    clear(BATCH, batch.folder)
    return (stats, outcomes, result["reasons"], walls), pause


def commit(db, best, packet):
    """Recheck the winning score on the single writer, including concurrent batches."""
    stats, outcomes, reasons, walls = packet
    promoted = {}
    with db:
        db.executemany("INSERT OR REPLACE INTO stats VALUES(?,?)", stats.items())
        for row in outcomes:
            record(db, *row)
        for name, n in reasons.items():
            db.execute(
                "INSERT INTO reasons VALUES(?,?) ON CONFLICT(name) DO UPDATE SET n=n+excluded.n",
                (name, n),
            )
        for wall, tile, face, webp in walls:
            if face["score"] <= best.get(wall, 0):
                continue
            db.execute(
                "INSERT OR REPLACE INTO changes VALUES(?,?,?,?)",
                (wall, tile, json.dumps(face), webp),
            )
            promoted[wall] = face["score"]
    best.update(promoted)


def process(db, rows, best, *, batch=None, ahead=None):
    packet, pause = evaluate(db, rows, best, batch=batch, ahead=ahead)
    commit(db, best, packet)
    return pause


def wait(db, reason, seconds, **extra):
    until = int(time.time() + seconds)
    with db:
        db.execute("INSERT OR REPLACE INTO stats VALUES('resume_at',?)", (until,))
    status(db, reason, **extra)
    time.sleep(seconds)
    with db:
        db.execute("DELETE FROM stats WHERE key='resume_at'")


def worker(db):
    prepare(db)
    resume = dict(db.execute("SELECT * FROM stats")).get("resume_at", 0)
    if resume > time.time():
        wait(db, "cooldown", resume - time.time())
    else:
        with db:
            db.execute("DELETE FROM stats WHERE key='resume_at'")
    publish(db)
    manifest = json.loads(MANIFEST.read_text())
    best = {k: v["score"] for walls in manifest["catalog"].values() for k, v in walls.items()}
    with db:
        db.execute("INSERT OR REPLACE INTO stats VALUES('published',?)", (len(best),))
        db.execute(
            "INSERT OR REPLACE INTO stats VALUES('published_tiles',?)", (len(manifest["catalog"]),)
        )
    del manifest
    last = 0
    failures = 0
    indexed = False
    spare = ROOT / "ahead"
    clear(BATCH, IMAGES, spare)
    batch = Downloads()
    while True:
        if shutil.disk_usage(ROOT).free < RESERVE:
            wait(db, "low disk", 600)
            continue
        try:
            if not indexed:
                build(db, lambda *_: status(db, "inventory"))
                indexed = True
            rows = list(batch.tasks.values()) or pending(db, int(time.time()))
            if not rows:
                publish(db)
                due = db.execute("SELECT min(due) FROM camera WHERE state='retry'").fetchone()[0]
                if not due:
                    status(db, "complete")
                    return
                wait(db, "retrying", max(1, due - time.time()))
                continue
            token()
            status(db, "screening")
            ahead = Downloads(spare if batch.folder == IMAGES else IMAGES)
            pause = process(db, rows, best, batch=batch, ahead=ahead)
            batch = Downloads() if pause else ahead
        except (MapillaryPause, ProviderError) as e:
            pause = e
        except SystemExit:
            wait(db, "missing token", 1800)
            continue
        # Keep large manifests from being rewritten for every individual wall.
        if pause or time.monotonic() - last >= min(600, len(best) // 25):
            publish(db)
            last = time.monotonic()
        if pause:
            failures += 1
            delay = max(pause.retry_after, min(3600, 60 * 2 ** min(6, failures - 1)))
            if pause.status in (401, 403):
                delay = max(3600, delay)
            if pause.status in (400, 429):
                delay = max(900, delay)
            wait(db, "HTTP " + str(pause.status) if pause.status else "offline", delay)
        else:
            failures = 0


if __name__ == "__main__":
    if (ROOT / "remote.json").exists():
        raise SystemExit("The local queue has moved to Sparky. Use npm run photos:status.")
    with lock(), database() as db:
        try:
            worker(db)
        except Exception as exc:
            status(db, "restarting", error=type(exc).__name__)
            raise
