"""Resume a bounded, geographically distributed pass over the indexed Mapillary cameras."""

import argparse
import json
import math
import subprocess
import time
from collections import defaultdict
from pathlib import Path

import numpy as np
from facades import census, local, mapillary_source, write
from imagery import CACHE, mapillary_photo, token

QUEUE = CACHE / "screens"
QUEUE.mkdir(exist_ok=True)


def candidates():
    # Interleave 1 km cells, then their blocks, so a small pass covers many neighborhoods.
    data = census()
    mask = data["pano"] & np.isfinite(data["heading"])
    data = data[mask]
    xy = np.column_stack(local(data["lon"], data["lat"]))
    index = {str(key): i for i, key in enumerate(data["id"])}
    cells = defaultdict(list)
    for file in sorted((CACHE / "tiles").glob("*.json")):
        tx, tz = map(int, file.stem.split("_"))
        choices = []
        for item in json.loads(file.read_text()):
            ring = item["p"]
            for e, key in item["mapillary"].items():
                i = index.get(key)
                if i is None:
                    continue
                a, b = ring[int(e)], ring[(int(e) + 1) % len(ring)]
                w = math.dist(a, b)
                h = item["top"] - item["base"]
                if w < 5 or h < 3:
                    continue
                delta = np.array(b) - a
                offset = xy[i] - (np.array(a) + b) / 2
                depth = float(offset @ [-delta[1], delta[0]]) / w
                if depth < 4:
                    continue
                angle = abs(float(delta @ offset)) / (w * depth)
                quality = float(np.nan_to_num(data["quality"][i]))
                cost = (
                    angle
                    + abs(math.log(w / 14)) * 0.36
                    + abs(math.log(h / 11)) * 0.3
                    + abs(math.log(depth / 14)) * 0.38
                    - quality * 0.64
                )
                job = {
                    "tile": file.stem,
                    "key": item["id"] + "-" + e,
                    "a": a,
                    "b": b,
                    "top": item["top"],
                    "base": item["base"],
                    "photo": key,
                    "camera": xy[i].tolist(),
                }
                choices.append((cost, job))
        for rank, (cost, job) in enumerate(sorted(choices, key=lambda v: v[0])):
            cells[tx // 4, tz // 4].append((rank, cost, job))
    jobs = []
    for rows in cells.values():
        for order, (_, cost, job) in enumerate(sorted(rows, key=lambda v: v[:2])):
            jobs.append((order, cost, job))
    return [item for _, _, item in sorted(jobs, key=lambda v: v[:2])]


def collect(limit):
    token()
    jobs = candidates()
    if not jobs:
        raise SystemExit("Build the index with npm run facades:city first.")
    by_id = defaultdict(list)
    for job in jobs:
        by_id[job["photo"]].append(job)
    count = 0
    for key, group in by_id.items():
        if count >= limit:
            break
        record = QUEUE / (key + ".json")
        if record.exists():
            continue
        started = time.monotonic()
        try:
            photo, meta, credit = mapillary_photo(key, preview=True)
            pose = mapillary_source(key, meta, credit)
            if math.dist(group[0]["camera"], [pose["x"], pose["z"]]) > 1:
                raise ValueError("changed pose")
            result = {"pose": pose, "path": str(photo), "jobs": group}
        except (KeyError, ValueError, TypeError):
            # Temporary unavailability should not permanently rule out a camera.
            count += 1
            time.sleep(0.85)
            continue
        tmp = record.with_suffix(".tmp")
        write(tmp, result)
        tmp.replace(record)
        count += 1
        if count % 20 == 0:
            print(count, "cameras checked", flush=True)
        time.sleep(max(0, 0.85 - (time.monotonic() - started)))
    print(count, "cameras attempted,", len(list(QUEUE.glob("*.json"))), "cached", flush=True)


def upgrade(limit):
    """Use full resolution only after the lower-cost preview passes screening."""
    token()
    catalog = json.loads(Path("public/world/photos.json").read_text())["catalog"]
    keys = sorted({face["photo"] for tile in catalog.values() for face in tile.values()})
    count = 0
    for key in keys:
        if count >= limit:
            break
        if (CACHE / f"mly-{key}.jpg").exists():
            continue
        count += 1
        try:
            mapillary_photo(key)
        except ValueError:
            continue
        if count % 10 == 0:
            print(count, "upgrades attempted", flush=True)
        time.sleep(0.45)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--limit",
        type=int,
        default=48,
        help="Maximum new cameras to check, zero for offline rescreening",
    )
    parser.add_argument("--collect-only", action="store_true")
    parser.add_argument(
        "--upgrade",
        action="store_true",
        help="Prefer full resolution for already approved images, within the same request budget",
    )
    args = parser.parse_args()
    from photo_worker import lock

    run_lock = lock()
    if args.limit > 0:
        (upgrade if args.upgrade else collect)(args.limit)
    if not args.collect_only:
        subprocess.run(["node", "--experimental-strip-types", "tools/screen.mjs"], check=True)
