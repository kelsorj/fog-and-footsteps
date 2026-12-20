"""Fit divided surface streets to surveyed curb lines. Run before overview.py."""

import json
from collections import defaultdict
from pathlib import Path

import numpy as np
import shapely as sh
from street_rules import replaced, retired_segments

WORLD = Path("public/world")
OUTPUT = Path("src/carriageways.json")


class Curbs:
    def __init__(self, lines):
        self.shapes = [g for g, _ in lines]
        self.layers = [kind for _, kind in lines]
        self.index = sh.STRtree(self.shapes)

    def edges(self, point, normal):
        ray = sh.LineString([point - 20 * normal, point + 20 * normal])
        outer = inner = np.inf
        for i in self.index.query(ray):
            for vertex in sh.get_coordinates(ray.intersection(self.shapes[i])):
                offset = float((vertex - point) @ normal)
                if self.layers[i] == "CURBS" and offset > 0:
                    outer = min(offset, outer)
                elif self.layers[i] == "ISLANDS" and offset < 0:
                    inner = min(-offset, inner)
        return outer, inner


def measure(curbs, lane, opposite):
    # Exclude the two tapers to the shared junctions. Both remaining runs
    # must stay parallel and face each other over the sampled length.
    a, b = np.array(lane[1:3])
    other = sh.LineString(opposite[1:3])
    dx, dz = b - a
    if min(np.hypot(dx, dz), other.length) < 30:
        return
    normal = np.array([-dz, dx]) / np.hypot(dx, dz)
    if (np.mean(opposite[1:3], axis=0) - a) @ normal > 0:
        normal *= -1
    cuts = []
    for point in np.linspace(a, b, 9)[2:7]:
        hit = sh.LineString([point, point - 15 * normal]).intersection(other)
        if hit.is_empty or hit.geom_type != "Point":
            return
        cuts.append((hit.distance(sh.Point(point)), *curbs.edges(point, normal)))
    return normal, np.array(cuts)


def fit(curbs, pair):
    if any(len(p) != 4 or w < 7 for p, w in pair):
        return
    (p, _), (q, _) = pair
    left, right = measure(curbs, p, q), measure(curbs, q, p)
    if left is None or right is None:
        return
    samples = np.vstack([left[1], right[1]])
    if min(samples[:, 0]) < 4 or np.ptp(samples[:, 0]) > 0.6:
        return
    # Require five actual curb hits per side. A missing island is safe
    # only if the two paint strokes still meet without a median.
    divided = bool(np.any(samples[:, 2] < samples[:, 0]))
    extra = [0.0, 0.0]
    if not divided:
        # Survey lines are often off-center. Keep both outer curbs fixed
        # and extend only the inner edges to meet across the roadway.
        outside = np.array([np.median(s[:, 1]) for _, s in (left, right)])
        if not np.all(np.isfinite(outside)):
            return
        separation = sh.hausdorff_distance(
            sh.LineString(p), sh.LineString(q), densify=0.025
        )
        gap = separation + 0.3 - sum(outside)
        if gap > 0:
            spare = np.maximum(0, np.array([w / 2 for _, w in pair]) - outside - 0.02)
            if gap > min(2.2, sum(spare)):
                return
            extra = gap * spare / sum(spare)
    results = []
    for (path, width), (normal, cuts), extension in zip(pair, (left, right), extra):
        used = cuts[:, 1:] if divided else cuts[:, 1:2]
        if (
            not np.all(np.isfinite(used))
            or np.min(used) < 2.15
            or np.max(np.ptp(used, axis=0)) > 0.6
        ):
            return
        outside = float(np.median(cuts[:, 1]))
        inside = float(np.median(cuts[:, 2])) if divided else outside + extension
        # No wider than the original stroke at either edge. Reject a
        # mapping from the other side of a ramp or a service road.
        shift = (outside - inside) / 2
        if max(outside, inside) > width / 2 + 0.05 or abs(shift) > 1.5:
            return
        # Include coordinate rounding in the containment bound. Neither
        # straight sections nor junction tapers can encroach on a sidewalk.
        middle = np.round(np.array(path[1:3]) + normal * shift, 2).tolist()
        movement = max(np.linalg.norm(np.array(path[1:3]) - middle, axis=1))
        safe = np.floor((width - 2 * movement) * 100) / 100
        new_width = float(min(round(outside + inside, 2), safe))
        results.append([width, path, new_width, middle])
    if max(w - new for w, _, new, _ in results) < 0.8:
        return
    new_lines = [sh.LineString(middle) for _, _, _, middle in results]
    radius = sum(r[2] for r in results) / 2
    if divided:
        if new_lines[0].distance(new_lines[1]) - radius < 0.4:
            return
    else:
        # Same pavement, two survey lines. Check the approaches too.
        lo, hi = [
            sh.LineString([path[0], *middle, path[-1]])
            for _, path, _, middle in results
        ]
        if not (
            lo.buffer(radius - 0.05).covers(hi) and hi.buffer(radius - 0.05).covers(lo)
        ):
            return
    return ["island" if divided else "joined", *results]


def transit_island(name, runs):
    # The median narrows partway along Van Ness. Third's northbound
    # curb ends at Mendell. Fit the surveyed straight portions separately
    # and retain the original taper endpoints on these two blocks.
    if name == "Van Ness" and runs == [
        (((-1173.65, -399.47), (-1182.8, -409.94), (-1182.89, -488.13), (-1173.76, -498.62)), 18),
        (((-1173.65, -399.47), (-1164.52, -409.96), (-1164.61, -488.16), (-1173.76, -498.62)), 18),
    ]:
        return ["island",
                [18, runs[0][0], 11.65, [[-1181.98, -409.94], [-1182.12, -488.13]]],
                [18, runs[1][0], 11.95, [[-1165.48, -409.96], [-1165.57, -488.16]]]]
    if name == "03Rd" and runs == [
        (((609.81, 6528.22), (600.09, 6535.0), (573.05, 6594.17), (572.31, 6610.28)), 14),
        (((609.81, 6528.22), (608.99, 6543.63), (581.83, 6603.06), (572.31, 6610.28)), 14),
    ]:
        return ["island",
                [14, runs[0][0], 10.12, [[599.85, 6534.89], [572.81, 6594.06]]],
                [14, runs[1][0], 11.91, [[609.92, 6544.05], [582.76, 6603.48]]]]


def main():
    from geo import geometry
    from sources import CACHE, download

    source = CACHE / "curb-line/all.json"
    source.parent.mkdir(exist_ok=True)
    download(
        source,
        "https://data.sf.gov/resource/emxt-b6yg.json",
        {
            "$select": "objectid,layer,the_geom",
            "$where": "layer in ('CURBS','ISLANDS','CURBS_ALT')",
            "$limit": 15000,
            "$order": "objectid",
        },
    )
    rows = json.loads(source.read_bytes())
    if len(rows) >= 15000:
        raise ValueError("Incomplete city curb download")
    curbs = Curbs(
        [
            (geometry(r["the_geom"]).simplify(0.035), r["layer"])
            for r in rows
            if r.get("the_geom") and r["layer"] in ("ISLANDS", "CURBS")
        ]
    )
    roads = defaultdict(dict)
    retired = retired_segments(json.loads((WORLD / "street-detail.json").read_bytes()))
    for key in json.loads((WORLD / "index.json").read_bytes())["tiles"]:
        for name, width, line in json.loads((WORLD / (key + ".json")).read_bytes())[
            "r"
        ]:
            if (
                not name
                or replaced(name, line, retired)
                or name in {"Lawton", "Ortega", "Noriega", "15Th", "Pacheco"}
            ):
                continue
            path = tuple(map(tuple, line))
            if len(path) > 1 and path[0] != path[-1]:
                roads[name, *sorted((path[0], path[-1]))][path] = width
    records = []
    for (name, _, _), runs in sorted(roads.items()):
        if len(runs) == 2:
            pair = sorted(runs.items())
            result = transit_island(name, pair) or fit(curbs, pair)
            if result:
                records.append([name, *result])
    print(
        len(records), "blocks", sum(r[1] == "island" for r in records), "with islands"
    )
    OUTPUT.write_text(
        "[\n"
        + ",\n".join(json.dumps(row, separators=(",", ":")) for row in records)
        + "\n]\n"
    )


if __name__ == "__main__":
    main()
