"""Index alternate local survey angles without fetching or publishing photographs."""

import json
import sqlite3
from collections import Counter
from pathlib import Path

import numpy as np
from geo import utm
from scipy.spatial import cKDTree
from street_survey import (
    OUT,
    ROOT,
    additional_sightlines,
    camera_headings,
    footprints,
    read,
    terrain,
)
from survey_sightlines import faces_wall, panel_views

# A nearby frame in the same burst rarely clears a bus or a tree.
SEPARATION = 5
LIMIT = 3


def separated(points, key, x, z):
    return not any(
        key == prior or (x - px) ** 2 + (z - pz) ** 2 < SEPARATION**2
        for prior, px, pz in points
    )


def add_angle(selected, points, key, x, z, target):
    if len(selected) >= LIMIT or not separated(points, key, x, z):
        return
    points.append((key, x, z))
    selected.append([key, *[round(float(value), 2) for value in utm(*target)]])


def fill_weak_angles(ids, polys, weak, views, anchors, rejected, cameras, bearings, at):
    # When the primary looks away and the nearest corner is clipped, a
    # section farther along the wall can still fit inside the camera frame.
    missing = [
        j
        for j, i in enumerate(ids)
        if i in views
        and not views[i]
        and weak.get(i) == anchors[i][0][0]
        and polys[j].is_valid
    ]
    if not missing:
        return
    mask = cameras["pano"] | ((bearings >= 0) & (bearings <= 360))
    xy = np.column_stack((cameras["x"][mask], cameras["z"][mask]))
    keys = cameras["id"][mask]
    headings = np.where(cameras["pano"][mask], -999, bearings[mask])

    def allow(row, col):
        i, key = ids[row], str(keys[col])
        return (i, key) not in rejected and separated(anchors[i], key, *xy[col])

    # A 1.5 m patch may span less than 3 degrees while a full bay runs
    # outside the image. Try wider patches without relaxing either check.
    aim = {}
    for subdivide in (False, True):
        hits = panel_views(
            polys,
            missing,
            xy,
            keys,
            headings,
            at,
            aim,
            edge_widths=np.arange(1.5, 3.01, 0.25),
            subdivide=subdivide,
            allow=allow,
        )
        for row, key in hits.items():
            views[ids[row]].append([str(key), *aim[row]])
        missing = [row for row in missing if row not in hits]
        if not missing:
            break


def main():
    leads = {k: v for k, v in read(OUT / "leads.json").items() if v.isdecimal()}
    excluded = read(Path("public/facades/reviewed/reviewed.json"))["excluded"]
    ids, polys, _ = footprints()
    by_id = dict(zip(ids, polys))
    # Preserve exact camera IDs. JS numbers would round part of this inventory.
    needed = set(map(int, leads.values()))
    with sqlite3.connect(f"file:{ROOT}/queue.sqlite3?mode=ro", uri=True) as db:
        cameras = np.fromiter(
            db.execute("SELECT id,x,z,pano FROM camera ORDER BY id"),
            dtype=[("id", "i8"), ("x", "f8"), ("z", "f8"), ("pano", "?")],
        )
        keys = cameras["id"].copy()
        bearings, _ = camera_headings(keys)
        origins = {
            str(k): (x, z)
            for k, x, z, _ in cameras[np.isin(cameras["id"], list(needed))]
        }
        anchors = {i: [(k, *origins[k])] for i, k in leads.items() if k in origins}
        views = {i: [] for i in anchors}
        print(len(views), "indexed primary cameras", flush=True)
        # Wall candidates already passed distance, facing and footprint tests.
        # Use the actual wall hit, especially for deep lots and corner entrances.
        for key, x, z, pano, refs in db.execute(
            "SELECT id,x,z,pano,views FROM camera WHERE views != '' ORDER BY pano DESC,rank,id"
        ):
            heading = None if pano else bearings[keys.searchsorted(key)]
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
                target = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
                if pano or faces_wall(x, z, target, float(heading)):
                    add_angle(views[i], anchors[i], key, x, z, target)
        print(sum(map(bool, views.values())), "with another wall camera", flush=True)
    rejected = {(w.split("-")[0], key) for w, keys in excluded.items() for key in keys}

    # First look for unblocked panorama rays. For empty slots, try a
    # directional view with room on both sides of the target in the frame.
    def supplement(panoramic):
        mask = (
            cameras["pano"]
            if panoramic
            else ~cameras["pano"] & (bearings >= 0) & (bearings <= 360)
        )
        points = np.column_stack((cameras["x"][mask], cameras["z"][mask]))
        source = keys[mask]

        def consider(row, index, end):
            i = ids[row]
            key = str(source[index])
            if (i, key) not in rejected:
                add_angle(views[i], anchors[i], key, *points[index], end)

        search = [
            j
            for j, i in enumerate(ids)
            if i in views and len(views[i]) < LIMIT and polys[j].is_valid
        ]
        additional_sightlines(
            polys,
            search,
            cKDTree(points),
            source,
            heading=None if panoramic else bearings[mask],
            visit=consider,
            half_angle=24,
            # Dense camera sequences can fill the closest 32 slots before
            # the first usable frame on approach to the building.
            neighbors=32 if panoramic else 128,
        )

    supplement(True)
    print(sum(map(bool, views.values())), "with wall or panorama", flush=True)
    supplement(False)
    print(sum(map(bool, views.values())), "before wall panel search", flush=True)
    fill_weak_angles(
        ids,
        polys,
        read(OUT / "off-axis.json"),
        views,
        anchors,
        rejected,
        cameras,
        bearings,
        terrain(),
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
