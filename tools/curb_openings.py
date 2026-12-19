"""Project Digital Curb driveways onto the game's ground-level curb faces."""

import itertools
import json
import re
import struct
import subprocess
from collections import defaultdict
from pathlib import Path

import numpy as np
import shapely as sh
from driveway_survey import DATA, DRIVES, URL, WORLD, driveways, local, read
from geo import geometry


def street(name):
    # The game omits the suffix and the leading zero on numbered avenues.
    return re.sub(r" (ST|DR|LN|AVE|WAY|BLVD|RD|CT|TER|PL)$", "", name.upper()).lstrip(
        "0"
    )


def project(roads, names, curbs, actual):
    """Match a parallel, same-side, exposed edge. Reject cut-throughs."""
    segs = [
        (street(n), w / 2, a, b, raised)
        for n, w, p, raised in roads
        for a, b in itertools.pairwise(p)
        if a != b
    ]
    streets, radii, a, b, raised = map(np.asarray, zip(*segs))
    length = np.linalg.norm(b - a, axis=1)
    tangent = (b - a) / length[:, None]
    centers = curbs.mean(axis=1)
    spans = np.linalg.norm(curbs[:, 1] - curbs[:, 0], axis=1)
    index = sh.STRtree(sh.linestrings(np.stack([a, b], axis=1)))
    i, j = index.query(sh.points(centers), predicate="dwithin", distance=20)
    u = ((centers[i] - a[j]) * tangent[j]).sum(axis=1)
    foot = a[j] + u[:, None] * tangent[j]
    normal = tangent[j][:, ::-1] * [-1, 1]
    h = ((centers[i] - foot) * normal).sum(axis=1)
    normal *= np.sign(h)[:, None]
    gap = np.abs(h) - radii[j]
    skew = np.abs(((curbs[i, 1] - curbs[i, 0]) * normal).sum(axis=1))
    # A divided road can offer the inside edge of a median. Check the
    # direction against the *source* segment before comparing offsets.
    outward = ((centers[i] - actual[i]) * normal).sum(axis=1)
    # A few broad avenues are painted as narrow two-lane roads. Extend
    # the projection only where the source and game are nearly parallel.
    close = (np.abs(gap) <= 5.5) | (
        (gap > 5.5) & (gap <= 8.5) & (skew <= spans[i] * 0.12)
    )
    ok = (
        raised[j]
        & (streets[j] == names[i])
        & (np.abs(h) >= 1.25)
        & (outward >= 1)
        & close
        & (skew <= spans[i] * 0.22)
        & (u >= 0)
        & (u <= length[j])
    )
    order = np.flatnonzero(ok)
    order = order[np.argsort(np.abs(gap[order]), kind="stable")]
    _, first = np.unique(i[order], return_index=True)
    keep = order[first]
    normal = normal[keep]
    i, j = i[keep], j[keep]
    result = foot[keep] + normal * radii[j, None]
    # The curb mesh uses the union of all pavement strokes. Avoid cutting
    # through another road or painting an opening across a junction.
    along = normal[:, ::-1] * [-1, 1] * (spans[i, None] / 2)
    drives = sh.linestrings(np.stack([result - along, result + along], axis=1))
    m, k = index.query(drives, predicate="dwithin", distance=float(radii.max()))
    buried = sh.distance(drives[m], index.geometries[k]) < radii[k] - 0.12
    visible = np.ones(len(result), dtype=bool)
    visible[m[buried]] = False
    # A long projection from the observed cut must not skip another
    # nearer roadway, even if the two lanes have the same street name.
    long = np.flatnonzero(gap[keep] > 0.25)
    paths = sh.linestrings(np.stack([result[long], centers[i[long]]], axis=1))
    m, k = index.query(paths, predicate="dwithin", distance=float(radii.max()))
    across = sh.distance(paths[m], index.geometries[k]) < radii[k] - 0.12
    visible[long[m[across]]] = False
    return i[visible], result[visible], normal[visible], spans[i[visible]]


def encode(centers, normals, widths, tiles):
    # File of eight-byte records. Repeat every opening into the halo of
    # adjacent 250 m tiles so both meshes agree at shared coordinates.
    cells = defaultdict(list)
    angle = (
        np.rint(np.arctan2(normals[:, 1], normals[:, 0]) * 65536 / (2 * np.pi)).astype(
            int
        )
        % 65536
    )
    for (x, z), theta, span in zip(
        np.rint(centers * 100).astype(int).tolist(),
        angle.tolist(),
        np.rint(widths * 100).astype(int).tolist(),
    ):
        margin = span // 2 + 400
        for u in range((x - margin) // 25000, (x + margin) // 25000 + 1):
            for v in range((z - margin) // 25000, (z + margin) // 25000 + 1):
                if f"{u}_{v}" in tiles:
                    cells[u, v].append(
                        (x - u * 25000 + 1000, z - v * 25000 + 1000, theta, span)
                    )
    buf = bytearray()
    for (u, v), items in sorted(cells.items()):
        buf.extend(struct.pack("<IbbH", 0x53464331, u, v, len(items)))
        buf.extend(np.asarray(items, dtype="<u2").tobytes())
    return buf, len(cells)


def projected_openings(records):
    # Discard tiny fragments, sweeping corners and loading yards too long
    # to represent by a single ramp. Intermediate points may curve slightly.
    segments = {r["cnn"]: r for r in read(DATA / "roads.json")}
    rows = [
        r
        for r in records
        if r.get("street_cnn") in segments and r["shape"]["type"] == "LineString"
    ]
    curves = sh.transform(
        sh.from_geojson([json.dumps(r["shape"]) for r in rows]),
        local,
        interleaved=False,
    )
    points = np.stack(
        [sh.get_coordinates(sh.get_point(curves, k)) for k in [0, -1]], axis=1
    )
    span = np.linalg.norm(points[:, 1] - points[:, 0], axis=1)
    straight = (
        (span >= 1.85)
        & (span <= 12)
        & (sh.hausdorff_distance(curves, sh.linestrings(points)) <= 0.35)
    )
    points = points[straight]
    rows = [r for r, ok in zip(rows, straight) if ok]
    lines = {key: geometry(seg["line"]) for key, seg in segments.items()}
    names = np.array([street(segments[r["street_cnn"]]["street"]) for r in rows])
    source = np.array([lines[r["street_cnn"]] for r in rows])
    close = sh.line_locate_point(source, sh.points(points.mean(axis=1)))
    actual = sh.get_coordinates(sh.line_interpolate_point(source, close))
    roads = json.loads(
        subprocess.check_output(
            ["node", "--experimental-strip-types", "tools/curb-roads.mjs"]
        )
    )
    i, centers, normals, widths = project(roads, names, points, actual)
    return [rows[k]["curb_zone_id"] for k in i], centers, normals, widths, roads, len(rows)


def main():
    records = driveways()
    keys, centers, normals, widths, _, straight = projected_openings(records)
    data, n = encode(centers, normals, widths, set(read(WORLD / "index.json")["tiles"]))
    (WORLD / "curb-openings.bin").write_bytes(data)
    selected = set(keys)
    (DRIVES / "openings.json").write_text(json.dumps(sorted(selected)))
    stats = {
        "source": URL,
        "date": records[0]["data_as_of"][:10],
        "records": len(records),
        "straight": straight,
        "matched": len(keys),
        "tiles": n,
    }
    Path("docs/curb-openings.json").write_text(json.dumps(stats, indent=2) + "\n")
    print(stats)


if __name__ == "__main__":
    main()
