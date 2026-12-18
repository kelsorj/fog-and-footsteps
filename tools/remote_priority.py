"""Freeze a coverage-first tranche of the existing queue without changing its ranks."""

import json
from collections import defaultdict
from pathlib import Path

import photo_worker as w

TARGET = 50_000


def cover(rows, existing, limit, *, walls=False):
    """Lazy greedy maximum coverage. Collapse equivalent views before sorting."""
    groups = {}
    for key, pano, rank, views in rows:
        refs = views.split(",")
        targets = set(refs) if walls else {ref.split(":")[1].split("-")[0] for ref in refs}
        targets.difference_update(existing)
        if not targets:
            continue
        group = tuple(sorted(targets))
        # Panoramas can actually see both sides of a street. Rank incorporates
        # the capture quality, distance and angle from the inventory.
        choice = (not pano, rank, -len(refs), key)
        if group not in groups or choice < groups[group]:
            groups[group] = choice
    buckets = defaultdict(list)
    for group, choice in groups.items():
        buckets[len(group)].append((choice, group))
    del groups
    selected = []
    seen = set()
    for gain in range(max(buckets, default=0), 0, -1):
        for choice, group in sorted(buckets.pop(gain, [])):
            unseen = tuple(p for p in group if p not in seen)
            if len(unseen) == gain:
                selected.append(choice[-1])
                seen.update(unseen)
                if len(selected) == limit:
                    return selected
            elif unseen:
                buckets[len(unseen)].append((choice, unseen))
    return selected


def plan(db, catalog, limit=TARGET):
    def rows():
        return db.execute("SELECT id,pano,rank,views FROM camera NOT INDEXED WHERE state='pending'")

    previous = {key.split("-")[0] for faces in catalog.values() for key in faces}
    chosen = cover(rows(), previous, limit)
    primary = len(chosen)
    refs = set()

    def collect(ids):
        for key in ids:
            views = db.execute("SELECT views FROM camera WHERE id=?", (key,)).fetchone()[0]
            refs.update(views.split(","))

    collect(chosen)
    if len(chosen) < limit:
        known = {tile + ":" + key for tile, faces in catalog.items() for key in faces}
        extra = cover(rows(), refs | known, limit - len(chosen), walls=True)
        collect(extra)
        chosen.extend(extra)
    if len(chosen) < limit:
        seen = set(chosen)
        for (key,) in db.execute(
            "SELECT id FROM camera WHERE state='pending' ORDER BY rank,id LIMIT ?", (limit,)
        ):
            if key not in seen:
                chosen.append(key)
        collect(chosen[primary:])
    potential = {ref.split(":")[1].split("-")[0] for ref in refs}
    return chosen, {
        "selected": len(chosen),
        "primary": primary,
        "existing": len(previous),
        "potential_new": len(potential - previous),
        "potential_walls": len(refs),
        "tiles": len({ref.split(":")[0] for ref in refs}),
    }


def enqueue(db, selected):
    with db:
        db.execute("BEGIN IMMEDIATE")
        db.execute("""CREATE TABLE first_pass(slot INTEGER PRIMARY KEY, id INTEGER UNIQUE,
                   done INTEGER NOT NULL DEFAULT 0)""")
        db.execute("CREATE INDEX unfinished ON first_pass(slot) WHERE done=0")
        db.executemany("INSERT INTO first_pass(slot,id) VALUES(?,?)", enumerate(selected, start=1))
        db.execute("""CREATE TRIGGER first_result AFTER UPDATE OF state ON camera
           WHEN OLD.state IN ('pending','retry') AND NEW.state NOT IN ('pending','retry')
           BEGIN UPDATE first_pass SET done=1 WHERE id=NEW.id AND done=0; END""")


if __name__ == "__main__":
    if not Path("base.json").is_file() or not (w.ROOT / "queue.sqlite3").exists():
        raise SystemExit("Run inside the remote survey.")
    with w.lock(), w.database() as db:
        if db.execute("SELECT 1 FROM sqlite_master WHERE name='first_pass'").fetchone():
            raise SystemExit("First pass is already scheduled.")
        w.publish(db)
        selected, report = plan(db, json.loads(w.MANIFEST.read_bytes())["catalog"])
        if len(selected) != TARGET:
            raise SystemExit("Not enough pending photos.")
        w.atomic(w.ROOT / "priority.json", report)
        enqueue(db, selected)
        print(report, flush=True)
