"""Optional public KartaView metadata for gaps in the street index.

© Grab and KartaView Contributors, CC BY-SA 4.0. https://kartaview.org/terms
Cache just public photo references and camera geometry. A coverage tile or
the existence of a sequence is never enough to identify a matching view.
"""

import csv
import json
import math
import time
from collections import Counter
from pathlib import Path

import numpy as np
import requests
from geo import local
from PIL import Image
from pyproj import Transformer
from scipy.spatial import cKDTree

ROOT = Path(".cache/building-audit")
CACHE = ROOT / "karta"
# Leave room for interactive requests under the anonymous 100/hour quota.
LIMIT = 78


def regions():
    from coverage import DATA, SIZE, N, X, Y

    geo = Transformer.from_crs(26910, 4326, always_xy=True)
    refs = json.loads((ROOT / "naip/index.json").read_bytes())
    with (ROOT / "missing.csv").open() as file:
        rows = [
            r
            for r in csv.DictReader(file)
            if r["unobstructed_street"] or r["street"] == "OCEAN AVE"
        ]
    if not rows:
        return []
    xy = np.array([refs[r["building"]][:2] for r in rows])
    lon, lat = geo.transform(*xy.T)
    xp = ((lon + 180) / 360 * N - X) * SIZE
    yp = ((1 - np.arcsinh(np.tan(np.radians(lat))) / np.pi) / 2 * N - Y) * SIZE
    grid = []
    for path in sorted(DATA.glob("*.png")):
        parts = path.stem.split("-")
        if (
            len(parts) != 2
            or not all(p.isdigit() for p in parts)
            or not path.stat().st_size
        ):
            continue
        x, y = map(int, parts)
        with Image.open(path) as im:
            v, u = np.nonzero(np.asarray(im)[:, :, 3])
        grid.append(np.column_stack((u + (x - X) * SIZE, v + (y - Y) * SIZE)))
    if not grid:
        raise ValueError("Run npm run coverage first")
    d = cKDTree(np.concatenate(grid)).query(np.column_stack([xp, yp]))[0]
    # Rank clusters by missing footprints close to mapped coverage, with
    # Ocean first. The mask is a request priority, not a street view.
    tiles = [(int(-a * 250), int(b * 300)) for a, b in zip(lon, lat)]
    counts = Counter(t for t, c in zip(tiles, d) if c < 18)
    ocean = [t for t, row in zip(tiles, rows) if row["street"] == "OCEAN AVE"]
    return list(dict.fromkeys(ocean + [t for t, val in counts.most_common()]))


def collect():
    CACHE.mkdir(exist_ok=True)
    ledger = CACHE / "requests.txt"
    with requests.Session() as session:
        for x, y in regions():
            file = CACHE / f"{x}-{y}.json"
            if file.exists():
                continue
            now = time.time()
            recent = (
                [float(t) for t in ledger.read_text().split() if float(t) > now - 3600]
                if ledger.exists()
                else []
            )
            if len(recent) >= LIMIT:
                break
            ledger.write_text("\n".join(map(str, [*recent, now])))
            resp = session.get(
                "https://api.kartaview.org/2.0/photo/",
                params={
                    "nwLat": round((y + 1) / 300 + 0.00065, 6),
                    "nwLng": round(-(x + 1) / 250 - 0.00082, 6),
                    "seLat": round(y / 300 - 0.00065, 6),
                    "seLng": round(-x / 250 + 0.00082, 6),
                    "itemsPerPage": 150,
                },
                timeout=15,
            )
            resp.raise_for_status()
            rows = resp.json()["result"]["data"]
            cameras = [
                [
                    r["id"],
                    r["sequenceId"],
                    r["sequenceIndex"],
                    float(r["lng"]),
                    float(r["lat"]),
                    float(r["heading"]),
                    r["shotDate"][:10],
                ]
                for r in rows
                if r["heading"] is not None
                and r["visibility"] == "public"
                and r["status"] == "active"
                and r["projection"] == "PLANE"
                and r["autoImgProcessingResult"] == "BLURRED"
                and r["shotDate"]
                and float(r["gpsAccuracy"] or "100") <= 10
            ]
            file.write_text(json.dumps(cameras))
            print(x, y, len(cameras), "candidate cameras", flush=True)
            time.sleep(0.7)


def reliable(rows):
    # An old phone compass can disagree with the direction of travel by
    # 90 degrees or more. Require both adjacent frames on a straight run.
    if not rows:
        return []
    xy = np.column_stack(local(*np.array([r[3:5] for r in rows]).T))
    frames = {(r[1], int(r[2])): p for r, p in zip(rows, xy)}
    result = []
    for (photo, seq, index, _, _, heading, date), p in zip(rows, xy):
        if not 0 <= heading <= 360:
            continue
        start = frames.get((seq, int(index) - 1))
        end = frames.get((seq, int(index) + 1))
        if start is None or end is None:
            continue
        angle = math.radians(heading - 80.96)
        forward = np.array([math.cos(angle), math.sin(angle)])

        def aligned(v, forward=forward):
            d = math.hypot(*v)
            return 1.5 <= d <= 30 and forward @ v > d * math.cos(math.radians(20))

        if aligned(p - start) and aligned(end - p):
            result.append((p, heading, f"karta/{seq}/{index}/{photo}/{date}"))
    return result


def candidates():
    rows = {
        r[0]: r
        for f in sorted(CACHE.glob("*.json"))
        for r in json.loads(f.read_bytes())
    }
    return reliable(list(rows.values()))


if __name__ == "__main__":
    collect()
    print(
        len(candidates()), "frames with consistent heading. Rebuild streets and checks."
    )
