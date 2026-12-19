"""Measure consistent window rows and curb-aligned garage doors from registered photographs."""

import argparse
import hashlib
import io
import itertools
import json
import math
import sqlite3
import zlib
from pathlib import Path
from statistics import median

import numpy as np
from garage_openings import matched_garages, opening
from paint_survey import WORLD, catalog, eligible
from PIL import Image

CACHE = Path(".cache/lights")
SIZE = 160
VERSION = 1


def measurements(face, boxes, mask):
    data = np.frombuffer(zlib.decompress(mask), np.uint8).reshape(2, SIZE, SIZE)
    obstruction = data[1] >> 4
    structure = data[1] & 15
    w = math.dist(face["a"], face["b"])
    h = face["roof"] - face["bottom"]
    if w < 2.5 or h < 4.0 or min(face["w"] / w, face["h"] / h) < 12:
        return []
    # Pixel boxes are relative to the complete registered wall, not the selected crop.
    accepted = []
    obstacles = []
    for cx, cy, bw, bh, p, d, g, b in sorted(boxes, key=lambda a: -a[4]):
        if max(p, d, g, b) > 10000 or min(p, d, g, b) < 0 or min(bw, bh) <= 0:
            raise ValueError("Invalid prediction")
        x, y, width, height = (
            cx * w / 10000,
            cy * h / 10000,
            bw * w / 10000,
            bh * h / 10000,
        )
        a, c = x - width / 2, x + width / 2
        t, l = y - height / 2, y + height / 2
        if max(d, g, b) > max(2650, p) and width < w * 0.97 and height < h * 0.9:
            obstacles.append((a, c, t, l))
        if (
            p < 2250
            or p < 1.23 * max(d, g, b)
            or min(a, w - c) < 0.065
            or t < 0.065
            or l > h - 1.65
        ):
            continue
        if not (
            0.42 <= width <= 5
            and 0.68 <= height <= 2.85
            and 0.245 <= width / height <= 3.1
        ):
            continue
        if min(bw * face["w"], bh * face["h"]) < 110000:
            continue
        if any(
            min(c, right) - max(a, left) > 0.24 * min(width, right - left)
            and abs(y - my) < 0.52 * (height + mh)
            for left, right, my, mh, _ in accepted
        ):
            continue
        cols = slice(round(a * SIZE / w), round(c * SIZE / w))
        rows = slice(round(t * SIZE / h), round(l * SIZE / h))
        if (obstruction[rows, cols] >= 5).mean() > 0.13:
            continue
        accepted.append((a, c, y, height, p))
    # A garage, balcony or door can carry several false "window" detections.
    rows = []
    covered = []
    for a, c, y, height, prob in sorted(accepted, key=lambda r: r[2]):
        if any(
            min(c, right) - max(a, left) > 0.24 * (c - a)
            and min(y + height / 2, bottom) - max(y - height / 2, top) > 0.29 * height
            for left, right, top, bottom in obstacles
        ):
            continue
        if not rows or y - rows[-1][0][2] > min(0.57, height * 0.34):
            rows.append([])
        rows[-1].append((a, c, y, height, prob))
    for row in rows:
        row.sort()
        # A broad multi-light sash can produce either one box or a box
        # for each pane. Give adjacent panes a common jamb when they meet.
        for i in range(1, len(row)):
            left, right = row[i - 1], row[i]
            gap = right[0] - left[1]
            if (
                -0.105 <= gap < 0.075
                and min(right[1] - right[0], left[1] - left[0]) > 0.54
            ):
                mid = (right[0] + left[1]) / 2
                row[i - 1] = (left[0], mid - 0.04, *left[2:])
                row[i] = (mid + 0.04, *right[1:])
        cy = median(b[2] for b in row)
        ht = median(b[3] for b in row)
        scores = [r[4] for r in row]
        if cy + ht / 2 > h - 1.8 or len(row) > 17:
            continue
        if any(abs(r[3] - ht) > 0.33 * ht for r in row):
            continue
        if max(scores) < 3010 or median(scores) < 2730:
            continue
        # Preserve the procedural row when one end of a wall is out of frame.
        if len(row) == 1 and (
            scores[0] < 3550 or (row[0][1] - row[0][0]) < 0.41 * w or w > 7.4
        ):
            continue
        gaps = [row[0][0], w - row[-1][1]] + [
            b[0] - a[1] for a, b in itertools.pairwise(row)
        ]
        if max(gaps) > min(3.45, 0.375 * w) or min(gaps) < 0.072:
            continue
        band = slice(
            round((cy - ht * 0.44) * SIZE / h), round((cy + ht * 0.44) * SIZE / h)
        )
        if (obstruction[band] >= 5).mean() > 0.145 or (
            structure[band] > 5
        ).mean() < 0.18:
            continue
        if sum(b - a for a, b, *_ in row) / w < 0.25:
            continue
        # Compact measured offsets in centimetres from the left and top of the wall.
        covered.append(
            [
                round(cy * 100),
                round(ht * 100),
                *[round(v * 100) for r in row for v in r[:2]],
            ]
        )
    return covered


def clear_pixels(face, key, digest, rows):
    raw = (WORLD / "photos" / (key + ".webp")).read_bytes()
    if hashlib.sha256(raw).hexdigest() != digest:
        raise ValueError("Wrong source " + key)
    with Image.open(io.BytesIO(raw)) as im:
        if im.size != (face["w"], face["h"]):
            raise ValueError("Wrong dimensions " + key)
        if "A" not in im.getbands():
            return rows
        alpha = np.asarray(im.getchannel("A").resize((160, 160), Image.Resampling.BOX))
        scale = 1.6 / (face["roof"] - face["bottom"])
        return [
            r
            for r in rows
            if (
                alpha[
                    round((r[0] - r[1] * 0.5) * scale) : round(
                        (r[0] + r[1] * 0.5) * scale
                    ),
                    4:-4,
                ]
                == 255
            ).mean()
            >= 0.975
        ]


def run():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--pool",
        action="store_true",
        help="Export the list of eligible walls for the detector",
    )
    parser.add_argument("--database", type=Path, default=CACHE / "candidates.sqlite3")
    parser.add_argument(
        "--limit", type=int, help="Use a repeatable subset in digest order"
    )
    args = parser.parse_args()
    marker, faces, audit, excluded, _ = catalog()
    manifest = audit["manifest"]
    allowed = {
        k
        for k, f in faces.items()
        if k in audit["hidden"] and eligible(k, f, audit, excluded)
    }
    CACHE.mkdir(parents=True, exist_ok=True)
    if args.pool:
        (CACHE / "pool.json").write_text(
            json.dumps({"manifest": manifest, "keys": sorted(allowed)})
        )
        return
    total = len(allowed)
    if args.limit is not None:
        if not 0 < args.limit <= total:
            raise ValueError("Invalid batch size")
        allowed = set(
            sorted(allowed, key=lambda k: hashlib.sha256(k.encode()).digest())[
                : args.limit
            ]
        )
    db = sqlite3.connect(
        "file:" + str(CACHE / "openings.sqlite3") + "?mode=ro", uri=True
    )
    db.execute(
        "ATTACH DATABASE ? AS dino", ("file:" + str(args.database) + "?mode=ro",)
    )
    sql = """SELECT c.wall,c.boxes,o.mask,c.digest,o.digest FROM candidates c JOIN openings o
     ON c.wall=o.wall AND c.snapshot=o.snapshot
     WHERE c.snapshot=? AND c.version=? AND o.version=?"""
    seen = set()
    hits = {}
    doors = {}
    for key, raw, mask, digest, digest2 in db.execute(
        sql, (manifest, VERSION, VERSION)
    ):
        if key not in allowed:
            continue
        if digest != digest2:
            raise ValueError("Unmatched photo " + key)
        seen.add(key)
        face = faces[key]
        boxes = json.loads(raw)
        windows = measurements(face, boxes, mask)
        garage = opening(face, boxes, mask)
        if garage and clear_pixels(face, key, digest, [[garage[2] - 70, 140]]):
            doors[key] = garage
        if windows:
            windows = clear_pixels(face, key, digest, windows)
            if windows:
                hits[key] = [face["photo"], *windows]
    db.close()
    if not seen or seen != allowed:
        raise ValueError(f"Incomplete predictions {len(seen)} / {len(allowed)}")
    print(
        len(seen),
        "walls",
        len(hits),
        "matches",
        len({k.split("-")[0] for k in hits}),
        "buildings",
        sum(len(v) - 1 for v in hits.values()),
        "rows",
        sum((len(row) - 2) // 2 for v in hits.values() for row in v[1:]),
        "openings",
    )
    garages = matched_garages(faces, doors)
    for key in garages:
        hits.setdefault(key, [faces[key]["photo"]])
    print(len(doors), "possible garage doors", len(garages), "clear approaches")
    out = WORLD / "wall-windows.json"
    out.write_text(
        json.dumps(
            {
                "version": VERSION,
                "revision": marker["revision"],
                "audit": marker["audit"],
                "manifest": manifest,
                "eligible": total,
                "checked": len(seen),
                "rows": hits,
                "garages": garages,
            },
            sort_keys=True,
            separators=(",", ":"),
        )
        + "\n"
    )


if __name__ == "__main__":
    run()
