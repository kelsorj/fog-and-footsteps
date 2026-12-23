"""Inventory SF land blocks and Recreation and Parks properties for street review."""

import csv
import gzip
import json
from pathlib import Path

import shapely as sh

from audit_blocks import CACHE, COUNTY, blocks, fetch
from geo import C, E, N, S, project, utm

PROPERTIES = "https://data.sf.gov/resource/gtr9-ntp6.json?$select=property_name,shape&$limit=3000"


def land():
    # Retain every SF block with land, even when it has no game footprints.
    ids = sorted(fetch("ids.json", where=COUNTY, returnIdsOnly="true")["objectIds"])
    areas = {}
    for i in range(0, len(ids), 1500):
        batch = ids[i : i + 1500]
        data = fetch(
            f"land-{i}.json",
            where=COUNTY + f" AND OBJECTID BETWEEN {batch[0]} AND {batch[-1]}",
            outFields="GEOID,AREALAND",
            returnGeometry="false",
        )
        for item in data["features"]:
            a = item["attributes"]
            areas[a["GEOID"]] = int(a["AREALAND"])
    if len(areas) != len(ids):
        raise ValueError("Missing Census land area")
    return {code for code, area in areas.items() if area > 0}


def location(area, playable):
    clipped = area.intersection(playable)
    if clipped.area == 0:
        return None
    pt = clipped.representative_point()
    e, n = pt.x - E, pt.y - N
    return [round(e * C + n * S), round(e * S - n * C)]


def main():
    CACHE.mkdir(parents=True, exist_ok=True)
    west, north, w, d, step = json.loads(Path("public/world/index.json").read_bytes())["grid"]
    playable = sh.transform(
        sh.box(west, north, west + (w - 1) * step, north + (d - 1) * step),
        utm,
        interleaved=False,
    )
    land_ids = land()
    codes, shapes = zip(*sorted((k, a) for k, a in blocks(COUNTY) if k in land_ids))
    tree = sh.STRtree(shapes)
    sites = {}
    source = Path(".cache/all-parks.json")
    if not source.exists():
        import requests

        response = requests.get(PROPERTIES, timeout=90)
        response.raise_for_status()
        source.write_bytes(response.content)
    for record in json.loads(source.read_bytes()):
        name = record["property_name"]
        if name in sites:
            raise ValueError("Duplicate property " + name)
        area = sh.transform(sh.geometry.shape(record["shape"]), project, interleaved=False).buffer(0)
        hits = {}
        for j in sorted(tree.query(area)):
            overlap = area.intersection(shapes[j])
            if overlap.area > 0:
                hits[codes[j]] = [round(overlap.area, 2), location(overlap, playable)]
        sites[name] = {"at": location(area, playable), "overlap": hits}
    inventory = {k: location(a, playable) for k, a in zip(codes, shapes)}
    # Use the radius of the existing curb comparison. Keep each observation
    # once even where its sample circle crosses several land blocks.
    nodes = {}
    with Path("docs/intersection-audit.csv").open() as file:
        for row in csv.DictReader(file):
            key = row["cnn"]
            if key in nodes:
                raise ValueError("Duplicate intersection " + key)
            x, z = float(row["x"]), float(row["z"])
            point = sh.Point(*utm(x, z))
            nearby = tree.query(point, predicate="dwithin", distance=21)
            nodes[key] = {
                "streets": row["streets"], "at": [round(x), round(z)],
                "status": row["status"], "blocks": sorted(codes[j] for j in nearby),
            }
    print(len(nodes), "street nodes,", sum(not n["blocks"] for n in nodes.values()), "outside SF land sample")
    data = {"land": inventory, "parks": sites, "nodes": nodes}
    path = Path("public/audit/sites.json.gz")
    path.write_bytes(gzip.compress(json.dumps(data, sort_keys=True, separators=(",", ":")).encode(), mtime=0))
    print(len(codes), "SF land blocks,", len(sites), "park properties")
    print("Outside game bounds", sum(v is None for v in inventory.values()), "blocks")
    print("No SF land overlap", [k for k, v in sites.items() if not v["overlap"]])


if __name__ == "__main__":
    main()
