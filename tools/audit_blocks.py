"""Join individual survey footprints to 2020 Census blocks in UTM zone 10N."""

import gzip
import json
from pathlib import Path

import numpy as np
import requests
import shapely as sh

from geo import utm
from street_survey import footprints

URL = "https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/tigerWMS_Census2020/MapServer/10/query"
COUNTY = "STATE='06' AND COUNTY='075'"
CACHE = Path(".cache/blockAudit")


def fetch(file, **query):
    path = CACHE / file
    if not path.exists():
        response = requests.get(URL, params={**query, "f": "json"}, timeout=90)
        response.raise_for_status()
        data = response.json()
        if "error" in data or data.get("exceededTransferLimit"):
            raise ValueError(str(data)[:300])
        path.write_bytes(response.content)
    return json.loads(path.read_bytes())


def blocks(county, prefix="", **region):
    CACHE.mkdir(parents=True, exist_ok=True)
    ids = sorted(fetch(prefix + "ids.json", where=county, returnIdsOnly="true", **region)["objectIds"])
    for i in range(0, len(ids), 400):
        batch = ids[i : i + 400]
        data = fetch(
            prefix + f"{i}.json",
            **region, where=county + f" AND OBJECTID BETWEEN {batch[0]} AND {batch[-1]}",
            outFields="GEOID", outSR=26910, geometryPrecision=2,
        )
        if len(data["features"]) != len(batch):
            raise ValueError(f"Missing Census block in batch {i}")
        for feature in data["features"]:
            # ArcGIS rings are either exterior parts or holes. Even-odd fill
            # preserves islands and nested exclusions independent of winding.
            poly = sh.GeometryCollection()
            for ring in feature["geometry"]["rings"]:
                poly = poly.symmetric_difference(sh.make_valid(sh.Polygon(ring)))
            yield feature["attributes"]["GEOID"], poly


def main():
    # The game extends a few streets into San Mateo County. Keep its
    # buildings in the total and identify their actual county.
    margin = blocks("STATE='06' AND COUNTY='081'", "margin-",
                    geometry="-122.495,37.70,-122.39,37.715",
                    inSR=4326, geometryType="esriGeometryEnvelope",
                    spatialRel="esriSpatialRelIntersects")
    names, areas = zip(*sorted([*blocks(COUNTY), *margin]))
    assert len(set(names)) == len(names)
    ids, lots, _ = footprints()
    points = sh.transform(sh.point_on_surface(lots), utm, interleaved=False)
    i, j = sh.STRtree(areas).query(points, predicate="covered_by")
    matches = np.zeros(len(ids), dtype=int)
    # Reserve zero for gaps and ambiguous boundaries. Never silently move
    # outliers to the nearest block or drop them from the city denominator.
    unique = np.bincount(i, minlength=len(ids)) == 1
    matches[i[unique[i]]] = j[unique[i]] + 1
    survey = json.loads(gzip.decompress(Path("public/audit/streets.json.gz").read_bytes()))
    assert sorted(ids) == sorted(b[0] for s in survey["segments"] for b in s[10])
    data = {"blocks": ["Unassigned", *names], "byId": dict(sorted(zip(ids, matches.tolist())))}
    out = Path("public/audit/blocks.json.gz")
    out.write_bytes(gzip.compress(json.dumps(data, separators=(",", ":")).encode(), mtime=0))
    print(len(ids), "footprints,", len(set(matches) - {0}), "occupied blocks,", sum(~unique), "unassigned")
    for k in ["0011349", "0001136", "0059157", "0001900", "0060287"]:
        print(k, data["blocks"][data["byId"][k]])


if __name__ == "__main__":
    main()
