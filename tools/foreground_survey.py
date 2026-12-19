"""Mask street furniture painted on buildings, keyed by survey, wall and source."""

import argparse
import hashlib
import io
import json
import sqlite3
import zlib
from collections import Counter
from pathlib import Path

import numpy as np
from paint_survey import WORLD, catalog
from PIL import Image, ImageDraw

CACHE = Path(".cache/shop2")
SIZE = 160


def proposals(rows):
    """Require support on the words of a phrase. Coordinates are ten-thousandths."""
    for cx, cy, w, h, *s in rows:
        if len(s) != 11 or not all(0 <= n <= 10000 for n in (cx, cy, w, h, *s)):
            raise ValueError("Invalid detection")
        scores = [min(s[:2]), min(s[2:5]), min(s[5:7]), min(s[7:9]), s[9], s[10]]
        kind = int(np.argmax(scores))
        if scores[kind] < (3350, 3100, 3650, 4400, 4000, 4300)[kind]:
            continue
        if w * h < (420000, 680000, 950000, 850000, 3300000, 1300000)[kind]:
            continue
        left, top, right, bottom = [
            min(SIZE, max(0, round(n * SIZE / 10000)))
            for n in (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)
        ]
        if min(right - left, bottom - top) < 4:
            continue
        yield kind, scores[kind], (left, top, right, bottom)


def obscured(pixels, obstruction, regions, previous):
    """Check the actual texture and a second segmentation before removing anything."""
    matte = Image.new("L", (SIZE, SIZE))
    ctx = ImageDraw.Draw(matte)
    for points in previous:
        ctx.polygon([round(v * SIZE / 1000) for v in points], fill=255)
    visible = (pixels[:, :, 3] > 220) & (np.asarray(matte) == 0)
    r, g, b = pixels[:, :, :3].astype(np.int16).transpose(2, 0, 1)
    red = (r > g + 16) & (r > b + 12)
    found = []
    for kind, score, (left, top, right, bottom) in regions:
        box = np.s_[top:bottom, left:right]
        view = visible[box]
        if view.mean() < 0.7:
            continue
        blocked = ((obstruction[box] >= 5) & view).mean()
        color = (red[box] & view).mean()
        if kind == 0:
            # The octagon may be the only red object on an otherwise clean wall.
            if color < 0.18 or (score < 4000 and blocked < 0.25):
                continue
        elif (
            blocked < (0.0, 0.57, 0.71, 0.44, 0.55, 0.48)[kind]
            or kind == 2
            and score < 3880
            and blocked < 0.85
        ):
            continue
        dx, dy = right - left, bottom - top
        # Pad slightly beyond the predicted rim. Preserve unoccluded corners.
        x = max(left - 2, 0)
        y = max(top - 2, 0)
        u = min(right + 2, SIZE)
        v = min(bottom + 2, SIZE)
        k = (
            round(0.21 * min(dx, dy))
            if kind == 0 and min(x, y, SIZE - u, SIZE - v) > 0
            else 0
        )
        if k:
            xy = [
                x + k,
                y,
                u - k,
                y,
                u,
                y + k,
                u,
                v - k,
                u - k,
                v,
                x + k,
                v,
                x,
                v - k,
                x,
                y + k,
            ]
        else:
            xy = [x, y, u, y, u, v, x, v]
        points = [round(t * 1000 / SIZE) for t in xy]
        found.append((kind, points))
        visible[y:v, x:u] = False
    return found


def extensive(polygons):
    # A large interpolated patch is worse than the fallback geometry.
    canvas = Image.new("L", (SIZE, SIZE))
    ctx = ImageDraw.Draw(canvas)
    for points in polygons:
        ctx.polygon([round(v * SIZE / 1000) for v in points], fill=255)
    return np.asarray(canvas).mean() > 255 * 0.12


def collect(db, masks, snapshot, keys, audit):
    counts = Counter()
    changes = {}
    complete = set()
    for key, digest, boxes in db.execute(
        "SELECT wall,digest,boxes FROM candidates WHERE snapshot=? AND version=1 ORDER BY wall",
        (snapshot,),
    ):
        if key not in keys:
            continue
        complete.add(key)
        regions = list(proposals(json.loads(boxes)))
        if not regions:
            continue
        f = keys[key]
        old = audit["masks"].get(key)
        if old and old[0] != f["photo"]:
            raise ValueError("Stale mask " + key)
        row = masks.execute(
            "select digest,mask from openings where snapshot=? and version=1 and wall=?",
            (snapshot, key),
        ).fetchone()
        raw = (WORLD / "photos" / (key + ".webp")).read_bytes()
        if not row or row[0] != digest or hashlib.sha256(raw).hexdigest() != digest:
            raise ValueError("Mismatched photo " + key)
        obstruction = (
            np.frombuffer(zlib.decompress(row[1]), np.uint8).reshape(2, SIZE, SIZE)[1]
            >> 4
        )
        with Image.open(io.BytesIO(raw)) as im:
            if im.size != (f["w"], f["h"]):
                raise ValueError("Unexpected photo size")
            pixels = np.asarray(im.convert("RGBA").resize((SIZE, SIZE)))
        cleaned = obscured(pixels, obstruction, regions, old[1] if old else [])
        if cleaned:
            counts.update(kind for kind, _ in cleaned)
            changes[key] = [f["photo"], [p for _, p in cleaned]]
    print(
        "Checked",
        len(complete),
        "of",
        len(keys),
        "Changed",
        len(changes),
        "Objects",
        dict(counts),
    )
    if complete != keys.keys():
        raise ValueError("Missing detections")
    return changes


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--prepare", action="store_true")
    parser.add_argument("--database", type=Path, default=CACHE / "signs.sqlite3")
    parser.add_argument(
        "--openings", type=Path, default=Path(".cache/lights/openings.sqlite3")
    )
    args = parser.parse_args()
    marker, photos, audit, excluded, _ = catalog()
    snapshot = audit["manifest"]
    keys = {
        k: f
        for k, f in photos.items()
        if k not in audit["hidden"] and f["photo"] not in excluded.get(k, [])
    }
    if args.prepare:
        CACHE.mkdir(parents=True, exist_ok=True)
        (CACHE / "signs.json").write_text(
            json.dumps({"manifest": snapshot, "keys": sorted(keys)})
        )
        return
    with (
        sqlite3.connect(args.database.resolve().as_uri() + "?mode=ro", uri=True) as db,
        sqlite3.connect(
            args.openings.resolve().as_uri() + "?mode=ro", uri=True
        ) as masks,
    ):
        changes = collect(db, masks, snapshot, keys, audit)
    hidden = {k: v[0] for k, v in changes.items() if extensive(v[1])}
    for k in hidden:
        del changes[k]
    result = {
        "audit": marker["audit"],
        "checked": len(keys),
        "masks": changes,
        "hidden": hidden,
    }
    Path("src/foreground.json").write_text(
        json.dumps(result, separators=(",", ":")) + "\n"
    )


if __name__ == "__main__":
    main()
