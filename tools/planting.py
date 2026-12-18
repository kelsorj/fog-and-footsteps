"""Fit survey points to rendered pavement. Preserve the raw survey in each tile."""

import numpy as np
import shapely as sh


def planting(trees, roads, lots, streets, landscape, islands):
    # Match the round strokes in world.ts, landscapes.ts, islands.ts and twinPeaks.ts.
    # Use a citywide index so intersections, buildings and moves can cross tile edges.
    paths = list(roads)
    widths = list(roads.values())
    for _, width, path, _ in streets.get("paths", []):
        paths.append(path)
        widths.append(width)
    # Reserve the right of way under the viaduct, including the low ends
    # where a street tree can grow through the deck.
    for road in streets.get("approach", []) + streets.get("parkway", []):
        for a, b in zip(road["points"], road["points"][1:]):
            paths.append((a[:2], b[:2]))
            widths.append(2 * max(a[3], b[3]))
    for lines, width in (
        (landscape["features"]["drive"], 6),
        (landscape["features"]["aisle"], 5.5),
        (islands["ground"]["service"], 4),
        (streets["summit"]["drives"], 5.4),
    ):
        paths.extend(lines)
        widths.extend([width] * len(lines))
    lines = sh.STRtree([sh.LineString(p) for p in paths])
    radius = np.array(widths) / 2
    marks = sh.STRtree(
        [sh.LineString([(x, z), (u, v)]) for x, z, u, v, _ in streets["marks"]]
    )

    def conflicts(points, margin):
        # Check every stroke, including wider roads behind a nearer narrow one.
        i, j = lines.query(points, predicate="dwithin", distance=radius.max() + margin)
        gap = sh.distance(points[i], lines.geometries[j]) - radius[j]
        hit = gap < margin
        blocked = np.zeros(len(points), dtype=bool)
        blocked[i[hit]] = True
        # Crosswalk stripes extend sideways by 1.5 m from the mapped line.
        crossing, _ = marks.query(points, predicate="dwithin", distance=1.5 + margin)
        blocked[crossing] = True
        return blocked, i[hit], j[hit], gap[hit]

    # Never invent new park plantings on a sidewalk. Both levels of detail use
    # the same exclusions, including the larger trunks on the islands.
    parks = np.array(landscape["planting"] + islands["trees"])
    park_hits = conflicts(sh.points(parks), 0.85)[0]
    edits = {"park": parks[park_hits].tolist(), "remove": {}, "add": {}}

    # A coordinate may represent several tree IDs geocoded to one intersection.
    xy = np.array(list(dict.fromkeys(map(tuple, trees))))
    points = sh.points(xy)
    blocked, i, j, gap = conflicts(points, 0.65)
    # Third Street trees surveyed under the SFMOMA entrance canopy and
    # its two brick piers. Keep both rows outside the entry bays.
    canopy = sh.LineString([(581.1, 800.5), (591.8, 815.6)]).buffer(1.5)
    blocked |= sh.contains(canopy, points)
    # Start with the stroke covering the trunk most deeply. Project toward
    # its own curb, then recheck the result against all nearby pavement.
    order = np.lexsort((j, gap, i))
    first = order[np.unique(i[order], return_index=True)[1]]
    i, j = i[first], j[first]
    line = lines.geometries[j]
    foot = sh.get_coordinates(
        sh.line_interpolate_point(line, sh.line_locate_point(line, points[i]))
    )
    delta = xy[i] - foot
    distance = np.linalg.norm(delta, axis=1)
    move = radius[j] + 1.05 - distance
    # Avoid guessing a side near a centerline. Reserve 8 cm for rounding
    # the destination to a 10 cm grid within the four-meter limit.
    ok = (distance > 1) & (move < 3.92)
    proposed = np.round(xy[i[ok]] + delta[ok] * (move[ok] / distance[ok])[:, None], 1)
    candidates = sh.points(proposed)
    reject = conflicts(candidates, 0.65)[0]
    obstacles = [sh.Polygon(b["p"]) for b in lots + islands["lots"]]
    obstacles.append(canopy)
    obstacles.extend(sh.Polygon(b["rings"][0]) for b in landscape["basins"])
    obstacles.extend(sh.Polygon(p) for p in streets["parking"])
    reject[
        sh.STRtree(obstacles).query(candidates, predicate="dwithin", distance=0.6)[0]
    ] = True
    fixed = xy[~blocked]
    nearby = sh.STRtree(sh.points(np.vstack([fixed, parks[~park_hits]])))
    reject[nearby.query(candidates, predicate="dwithin", distance=1.8)[0]] = True
    # Keep the shorter correction if two rows converge on the same curb.
    index = sh.STRtree(candidates)
    taken = np.zeros(len(proposed), dtype=bool)
    for k in np.argsort(move[ok], kind="stable"):
        if reject[k]:
            continue
        taken[k] = True
        reject[index.query(candidates[k], predicate="dwithin", distance=1.8)] = True

    def record(layer, rows):
        for x, z in rows.tolist():
            edits[layer].setdefault(f"{int(x // 250)}_{int(z // 250)}", []).append(
                [x, z]
            )

    record("remove", xy[blocked])
    record("add", proposed[taken])
    print(
        "Street trees:",
        len(trees),
        "records,",
        len(xy),
        "unique,",
        len(fixed),
        "unchanged,",
        int(taken.sum()),
        "moved,",
        int(blocked.sum() - taken.sum()),
        "omitted,",
        int(park_hits.sum()),
        "park exclusions",
    )
    return np.vstack([fixed, proposed[taken]]), edits
