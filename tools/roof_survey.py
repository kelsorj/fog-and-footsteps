"""Audit footprints against USDA NAIP 2022 RGB via CDFW. No wall inference.

Request one 1 m overview per occupied 3 km square, with margin for corners.
Retain imagery locally, publish per-footprint summary values and source credit.
"""

import json
import time
from io import BytesIO
from pathlib import Path

import numpy as np
import requests
import shapely as sh
from geo import utm
from PIL import Image
from street_survey import OUT, WORLD, footprints

URL = "https://gis.wildlife.ca.gov/images/rest/services/Base_Remote_Sensing/NAIP_2022/ImageServer/exportImage"
STEP, PAD = 3000, 140
SIZE = STEP + PAD * 2
CACHE = OUT / "naip"


def request_tile(path, bounds, size):
    if not path.exists():
        time.sleep(0.5)
        response = requests.get(
            URL,
            params={
                "bbox": ",".join(map(str, bounds)),
                "bboxSR": 26910,
                "imageSR": 26910,
                "size": f"{size},{size}",
                "format": "jpg",
                "f": "image",
            },
            timeout=75,
        )
        response.raise_for_status()
        im = Image.open(BytesIO(response.content))
        if im.size != (size, size) or im.mode != "RGB":
            raise ValueError("Unexpected NAIP region")
        im.verify()
        path.write_bytes(response.content)
    return np.asarray(Image.open(path))


def tile(x, y):
    return request_tile(
        CACHE / f"{x}_{y}.jpg", (x - PAD, y - PAD, x + STEP + PAD, y + STEP + PAD), SIZE
    )


def native_check(poly, x, y):
    # When the overview grid misses a narrow feature, check native 60 cm
    # pixel centers. A partial sample is evidence only, never a roof color.
    x, y = round(x), round(y)
    image = request_tile(
        CACHE / f"detail_{x}_{y}.jpg", (x - 30, y - 30, x + 30, y + 30), 100
    )
    r, c = np.mgrid[0:100, 0:100]
    pixels = image[
        sh.contains_xy(poly, x - 30 + (c + 0.5) * 0.6, y + 30 - (r + 0.5) * 0.6)
    ]
    return pixels[(pixels.max(axis=1) > 15) & (pixels.min(axis=1) < 254)]


def classify(pixels, height):
    if not len(pixels):
        return "no pixels", 0
    if len(pixels) < 9:
        return "small sample", 0
    if height > 20:
        return "parallax risk", 0
    dark, center, light = np.percentile(pixels, [15, 50, 85], axis=0)
    r, g, b = center
    if g > r * 1.12 and g > b * 1.12:
        return "possible vegetation", 0
    if center.mean() < 63 or center.mean() > 244:
        return "exposure", 0
    if (light - dark).mean() > 58 or center.max() - center.min() > 105:
        return "mixed surface", 0
    return "tone estimate", int(r) * 65536 + int(g) * 256 + int(b)


def aerial_record(poly, center, reason, tone):
    """Local-only outline relative to the pixel crop's rounded UTM center.

    Screen coordinates point south. Preserve the sub-meter difference between
    the actual footprint and the rounded center, especially for sheds.
    """
    e, n = np.rint(center).astype(int).tolist()
    ring = np.asarray(poly.exterior.coords)[:-1]
    offsets = (ring - [e, n]) * [1, -1]
    return [e, n, reason, tone, offsets.round(2).tolist()]


def main():
    CACHE.mkdir(parents=True, exist_ok=True)
    ids, polys, heights = footprints()
    polys = sh.transform(polys, utm, interleaved=False)
    centers = sh.get_coordinates(sh.point_on_surface(polys))
    tiles = np.floor(centers / STEP).astype(int) * STEP
    rows = {}
    tones = []
    for x, y in np.unique(tiles, axis=0):
        image = tile(x, y)
        ii = np.where((tiles[:, 0] == x) & (tiles[:, 1] == y))[0]
        print(x, y, len(ii), flush=True)
        west, south, east, north = sh.bounds(polys[ii]).T
        # Sample the interior. Skip the roof perimeter, very dark shadows,
        # blank pixels and areas outside the image. Count each pixel once.
        a, b = np.meshgrid(np.linspace(0.15, 0.85, 7), np.linspace(0.15, 0.85, 7))
        e = np.floor(west[:, None] + a.ravel() * (east - west)[:, None]) + 0.5
        n = np.floor(south[:, None] + b.ravel() * (north - south)[:, None]) + 0.5
        col = (e - x + PAD).astype(int)
        row = (y + STEP + PAD - n).astype(int)
        valid = sh.contains_xy(polys[ii, None], e, n)
        valid &= (col >= 0) & (col < SIZE) & (row >= 0) & (row < SIZE)
        for j, i in enumerate(ii):
            samples = np.unique((row[j] * SIZE + col[j])[valid[j]])
            if not len(samples):
                # Very thin and concave outlines may miss the interior grid.
                c0, c1 = (
                    max(0, int(west[j] - x + PAD)),
                    min(SIZE, int(east[j] - x + PAD) + 1),
                )
                r0, r1 = (
                    max(0, int(y + STEP + PAD - north[j])),
                    min(SIZE, int(y + STEP + PAD - south[j]) + 1),
                )
                rr, cc = np.mgrid[r0:r1, c0:c1]
                inside = sh.contains_xy(
                    polys[i], cc + x - PAD + 0.5, y + STEP + PAD - rr - 0.5
                )
                samples = (rr * SIZE + cc)[inside]
            pixels = image.reshape(-1, 3)[samples]
            pixels = pixels[(pixels.max(axis=1) > 15) & (pixels.min(axis=1) < 254)]
            reason, tone = classify(pixels, heights[i])
            if reason == "no pixels" and len(native_check(polys[i], *centers[i])):
                reason = "narrow footprint"
            if tone and ids[i].isdigit():
                tones.append((int(ids[i]), tone))
            rows[ids[i]] = aerial_record(polys[i], centers[i], reason, tone)
    stats = {
        s: sum(v[2] == s for v in rows.values())
        for s in sorted({v[2] for v in rows.values()})
    }
    stats.setdefault("no pixels", 0)
    print(stats)
    tmp = CACHE / "index.tmp"
    tmp.write_text(json.dumps(rows, separators=(",", ":"), allow_nan=False))
    tmp.replace(CACHE / "index.json")
    np.array(sorted(tones), dtype="<u4").tofile(WORLD / "roof-tones.bin")
    Path("docs/roof-survey.json").write_text(
        json.dumps(
            {
                "source": URL,
                "credit": "USDA NAIP 2022 via California Department of Fish and Wildlife",
                "dataset": "https://publish.data.ca.gov/dataset/naip-2022-60cm-california",
                "change": "Derived median colors from 1 m RGB overviews in EPSG:26910. Checked missed outlines at 60 cm.",
                "screened": len(ids),
                "uniqueTonesById": len(tones),
                "results": stats,
            },
            indent=2,
        )
        + "\n"
    )


if __name__ == "__main__":
    main()
