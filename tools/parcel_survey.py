"""Cross-check footprint use against DataSF's CC0 parcel-level snapshot.

Retain group parcels as context only. Multi-building lots and small accessory
structures cannot safely inherit the parcel's use for automatic rendering.
"""

import json
import time
from collections import Counter
from pathlib import Path

import numpy as np
import requests
import shapely as sh
from geo import local
from street_survey import DATA, OUT, WORLD, assign, footprints, geometry, read

URL = "https://data.sf.gov/resource/c5ge-t6pj.json"
FIELDS = "the_geom,ludb_id,resunits,cie,med,mips,retail,pdr,visitor,garage,parking_lo,open_space,geography_type,data_as_of"
CATEGORIES = [
    "Unknown",
    "Residential",
    "Mixed retail",
    "Retail",
    "Industrial",
    "Institutional",
    "Office",
    "Medical",
    "Visitor",
    "Garage",
    "Open space",
    "Parking",
    "Mixed use",
]
CACHE = OUT / "land-use"


def pages():
    CACHE.mkdir(parents=True, exist_ok=True)
    size = 10000
    seen = set()
    for offset in range(0, 500000, size):
        path = CACHE / f"{offset}.json"
        if not path.exists():
            time.sleep(0.5)
            r = requests.get(
                URL,
                params={
                    "$select": FIELDS,
                    "$order": "ludb_id",
                    "$limit": size,
                    "$offset": offset,
                },
                timeout=90,
            )
            r.raise_for_status()
            rows = r.json()
            path.write_bytes(r.content)
        else:
            rows = json.loads(path.read_bytes())
        for row in rows:
            if row["ludb_id"] in seen:
                raise ValueError("Inconsistent parcel snapshot")
            seen.add(row["ludb_id"])
        yield rows
        print(len(seen), "parcels", flush=True)
        if len(rows) < size:
            return


def category(row):
    residential = float(row.get("resunits", 0)) > 0
    uses = [
        float(row.get(k, 0)) for k in ("retail", "pdr", "cie", "mips", "med", "visitor")
    ]
    if sum(uses) > 0:
        if residential:
            return 2 if uses[0] else 12
        return uses.index(max(uses)) + 3 if max(uses) >= sum(uses) * 0.8 else 12
    if residential:
        return 1
    for i, key in enumerate(("garage", "open_space", "parking_lo"), 9):
        if row.get(key):
            return i
    return 0


def main():
    rows = [r for page in pages() for r in page if r.get("the_geom")]
    dates = sorted({r["data_as_of"] for r in rows})
    if len(dates) != 1:
        raise ValueError("Mixed parcel dates")
    parcels = sh.transform(
        sh.from_geojson([json.dumps(r.pop("the_geom")) for r in rows]),
        local,
        interleaved=False,
    )
    invalid = ~sh.is_valid(parcels)
    parcels[invalid] = sh.buffer(parcels[invalid], 0)
    ids, buildings, _ = footprints()
    original = buildings.copy()
    invalid = ~sh.is_valid(buildings)
    buildings[invalid] = sh.buffer(buildings[invalid], 0)
    i, j = sh.STRtree(parcels).query(buildings, predicate="intersects")
    overlap = sh.area(sh.intersection(buildings[i], parcels[j]))
    area = sh.area(buildings)
    ratio = overlap / np.maximum(0.01, area[i])
    # Require a majority overlap. Avoid ambiguous, overlapping parcel polys.
    hits = np.bincount(i[ratio > 0.5], minlength=len(ids))
    match = (hits[i] == 1) & (ratio > 0.5)
    counts = np.bincount(j[match], minlength=len(rows))
    use = {}
    for k in np.flatnonzero(match):
        a, b = i[k], j[k]
        row = rows[b]
        kind = category(row)
        strict = (
            row.get("geography_type") == "parcel"
            and counts[b] == 1
            and ratio[k] > 0.85
            and area[a] > 45
            and kind in [2, 3, 4, 5, 6, 7, 8, 9]
        )
        use[ids[a]] = [
            CATEGORIES[kind],
            round(ratio[k] * 100),
            bool(strict),
            row["ludb_id"],
        ]
    print(Counter(r["geography_type"] for r in rows))
    (CACHE / "index.json").write_text(json.dumps(use, separators=(",", ":")))
    selected = [
        ix
        for ix, key in enumerate(ids)
        if key.isdigit() and use.get(key, [0, 0, False])[2] and not invalid[ix]
    ]
    lines = np.array([geometry(r["line"]) for r in read(DATA / "roads.json")])
    _, distances, _, targets = assign(lines, original[selected])
    eligible = []
    blocked = sh.STRtree(buildings)
    for ix, gap, target in zip(selected, distances, targets):
        if gap > 32:
            continue
        ring = np.asarray(original[ix].exterior.coords)
        delta = np.diff(ring, axis=0)
        width = np.linalg.norm(delta, axis=1)
        mid = (ring[1:] + ring[:-1]) / 2
        to_road = target - mid
        distance = np.linalg.norm(to_road, axis=1)
        normal = np.column_stack((-delta[:, 1], delta[:, 0])) / np.maximum(
            0.01, width[:, None]
        )
        facing = np.sum(normal * to_road, axis=1) / np.maximum(0.01, distance)
        score = np.where(
            (width >= 3.5) & (facing > 0.65) & (distance < 40),
            np.minimum(14, width) * facing - distance * 0.25,
            -np.inf,
        )
        edge = int(np.argmax(score))
        if not np.isfinite(score[edge]):
            continue
        line = sh.LineString([mid[edge] + normal[edge] * 0.07, target])
        if len(blocked.query(line, predicate="intersects")):
            continue
        key = ids[ix]
        kind = CATEGORIES.index(use[key][0])
        eligible.append((int(key), edge * 256 + kind))
    np.array(sorted(eligible), dtype="<u4").tofile(WORLD / "parcel-uses.bin")
    stats = {
        "source": URL,
        "license": "CC0",
        "date": dates[0][:10],
        "parcels": len(rows),
        "footprints": len(ids),
        "matched": len(use),
        "uses": Counter(v[0] for v in use.values()),
        "frontageCandidates": Counter(CATEGORIES[v % 256] for _, v in eligible),
    }
    Path("docs/parcel-survey.json").write_text(json.dumps(stats, indent=2) + "\n")
    print(stats)


if __name__ == "__main__":
    main()
