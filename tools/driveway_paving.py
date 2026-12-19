"""Connect surveyed residential garage approaches to the lowered curb in the game."""

import json
import struct
from collections import defaultdict
from pathlib import Path

import numpy as np
import shapely as sh
from curb_openings import encode, projected_openings
from driveway_survey import DRIVES, URL, WORLD, driveways, footprints, read


def approach(a, b, offset, width, curb, normal, span):
    """Corners at the facade and just inside the lip, in matching order."""
    axis = b - a
    length = np.linalg.norm(axis)
    if length <= 0 or offset - width / 2 < 0 or offset + width / 2 > length:
        return
    axis = axis / length
    tangent = normal[::-1] * [-1, 1]
    # The normal at the lip points toward the lot. The normal on the
    # facade points toward the street. Reject opposing or oblique cuts.
    start = a + offset * axis
    run = start - curb
    depth = run @ normal
    if (
        axis @ tangent < 0.97
        or not 1.6 <= depth <= 20
        or abs(run @ tangent) > min(0.21 * depth, 1.1)
    ):
        return
    at_wall = axis * (width / 2 + 0.08)
    at_street = tangent * min(width / 2 + 0.32, span / 2 - 0.04)
    end = curb + normal * 0.38
    return np.array(
        [start - at_wall, start + at_wall, end + at_street, end - at_street]
    )


def tile_records(polygons, tiles):
    # Store centimetres relative to each tile with a 25 m halo. All four
    # corners are repeated on both sides of a seam, including negative tiles.
    cells = defaultdict(list)
    for p in np.rint(polygons * 100).astype(int):
        x0, z0 = (p.min(axis=0) - 10) // 25000
        x1, z1 = (p.max(axis=0) + 10) // 25000
        for i in range(x0, x1 + 1):
            for j in range(z0, z1 + 1):
                if f"{i}_{j}" in tiles:
                    local = p - np.array([i, j]) * 25000 + 2500
                    if local.min() < 0 or local.max() > 30000:
                        raise ValueError("Driveway outside tile halo")
                    cells[i, j].append(local)
    buf = bytearray()
    for (i, j), records in sorted(cells.items()):
        buf.extend(struct.pack("<IbbH", 0x53465031, i, j, len(records)))
        buf.extend(np.asarray(records, dtype="<u2").tobytes())
    return buf, len(cells)


def unobstructed(polygons, sources, outlines, roads):
    # A projection to the rendered curb can extend farther than the
    # original survey. Check the full strip for buildings and road surfaces.
    paths = sh.polygons(polygons)
    valid = sh.is_valid(paths)
    a, b = sh.STRtree(outlines).query(paths, predicate="intersects")
    valid[a[b != sources[a]]] = False

    if roads:
        lines = np.array([sh.LineString(p) for _, _, p, _ in roads])
        radius = np.array([w / 2 for _, w, _, _ in roads])
        a, b = sh.STRtree(lines).query(
            paths, predicate="dwithin", distance=radius.max()
        )
        valid[a[sh.distance(paths[a], lines[b]) < radius[b] + 0.12]] = False
    a, b = sh.STRtree(paths).query(paths, predicate="intersects")
    valid[a[a != b]] = False
    return valid


def main():
    records = driveways()
    zones, centers, normals, widths, roads, _ = projected_openings(records)
    tiles = set(read(WORLD / "index.json")["tiles"])
    data, _ = encode(centers, normals, widths, tiles)
    if data != (WORLD / "curb-openings.bin").read_bytes():
        raise ValueError("Rebuild curb openings before matching paving")
    by_zone = dict(zip(zones, zip(centers, normals, widths)))
    matches = read(DRIVES / "matches.json")
    plans = dict(np.fromfile(WORLD / "driveways.bin", dtype="<u4").reshape(-1, 2))
    ids, rings, _ = footprints()
    sources, polygons = [], []
    for j, key in enumerate(ids):
        if key not in matches:
            continue
        zone, edge, center, width, _ = matches[key]
        if zone not in by_zone:
            continue
        code = int(plans[int(key)])
        vertices = sh.get_coordinates(rings[j])
        size = (code >> 16) & 31
        if (
            (code & 63) != edge + 1
            or ((code >> 24) & 63) != len(vertices) - 1
            or ((code >> 8) & 255) != round(center * 20)
            or (4.75 if size == 25 else (100 + size) / 40) != width
        ):
            raise ValueError("Stale garage match " + key)
        p = approach(vertices[edge], vertices[edge + 1], center, width, *by_zone[zone])
        if p is not None:
            sources.append(j)
            polygons.append(p)
    bad = ~sh.is_valid(rings)
    rings[bad] = sh.buffer(rings[bad], 0)
    sources = np.asarray(sources)
    polygons = np.asarray(polygons)
    ok = unobstructed(polygons, sources, rings, roads)
    chosen = [ids[i] for i in sources[ok]]
    if not chosen or len(set(chosen)) != len(chosen):
        raise ValueError("Missing or duplicate paths")
    buf, n = tile_records(polygons[ok], tiles)
    (WORLD / "driveway-paving.bin").write_bytes(buf)
    (DRIVES / "paving.json").write_text(
        json.dumps(dict(zip(chosen, polygons[ok].tolist())))
    )
    stats = {
        "source": URL,
        "date": records[0]["data_as_of"][:10],
        "plans": len(matches),
        "projected": len(polygons),
        "paved": len(chosen),
        "tiles": n,
    }
    Path("docs/driveway-paving.json").write_text(json.dumps(stats, indent=2) + "\n")
    print(stats)


if __name__ == "__main__":
    main()
