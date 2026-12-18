"""Bounded local source cache. The coordinator is the only writer."""

import json
import math
import shutil
import sqlite3
from pathlib import Path

LIMIT = 6
GIB = 1024**3
CAPACITY = 384 * GIB
RESERVE = 256 * GIB


def collect(candidates, folder):
    """Called before the worker unlinks this batch's JPEGs. Return only reusable views."""
    for key, views in candidates.items():
        item = json.loads((folder / (key + ".json")).read_bytes())
        pose = item["pose"]
        if pose["id"] != key or not key.isdecimal() or pose["license"] != "CC-BY-SA-4.0":
            raise ValueError("Bad capture record")
        path = Path(item["path"])
        if path.stat().st_size > 12 * 1024**2:
            continue
        yield int(key), pose, views, path.read_bytes()


def choose(rows):
    """Greedy views with different sightlines, including a partial frame on either side."""
    if len(rows) <= LIMIT:
        return {r[0] for r in rows}
    pool = list(rows)
    selected = []
    while len(selected) < LIMIT:

        def gain(row):
            key, rank, angle, x, z = row
            diversity = min(
                (
                    min(1, abs(angle - a) / 0.3 + math.hypot(x - u, z - v) / 10)
                    for _, _, a, u, v in selected
                ),
                default=0,
            )
            return rank + diversity * 48, -key

        winner = max(pool, key=gain)
        pool.remove(winner)
        selected.append(winner)
    return {r[0] for r in selected}


class Archive:
    def __init__(self, folder, *, reserve=RESERVE, capacity=CAPACITY):
        folder.mkdir(mode=0o700, parents=True, exist_ok=True)
        self.path = folder / "views.sqlite3"
        self.capacity = capacity
        self.reserve = reserve
        self.db = db = sqlite3.connect(self.path, timeout=60)
        db.executescript("""
        PRAGMA page_size=16384;
        PRAGMA journal_mode=WAL;
        PRAGMA synchronous=NORMAL;
        PRAGMA foreign_keys=ON;
        CREATE TABLE IF NOT EXISTS image(id INTEGER PRIMARY KEY,pose TEXT NOT NULL, jpeg BLOB NOT NULL);
        CREATE TABLE IF NOT EXISTS view(wall TEXT, id INTEGER REFERENCES image(id),rank REAL,
            angle REAL,x REAL,z REAL,job TEXT NOT NULL,PRIMARY KEY(wall,id)) WITHOUT ROWID;
        CREATE INDEX IF NOT EXISTS by_image ON view(id);
        CREATE TABLE IF NOT EXISTS stats(name TEXT PRIMARY KEY,n INTEGER);
        INSERT OR IGNORE INTO stats VALUES('images',0),('views',0),('bytes',0),('skipped',0);
        CREATE TRIGGER IF NOT EXISTS add_image AFTER INSERT ON image BEGIN
          UPDATE stats SET n=n+1 WHERE name='images';
          UPDATE stats SET n=n+length(NEW.jpeg) WHERE name='bytes';
        END;
        CREATE TRIGGER IF NOT EXISTS drop_image AFTER DELETE ON image BEGIN
          UPDATE stats SET n=n-1 WHERE name='images';
          UPDATE stats SET n=n-length(OLD.jpeg) WHERE name='bytes';
        END;
        CREATE TRIGGER IF NOT EXISTS add_view AFTER INSERT ON view BEGIN
          UPDATE stats SET n=n+1 WHERE name='views';
        END;
        CREATE TRIGGER IF NOT EXISTS drop_view AFTER DELETE ON view BEGIN
          UPDATE stats SET n=n-1 WHERE name='views';
          DELETE FROM image WHERE id=OLD.id AND NOT EXISTS(SELECT 1 FROM view WHERE id=OLD.id);
        END;
        """)

    def stats(self):
        return dict(self.db.execute("SELECT * FROM stats"))

    def save(self, captures, winners, best):
        db = self.db
        with db:
            # Images shared by multiple walls are only released on the last reference.
            db.executemany("DELETE FROM view WHERE wall=?", ((key,) for key in winners))
            free = shutil.disk_usage(self.path.parent).free
            used = db.execute("PRAGMA page_count").fetchone()[0] * 16384
            for key, pose, jobs, jpeg in captures:
                if free - len(jpeg) < self.reserve or used + len(jpeg) + 2**20 > self.capacity:
                    db.execute("UPDATE stats SET n=n+1 WHERE name='skipped'")
                    continue
                saved = False
                for job in jobs:
                    wall = job["key"]
                    if wall in winners or wall in best:
                        continue
                    rows = db.execute(
                        "SELECT id,rank,angle,x,z FROM view WHERE wall=?", (wall,)
                    ).fetchall()
                    if any(row[0] == key for row in rows):
                        continue
                    entry = (key, job["rank"], job["angle"], pose["x"], pose["z"])
                    keep = choose([*rows, entry])
                    if key not in keep:
                        continue
                    if not saved:
                        db.execute(
                            "INSERT OR IGNORE INTO image VALUES(?,?,?)", (key, json.dumps(pose), jpeg)
                        )
                        used += len(jpeg)
                        free -= len(jpeg)
                        saved = True
                    db.execute("INSERT INTO view VALUES(?,?,?,?,?,?,?)", (wall, *entry, json.dumps(job)))
                    for old, *_ in rows:
                        if old not in keep:
                            db.execute("DELETE FROM view WHERE wall=? AND id=?", (wall, old))
