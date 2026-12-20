"""Find broad changes in roof finish along low, elongated building footprints.

Run after roof_insets.py. Keep one continuous roof and split its color only
where two consistent interior samples meet across the full width.
"""

import json
from collections import Counter, OrderedDict
from pathlib import Path

import numpy as np
import shapely as sh
from geo import utm
from render_survey import sample_image
from roof_survey import URL
from street_survey import DISTRICT, WORLD, footprints, read

# The wider 2022 image shows shadows, foliage or other shapes that the
# transverse model would mistake for a second finish. See aerial-checks.json.
UNCERTAIN = {
    "0002302",
    "0003776",
    "0007574",
    "0007692",
    "0008254",
    "0009202",
    "0009663",
    "0010468",
    "0010685",
    "0011745",
    "0011795",
    "0012160",
    "0012232",
    "0012807",
    "0015516",
    "0016712",
    "0017567",
    "0019246",
    "0019396",
    "0019571",
    "0019808",
    "0019911",
    "0023353",
    "0024432",
    "0024530",
    "0024960",
    "0026673",
    "0026930",
    "0027415",
    "0027628",
    "0029108",
    "0029179",
    "0029710",
    "0032316",
    "0032441",
    "0032927",
    "0034723",
    "0034891",
    "0036643",
    "0039071",
    "0039744",
    "0042414",
    "0044425",
    "0046069",
    "0046391",
    # Compact roofs with ambiguous edges or possible shadow in the wider view.
    "0002272",
    "0002751",
    "0004003",
    "0007774",
    "0008179",
    "0012324",
    "0018741",
    "0020901",
    "0023055",
    "0032474",
    "0033297",
    "0033694",
    "0035340",
    "0035427",
    "0036568",
    "0039289",
    "0041369",
    "0042443",
    "0045504",
    "0053033",
    "0053442",
    "0054612",
    "0054920",
    "0055105",
    "0058315",
    "0059537",
    "0059778",
    "0060322",
    "0062148",
    "0062485",
    "0062695",
    "0062859",
    "0064566",
    "0065328",
    "0072155",
    "0076584",
    "0081744",
    "0084292",
    "0086876",
    # Additional narrow or lower-contrast roofs with shadows, trees or unclear breaks.
    "0000468",
    "0011571",
    "0012236",
    "0014295",
    "0014402",
    "0016724",
    "0018128",
    "0021795",
    "0023422",
    "0024076",
    "0024893",
    "0025948",
    "0026164",
    "0026625",
    "0030774",
    "0032678",
    "0032785",
    "0033506",
    "0033516",
    "0035715",
    "0036341",
    "0036456",
    "0036854",
    "0039024",
    "0039248",
    "0041117",
    "0041146",
    "0041440",
    "0041489",
    "0043063",
    "0043125",
    "0045040",
    "0045289",
    "0046078",
    "0046886",
    "0047803",
    "0050447",
    "0051120",
    "0051889",
    "0053685",
    "0053990",
    "0056829",
    "0058580",
    "0059599",
    "0059766",
    "0060094",
    "0060408",
    "0060935",
    "0061925",
    "0062870",
    "0062950",
    "0063268",
    "0064770",
    "0065188",
    "0065278",
    "0066833",
    "0067731",
    "0070373",
    "0071182",
    "0073231",
    "0074926",
    "0076534",
    "0079543",
    "0080891",
    "0084852",
    "0087756",
    "0088332",
    "0088495",
    "0089013",
    "0089983",
    "0090867",
    "0092364",
    "0093831",
    "0097954",
    "0099236",
    "0103600",
    "0107600",
}


def boundary(points, axis, cut):
    """Require exactly two crossings away from vertices, including the wrap edge."""
    offsets = points @ axis - cut
    if np.min(np.abs(offsets)) < 0.08:
        return None
    ends = np.roll(offsets, -1)
    edges = np.flatnonzero(offsets * ends < 0)
    if len(edges) != 2:
        return None
    fractions = offsets[edges] / (offsets[edges] - ends[edges])
    # The run between edges starts on the side after the first crossing.
    i, j = edges.tolist()
    return [i, round(float(fractions[0]), 6), j, round(float(fractions[1]), 6)], ends[
        i
    ] < 0


MIN_TRAIN_SIDE = 23
MIN_VALIDATION = 24


def fit(u, v, rgb, train):
    """Fit one transverse seam using independent source pixels for validation."""
    if np.count_nonzero(~train) < MIN_VALIDATION:
        return "small validation set", None
    r, g, b = rgb.T
    clear = (
        (rgb.min(axis=1) > 40)
        & (rgb.max(axis=1) < 249)
        & ((g <= r * 1.09) | (g <= b * 1.09))
        & (np.ptp(rgb, axis=1) < 85)
    )
    if clear.mean() < 0.91:
        return "obstructed", None
    use = np.flatnonzero(train & clear)
    if len(use) < 2 * MIN_TRAIN_SIDE or np.std(rgb[use].mean(axis=1)) < 17:
        return "small or uniform", None

    # Test metre intervals. The drop in squared error from splitting one
    # average is proportional to the two group sizes and squared contrast.
    u0 = u.min()
    section = np.floor(u[use] - u0).astype(int)
    count = np.bincount(section).cumsum()[:-1]
    other = len(use) - count
    cuts = np.arange(len(count)) + 1
    possible = (
        (count >= max(MIN_TRAIN_SIDE, len(use) * 0.21))
        & (other >= max(MIN_TRAIN_SIDE, len(use) * 0.21))
        & (cuts >= 6)
        & (u.max() - u0 - cuts >= 6)
    )
    if not possible.any():
        return "insufficient length", None
    total = np.array(
        [np.bincount(section, channel[use]).cumsum() for channel in rgb.T]
    ).T
    contrast = total[:-1] / np.maximum(1, count[:, None]) - (
        total[-1] - total[:-1]
    ) / np.maximum(1, other[:, None])
    gain = count * other * np.square(contrast).sum(axis=1)
    cut = u0 + cuts[np.argmax(np.where(possible, gain, -1))]
    before = u < cut
    left, right = [np.median(rgb[use[mask[use]]], axis=0) for mask in (before, ~before)]
    if np.abs(left - right).mean() < 39:
        return "weak contrast", None
    for side, tint in ((before, left), (~before, right)):
        if not 78 <= tint.mean() <= 228 or np.ptp(tint) > 52:
            return "unreliable exposure", None
        # Confirm each finish on both sides of the long axis. Shadows along
        # one eave, skylights and small patches must not determine the split.
        for stripe in (v < 0, v >= 0):
            sel = side & stripe
            sample = rgb[sel & clear & ~train]
            if (
                len(sample) < 5
                or clear[sel].mean() < 0.85
                or np.abs(sample - tint).mean() > 19
            ):
                return "inconsistent width", None
    single = np.median(rgb[use], axis=0)
    paired = np.where(before[:, None], left, right)
    old = np.abs(rgb[~train] - single).mean()
    new = np.abs(rgb[~train] - paired[~train]).mean()
    if old - new < 9 or new > 0.64 * old:
        return "weak validation", None
    return "accepted", (cut, left, right)


def packed(values):
    r, g, b = np.rint(values).astype(int).tolist()
    return (r << 16) | (g << 8) | b


def measure(shape, axis, cache):
    west, north, east, south = (round(v) for v in shape.bounds)
    x, z = np.meshgrid(np.arange(west, east) + 0.5, np.arange(north, south) + 0.5)
    ok = sh.contains_xy(shape.buffer(-1.1, quad_segs=1), x, z)
    x, z = x[ok], z[ok]
    if len(x) < 2 * MIN_TRAIN_SIDE + MIN_VALIDATION:
        return "small interior", None
    rgb = sample_image(x, z, cache).astype(float)
    if np.any(rgb.max(axis=1) <= 15):
        raise ValueError("Missing aerial data. Rebuild the roof survey.")
    u = x * axis[0] + z * axis[1]
    v = x * axis[1] - z * axis[0]
    # Assign by source pixel, not projected game pixel, to avoid leakage
    # if adjacent game samples happen to read the same aerial pixel.
    e, n = utm(x, z)
    train = (np.floor(e) + np.floor(n)) % 3 != 0
    reason, result = fit(u, v - np.median(v), rgb, train)
    if result is None:
        return reason, None
    cut, left, right = result
    p = np.array(shape.exterior.coords)[:-1]
    match = boundary(p, axis, cut)
    if match is None:
        return "complex boundary", None
    edges, first_left = match
    colors = [packed(left), packed(right)]
    if not first_left:
        colors.reverse()
    return reason, [*p[0].tolist(), len(p), *edges, *colors]


def main():
    ids, rings, heights = footprints()
    tones = set(np.fromfile(WORLD / "roof-tones.bin", dtype="<u4")[::2].tolist())
    omit = {"0015294", "0168809", "0000139"}
    for tile in read(DISTRICT / "district.json")["tiles"]:
        omit.update(
            b["id"] for b in read(DISTRICT / (tile["id"] + ".json"))["buildings"]
        )
    for layer in ("open-spaces", "waterfront", "islands"):
        omit.update(read(WORLD / (layer + ".json"))["omit"])
    omit.update(read(WORLD / "open-spaces.json").get("yardRoofs", {}))
    omit.update(read(WORLD / "roof-profiles.json"))
    area = sh.area(rings)
    possible = np.flatnonzero(
        (heights >= 2.2)
        & (heights <= 20)
        & (area >= 98)
        & (area <= 12000)
        & sh.is_valid(rings)
    )
    # GEOS can raise a floating-point flag on collinear segments. Reject
    # degenerate outputs before treating them as four-corner rectangles.
    with np.errstate(invalid="ignore", divide="ignore"):
        boxes = sh.oriented_envelope(rings[possible])
    assert (sh.get_num_coordinates(boxes) == 5).all()
    vertices = sh.get_coordinates(boxes).reshape(-1, 5, 2)
    sides = np.diff(vertices[:, :3], axis=1)
    lengths = np.linalg.norm(sides, axis=2)
    eligible = np.flatnonzero(
        (lengths.max(axis=1) >= 13)
        & (lengths.min(axis=1) >= 5.5)
        & (lengths.max(axis=1) >= 1.15 * lengths.min(axis=1))
        & (area[possible] >= 0.81 * sh.area(boxes))
    )
    index = sh.STRtree(rings)
    cache = OrderedDict()
    counts = Counter()
    records = {}
    for j in sorted(eligible, key=lambda j: rings[possible[j]].bounds[1]):
        i = possible[j]
        k = ids[i]
        shape = rings[i]
        if k in omit or not k.isdigit() or int(k) not in tones:
            counts["reserved or no base tint"] += 1
            continue
        if (
            len(index.query(shape.buffer(-0.6, quad_segs=1), predicate="intersects"))
            != 1
        ):
            counts["overlapping outline"] += 1
            continue
        axis = sides[j, lengths[j].argmax()] / lengths[j].max()
        reason, record = measure(shape, axis, cache)
        if record and k in UNCERTAIN:
            reason, record = "uncertain in wider view", None
        counts[reason] += 1
        if record:
            records[k] = record
    report = {
        "source": URL,
        "credit": "USDA NAIP 2022 via California Department of Fish and Wildlife",
        "method": "Single change in finish across the long axis, 1.1 m inset. Require at least 24 validation samples, including five clear samples in each half of both sections. No change to roof height or outline.",
        "footprints": len(ids),
        "candidates": len(eligible),
        "results": dict(sorted(counts.items())),
    }
    print(report, flush=True)
    (WORLD / "roof-sections.json").write_text(
        json.dumps(records, sort_keys=True, separators=(",", ":")) + "\n"
    )
    Path("docs/roof-sections.json").write_text(json.dumps(report, indent=2) + "\n")


if __name__ == "__main__":
    main()
