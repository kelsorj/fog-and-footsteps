"""Group independent review reasons by building and by DataSF neighborhood.

This is an evidence queue. No geometry check is a human verification.
"""

import csv
import gzip
import json
from collections import Counter
from pathlib import Path

import numpy as np
import shapely as sh
from lidar_survey import elevation_check, publish_summary
from scipy.ndimage import map_coordinates
from street_survey import OUT, WORLD, footprints, read

PUBLIC = Path("public/audit")
REASONS = {
    1: "Check outline",
    2: "Parking or open space parcel",
    4: "Story count mismatch",
    8: "Possible raised base",
    16: "Nonresidential frontage",
    32: "No majority parcel",
    64: "Roof obscured or mixed",
    128: "No street reference",
    256: "Outside base terrain",
    512: "Straddles terrain edge",
    1024: "Lidar elevation mismatch",
    2048: "Sparse or missing lidar",
}


def terrain_status(polys):
    """Mirror the bilinear grid sampling for ordinary building vertices.
    Custom decks and sculpted shorelines may override this base terrain.
    """
    x, z, w, h, step = read(WORLD / "index.json")["grid"]
    grid = np.fromfile(WORLD / "relief.bin", dtype="<i2").reshape(h, w).astype(float)
    points, owners = sh.get_coordinates(polys, return_index=True)
    u, v = ((points - [x, z]) / step).T
    land = map_coordinates(grid, [v, u], order=1, mode="nearest") > 0
    count = np.bincount(owners[land], minlength=len(polys))
    total = np.bincount(owners, minlength=len(polys))
    return np.where(count == 0, 256, np.where(count < total, 512, 0))


def main():
    ids, polys, _ = footprints()
    terrain = dict(zip(ids, terrain_status(polys).tolist()))
    bad = {ids[i] for i in np.flatnonzero(~sh.is_valid(polys))}
    uses = read(OUT / "land-use/index.json")
    stories = read(OUT / "stories/index.json")
    roofs = read(OUT / "naip/index.json")
    front = set(np.fromfile(WORLD / "parcel-uses.bin", dtype="<u4")[::2])
    survey = json.loads(gzip.decompress((PUBLIC / "streets.json.gz").read_bytes()))
    elevations = json.loads(gzip.decompress((PUBLIC / "lidar.json.gz").read_bytes()))
    if set(ids) != set(elevations):
        raise ValueError("Rebuild lidar index before generating flags")
    areas = {n: Counter() for n in survey["districts"]}
    flags = {}
    rejected = []
    for cnn, street, district, *_, members in survey["segments"]:
        name = survey["districts"][district]
        totals = areas[name]
        totals["segments"] += 1
        for bid, side, _, _, _, lead, *rest in members:
            use = uses.get(bid, [None])[0]
            story = stories.get(bid, [0, 0, None])[2]
            roof = roofs[bid][2]
            value = terrain[bid]
            if bid in bad:
                value |= 1
            if use in ("Open space", "Parking"):
                value |= 2
            if story == "review":
                value |= 4
            elif story == "possible raised base":
                value |= 8
            if bid.isdigit() and int(bid) in front:
                value |= 16
            if not use:
                value |= 32
            if roof in ("mixed surface", "possible vegetation"):
                value |= 64
            if not lead:
                value |= 128
            count, _, spread, delta = elevations[bid]
            status = elevation_check(count, spread, delta)
            if status == "check elevation":
                value |= 1024
            elif status in ("sparse", "no sample"):
                value |= 2048
            flags[bid] = value
            totals["footprints"] += 1
            if lead:
                totals["street leads"] += 1
                if lead & 32:
                    totals["upper wall only"] += 1
            elif rest:
                totals["gaps with sightline"] += 1
            else:
                totals["other gaps"] += 1
            reasons = []
            for mask, reason in REASONS.items():
                if mask & value:
                    totals[reason] += 1
                    reasons.append(reason)
            if reasons:
                rejected.append(
                    (
                        name,
                        street,
                        side,
                        bid,
                        " / ".join(reasons),
                        f"http://127.0.0.1:5175/survey.html#{cnn}/{bid}",
                    )
                )
    if set(ids) != set(flags):
        raise ValueError("Rebuild the street index before generating flags")
    publish_summary(elevations, {bid for bid, value in flags.items() if not value & 128})
    labels = [
        "segments",
        "footprints",
        "street leads",
        "upper wall only",
        "gaps with sightline",
        "other gaps",
        *REASONS.values(),
    ]
    with (PUBLIC / "neighborhoods.csv").open("w", newline="") as f:
        wr = csv.writer(f, lineterminator="\n")
        wr.writerow(["District by primary street midpoint", *labels])
        for name, totals in sorted(areas.items()):
            wr.writerow([name, *[totals[k] for k in labels]])
        counts = sum(areas.values(), Counter())
        wr.writerow(["Total", *[counts[k] for k in labels]])
    with (OUT / "review.csv").open("w", newline="") as f:
        wr = csv.writer(f)
        wr.writerow(["neighborhood", "street", "side", "building", "reasons", "survey"])
        wr.writerows(rejected)
    listing = {k: v for k, v in flags.items() if v}
    (PUBLIC / "review.json.gz").write_bytes(
        gzip.compress(
            json.dumps(
                {"reasons": REASONS, "flags": listing}, separators=(",", ":")
            ).encode(),
            mtime=0,
        )
    )
    print(len(flags), "screened", len(listing), "with review flags", counts)


if __name__ == "__main__":
    main()
