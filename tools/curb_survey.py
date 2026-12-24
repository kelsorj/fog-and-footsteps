"""Fit surface streets to surveyed curb lines. Run before overview.py."""

import json
from collections import defaultdict
from pathlib import Path

import block_widths
import junctions
import numpy as np
import shapely as sh
from street_rules import replaced, retired_segments

WORLD = Path("public/world")
OUTPUT = Path("src/carriageways.json")
SEGMENTS = Path("src/curbFits.json")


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


def measure(curbs, lane, opposite, junctions=()):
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
    points = np.linspace(a, b, 9)[2:7]
    if junctions:
        # A side street interrupts the outer curb. Sample both sides of its
        # opening, never the curb return or the far side of the side street.
        points = np.linspace(a, b, 17)[3:-3]
        clear = np.linalg.norm(points[:, None] - junctions, axis=2).min(axis=1) > 10
        if clear.sum() < 5 or not clear[:3].any() or not clear[-3:].any():
            return
        points = points[clear]
    for point in points:
        hit = sh.LineString([point, point - 15 * normal]).intersection(other)
        if hit.is_empty or hit.geom_type != "Point":
            return
        cuts.append((hit.distance(sh.Point(point)), *curbs.edges(point, normal)))
    return normal, np.array(cuts)


def fit(curbs, pair, junctions=((), ())):
    if any(len(p) != 4 or w < 7 for p, w in pair):
        return
    (p, _), (q, _) = pair
    left = measure(curbs, p, q, junctions[0])
    right = measure(curbs, q, p, junctions[1])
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
        limit = 1.8 if divided and any(junctions) else 1.5
        if max(outside, inside) > width / 2 + 0.05 or abs(shift) > limit:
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


def paired_runs(paths):
    """Find the two routes between common ends, ignoring same-name degree-two splits."""
    links = defaultdict(list)
    for path in sorted(paths):
        links[path[0]].append(path)
        links[path[-1]].append(path)
    used = set()
    routes = defaultdict(list)
    for start in sorted(links):
        if len(links[start]) == 2:
            continue
        for edge in links[start]:
            if edge in used:
                continue
            path = [start]
            parts = []
            while edge not in used:
                used.add(edge)
                parts.append(edge)
                oriented = edge if edge[0] == path[-1] else edge[::-1]
                path.extend(oriented[1:])
                adjacent = links[path[-1]]
                if len(adjacent) != 2:
                    break
                edge = adjacent[1] if adjacent[0] == edge else adjacent[0]
            if path[-1] != start:
                routes[start, path[-1]].append((path, parts))
    for pair in routes.values():
        if len(pair) == 2 and any(len(parts) > 1 for _, parts in pair):
            yield pair


def frontage_gap(buildings, path, span):
    if not len(buildings):
        return np.inf
    line = sh.LineString(path)
    return line.distance(buildings.geometries[buildings.nearest(line)]) - span / 2


def split_fit(curbs, buildings, paths, pair):
    """Measure the straight runs together, then restore each source segment."""
    runs = []
    junctions = []
    for path, parts in pair:
        widths = {paths[edge] for edge in parts}
        if len(path) < 4 or len(widths) != 1:
            return
        axis = sh.LineString([path[1], path[-2]])
        if sh.hausdorff_distance(axis, sh.LineString(path[1:-1])) > 0.15:
            return
        runs.append(([path[0], path[1], path[-2], path[-1]], widths.pop()))
        junctions.append(
            list({end for p in parts for end in (p[0], p[-1])} - {path[0], path[-1]})
        )
    result = fit(curbs, runs, junctions)
    if not result:
        return
    # A sub-metre island intermittently vanishes between samples of the
    # one-metre curb mesh. Take a little from each inside edge to keep
    # the island continuous. Never create a median without survey evidence.
    inner = 0
    if result[0] == "island":
        _, a, b = result
        gap = sh.LineString(a[3]).distance(sh.LineString(b[3])) - (a[2] + b[2]) / 2
        inner = max(0, (1.6 - gap) / 2)
    records = []
    surfaces = []
    for i, (path, parts) in enumerate(pair):
        width, _, span, middle = result[i + 1]
        # All copies of a side-street node must shift together. Keep the
        # common junctions at the two ends of the block exactly in place.
        axis = np.subtract(path[-2], path[1])
        t = (np.array(path[1:-1]) - path[1]) @ axis / (axis @ axis)
        if np.any(np.diff(t) <= 0):
            return
        # Positive offsets are to the right in the game's south-positive frame.
        normal = np.array([-axis[1], axis[0]]) / np.linalg.norm(axis)
        other = np.subtract(pair[1 - i][0][1], path[1])
        side = 1 if normal @ other < 0 else -1
        # Roof outlines are extruded down to the ground. Where a bay or
        # overhang pinches the walk, reserve room at the outside edge along
        # the whole run. Keep at least 6.6 m for two lanes where available.
        gap = frontage_gap(buildings, [path[0], *middle, path[-1]], span)
        outer = min(2, max(0, 1.9 - gap), max(0, span - inner - 6.6))
        offset = side * normal * (inner - outer) / 2
        span = float(round(span - inner - outer, 2))
        points = np.round(
            middle[0] + t[:, None] * np.subtract(middle[1], middle[0]) + offset, 2
        )
        move = np.linalg.norm(points - path[1:-1], axis=1).max()
        if 2 * move + span > width + 1e-6:
            return
        adjusted = dict(zip(path, [path[0], *points.tolist(), path[-1]]))
        surfaces.append((sh.LineString([adjusted[p] for p in path]), span))
        for edge in parts:
            direction = 1 if path.index(edge[0]) < path.index(edge[-1]) else -1
            records.append(
                [width, edge, span, [adjusted[p] for p in edge], side * direction]
            )
    if result[0] == "joined":
        # Offsets change the angle of the tapers. Recheck after rounding.
        (a, wa), (b, wb) = surfaces
        radius = (wa + wb) / 2 - 0.05
        if not (a.buffer(radius).covers(b) and b.buffer(radius).covers(a)):
            return
    return records


def single_fit(curbs, path, width):
    """Narrow a straight, undivided road only when both surveyed curbs agree."""
    a, b = np.array(path)
    dx, dz = b - a
    length = np.hypot(dx, dz)
    if length < 30:
        return
    normal = np.array([-dz, dx]) / length
    cuts = np.array(
        [
            [curbs.edges(p, normal), curbs.edges(p, -normal)]
            for p in np.linspace(a, b, 9)[2:7]
        ]
    )
    edges = cuts[:, :, 0]
    if (
        not np.isfinite(edges).all()
        or edges.min() < 2
        or np.ptp(edges, axis=0).max() > 0.6
    ):
        return
    offsets = np.median(edges, axis=0)
    span = float(round(offsets.sum(), 2))
    # Preserve the routing line. Reject off-centre surveys, medians and
    # small differences that can be explained by coordinate rounding.
    if (
        np.ptp(offsets) <= 1
        and width - span >= 0.85
        and cuts[:, :, 1].min() > width / 2
    ):
        return span


def curb_fits(curbs, roads, measured, buildings):
    records = []
    blocks = 0
    for name, paths in sorted(roads.items()):
        if name.startswith(("Hwy ", "I-")) or name.endswith((" Ramp", " On", " Off")):
            continue
        divided = set()
        for pair in paired_runs(paths):
            parts = {edge for _, edges in pair for edge in edges}
            divided.update(parts)
            if any((name, edge) in measured for edge in parts):
                continue
            fits = split_fit(curbs, buildings, paths, pair)
            if fits:
                blocks += 1
                records.extend([name, *row] for row in fits)
        for path, width in sorted(paths.items()):
            if len(path) != 2 or path in divided or width < 6:
                continue
            # Only change single streets where the asphalt comes within
            # 1.5 m of a building, including buildings in the next tile.
            gap = frontage_gap(buildings, path, width)
            if gap > 1.5:
                continue
            span = single_fit(curbs, path, width)
            if span:
                # Leave narrow alleys at their surveyed width. On wider
                # roads allow up to 0.8 m per curb for projecting facades.
                room = max(0, 1.5 - (gap + (width - span) / 2))
                span = round(span - min(1.6, room * 2, max(0, span - 6)), 2)
                records.append([name, width, path, span, None, 0])
    print(blocks, "split blocks,", sum(not r[-1] for r in records), "single streets")
    return records


def clearance_report(records, buildings, ids):
    """Track horizontal conflicts without assuming a roof is a ground-floor wall."""
    before = set()
    after = set()
    remaining = defaultdict(set)
    for name, width, path, span, fitted, _ in records:
        for points, w, target in [(path, width, before), (fitted or path, span, after)]:
            hits = buildings.query(
                sh.LineString(points), predicate="dwithin", distance=w / 2
            )
            for i in hits:
                target.add(ids[i])
                if target is after:
                    remaining[name].add(ids[i])
    if after - before:
        raise ValueError("New building conflicts in curb fits")
    return {
        "segments": len(records),
        "streetNames": len({row[0] for row in records}),
        "footprintsBefore": len(before),
        "footprintsAfter": len(after),
        "remainingByStreet": {name: sorted(keys) for name, keys in remaining.items()},
    }


def transit_island(name, runs):
    # The median narrows partway along Van Ness. Third's northbound
    # curb ends at Mendell. Fit the surveyed straight portions separately
    # and retain the original taper endpoints on these blocks.
    if name == "Van Ness" and runs == [
        (((-1173.65, -399.47), (-1182.8, -409.94), (-1182.89, -488.13), (-1173.76, -498.62)), 18),
        (((-1173.65, -399.47), (-1164.52, -409.96), (-1164.61, -488.16), (-1173.76, -498.62)), 18),
    ]:
        return ["island",
                [18, runs[0][0], 11.65, [[-1181.98, -409.94], [-1182.12, -488.13]]],
                [18, runs[1][0], 11.95, [[-1165.48, -409.96], [-1165.57, -488.16]]]]
    # Pacific to Broadway. The surveyed outer curbs leave about four
    # metres of sidewalk on each side of the original paired strokes.
    if name == "Van Ness" and runs == [
        (((-1173.76, -498.62), (-1182.91, -509.08), (-1183.0, -589.62), (-1173.87, -601.97)), 18),
        (((-1173.76, -498.62), (-1164.63, -509.11), (-1164.71, -589.18), (-1173.87, -601.97)), 18),
    ]:
        return ["island",
                [18, runs[0][0], 11.88, [[-1182.03, -509.08], [-1182.1, -589.62]]],
                [18, runs[1][0], 11.85, [[-1165.54, -509.11], [-1165.63, -589.18]]]]
    # Van Ness BRT. Outer curb positions from DataSF, inner edges from
    # 2023 returns and post-construction photographs. The old median line
    # crosses the new busway. Fit only the general lanes to car routes.
    if name == "Van Ness" and runs == [
        (((-1173.87, -601.97), (-1183.03, -614.76), (-1183.12, -698.15), (-1173.59, -709.1)), 18),
        (((-1173.87, -601.97), (-1164.74, -614.32), (-1164.83, -698.19), (-1173.59, -709.1)), 18),
    ]:
        return ["island",
                [18, runs[0][0], 10.65, [[-1182.75, -614.76], [-1182.85, -698.15]]],
                [18, runs[1][0], 7.32, [[-1163.4, -614.32], [-1163.49, -698.19]]]]
    if name == "Van Ness" and runs == [
        (((-1173.59, -709.1), (-1183.14, -719.09), (-1183.23, -802.69), (-1174.1, -813.17)), 18),
        (((-1173.59, -709.1), (-1164.86, -719.14), (-1164.95, -802.69), (-1174.1, -813.17)), 18),
    ]:
        return ["island",
                [18, runs[0][0], 8.43, [[-1183.98, -719.09], [-1184.07, -802.69]]],
                [18, runs[1][0], 7.25, [[-1163.48, -719.14], [-1163.58, -802.69]]]]
    if name == "03Rd" and runs == [
        (((609.81, 6528.22), (600.09, 6535.0), (573.05, 6594.17), (572.31, 6610.28)), 14),
        (((609.81, 6528.22), (608.99, 6543.63), (581.83, 6603.06), (572.31, 6610.28)), 14),
    ]:
        return ["island",
                [14, runs[0][0], 10.12, [[599.85, 6534.89], [572.81, 6594.06]]],
                [14, runs[1][0], 11.91, [[609.92, 6544.05], [582.76, 6603.48]]]]


def survey_lines():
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
    return [
        (geometry(r["the_geom"]).simplify(0.035), r["layer"])
        for r in rows
        if r.get("the_geom") and r["layer"] in ("ISLANDS", "CURBS")
    ]


def main():
    curbs = Curbs(survey_lines())
    roads = defaultdict(dict)
    by_name = defaultdict(dict)
    special = defaultdict(dict)
    lots = []
    ids = []
    retired = retired_segments(json.loads((WORLD / "street-detail.json").read_bytes()))
    for key in json.loads((WORLD / "index.json").read_bytes())["tiles"]:
        tile = json.loads((WORLD / (key + ".json")).read_bytes())
        lots.extend(sh.Polygon(lot["p"]) for lot in tile["b"])
        ids.extend(lot["id"] for lot in tile["b"])
        for name, width, line in tile["r"]:
            if not name or replaced(name, line, retired):
                continue
            path = tuple(map(tuple, line))
            if len(path) > 1 and path[0] != path[-1]:
                if name in {"Lawton", "Ortega", "Noriega", "15Th", "Pacheco"}:
                    special[name][path] = width
                    continue
                roads[name, *sorted((path[0], path[-1]))][path] = width
                by_name[name][path] = width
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
    measured = {(name, r[1]) for name, _, a, b in records for r in (a, b)}
    buildings = sh.STRtree(lots)
    junctions.reserve_walks(records, buildings)
    additional = curb_fits(curbs, by_name, measured, buildings)
    report = clearance_report(additional, buildings, ids)
    Path("docs/sidewalk-clearance.json").write_text(json.dumps(report, indent=2) + "\n")
    write(OUTPUT, records)
    write(SEGMENTS, additional)
    previous = measured | {(name, path) for name, _, path, *_ in additional}
    # Never fit the full road width to one leg of a divided route, even
    # where the city has no surveyed island separating the two sides.
    for (name, _, _), runs in roads.items():
        if len(runs) > 1:
            previous.update((name, path) for path in runs)
    for name, paths in by_name.items():
        for pair in paired_runs(paths):
            previous.update((name, path) for _, parts in pair for path in parts)
    blocks = block_widths.fits(curbs, by_name, previous, buildings)
    write(block_widths.OUTPUT, blocks)
    junctions.bake(by_name, records, additional, curbs, buildings, blocks, special)


def write(path, records):
    path.write_text(
        "[\n"
        + ",\n".join(json.dumps(row, separators=(",", ":")) for row in records)
        + "\n]\n"
    )


if __name__ == "__main__":
    main()
