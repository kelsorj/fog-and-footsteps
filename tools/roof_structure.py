"""Compare spatial detail in every game roof with the 2022 NAIP overview.

Run after tools/render-tiles.mjs. The numerical ledger is independent of the
street and visual logs. Never turn a low difference into a verified building.
"""

import argparse
import hashlib
import json
from collections import Counter, OrderedDict
from functools import lru_cache
from pathlib import Path

import numpy as np
import shapely as sh
from geo import utm
from render_survey import SIZE, capture, sample_image
from roof_survey import URL
from street_survey import WORLD, footprints, read

RENDERS = Path(".cache/building-audit/renders")
COLUMNS = [
    "id",
    "points",
    "sourcePixels",
    "maskedPct",
    "pixelError",
    "structureError",
    "photoSpan",
    "gameSpan",
    "finding",
    "sha256",
    "perimeterSamples",
    "photoEdges",
    "gameEdges",
    "alignedEdges",
    "perimeterSha256",
]


def compare(photo, game, source_pixels):
    """Inputs are corresponding, unscaled RGB triplets in row-major order."""
    if not len(photo) or photo.shape != game.shape or (photo.max(axis=1) <= 15).any():
        raise ValueError("Empty or incomplete imagery")
    r, g, b = photo.astype(float).T
    usable = (photo.min(axis=1) > 40) & (photo.max(axis=1) < 249)
    usable &= (g <= r * 1.09) | (g <= b * 1.09)
    fraction = usable.mean()
    # For a heavily masked roof, retain the raw measurements but abstain.
    if fraction < 0.8:
        usable[:] = True
    a, b = photo[usable].astype(float), game[usable].astype(float)
    error = np.abs(a - b).mean()
    # Remove a uniform color offset. A bright wing at the wrong end of an
    # equally bright roof will still score a large spatial disagreement.
    delta = (a - b).mean(axis=1)
    spatial = np.abs(delta - delta.mean()).mean()
    spans = np.ptp(
        np.percentile(np.stack([a, b]).mean(axis=2), [10, 90], axis=1), axis=0
    )
    if source_pixels < 16:
        finding = "small"
    elif fraction < 0.8:
        finding = "exposure/green"
    elif spans[0] - spans[1] >= 36 and spatial >= 15:
        finding = "less variation in game"
    elif spans[1] - spans[0] >= 36 and spatial >= 15:
        finding = "more variation in game"
    elif spatial >= 18:
        finding = "pattern difference"
    elif error >= 25:
        finding = "tone difference"
    else:
        finding = "below thresholds"
    digest = hashlib.sha256(photo.tobytes() + game.tobytes()).hexdigest()
    return [
        len(photo),
        source_pixels,
        round(100 * (1 - fraction)),
        *[round(float(v), 1) for v in (error, spatial, *spans)],
        finding,
        digest,
    ]


def interior(shape):
    x, z, u, v = (round(a) for a in shape.bounds)
    i, j = np.meshgrid(np.arange(x, u) + 0.5, np.arange(z, v) + 0.5)
    keep = sh.contains_xy(shape.buffer(-0.8, quad_segs=1), i, j)
    if keep.any():
        return i[keep], j[keep]
    return sh.get_coordinates(shape.representative_point()).T


def transects(shape):
    """Four metre profiles perpendicular to the exterior, one per two metres."""
    points = sh.get_coordinates(shape.exterior)
    vectors = np.diff(points, axis=0)
    lengths = np.linalg.norm(vectors, axis=1)
    counts = np.floor(lengths / 2).astype(int)
    sides = np.repeat(np.arange(len(counts)), counts)
    if not len(sides):
        return np.empty((2, 0))
    j = np.arange(len(sides)) - (counts.cumsum() - counts)[sides]
    v = vectors[sides]
    mid = points[sides] + v * ((j + 0.5) / counts[sides])[:, None]
    normal = v[:, ::-1] * [-1, 1] / lengths[sides, None]
    samples = mid[:, None, :] + np.arange(-2, 3)[None, :, None] * normal[:, None, :]
    return samples.reshape(-1, 2).T


def edges(photo, game):
    """Compare the strongest visible edge along each profile, regardless of sign."""

    def peaks(rgb):
        changes = np.abs(np.diff(rgb.astype(float).reshape(-1, 5, 3), axis=1)).mean(
            axis=2
        )
        return changes.max(axis=1) >= 25, changes.argmax(axis=1)

    visible, reference = peaks(photo)
    drawn, rendered = peaks(game)
    clear = (photo.max(axis=1).reshape(-1, 5) > 15).all(axis=1)
    both = visible & drawn & clear
    aligned = both & (np.abs(reference - rendered) <= 1)
    return [
        int(clear.sum()),
        int((visible & clear).sum()),
        int((drawn & clear).sum()),
        int(aligned.sum()),
        hashlib.sha256(photo.tobytes() + game.tobytes()).hexdigest(),
    ]


def measure(run):
    ids, shapes, _ = footprints()
    known = set(read(WORLD / "index.json")["tiles"])
    cache = OrderedDict()

    @lru_cache(70)
    def tile(i, j):
        key = f"{i}_{j}"
        if key not in known:
            return None
        return capture(RENDERS / run / (key + ".png")).reshape(SIZE, 2, SIZE, 2, 3)

    for k, shape in sorted(zip(ids, shapes), key=lambda item: item[1].bounds[1]):
        sx, sz = interior(shape)
        ex, ez = transects(shape)
        x, z = np.concatenate((sx, ex)), np.concatenate((sz, ez))
        npts = len(sx)
        photo = sample_image(x, z, cache)
        # The game sample is the mean of a square of four half-metre pixels.
        gx, gz = np.floor(x).astype(int), np.floor(z).astype(int)
        game = np.empty_like(photo)
        for i in np.unique(gx // SIZE):
            for j in np.unique(gz // SIZE):
                mask = (gx // SIZE == i) & (gz // SIZE == j)
                if not mask.any():
                    continue
                pixels = tile(i, j)
                if pixels is None:
                    if mask[:npts].any():
                        raise ValueError(f"{k} has samples outside the render set")
                    photo[mask] = 0
                    game[mask] = 0
                    continue
                game[mask] = np.rint(
                    pixels[gz[mask] % SIZE, :, gx[mask] % SIZE].mean(axis=(1, 2))
                )
        e, n = utm(sx, sz)
        distinct = len(
            np.unique(np.floor(e).astype("i8") * 10000000 + np.floor(n).astype("i8"))
        )
        yield [
            k,
            *compare(photo[:npts], game[:npts], distinct),
            *edges(photo[npts:], game[npts:]),
        ]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("run", help="complete local render set name")
    args = parser.parse_args()
    rows = []
    for row in measure(args.run):
        rows.append(row)
        if len(rows) % 10000 == 0:
            print(len(rows), flush=True)
    rows.sort()
    meta = {
        "reference": "USDA NAIP 2022 via CDFW",
        "source": URL,
        "render": args.run,
        "method": "tools/roof_structure.py",
        "columns": COLUMNS,
        "counts": dict(sorted(Counter(row[8] for row in rows).items())),
    }
    print(meta, flush=True)
    dest = Path("docs/roof-structure.json")
    with dest.with_suffix(".tmp").open("w") as f:
        f.write(json.dumps(meta, indent=2)[:-2] + ',\n  "rows": [\n')
        for i, row in enumerate(rows):
            f.write((",\n" if i else "") + json.dumps(row, separators=(",", ":")))
        f.write("\n  ]\n}\n")
    dest.with_suffix(".tmp").replace(dest)


if __name__ == "__main__":
    main()
