"""Supplement the first two surveys with slanted drives on compact lots.

Run after bay_paving.py. Never move a tree, change an assigned entrance
on another wall, or displace a previous curb match to create a driveway.
"""

import json
import subprocess
from pathlib import Path

import numpy as np
import shapely as sh
from curb_openings import encode as curb_records, projected_openings
from driveway_paving import approach, tile_records
from driveway_survey import (
    DRIVES,
    URL,
    WORLD,
    candidates,
    encode,
    residential_sites,
    read,
)
from garage_openings import free_paths, street_trees
from planting import driveway_paths


def main():
    records, rows, curbs, street, ids, rings, _, sites, segments, lines, parcels = (
        residential_sites()
    )
    assigned = read(DRIVES / "matches.json")
    bays = read(DRIVES / "bay-matches.json")
    used = {v[0] for v in assigned.values()} | set(bays.values())
    tiles = set(read(WORLD / "index.json")["tiles"])
    zones, centers, normals, widths, roads, _ = projected_openings(records)
    if (
        curb_records(centers, normals, widths, tiles)[0]
        != (WORLD / "curb-openings.bin").read_bytes()
    ):
        raise ValueError("Rebuild curb openings before checking driveways")
    openings = dict(zip(zones, zip(centers, normals, widths)))
    entries = dict(
        np.fromfile(WORLD / "residential-entries.bin", dtype="<u4").reshape(-1, 2)
    )
    remaining = [
        j for j, i in enumerate(sites) if ids[i] not in assigned and ids[i] not in bays
    ]
    eligible = sites[remaining]
    args = (
        rings[eligible],
        segments[remaining],
        curbs,
        street,
        sh.STRtree(rings),
        lines[remaining],
        parcels[remaining],
    )
    surveyed = 0
    paths, sources, plans = [], [], {}
    for j, edge, mid, width, cut, access, d in candidates(
        *args, compact=True, angled=True
    ):
        zone = rows[cut]["curb_zone_id"]
        if not access or zone in used:
            continue
        surveyed += 1
        i = eligible[j]
        k = ids[i]
        entry = int(entries.get(int(k), 0))
        if zone not in openings or (entry and (entry & 255) != edge + 1):
            continue
        pts = sh.get_coordinates(rings[i])
        path = approach(pts[edge], pts[edge + 1], mid, width, *openings[zone])
        if path is None:
            continue
        code = encode(edge, mid, width, len(pts) - 1, access, d)
        sources.append(i)
        plans[k] = [int(k), code]
        paths.append(path)
    reserved = [
        p
        for name in ["paving", "bay-paving"]
        for p in read(DRIVES / f"{name}.json").values()
    ]
    trees = street_trees(tiles)
    paths = np.asarray(paths)
    ok = free_paths(paths, np.asarray(sources), rings, roads, reserved, trees)
    # The planting check uses the straight projection. Also keep that
    # rectangle clear so tree trunks don't sit beside the garage.
    projected = driveway_paths(
        [dict(id=ids[i], p=sh.get_coordinates(rings[i])[:-1]) for i in sources],
        plans.values(),
    )
    near, _ = sh.STRtree(sh.points(trees)).query(
        sh.polygons(projected), predicate="dwithin", distance=0.45
    )
    ok[near] = False
    selected = sorted(plans[ids[i]] for i, keep in zip(sources, ok) if keep)
    if not selected or len(selected) != len(dict(selected)):
        raise ValueError("Invalid angled driveways")
    # Test the actual walking mesh. A wall photograph, custom model or
    # steep grade may supersede a match. Never pave to an absent garage.
    trial = DRIVES / "angled-trial.bin"
    np.array(selected, dtype="<u4").tofile(trial)
    result = DRIVES / "angled-rendered.json"
    result.unlink(missing_ok=True)
    subprocess.run(
        ["node", "tools/check-angled-drives.mjs", str(trial), str(result)], check=True
    )
    built = set(read(result))
    clear = len(selected)
    ok &= np.array([ids[i] in built for i in sources])
    selected = sorted(plans[ids[i]] for i, keep in zip(sources, ok) if keep)
    if not selected or len(selected) != len(built):
        raise ValueError("Inconsistent garage render survey")
    buf, n = tile_records(paths[ok], tiles)
    np.array(selected, dtype="<u4").tofile(WORLD / "angled-drives.bin")
    (WORLD / "angled-paving.bin").write_bytes(buf)
    stats = dict(
        source=URL,
        date=records[0]["data_as_of"][:10],
        plans=surveyed,
        projected=len(paths),
        clear=clear,
        paved=len(selected),
        tiles=n,
    )
    Path("docs/angled-drives.json").write_text(json.dumps(stats, indent=2) + "\n")
    print(stats)


if __name__ == "__main__":
    main()
