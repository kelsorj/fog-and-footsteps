"""Recover a representative tint when a sparse roof sample straddles several surfaces.

Run after roof_survey.py. Keep the original screening results for frontage
analysis. Only numerical survey IDs with no existing tint are eligible.
"""

import json
from collections import Counter, OrderedDict
from pathlib import Path

import numpy as np
import shapely as sh
from render_survey import sample_image
from roof_survey import CACHE, URL
from street_survey import WORLD, footprints, read


def estimate(rgb, inset):
    """Reject exposed edges, deep shadows, greenery and unstable interiors."""
    core = rgb[inset].astype(np.float64)
    if len(core) < 12:
        return "small interior", 0
    r, g, b = core.T
    usable = (
        (core.min(axis=1) > 40)
        & (core.max(axis=1) < 249)
        & ((g <= r * 1.105) | (g <= b * 1.105))
        & (np.ptp(core, axis=1) < 85)
    )
    if usable.mean() < 0.82:
        return "obstruction or exposure", 0
    core = core[usable]
    mean = core.mean(axis=0)
    if not 71 <= mean.mean() <= 230 or np.ptp(mean) > 65:
        return "exposure or saturation", 0
    if core.std(axis=0).mean() > 52:
        return "high variation", 0
    whole = rgb.mean(axis=0)
    if np.abs(mean - whole).mean() > 23:
        return "inconsistent edges", 0
    # Keep the dominant interior response but allow for lighter and darker
    # roof sections near the eaves. This estimates one tint for the roof.
    r, g, b = np.rint(0.75 * mean + 0.25 * whole).astype(int).tolist()
    return "additional tint", (r << 16) | (g << 8) | b


def sample(shape, cache, nested=()):
    west, north, east, south = (round(v) for v in shape.bounds)
    x, z = np.meshgrid(np.arange(west, east) + 0.5, np.arange(north, south) + 0.5)
    inside = sh.contains_xy(shape.buffer(-0.5, quad_segs=1), x, z)
    # A separate roof inside the ring has its own survey ID and tint.
    # Mask its pixels without shrinking the surrounding eave a second time.
    for inner in nested:
        inside &= ~sh.intersects_xy(inner, x, z)
    x, z = x[inside], z[inside]
    if len(x) < 12:
        return "small interior", 0
    rgb = sample_image(x, z, cache)
    if np.any(rgb.max(axis=1) <= 15):
        return "missing coverage", 0
    return estimate(rgb, sh.contains_xy(shape.buffer(-1.2, quad_segs=1), x, z))


def main():
    ids, rings, heights = footprints()
    rows = read(CACHE / "index.json")
    if set(rows) != set(ids):
        raise ValueError("Rebuild the base roof survey for the current city")
    original = {int(k): row[3] for k, row in rows.items() if k.isdigit() and row[3]}
    omit = {"0015294", "0168809"}
    for layer in ("open-spaces", "islands", "waterfront"):
        omit.update(read(WORLD / (layer + ".json"))["omit"])
    results = Counter()
    extra = {}
    cache = OrderedDict()
    index = sh.STRtree(rings)
    for i, (key, shape, height) in enumerate(zip(ids, rings, heights, strict=True)):
        if rows[key][2] not in {"mixed surface", "small sample"}:
            continue
        if not key.isdigit() or key in omit or int(key) in original:
            results["reserved or removed"] += 1
            continue
        if height < 2.2 or height > 20 or shape.area < 23:
            results["size or height"] += 1
            continue
        nested = (rings[j] for j in index.query(shape, predicate="contains") if i != j)
        reason, tint = sample(shape, cache, nested)
        results[reason] += 1
        if tint:
            extra[int(key)] = tint
    if results["missing coverage"]:
        raise ValueError("Incomplete source tiles. Rebuild the base roof survey")
    merged = original | extra
    report = {
        "source": URL,
        "credit": "USDA NAIP 2022 via California Department of Fish and Wildlife",
        "method": "1 m samples inside offsets of 0.5 m and 1.2 m. Excludes nested footprints. One estimated RGB per roof.",
        "original": len(original),
        "screened": sum(results.values()),
        "results": dict(sorted(results.items())),
        "combined": len(merged),
    }
    print(report, flush=True)
    pairs = np.array(sorted(merged.items()), dtype="<u4")
    file = WORLD / "roof-tones.bin"
    tmp = file.with_suffix(".tmp")
    pairs.tofile(tmp)
    tmp.replace(file)
    Path("docs/roof-insets.json").write_text(json.dumps(report, indent=2) + "\n")


if __name__ == "__main__":
    main()
