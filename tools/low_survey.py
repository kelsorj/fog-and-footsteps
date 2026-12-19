"""Recheck small DataSF features that defaulted to nine metres in the game.

The two disjoint EPT samples are from the same 2023 USGS flight. They can
rule out a tall structure without telling us what is under a tree canopy.
The output augments the existing low-structure layer at open-space bake time.
"""
import gzip
import json
from pathlib import Path

import numpy as np
import shapely as sh

from flat_roofs import terrain
from geo import utm
from imagery import city_pages
from lidar_survey import CACHE, collect, fetch, nodes, samples
from neighborhoods import low_structures
from roof_profiles import protected
from street_survey import WORLD, read


def estimate(median, peak, low, high, train, check):
    """All heights relative to city ground. The game extrudes from the highest corner."""
    if not (0 < median <= 2 < peak <= 3.5 and high - low < 1.25 and abs(high) < 1.25):
        return
    if len(train) < 8 or len(check) < 25:
        return
    fit, upper = np.percentile(train, [50, 95])
    test, upper_test = np.percentile(check, [50, 95])
    if not (0.1 < fit <= 2.5 and median - 0.8 <= fit <= peak + 0.35
            and 0.1 < test <= 2.5 and abs(fit - test) <= 0.4
            and max(upper, upper_test) <= 3.2):
        return
    # The simple cap is limited to 2 m. Reject steep grades or a cap
    # that would miss the withheld median by more than half a metre.
    height = min(2, round(float(fit - high), 2))
    if height < 0.2 or abs(high + height - test) > 0.5:
        return
    return dict(height=height, fit=[len(train), round(float(fit), 3), round(float(upper), 3)],
                check=[len(check), round(float(test), 3), round(float(upper_test), 3)])


def cloud(meta, outlines, levels):
    paths = list(nodes(meta, levels, outlines))
    collect([p for p in paths if not (CACHE / (p + ".laz")).exists()])
    owners, z = samples(paths, outlines, np.arange(len(outlines)))
    order = np.argsort(owners)
    counts = np.bincount(owners, minlength=len(outlines))
    return np.split(z[order].astype(float), np.cumsum(counts)[:-1])


def main():
    lots = [b for tile in read(WORLD / "index.json")["tiles"]
            for b in read(WORLD / (tile + ".json"))["b"]
            if abs(b["top"] - b["base"] - 9) < 0.01]
    lidar = json.loads(gzip.decompress(Path("public/audit/lidar.json.gz").read_bytes()))
    city = {}
    def pages():
        for page in city_pages():
            for row in page:
                if all(row.get(k) for k in ("gnd_min_m", "hgt_median_m", "peak_1st_m")):
                    g = float(row["gnd_min_m"])
                    city[row["sf16_bldgid"].split(".")[-1]] = (
                        g, float(row["hgt_median_m"]), round(float(row["peak_1st_m"]) - g, 2))
            yield page

    existing = low_structures(pages(), lots, lidar)
    excluded = protected(include_low=False) | set(read(WORLD / "flat-roofs.json")) | set(read(WORLD / "roof-profiles.json"))
    selected = []
    screened = 0
    for b in lots:
        key = b["id"]
        if key in existing:
            continue
        ground, median, peak = city.get(b.get("sourceId", key), (0, 0, 0))
        ring = sh.Polygon(b["p"])
        if not (0 < median <= 2 and peak < 10 and ring.area < 150):
            continue
        screened += 1
        if (key in excluded or not ring.is_valid or not 2 < peak <= 3.5
                or abs(b["base"] - ground) >= 0.15 or ring.buffer(-0.28).is_empty):
            continue
        selected.append((b, ground, median, peak, ring))

    rings = np.array([r[-1] for r in selected])
    low, high, mean = terrain(rings)
    outlines = sh.buffer(sh.transform(rings, utm, interleaved=False), -0.28, join_style="mitre")
    meta = read(fetch("ept.json"))
    coarse, extra, check = [cloud(meta, outlines, levels) for levels in (range(7), [7], [8])]
    sites, errors = {}, []
    for j, (b, ground, median, peak, _) in enumerate(selected):
        if low[j] <= 0:
            continue
        test = check[j] - ground
        result = estimate(median, peak, low[j] - ground, high[j] - ground,
                          np.concatenate((coarse[j], extra[j])) - ground, test)
        if result is None:
            continue
        top = float(np.median(check[j]))
        errors.append([abs(max(high[j] + 2, mean[j] + 9) - top), abs(high[j] + result["height"] - top)])
        sites[b["id"]] = dict(source=[b["base"], b["top"], b["p"]], median=round(median, 2),
                              peak=peak, **result)
    if not sites:
        raise ValueError("No measured structures")
    before, after = np.median(errors, axis=0)
    report = dict(source="DataSF ynuv-fyni and USGS CA_SanFrancisco_1_B23",
                  screened=screened, sampled=len(rings), installed=len(sites),
                  medianAbsoluteErrorMeters=dict(before=round(float(before), 3), after=round(float(after), 3)))
    print(report)
    report["sites"] = sites
    Path("docs/low-survey.json").write_text(json.dumps(report, separators=(",", ":"), allow_nan=False) + "\n")


if __name__ == "__main__":
    main()
