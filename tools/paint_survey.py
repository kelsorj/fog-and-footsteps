"""Recover paint colors from separated wall areas without restoring rejected textures.

Run tools/remote/paint_masks.sh on the sealed deliveries first. The SQLite
input stores only masks and image digests. Use the local catalog for all
measurements, including alpha coverage on reconstructed walls.
"""

import argparse
import hashlib
import io
import json
import math
import sqlite3
import zlib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import minimum_filter
from wall_tones import FACADES, SIZE, WORLD, read, sample

CACHE = Path(".cache/paint")
VERSION = 1


def eligible(key, face, audit, excluded):
    if face["license"] != "CC-BY-SA-4.0" or face["photo"] in excluded.get(key, ()):
        return False
    rule = audit["hidden"].get(key)
    if rule and (
        rule[0] != face["photo"]
        or set(rule[1:])
        - {"traffic", "obstruction", "structure", "fragment", "sky", "street"}
    ):
        return False
    return (
        min(face["w"], face["h"]) >= 110
        and face["w"] >= 0.23 * face["h"]
        and math.dist(face["a"], face["b"]) >= 2.5
        and 3.1 <= face["roof"] - face["bottom"] <= 32
    )


def swatch(image, mask):
    # Do not scale occluded colors into a valid area. Erode the predicted
    # mask and discard any downsampled cell overlapping a transparent pixel.
    wall = minimum_filter(mask, size=13)
    window = (22, 43, 298, 217)
    central = wall[43:217, 22:298]
    if central.mean() < 0.48 or min(central[:87].mean(), central[87:].mean()) < 0.30:
        return
    pixels = image.convert("RGBA").resize((320, 320), Image.Resampling.BOX)
    clear = wall & (np.asarray(pixels)[:, :, 3] == 255)
    target = SIZE, SIZE
    valid = (
        np.asarray(
            Image.fromarray(clear.astype("uint8") * 255)
            .crop(window)
            .resize(target, Image.Resampling.BOX)
        )
        == 255
    )
    rgb = np.asarray(
        pixels.convert("RGB").crop(window).resize(target, Image.Resampling.BOX),
        dtype=np.int16,
    )
    for axis in (0, 1):
        diff = np.max(abs(np.diff(rgb, axis=axis)), axis=2) > 13
        if axis == 0:
            valid[1:] &= ~diff
            valid[:-1] &= ~diff
        else:
            valid[:, 1:] &= ~diff
            valid[:, :-1] &= ~diff
    if valid.mean() < 0.28:
        return
    # Disjoint vertical strips must have the same dominant light color.
    first = sample(rgb, valid, 0)
    if first is None:
        return
    second = sample(rgb, valid, 1)
    if second is None:
        return
    delta = first - second
    if max(abs(delta)) > 14 or np.ptp(delta) > 10:
        return
    # Further check that the same material occurs above and below the
    # middle of the sampled band. Single patches like blinds can dominate.
    color = np.rint((first + second) / 2).astype(int)
    d = rgb - color
    like = valid & (np.max(abs(d), axis=2) <= 26) & (np.ptp(d, axis=2) <= 19)
    if like.mean() < 0.135 or min(like[:48].sum(), like[48:].sum()) < 220:
        return
    return (
        int(color @ [65536, 256, 1]),
        round(100 * like.mean()),
        round(float(np.mean(abs(delta))), 2),
    )


def inspect(job):
    key, face, digest, size, data = job
    if size != 320:
        raise ValueError("Wrong segmentation scale")
    wall = np.unpackbits(np.frombuffer(zlib.decompress(data), dtype=np.uint8)).reshape(
        (size, size)
    )
    if wall[43:217, 22:298].mean() < 0.48:
        return
    raw = (WORLD / "photos" / (key + ".webp")).read_bytes()
    if hashlib.sha256(raw).hexdigest() != digest:
        raise ValueError("Stale painted surface " + key)
    with Image.open(io.BytesIO(raw)) as im:
        if im.size != (face["w"], face["h"]):
            raise ValueError("Changed image dimensions " + key)
        return swatch(im, wall)


def catalog():
    marker = read(WORLD / "revision.json")
    raw = (FACADES / "audit" / (marker["audit"] + ".json")).read_bytes()
    if hashlib.sha256(raw).hexdigest() != marker["audit"]:
        raise ValueError("Changed review digest")
    audit = json.loads(raw)
    source = (WORLD / "photos.json").read_bytes()
    if hashlib.sha256(source).hexdigest() != audit["manifest"]:
        raise ValueError("Source digest mismatch")
    survey = json.loads(source)
    original = read(WORLD / "wall-tones.json")
    if (
        any(t["revision"] != marker["revision"] for t in (survey, audit, original))
        or original["audit"] != marker["audit"]
    ):
        raise ValueError("Mismatched survey revision")
    excluded = read(FACADES / "reviewed/reviewed.json")["excluded"]
    photos = {k: f for tile in survey["catalog"].values() for k, f in tile.items()}
    return marker, photos, audit, excluded, original


def measure(db, photos, audit, excluded, partial):
    rows = {
        key: (sha, size, mask)
        for key, sha, size, mask in db.execute(
            "SELECT wall,digest,size,mask FROM paint WHERE snapshot=? AND version=?",
            (audit["manifest"], VERSION),
        )
    }
    if (
        rows.keys() - photos.keys()
        or not rows
        or (not partial and rows.keys() != photos.keys())
    ):
        raise ValueError(f"Incomplete wall survey {len(rows)} of {len(photos)}")
    engine = hashlib.sha256(
        Path(__file__).read_bytes()
        + Path(__file__).with_name("wall_tones.py").read_bytes()
    ).hexdigest()
    ident = (audit["manifest"], VERSION, engine)
    cache = sqlite3.connect(CACHE / "measure.sqlite3")
    cache.execute(
        "CREATE TABLE IF NOT EXISTS samples(snapshot TEXT, version INTEGER, engine TEXT, wall TEXT, digest TEXT, value TEXT, PRIMARY KEY(snapshot,version,engine,wall))"
    )
    seen = {
        k: (sha, json.loads(val))
        for k, sha, val in cache.execute(
            "SELECT wall,digest,value FROM samples WHERE snapshot=? AND version=? AND engine=?",
            ident,
        )
    }
    jobs = []
    done = {}
    for key, (sha, size, data) in rows.items():
        if not eligible(key, photos[key], audit, excluded):
            continue
        digest = hashlib.sha256(
            sha.encode() + size.to_bytes(4, "big") + data
        ).hexdigest()
        if key in seen and seen[key][0] == digest:
            done[key] = seen[key][1]
            continue
        jobs.append(((key, photos[key], sha, size, data), digest))
    print("Available, cached, to measure", len(rows), len(done), len(jobs), flush=True)
    with ThreadPoolExecutor(max_workers=5) as pool:
        for j in range(0, len(jobs), 512):
            batch = jobs[j : j + 512]
            with cache:
                for ((key, *_), digest), result in zip(
                    batch, pool.map(inspect, [job for job, d in batch]), strict=True
                ):
                    done[key] = result
                    cache.execute(
                        "INSERT OR REPLACE INTO samples VALUES(?,?,?,?,?,?)",
                        (*ident, key, digest, json.dumps(result)),
                    )
            if j % 2048 == 0:
                print(j + len(batch), len(jobs), flush=True)
    cache.close()
    return done


def additions(done, photos, original):
    baseline = original["colors"]
    protected = {k.split("-")[0] for k in baseline}
    fresh = {}
    overlap = []
    errors = []
    for key, result in sorted(done.items()):
        if result is None:
            continue
        rgb, support, diff = result
        if key in baseline:
            previous = baseline[key][1]
            overlap.append(
                sum(
                    abs(((previous >> n) & 255) - ((rgb >> n) & 255))
                    for n in (0, 8, 16)
                )
                / 3
            )
        if key.split("-")[0] in protected:
            continue
        fresh[key] = [photos[key]["photo"], rgb, support]
        errors.append(diff)
    stats = {
        "checked": len(done),
        "overlap": len(overlap),
        "medianOverlapDifference": round(float(np.median(overlap)), 2)
        if overlap
        else None,
        "newWalls": len(fresh),
        "newBuildings": len({k.split("-")[0] for k in fresh}),
        "medianStripDifference": round(float(np.median(errors)), 2) if errors else None,
    }
    return fresh, stats


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--partial",
        action="store_true",
        help="Cache measurements without publishing a release.",
    )
    args = parser.parse_args()
    marker, photos, audit, excluded, original = catalog()
    db = sqlite3.connect(f"file:{CACHE}/paint.sqlite3?mode=ro", uri=True)
    done = measure(db, photos, audit, excluded, args.partial)
    db.close()
    fresh, stats = additions(done, photos, original)
    print(stats)
    if args.partial:
        return
    if not fresh or catalog() != (marker, photos, audit, excluded, original):
        raise ValueError("No measurements or wall sources changed during measurement")
    info = {
        "version": VERSION,
        "manifest": audit["manifest"],
        "revision": marker["revision"],
        "audit": marker["audit"],
    }
    report = {
        **info,
        "panels": len(photos),
        **stats,
        "withheldTextures": sum(k in audit["hidden"] for k in fresh),
    }
    (WORLD / "wall-paint.json").write_text(
        json.dumps({**info, "colors": fresh}, separators=(",", ":")) + "\n"
    )
    Path("docs/paint-survey.json").write_text(json.dumps(report, indent=2) + "\n")


if __name__ == "__main__":
    main()
