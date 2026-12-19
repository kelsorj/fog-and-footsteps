"""Find residential buildings where the footprint follows an upper bay.

Street-facing relief alone is ambiguous. Only keep a replacement lower
wall when a second independent driveway survey supports the entrance,
the approach lies on the same parcel and the curb cut is unclaimed.
"""

import json
from math import dist
from pathlib import Path

import numpy as np
import shapely as sh
from driveway_survey import DRIVES, URL, candidates, encode, residential_sites
from street_survey import WORLD, read


def bay_plan(p, road, *, shallow=False):
    n = len(p)
    party = 2.8 if shallow else 4.5
    longs = [j for j in range(n) if dist(p[j - 1], p[j]) >= party]
    for a in longs:
        for idx in longs:
            b = (idx - 1) % n
            if not 3 <= (b - a) % n <= 9:
                continue
            dx, dy = p[b] - p[a]
            width = dist(p[a], p[b])
            if not 5.25 <= width <= 12.75:
                continue
            u = np.array([dx, dy]) / width
            normal = np.array([-u[1], u[0]])
            if (p[a] - p[a - 1]) @ normal < 0.95 * dist(p[a], p[a - 1]) or (
                p[b] - p[idx]
            ) @ normal < 0.95 * dist(p[b], p[idx]):
                continue
            front = np.roll(p, -a, axis=0)
            sub = front[: (b - a) % n + 1] - p[a]
            x, y = (sub @ np.stack([u, normal]).T).T
            if min(np.diff(x)) < -0.06 or y.min() < -0.035:
                continue
            if shallow:
                # A tapered or shallow bow still needs substantial floor
                # area. A single spike in the outline is insufficient.
                if not 0.46 <= y.max() <= 1.72 or np.trapezoid(y, x) < width * 0.18:
                    continue
            elif not 0.57 <= y.max() <= 1.58 or (y > 0.55).sum() < 2:
                continue
            if max((front[(b - a) % n + 1 :] - p[a]) @ normal) > 0.1:
                continue
            mid = (p[b] + p[a]) / 2
            target = sh.get_coordinates(
                sh.line_interpolate_point(
                    road, sh.line_locate_point(road, sh.Point(mid))
                )
            )[0]
            if (target - mid) @ normal < 0.94 * dist(target, mid):
                continue
            lower = sh.Polygon(np.concatenate([p[a : a + 1], front[(b - a) % n :]]))
            if not lower.is_valid:
                continue
            return a, b, lower


def main():
    (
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
    ) = residential_sites()
    matches = read(DRIVES / "matches.json")
    used = {v[0] for v in matches.values()}
    lower = rings.copy()
    offsets = {}
    valid = {}
    evidence = {}
    # Reserve the original matches first. Many two-storey homes in the
    # Sunset are shorter than 6.2 m. Two 2.55 m floors can fit if the
    # local slope also leaves enough room for both doors at runtime.
    reserved = 0
    for shallow in (False, True):
        chosen = []
        for j, i in enumerate(sites):
            if (
                ids[i] in matches
                or ids[i] in offsets
                or heights[i] < (5.1 if shallow else 6.2)
            ):
                continue
            plan = bay_plan(
                sh.get_coordinates(rings[i])[:-1], lines[j], shallow=shallow
            )
            if plan:
                chosen.append(j)
                a, b, lower[i] = plan
                offsets[ids[i]] = a, b
        if not chosen:
            continue
        subset = sites[chosen]
        args = (
            lower[subset],
            segments[chosen],
            curbs,
            street,
            sh.STRtree(lower),
            lines[chosen],
            parcels[chosen],
        )
        for compact in (False, True):
            for j, edge, mid, width, cut, access, distance in candidates(
                *args, compact=compact
            ):
                k = ids[subset[j]]
                zone = rows[cut]["curb_zone_id"]
                if k in valid or zone in used or edge or not access:
                    continue
                a, b = offsets[k]
                points = sh.get_coordinates(rings[subset[j]])[:-1]
                code = encode(a, mid, width, len(points), access, distance)
                valid[k] = [b, code, *points[a], *points[b]]
                evidence[k] = zone
                used.add(zone)
        if not shallow:
            reserved = len(valid)
    if not valid:
        raise ValueError("No confirmed approaches")
    (DRIVES / "bay-matches.json").write_text(json.dumps(evidence, sort_keys=True))
    (WORLD / "bay-garages.json").write_text(
        json.dumps(valid, sort_keys=True, separators=(",", ":")) + "\n"
    )
    stats = {
        "source": URL,
        "date": records[0]["data_as_of"][:10],
        "residential": len(sites),
        "projections": len(offsets),
        "additional": len(valid) - reserved,
        "matches": len(valid),
    }
    Path("docs/bay-survey.json").write_text(json.dumps(stats, indent=2) + "\n")
    print(stats)


if __name__ == "__main__":
    main()
