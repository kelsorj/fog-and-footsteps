"""Connect the setback garage fronts with matching rendered curb cuts.

Run after the planting bake. A cut and its approach are independent of
whether a photograph, slope or custom model overrides the estimated door.
"""

import json
from pathlib import Path

import numpy as np
import shapely as sh
from curb_openings import encode, projected_openings
from driveway_paving import approach, tile_records
from driveway_survey import DRIVES, WORLD, driveways, footprints, read
from garage_openings import free_paths, street_trees


def main():
    tiles = set(read(WORLD / "index.json")["tiles"])
    zones, centers, normals, widths, roads, _ = projected_openings(driveways())
    data, _ = encode(centers, normals, widths, tiles)
    if data != (WORLD / "curb-openings.bin").read_bytes():
        raise ValueError("Rebuild curb openings before projecting approaches")
    by_zone = dict(zip(zones, zip(centers, normals, widths)))
    ids, rings, _ = footprints()
    bad = ~sh.is_valid(rings)
    rings[bad] = sh.buffer(rings[bad], 0)
    valid = read(WORLD / "bay-garages.json")
    evidence = read(DRIVES / "bay-matches.json")
    if set(valid) != set(evidence) or len(set(evidence.values())) != len(evidence):
        raise ValueError("Rebuild bay survey before paving")
    polygons, sources = [], []
    for j, key in enumerate(ids):
        if key not in valid:
            continue
        end, code, x, z, b, c = valid[key]
        pts = sh.get_coordinates(rings[j])[:-1]
        if not np.array_equal(pts[[(code & 63) - 1, end]], [[x, z], [b, c]]):
            raise ValueError("Stale wall coordinates for " + key)
        size = (code >> 16) & 31
        width = 4.75 if size == 25 else (100 + size) / 40
        center = ((code >> 8) & 255) / 20
        zone = evidence[key]
        if zone not in by_zone:
            continue
        p = approach(np.array([x, z]), np.array([b, c]), center, width, *by_zone[zone])
        if p is not None:
            polygons.append(p)
            sources.append(j)
    reserved = list(read(DRIVES / "paving.json").values())
    polygons = np.asarray(polygons)
    sources = np.asarray(sources)
    mask = free_paths(
        polygons, sources, rings, roads, reserved, street_trees(sorted(tiles))
    )
    chosen = [ids[j] for j in sources[mask]]
    if not chosen or len(set(chosen)) != len(chosen):
        raise ValueError("Missing or duplicate paths")
    buf, count = tile_records(polygons[mask], tiles)
    (WORLD / "bay-paving.bin").write_bytes(buf)
    (DRIVES / "bay-paving.json").write_text(
        json.dumps(dict(zip(chosen, polygons[mask].tolist())))
    )
    survey = Path("docs/bay-survey.json")
    stats = read(survey)
    stats.update(projected=len(sources), paved=len(chosen), tiles=count)
    survey.write_text(json.dumps(stats, indent=2) + "\n")
    print(stats)


if __name__ == "__main__":
    main()
