"""Match SFMTA driveway segments to unobstructed residential frontages.

The Digital Curb inventory locates the driveway at the curb. Its projection
onto the front wall estimates the door position. All distances are in metres.
"""

import csv
import gzip
import json
from collections import Counter
from pathlib import Path

import numpy as np
import requests
import shapely as sh
from entry_survey import approaches
from geo import local
from parcel_survey import CACHE, pages
from street_survey import DATA, OUT, WORLD, footprints, geometry, read

DRIVES = OUT / "driveways"
URL = "https://data.sfgov.org/resource/wntw-x37e.json"


def driveways():
    DRIVES.mkdir(exist_ok=True, parents=True)
    records = []
    size = 20000
    for offset in range(0, 500000, size):
        path = DRIVES / f"drive{offset}.json.gz"
        if not path.exists():
            response = requests.get(
                URL,
                params={
                    "$select": "curb_zone_id,street_cnn,length_ft,shape,data_as_of",
                    "$where": "policy_category='Driveway'",
                    "$order": "curb_zone_id",
                    "$limit": size,
                    "$offset": offset,
                },
                timeout=120,
            )
            response.raise_for_status()
            response.json()
            path.write_bytes(gzip.compress(response.content))
        part = json.loads(gzip.decompress(path.read_bytes()))
        records.extend(part)
        if len(part) < size:
            break
    else:
        raise ValueError("Incomplete driveway inventory")
    if len({row["data_as_of"] for row in records}) != 1 or len(
        {row["curb_zone_id"] for row in records}
    ) != len(records):
        raise ValueError("Mixed or duplicate driveway records")
    return records


def houses():
    lots = read(CACHE / "index.json")
    counts = Counter(r[3] for r in lots.values())
    date = read(Path("docs/parcel-survey.json"))["date"]
    eligible = {}
    for page in pages():
        for r in page:
            if r["data_as_of"][:10] != date:
                raise ValueError("Rebuild the parcel survey before matching driveways")
            if (
                r["geography_type"] == "parcel"
                and 1 <= float(r.get("resunits") or 0) <= 4
                and r.get("the_geom")
            ):
                eligible[r["ludb_id"]] = r["the_geom"]
    return {
        i: eligible[lot]
        for i, (use, pct, _, lot) in lots.items()
        if use == "Residential" and pct >= 72 and counts[lot] == 1 and lot in eligible
    }


def candidates(
    polys,
    roads,
    curbs,
    street,
    obstacles,
    centerlines,
    parcels,
    *,
    compact=False,
    angled=False,
):
    """Only one driveway per house and one house per driveway.

    Match against the same street segment, on its own side. Test a swept
    vehicle path up to the wall, including adjacent sites across tile edges.
    """
    xy, owner = sh.get_coordinates(sh.get_exterior_ring(polys), return_index=True)
    j = np.flatnonzero(owner[:-1] == owner[1:])
    start = xy[j]
    vec = xy[j + 1] - start
    length = np.linalg.norm(vec, axis=1)
    edges = j - np.searchsorted(owner, owner[j])
    idx = np.flatnonzero((length >= (2.98 if compact else 5.2)) & (length <= 12.75))
    axis = vec[idx] / length[idx, None]
    normal = axis[:, ::-1] * [-1, 1]
    # A 5 cm longitudinal quantization leaves room for 12.75 m frontages.
    centers = curbs.mean(axis=1)
    cuts, walls = sh.STRtree(
        sh.linestrings(np.stack([start[idx], xy[j[idx] + 1]], axis=1))
    ).query(sh.points(centers), predicate="dwithin", distance=14)
    ok = street[cuts] == roads[owner[j[idx[walls]]]]
    cuts, walls = cuts[ok], walls[ok]
    rows = idx[walls]
    t, n = axis[walls], normal[walls]
    c = centers[cuts]
    angle = curbs[cuts, 1] - curbs[cuts, 0]
    span = np.linalg.norm(angle, axis=1)
    distance = ((c - start[rows]) * n).sum(axis=1)
    u = ((c - start[rows]) * t).sum(axis=1)
    # Bound the intersection with the wall when the curb isn't quite parallel.
    slope = (angle * n).sum(axis=1) / np.maximum(0.01, span)
    width = (
        np.round(np.where(span >= 4.85, 4.75, np.clip(span - 0.32, 2.5, 3.1)) * 40) / 40
    )
    # A slight diagonal is only allowed in the supplemental survey.
    # There we can test the actual lip and both edges of the paved path.
    if angled and not compact:
        raise ValueError("Angled approaches require the compact plan")
    shift_limit = (
        np.minimum(1.04, 0.20 * distance)
        if angled
        else np.minimum(0.61, 0.15 * distance)
    )
    if compact:
        width = np.where(span >= 4.85, 4.75, 2.5)
    half = width / 2 + 0.23
    mid = np.round(np.clip(u, half, length[rows] - half) * 20) / 20
    if compact:
        # Fit a walk beside the door on a compact facade. Keep the driveway
        # centered on the cut when there is already enough room.
        outer = length[rows] - mid
        shoulder = 1.73 if angled else 1.9
        shift = np.where(
            mid < outer,
            np.minimum(mid, length[rows] - half - shoulder),
            np.maximum(mid, half + shoulder),
        )
        aligned = np.round(shift * 20) / 20
        can = (length[rows] >= 2 * half + shoulder + 0.02) & (
            np.abs(aligned - u) <= shift_limit
        )
        mid = np.where(can, aligned, mid)
    ok = (
        (span >= 2.4)
        & (span <= 6.5)
        & (np.abs(slope) <= 0.17)
        & (np.abs(slope * distance) <= 0.83)
        & (distance >= 1.8)
        & (np.abs(mid - u) <= (shift_limit if compact else 0.35))
        & (
            (length[rows] >= 2 * half)
            if compact
            else (np.maximum(mid, length[rows] - mid) - half >= 1.85)
        )
    )
    # Include the jambs in the clearance test. End just short of the wall.
    target = start[rows] + mid[:, None] * t + 0.06 * n
    side = t * (width[:, None] / 2 + 0.12)
    good = np.flatnonzero(ok)
    # A matching segment number alone does not distinguish opposite
    # curbs on narrow streets. Require the road to be behind the cut.
    sites = owner[j[rows]]
    lines = centerlines[sites[good]]
    nearest = sh.get_coordinates(
        sh.line_interpolate_point(
            lines, sh.line_locate_point(lines, sh.points(c[good]))
        )
    )
    behind = ((nearest - c[good]) * n[good]).sum(axis=1)
    # An offset lot line can shift the footprint several metres. Require
    # both sides of the vehicle opening to enter the same assigned parcel.
    inside = target[good] - n[good] * 1.06
    ends = t[good] * (width[good, None] / 2 - 0.15)
    cross = sh.linestrings(np.stack([inside - ends, inside + ends], axis=1))
    ok[good] &= (behind >= 1) & sh.covers(parcels[sites[good]], cross)
    good = np.flatnonzero(ok)
    paths = sh.polygons(
        np.stack([target - side, target + side, c + side, c - side], axis=1)[good]
    )
    blocked, _ = obstacles.query(paths, predicate="intersects")
    ok[good[blocked]] = False
    one_site = np.bincount(sites[ok], minlength=len(polys)) == 1
    one_cut = np.bincount(cuts[ok], minlength=len(curbs)) == 1
    # A clear driveway can have an inaccessible pedestrian entrance beside
    # it, e.g. a recessed facade with a wing projecting toward the street.
    # Check both free strips to the curb. The renderer picks an entry within
    # a clear strip after testing the actual grade.
    unique = ok & one_site[sites] & one_cut[cuts]
    access = np.zeros(len(rows), dtype=np.uint8)
    for bit, lo, hi in [
        (1, np.full_like(mid, 0.13), mid - width / 2 - 0.2),
        (2, mid + width / 2 + 0.2, length[rows] - 0.13),
    ]:
        selected = np.flatnonzero(unique & (hi - lo >= (1.58 if angled else 1.74)))
        base = start[rows[selected]] + 0.06 * n[selected]
        a = base + lo[selected, None] * t[selected]
        b = base + hi[selected, None] * t[selected]
        step = (distance[selected, None] - 0.06) * n[selected]
        walks = sh.polygons(np.stack([a, b, b + step, a + step], axis=1))
        blocked, _ = obstacles.query(walks, predicate="intersects")
        clear = np.ones(len(selected), dtype=bool)
        clear[blocked] = False
        access[selected[clear]] |= bit
    if compact:
        # Reserve the full entry width, including jamb and lintel trim.
        minimum = 1.94 if angled else 2.08
        access[mid - width / 2 < minimum] &= 2
        access[length[rows] - mid - width / 2 < minimum] &= 1
    for k in np.flatnonzero(unique if compact else access):
        yield (
            sites[k],
            edges[rows[k]],
            mid[k],
            width[k],
            cuts[k],
            int(access[k]),
            distance[k],
        )


def encode(edge, middle, width, vertices, access, distance):
    # Store approach depth in half metres for the independent planting bake.
    # The upper bits of the edge and width bytes share that five-bit field.
    depth = int(np.ceil(distance * 2))
    size = 25 if width == 4.75 else round((width - 2.5) * 40)
    assert 0 < depth < 32 and 0 <= size <= 25 and 0 <= edge < vertices <= 63
    return (
        int(edge + 1)
        | (depth >> 3) << 6
        | round(middle * 20) << 8
        | size << 16
        | (depth & 7) << 21
        | vertices << 24
        | access << 30
    )


def plans(polys, roads, curbs, street, obstacles, centerlines, parcels):
    """Reserve the original matches. Give each remaining cut a second try.

    A narrow garage can leave its pedestrian entrance on an adjacent wall.
    Verify that a separate street-facing bay is accessible before reserving
    that driveway. The two-bit access value is zero for this case only.
    """
    args = polys, roads, curbs, street, obstacles, centerlines, parcels
    houses_used, cuts_used = set(), set()
    for plan in candidates(*args):
        houses_used.add(plan[0])
        cuts_used.add(plan[4])
        yield plan
    extra = [
        p
        for p in candidates(*args, compact=True)
        if p[0] not in houses_used and p[4] not in cuts_used
    ]
    separate = [p for p in extra if not p[5]]
    if separate:
        idx = np.array([p[0] for p in separate])
        edges = np.array([p[1] for p in separate])
        for j, *_ in approaches(
            polys[idx], centerlines[idx], obstacles, parcels[idx], avoid=edges
        ):
            yield separate[j]
    for p in extra:
        if p[5]:
            yield p


def residential_sites():
    records = driveways()
    rows = [
        r
        for r in records
        if r.get("street_cnn")
        and r.get("shape", {}).get("type") == "LineString"
        and len(r["shape"]["coordinates"]) == 2
        and 7.8 <= float(r.get("length_ft") or 0) <= 21.5
    ]
    xy = np.array([r["shape"]["coordinates"] for r in rows])
    curbs = np.stack(local(xy[:, :, 0], xy[:, :, 1]), axis=-1)
    street = np.array([str(r["street_cnn"]) for r in rows])
    homes = houses()
    with (OUT / "buildings.csv").open() as f:
        roads = {r["building"]: r["cnn"] for r in csv.DictReader(f)}
    ids, rings, heights = footprints()
    valid = sh.is_valid(rings)
    area = sh.area(rings)
    core = Path("public/city")
    excluded = {
        b["id"]
        for t in read(core / "district.json")["tiles"]
        for b in read(core / (t["id"] + ".json"))["buildings"]
    }
    excluded.update(read(Path("src/surveyLevels.json")))
    for file, name in [
        ("open-spaces", "yardRoofs"),
        ("open-spaces", "low"),
        ("railways", "clearance"),
        ("street-detail", "groundPlans"),
    ]:
        excluded.update(read(WORLD / (file + ".json")).get(name, {}))
    sites = np.flatnonzero(
        valid
        & (sh.get_num_coordinates(rings) <= 64)
        & ~sh.is_ccw(sh.get_exterior_ring(rings))
        & (area >= 50)
        & (area <= 350)
        & (heights >= 4.5)
        & (heights <= 14)
        & np.array([i.isdigit() and i in homes and i not in excluded for i in ids])
    )
    rings[~valid] = sh.buffer(rings[~valid], 0)
    segments = np.array([roads[ids[i]] for i in sites])
    by_cnn = {str(r["cnn"]): geometry(r["line"]) for r in read(DATA / "roads.json")}
    lines = np.array([by_cnn[s] for s in segments])
    parcels = sh.transform(
        sh.from_geojson([json.dumps(homes[ids[i]]) for i in sites]),
        local,
        interleaved=False,
    )
    parcels[~sh.is_valid(parcels)] = sh.Polygon()

    return (
        records,
        rows,
        curbs,
        street,
        ids,
        rings,
        heights,
        sites,
        segments,
        lines,
        parcels,
    )


def main():
    records, rows, curbs, street, ids, rings, _, sites, segments, lines, parcels = (
        residential_sites()
    )
    index = sh.STRtree(rings)
    pairs, matches = [], {}
    for site, edge, middle, width, cut, access, distance in plans(
        rings[sites], segments, curbs, street, index, lines, parcels
    ):
        key = ids[sites[site]]
        vertices = int(sh.get_num_coordinates(rings[sites[site]])) - 1
        code = encode(edge, middle, width, vertices, access, distance)
        pairs.append((int(key), code))
        matches[key] = [
            rows[cut]["curb_zone_id"],
            int(edge),
            float(middle),
            float(width),
            access,
        ]
    if not pairs or len(dict(pairs)) != len(pairs):
        raise ValueError("Missing or duplicate driveway plans")
    (DRIVES / "matches.json").write_text(json.dumps(matches, separators=(",", ":")))
    np.array(sorted(pairs), dtype="<u4").tofile(WORLD / "driveways.bin")
    stats = {
        "source": URL,
        "date": records[0]["data_as_of"][:10],
        "records": len(records),
        "straight": len(rows),
        "residential": len(sites),
        "matches": len(pairs),
        "separateEntries": sum(m[4] == 0 for m in matches.values()),
        "wide": sum(m[3] > 4 for m in matches.values()),
    }
    Path("docs/driveway-survey.json").write_text(json.dumps(stats, indent=2) + "\n")
    print(stats)


if __name__ == "__main__":
    main()
