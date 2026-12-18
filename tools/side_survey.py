"""Inspect both sides of public, private and paper centerlines at 20 m or less.

Only publish aggregate counts and sampled evidence types. Camera IDs and
the projected targets used by the preview relay stay in the local index.
"""

import csv
import gzip
import json
from collections import Counter
from pathlib import Path

import numpy as np
import shapely as sh
from geo import C, S, geometry, local, utm
from roof_survey import PAD, STEP, tile
from scipy.spatial import cKDTree
from street_survey import (
    DATA,
    OUT,
    camera_headings,
    footprints,
    inventory,
    read,
    terrain,
)
from survey_sightlines import in_frame


def stations(lines, obstacles):
    length = sh.length(lines)
    counts = np.maximum(1, np.ceil(length / 20).astype(int))
    index = np.repeat(np.arange(len(lines)), counts)
    start = np.cumsum(counts) - counts
    distances = (np.arange(len(index)) + 0.5 - start[index]) * (length / counts)[index]

    def points(offset):
        return sh.get_coordinates(
            sh.line_interpolate_point(lines[index], np.maximum(0, distances + offset))
        )

    center = points(0)
    tangent = points(2) - points(-2)
    dx, dz = tangent.T
    # Same north/west convention as building assignment, even for reversed ways.
    east, north = C * dx + S * dz, S * dx - C * dz
    left = np.where(np.abs(east) >= np.abs(north), east >= 0, north > 0)
    scale = np.maximum(np.linalg.norm(tangent, axis=1), 1e-8)
    normal = np.column_stack((dz, -dx)) * (np.where(left, 1, -1) / scale)[:, None]
    center = np.repeat(center, 2, axis=0)
    normal = np.repeat(normal, 2, axis=0)
    normal[1::2] *= -1
    # Aim at a strip alongside the road, stopping just before the first wall.
    # If even a 3 m offset is blocked, keep the aerial for conflict review.
    span = np.full(len(center), 9.0)
    for width in (9, 6, 4, 3):
        selected = np.flatnonzero(span == width)
        start = center[selected]
        rays = sh.linestrings(
            np.stack([start, start + width * normal[selected]], axis=1)
        )
        blocked = obstacles.query(rays, predicate="intersects")[0]
        span[selected[blocked]] = {9: 6, 6: 4, 4: 3, 3: 0}[width]
    usable = (span > 0) & (np.linalg.norm(normal, axis=1) > 0.99)
    targets = center + np.maximum(span, 3)[:, None] * normal
    return counts, center, normal, targets, usable


def select_frames(center, normal, targets, usable, obstacles, cameras, headings, at):
    tree = cKDTree(cameras)
    picked = match_stations(
        center, normal, targets, usable, obstacles, tree, headings, at
    )
    # A divided road may have a camera directly beside the first target.
    # Test a wider or narrower strip at the same station. Keep centerline
    # conflicts in the queue even if a camera sees something beyond them.
    for offset in (12, 5):
        remaining = np.flatnonzero((picked < 0) & usable)
        if not len(remaining):
            break
        origin = center[remaining]
        aim = origin + offset * normal[remaining]
        clear = np.ones(len(aim), dtype=bool)
        rays = sh.linestrings(np.stack([origin, aim], axis=1))
        clear[obstacles.query(rays, predicate="intersects")[0]] = False
        match = match_stations(
            origin, normal[remaining], aim, clear, obstacles, tree, headings, at
        )
        ok = match >= 0
        picked[remaining[ok]] = match[ok]
        targets[remaining[ok]] = aim[ok]
    return picked


def match_stations(center, normal, targets, usable, obstacles, tree, headings, at):
    cameras = tree.data
    picked = np.full(len(center), -1, dtype=int)
    for start in range(0, len(center), 1024):
        group = np.flatnonzero(usable[start : start + 1024]) + start
        near = tree.query_ball_point(targets[group], 34)
        if not len(group):
            continue
        i = np.repeat(group, [len(v) for v in near])
        c = np.concatenate(near).astype(int)
        toward = targets[i] - cameras[c]
        distance = np.linalg.norm(toward, axis=1)
        depth = np.sum(normal[i] * toward, axis=1)
        lateral = np.sum((cameras[c] - center[i]) * normal[i], axis=1)
        # Forward-looking cameras are useful only when the selected side
        # falls in the frame, with a meaningful transverse component.
        ok = (depth > 2.5) & (depth > distance * 0.31) & (np.abs(lateral) <= 11)
        ok &= in_frame(toward, headings[c], 29)
        i, c, depth, distance = i[ok], c[ok], depth[ok], distance[ok]
        if not len(i):
            continue
        rays = sh.linestrings(np.stack([cameras[c], targets[i]], axis=1))
        clear = np.ones(len(c), dtype=bool)
        clear[obstacles.query(rays, predicate="intersects")[0]] = False
        eye, end = at(cameras[c]) + 2.35, at(targets[i]) + 1.0
        for t in np.arange(1, 7) / 7:
            clear &= (
                eye + t * (end - eye)
                > at(cameras[c] + t * (targets[i] - cameras[c])) + 0.4
            )
        # Prefer panoramas and an unobstructed view across the street.
        cost = distance + 15 * (1 - depth / distance) + 12 * (headings[c] != -999)
        order = np.flatnonzero(clear)
        order = order[np.lexsort((c[order], cost[order], i[order]))]
        if len(order):
            first = order[np.r_[True, np.diff(i[order]) != 0]]
            picked[i[first]] = c[first]
    return picked


def aerial_context(e, n):
    # Reject blank margins. Check a ten-metre square of context, since the
    # center pixel can be a deep shadow, bright paint or a lane marking.
    tiles = np.floor(np.column_stack((e, n)) / STEP).astype(int) * STEP
    valid = np.zeros(len(e), dtype=bool)
    u, v = np.mgrid[-5:5, -5:5]
    for x, y in np.unique(tiles, axis=0):
        i = np.flatnonzero(np.all(tiles == [x, y], axis=1))
        image = tile(x, y)
        col = (e[i] - x + PAD).astype(int)
        row = (y + STEP + PAD - n[i]).astype(int)
        sample = image[row[:, None] + v.ravel(), col[:, None] + u.ravel()]
        valid[i] = ((sample.max(axis=2) > 15) & (sample.min(axis=2) < 254)).sum(
            axis=1
        ) >= 50
    return valid


def main():
    data = sorted(read(DATA / "roads.json"), key=lambda r: int(r["cnn"]))
    lines = np.array([geometry(s["line"]) for s in data])
    obstacles = sh.STRtree(footprints()[1])
    counts, center, normal, targets, usable = stations(lines, obstacles)
    cams, keys, pano, _ = inventory()
    direction, border = camera_headings(keys)
    cameras = np.vstack((cams, np.column_stack(local(border["lon"], border["lat"]))))
    headings = np.r_[
        np.where(pano, -999, direction),
        np.where(border["pano"], -999, border["degrees"]),
    ]
    keys = np.r_[keys, border["id"]]
    print(len(targets), "street-side targets", flush=True)
    picked = select_frames(
        center, normal, targets, usable, obstacles, cameras, headings, terrain()
    )
    e, n = utm(*targets.T)
    e, n = np.round([e, n], 2)
    aerial = aerial_context(e, n)
    codes = np.where(
        ~usable,
        "X",
        np.where(picked < 0, "-", np.where(headings[picked] == -999, "P", "D")),
    )
    local_index, sides = {}, {}
    offset = 0
    with (OUT / "sides.csv").open("w", newline="") as file:
        writer = csv.writer(file)
        writer.writerow(
            [
                "cnn",
                "side",
                "samples",
                "panorama",
                "directional",
                "blocked",
                "missing",
                "review",
            ]
        )
        for row, count in zip(data, counts):
            cnn = row["cnn"]
            sides[cnn] = []
            for side, label in enumerate(("N/W", "S/E")):
                ix = range(offset + side, offset + 2 * count, 2)
                code = "".join(codes[ix])
                sides[cnn].append(code)
                local_index[f"{cnn}/{side}"] = [
                    [
                        round(float(e[i]), 2),
                        round(float(n[i]), 2),
                        str(keys[picked[i]]) if picked[i] >= 0 else None,
                        *np.rint(center[i]).astype(int).tolist(),
                        bool(aerial[i]),
                    ]
                    for i in ix
                ]
                writer.writerow(
                    [
                        cnn,
                        label,
                        count,
                        *(code.count(c) for c in "PDX-"),
                        f"http://127.0.0.1:5175/survey.html#{cnn}/{label}",
                    ]
                )
            offset += count * 2
    groups = [code for pair in sides.values() for code in pair]
    stats = {
        "sides": len(groups),
        "withLead": sum("P" in s or "D" in s for s in groups),
        "everySample": sum("-" not in s and "X" not in s for s in groups),
        "samples": len(codes),
        "types": Counter(codes.tolist()),
        "aerialContext": int(aerial.sum()),
    }
    print(stats)
    (OUT / "side-views.json").write_text(json.dumps(local_index, separators=(",", ":")))
    Path("public/audit/sides.json.gz").write_bytes(
        gzip.compress(
            json.dumps(
                {"summary": stats, "sides": sides}, separators=(",", ":")
            ).encode(),
            mtime=0,
        )
    )
    Path("docs/side-survey.json").write_text(json.dumps(stats, indent=2) + "\n")


if __name__ == "__main__":
    main()
