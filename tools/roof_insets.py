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

# In the 2022 overview comparison these game roofs kept their original
# material, had ambiguous outlines, or showed no color improvement.
# Only apply these exclusions to the tall buildings in this source.
RETAIN = {
    "0000139",
    "0000484",
    "0000699",
    "0000703",
    "0000826",
    "0000836",
    "0000845",
    "0000873",
    "0000934",
    "0000939",
    "0001223",
    "0001414",
    "0001441",
    "0001520",
    "0001964",
    "0002083",
    "0002321",
    "0002567",
    "0002653",
    "0002725",
    "0002875",
    "0003014",
    "0003487",
    "0003976",
}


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


def tall_estimate(rgb, interior, core):
    """Reject roofs where displacement could move the sample onto a neighbor."""
    band = interior & ~core
    if core.sum() < 48 or band.sum() < 32:
        return "small interior", 0
    # The near edge can include other buildings or a wall. Require independent
    # agreement between the deep interior and the surrounding inset strip.
    center, strip = rgb[core], rgb[band]
    if center.std(axis=0).mean() > 32 or strip.std(axis=0).mean() > 41:
        return "high variation", 0
    if np.abs(center.mean(axis=0) - strip.mean(axis=0)).max() > 16:
        return "inconsistent bands", 0
    for zone in (center, strip):
        reason, color = estimate(zone, slice(None))
        if not color:
            return reason, 0
    return estimate(rgb, core)


def sample(shape, cache, nested=(), *, height=0):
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
    if height > 20:
        # These are conservative sample offsets, not a camera correction.
        margin = 1 + height * 0.18
        return tall_estimate(
            rgb,
            sh.contains_xy(shape.buffer(-margin / 2, quad_segs=1), x, z),
            sh.contains_xy(shape.buffer(-margin, quad_segs=1), x, z),
        )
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
    tall = Counter()
    extra = {}
    cache = OrderedDict()
    index = sh.STRtree(rings)
    for i, (key, shape, height) in enumerate(zip(ids, rings, heights, strict=True)):
        displaced = rows[key][2] == "parallax risk"
        if not displaced and rows[key][2] not in {"mixed surface", "small sample"}:
            continue
        if not key.isdigit() or key in omit or int(key) in original:
            reason, tint = "reserved or removed", 0
        elif (
            not (20 < height <= 55 if displaced else 2.2 <= height <= 20)
            or shape.area < 23
        ):
            reason, tint = "size or height", 0
        else:
            nested = (
                rings[j] for j in index.query(shape, predicate="contains") if i != j
            )
            reason, tint = sample(shape, cache, nested, height=height)
        if displaced and tint and key in RETAIN:
            reason, tint = "retained after comparison", 0
        results[reason] += 1
        if displaced:
            tall[reason] += 1
        if tint:
            extra[int(key)] = tint
    if results["missing coverage"]:
        raise ValueError("Incomplete source tiles. Rebuild the base roof survey")
    merged = original | extra
    report = {
        "source": URL,
        "credit": "USDA NAIP 2022 via California Department of Fish and Wildlife",
        "method": "1 m samples inside offsets of 0.5 m and 1.2 m. Above 20 m through 55 m require matching bands at half and full depth of 1 m plus 18% of height. Excludes nested footprints. One estimated RGB per roof.",
        "tallSubset": dict(sorted(tall.items())),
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
