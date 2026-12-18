"""Check building stories with public DataSF attributes. Do not download
ownership, address, valuation or sales fields. Use unambiguous parcels only.
"""

import json
import time
from collections import Counter
from pathlib import Path

import numpy as np
import requests
import shapely as sh
from street_survey import OUT, WORLD, footprints, read

CACHE = OUT / "stories"
URL = "https://data.sf.gov/resource/"
YEAR = 2025


def fetch_pages(dataset, fields, order, where):
    limit = 20000
    CACHE.mkdir(exist_ok=True, parents=True)
    for offset in range(0, 1000000, limit):
        path = CACHE / f"{dataset}-{YEAR}-{offset}.json"
        if not path.exists():
            time.sleep(0.6)
            r = requests.get(
                URL + dataset + ".json",
                params={
                    "$select": fields,
                    "$where": where,
                    "$order": order,
                    "$limit": limit,
                    "$offset": offset,
                },
                timeout=90,
            )
            r.raise_for_status()
            records = r.json()
            path.write_bytes(r.content)
        else:
            records = read(path)
        print(dataset, offset + len(records), flush=True)
        yield from records
        if len(records) < limit:
            return
    raise ValueError("Unexpected page count")


def inputs():
    parcels = list(
        fetch_pages(
            "c5ge-t6pj",
            "ludb_id,mapblklot,data_as_of",
            "ludb_id",
            "geography_type='parcel'",
        )
    )
    rolls = list(
        fetch_pages(
            "wv5m-vpq2",
            "parcel_number,number_of_stories",
            "parcel_number,row_id",
            f"closed_roll_year='{YEAR}' AND number_of_stories>0",
        )
    )
    return parcels, rolls


def decision(stories, height, kind):
    if not stories.is_integer() or stories > 10 or stories < 1:
        return "review"
    if 2.6 <= height / stories <= 4.15:
        return "compatible"
    if (
        kind == "Residential"
        and stories <= 3
        and 2.62 <= height / (stories + 1) <= 3.45
    ):
        return "possible raised base"
    return "review"


def main():
    lots, rolls = inputs()
    snapshot = read(Path("docs/parcel-survey.json"))
    if {r["data_as_of"][:10] for r in lots} != {snapshot["date"]}:
        raise ValueError("Rebuild the parcel and story caches from a common snapshot")
    attr = read(OUT / "land-use/index.json")
    counts = Counter(v[3] for v in attr.values())
    by_id = {r["ludb_id"]: r["mapblklot"] for r in lots}
    unique = Counter(r["mapblklot"] for r in lots)
    values = {r["parcel_number"]: float(r["number_of_stories"]) for r in rolls}
    if len(values) != len(rolls) or len(by_id) != len(lots):
        raise ValueError("Ambiguous record")
    ids, buildings, heights = footprints()
    valid = sh.is_valid(buildings) & (sh.area(buildings) > 45)
    records = {}
    estimates = []
    for ix, bid in enumerate(ids):
        if bid not in attr or not valid[ix]:
            continue
        kind, percent, _, uid = attr[bid]
        parcel = by_id.get(uid)
        if (
            percent < 86
            or counts[uid] != 1
            or unique[parcel] != 1
            or parcel not in values
        ):
            continue
        n = values[parcel]
        category = decision(n, heights[ix], kind)
        records[bid] = [n, round(heights[ix], 1), category]
        if category == "compatible" and bid.isdigit():
            estimates.append((int(bid), int(n)))
    (CACHE / "index.json").write_text(json.dumps(records, separators=(",", ":")))
    np.array(sorted(estimates), dtype="<u4").tofile(WORLD / "stories.bin")
    stats = {
        "source": "https://data.sf.gov/d/wv5m-vpq2",
        "license": "PDDL 1.0",
        "year": YEAR,
        "footprints": len(ids),
        "matched": len(records),
        "categories": Counter(v[2] for v in records.values()),
        "candidates": len(estimates),
    }
    Path("docs/story-survey.json").write_text(json.dumps(stats, indent=2) + "\n")
    print(stats)


if __name__ == "__main__":
    main()
