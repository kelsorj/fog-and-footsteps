"""Index alternate local survey angles without fetching or publishing photographs."""

import json
import sqlite3
from collections import Counter
from pathlib import Path

import numpy as np
from scipy.spatial import cKDTree

from geo import utm
from street_survey import OUT, ROOT, additional_sightlines, footprints, read

# A nearby frame in the same burst rarely clears a bus or a tree.
SEPARATION = 5
LIMIT = 3


def add_angle(selected, points, key, x, z, target):
    if len(selected) >= LIMIT or any(
        key == prior or (x - px) ** 2 + (z - pz) ** 2 < SEPARATION**2
        for prior, px, pz in points
    ):
        return
    points.append((key, x, z))
    selected.append([key, *[round(float(value), 2) for value in utm(*target)]])


def main():
    leads = {k: v for k, v in read(OUT / "leads.json").items() if v.isdecimal()}
    excluded = read(Path("public/facades/reviewed/reviewed.json"))["excluded"]
    ids, polys, _ = footprints()
    by_id = dict(zip(ids, polys))
    # Preserve exact camera IDs. JS numbers would round part of this inventory.
    needed = set(map(int, leads.values()))
    with sqlite3.connect(f"file:{ROOT}/queue.sqlite3?mode=ro", uri=True) as db:
        origins = {
            str(k): (x, z)
            for k, x, z in db.execute("SELECT id,x,z FROM camera")
            if k in needed
        }
        anchors = {i: [(k, *origins[k])] for i, k in leads.items() if k in origins}
        views = {i: [] for i in anchors}
        print(len(views), "indexed primary cameras", flush=True)
        # Wall candidates already passed distance, facing and footprint tests.
        # Use the actual wall hit, especially for deep lots and corner entrances.
        for key, x, z, refs in db.execute(
            "SELECT id,x,z,views FROM camera WHERE views != '' ORDER BY pano DESC,rank,id"
        ):
            key = str(key)
            for ref in refs.split(","):
                wall = ref.split(":")[1]
                i, edge = wall.rsplit("-", 1)
                if (
                    i not in views
                    or len(views[i]) >= LIMIT
                    or key == leads[i]
                    or key in excluded.get(wall, ())
                ):
                    continue
                ring = by_id[i].exterior.coords
                j = int(edge)
                if j < 0 or j + 1 >= len(ring):
                    continue
                a, b = ring[j], ring[j + 1]
                add_angle(
                    views[i],
                    anchors[i],
                    key,
                    x,
                    z,
                    ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2),
                )
        print(sum(map(bool, views.values())), "with another wall camera", flush=True)
        # Include small or deeply set-back buildings that have no textureable
        # wall. Target the visible point on the outline, never a roof behind it.
        panoramas = np.array(
            db.execute("SELECT id,x,z FROM camera WHERE pano=1 ORDER BY id").fetchall(),
            dtype=[("id", "i8"), ("x", "f8"), ("z", "f8")],
        )
    points = np.column_stack((panoramas["x"], panoramas["z"]))
    rejected = {(w.split("-")[0], key) for w, keys in excluded.items() for key in keys}

    def consider(row, index, end):
        i = ids[row]
        key = str(panoramas["id"][index])
        if (i, key) not in rejected:
            add_angle(views[i], anchors[i], key, *points[index], end)

    search = [
        j
        for j, i in enumerate(ids)
        if i in views and len(views[i]) < LIMIT and polys[j].is_valid
    ]
    additional_sightlines(
        polys, search, cKDTree(points), panoramas["id"], visit=consider
    )
    # Link every group to its original lead so a refreshed queue cannot
    # accidentally serve stale alternates or duplicates.
    result = {i: [leads[i], *v] for i, v in views.items() if v}
    path = OUT / "angles.json"
    temp = path.with_suffix(".tmp")
    temp.write_text(json.dumps(result, separators=(",", ":")))
    temp.replace(path)
    print(
        len(result),
        "footprints with alternate views",
        Counter(len(v) - 1 for v in result.values()),
    )


if __name__ == "__main__":
    main()
