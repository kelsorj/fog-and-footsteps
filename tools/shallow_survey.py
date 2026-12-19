"""Revisit narrow nine-meter defaults with three denser levels of the USGS survey."""

import gzip
import json
from pathlib import Path

import numpy as np
import shapely as sh

from flat_roofs import terrain
from geo import utm
from imagery import city_pages
from lidar_survey import fetch
from low_survey import cloud
from neighborhoods import low_structures
from roof_profiles import protected
from street_survey import WORLD, read


def cap(ground, median, peak, low, high, train, check):
    # The median may be from a courtyard. Protect roofs and canopy by testing
    # the upper tail separately in the fit and the unused, denser EPT level.
    if not (
        0 < median <= 2 < peak <= 8
        and 0 < low <= high <= low + 1.6
        and abs(high - ground) <= 1.5
        and len(train) >= 10
        and len(check) >= 30
    ):
        return
    a, b = [np.percentile(points, [50, 90, 97]) - high for points in (train, check)]
    y, test = a[0], b[0]
    if not (
        0.18 <= y <= 2.3
        and 0.15 <= test <= 2.3
        and abs(y - test) <= 0.4
        and abs(y + high - ground - median) <= 1.15
        and max(a[1], b[1]) <= 3.3
        and max(a[2], b[2]) <= 4.5
    ):
        return
    return dict(
        height=round(min(float(y), 2), 2),
        fit=[len(train), *a.round(3).tolist()],
        check=[len(check), *b.round(3).tolist()],
    )


def main():
    lots = [
        b
        for tile in read(WORLD / "index.json")["tiles"]
        for b in read(WORLD / (tile + ".json"))["b"]
        if abs(b["top"] - b["base"] - 9) < 0.01
    ]
    lidar = json.loads(gzip.decompress(Path("public/audit/lidar.json.gz").read_bytes()))
    city = {}

    def pages():
        for page in city_pages():
            for row in page:
                if all(row.get(k) for k in ("gnd_min_m", "hgt_median_m", "peak_1st_m")):
                    g = float(row["gnd_min_m"])
                    city[row["sf16_bldgid"].split(".")[-1]] = (
                        g,
                        float(row["hgt_median_m"]),
                        round(float(row["peak_1st_m"]) - g, 2),
                    )
            yield page

    prior = read(Path("docs/low-survey.json"))["sites"]
    original = low_structures(pages(), lots, lidar, prior)
    excluded = (
        protected(include_low=False)
        | original.keys()
        | set(read(WORLD / "flat-roofs.json"))
        | set(read(WORLD / "roof-profiles.json"))
    )
    selected = []
    for b in lots:
        key = b["id"]
        if key in excluded or key not in lidar:
            continue
        g, h, peak = city.get(b.get("sourceId", key), (0, 0, 0))
        if not 0 < h <= 2 or abs(g - b["base"]) >= 0.15:
            continue
        ring = sh.Polygon(b["p"])
        if ring.is_valid and ring.area < 150 and ring.buffer(-0.18).area > 0.5:
            selected.append((b, g, h, peak, ring))
    if not selected:
        raise ValueError("No default-height sites")
    rings = np.array([r[-1] for r in selected])
    low, high, mean = terrain(rings)
    outlines = sh.buffer(
        sh.transform(rings, utm, interleaved=False), -0.18, join_style="mitre"
    )
    meta = read(fetch("ept.json"))
    train, extra, check = [cloud(meta, outlines, [level]) for level in (7, 8, 9)]
    sites, errors = {}, []
    for j, (b, g, h, peak, _) in enumerate(selected):
        result = cap(
            g, h, peak, low[j], high[j], np.concatenate((train[j], extra[j])), check[j]
        )
        if not result:
            continue
        top = float(np.median(check[j]))
        errors.append(
            [
                abs(max(high[j] + 2, mean[j] + 9) - top),
                abs(high[j] + result["height"] - top),
            ]
        )
        sites[b["id"]] = dict(
            source=[b["base"], b["top"], b["p"]],
            median=round(h, 2),
            peak=peak,
            **result,
        )
    if not sites:
        raise ValueError("No matched defaults")
    before, after = np.median(errors, axis=0)
    report = dict(
        source="DataSF ynuv-fyni and USGS CA_SanFrancisco_1_B23",
        defaults=len(lots),
        sampled=len(selected),
        installed=len(sites),
        medianAbsoluteErrorMeters=dict(
            before=round(float(before), 3), after=round(float(after), 3)
        ),
    )
    print(report)
    report["sites"] = sites
    Path("docs/shallow-survey.json").write_text(
        json.dumps(report, separators=(",", ":"), allow_nan=False) + "\n"
    )


if __name__ == "__main__":
    main()
