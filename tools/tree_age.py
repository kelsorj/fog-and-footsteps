"""Join dated young trees to the city's original 10 cm grid before any moves."""

import json
from collections import Counter
from datetime import date
from pathlib import Path

import numpy as np
import requests

URL = "https://data.sf.gov/resource/tkzw-k3nq.json"


def young_trees(rows, xy, as_of):
    # A newer tree at the same coordinates can coexist in the inventory
    # with the one it replaced. Do not guess which record is current.
    count = Counter(map(tuple, xy))
    result = []
    for r, pt in zip(rows, xy, strict=True):
        if count[tuple(pt)] > 1 or not r.get("planteddate"):
            continue
        planted = date.fromisoformat(r["planteddate"][:10])
        months = (as_of.year - planted.year) * 12 + as_of.month - planted.month
        # Some recent inventory entries are transplants with large trunks.
        if planted <= as_of and months < 60 and 0 < float(r.get("mapdbh") or 0) <= 6:
            result.append([int(r["treeid"]), *pt, months])
    return sorted(result)


def main():
    from geo import local

    rows = []
    for offset in range(0, 400000, 40000):
        url = (
            URL + "?$select=treeid,latitude,longitude,planteddate,mapdbh,data_as_of"
            "&$where=latitude%20is%20not%20null%20and%20longitude%20is%20not%20null"
            "&$order=treeid&$limit=40000&$offset=" + str(offset)
        )
        page = requests.get(url, timeout=60)
        page.raise_for_status()
        batch = page.json()
        rows.extend(batch)
        if len(batch) < 40000:
            break
    if len({r["treeid"] for r in rows}) != len(rows) or len(batch) >= 40000:
        raise ValueError("Incomplete or overlapping tree inventory pages")
    as_of = date.fromisoformat(max(r["data_as_of"][:10] for r in rows))
    x, z = local(
        [float(r["longitude"]) for r in rows], [float(r["latitude"]) for r in rows]
    )
    xy = np.round(np.column_stack([x, z]), 1).tolist()
    records = young_trees(rows, xy, as_of)
    print(as_of, len(rows), len(records))
    if not records:
        raise ValueError("No matching planting dates")
    Path("tools/tree_years.json").write_text(
        json.dumps(
            dict(
                source=URL,
                asOf=str(as_of),
                inventory=len(rows),
                fields=["treeid", "x", "z", "months"],
                trees=records,
            ),
            separators=(",", ":"),
        )
        + "\n"
    )


if __name__ == "__main__":
    main()
