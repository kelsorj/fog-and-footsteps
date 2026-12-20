"""Fit survey points to rendered pavement. Preserve the raw survey in each tile."""

import numpy as np
import shapely as sh


def driveway_paths(buildings, records, projections=None):
    """Reserve measured curb approaches even when a custom wall takes priority."""
    plans = {int(key): int(code) for key, code in records}
    projections = projections or {}
    paths = []
    for b in buildings:
        key = b["id"]
        p = b["p"]
        if key in projections:
            end, code, x, z, a, c = projections[key]
            if int(key) in plans or p[(code & 63) - 1] != [x, z] or p[end] != [a, c]:
                raise ValueError(f"Rebuild bay survey for {key}")
        elif key.isdigit() and int(key) in plans:
            code = plans[int(key)]
            end = (code & 63) % len(p)
        else:
            continue
        edge = (code & 63) - 1
        if (code >> 24) & 63 != len(p) or not 0 <= edge < len(p):
            raise ValueError(f"Rebuild driveway survey for {key}")
        depth = (((code >> 6) & 3) * 8 + ((code >> 21) & 7)) / 2
        size = (code >> 16) & 31
        width = 4.75 if size == 25 else (100 + size) / 40
        base = np.array(p[edge])
        delta = np.array(p[end]) - base
        axis = delta / np.linalg.norm(delta)
        center = base + axis * (((code >> 8) & 255) / 20)
        half = axis * (width / 2)
        curb = center + axis[::-1] * [-depth, depth]
        paths.append([center - half, center + half, curb + half, curb - half])
    return paths


def planting(
    trees,
    roads,
    ground_plans,
    streets,
    landscape,
    islands,
    protected=(),
    driveways=(),
    ages=(),
):
    # Match the round strokes in world.ts, landscapes.ts, islands.ts and twinPeaks.ts.
    # Use a citywide index so intersections, buildings and moves can cross tile edges.
    paths = list(roads)
    widths = list(roads.values())
    for _, width, path, _ in streets.get("paths", []):
        paths.append(path)
        widths.append(width)
    # Reserve the right of way under the viaduct, including the low ends
    # where a street tree can grow through the deck.
    for road in streets.get("approach", []) + streets.get("parkway", []) + streets.get("golden", []):
        start, end = road.get("covered", (-1, -1))
        for i, (a, b) in enumerate(zip(road["points"], road["points"][1:])):
            if start <= i < end:
                continue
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
    obstacles = [sh.Polygon(p) for p in ground_plans]
    walls = sh.STRtree(obstacles)
    # Apply the same short sideways move beside the Cesar Chavez shelter
    # and the pedestrian crossing from Noriega into the store's front lot.
    openings = [
        *driveways,
        [(-747.1, 4802.4), (-742.2, 4803.1), (-741.99, 4804.8), (-746.89, 4804.1)],
        [(-7603.68, 3082.04), (-7600.29, 3082.39), (-7600.76, 3086.97), (-7604.15, 3086.63)],
    ]
    aprons = sh.STRtree([sh.Polygon(p) for p in openings])
    park_hits[aprons.query(sh.points(parks), predicate="dwithin", distance=0.6)[0]] = (
        True
    )
    park_hits[walls.query(sh.points(parks), predicate="dwithin", distance=0.4)[0]] = (
        True
    )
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
    obstacles.extend(sh.Polygon(p) for p in protected)
    obstacles.extend(aprons.geometries)
    obstacles.append(canopy)
    obstacles.extend(sh.Polygon(b["rings"][0]) for b in landscape["basins"])
    obstacles.extend(sh.Polygon(p) for p in streets["parking"])
    obstacle_index = sh.STRtree(obstacles)

    moved_from = {}

    def place(positions, source, travel, retained):
        """Reserve the closest valid alternative once for each trunk."""
        points = sh.points(positions)
        bad = conflicts(points, 0.65)[0]
        bad[obstacle_index.query(points, predicate="dwithin", distance=0.6)[0]] = True
        nearby = sh.STRtree(sh.points(retained))
        bad[nearby.query(points, predicate="dwithin", distance=1.8)[0]] = True
        others = sh.STRtree(points)
        accepted = np.zeros(len(points), dtype=bool)
        assigned = set()
        for k in np.argsort(travel, kind="stable"):
            if bad[k] or source[k] in assigned:
                continue
            assigned.add(source[k])
            accepted[k] = True
            bad[others.query(points[k], predicate="dwithin", distance=1.8)] = True
        if ages:
            for k in np.flatnonzero(accepted):
                moved_from[tuple(xy[source[k]])] = positions[k].tolist()
        return positions[accepted]

    curb = place(
        proposed, i[ok], move[ok], np.vstack([xy[~blocked], parks[~park_hits]])
    )

    # Trees already clear of the road can still be inside a building,
    # including a facade owned by the neighboring tile. Use the actual
    # ground plans so that open passages stay open. Keep street positions
    # separate from park stands, which should never snap to a sidewalk.
    hits, which = walls.query(points, predicate="dwithin", distance=0.2)
    eligible = ~blocked[hits]
    hits, which = hits[eligible], which[eligible]
    blocked[hits] = True
    # Slide a conflicting sidewalk tree along the facade to either side
    # of the opening. Test the destination against every nearby approach.
    trunk, path = aprons.query(points, predicate="dwithin", distance=0.42)
    selected = ~blocked[trunk]
    trunk, path = trunk[selected], path[selected]
    blocked[trunk] = True
    fixed = xy[~blocked]
    shifted = np.empty((0, 2))
    if len(trunk):
        left, right = np.asarray(openings)[path, :2].transpose(1, 0, 2)
        axis = right - left
        axis /= np.linalg.norm(axis, axis=1)[:, None]
        options = np.vstack([left - 0.8 * axis, right + 0.8 * axis])
        base = np.tile(xy[trunk], (2, 1))
        axes = np.tile(axis, (2, 1))
        offset = ((options - base) * axes).sum(axis=1)
        dest = np.round(base + axes * offset[:, None], 1)
        short = np.abs(offset) < 3.92
        shifted = place(
            dest[short],
            np.tile(trunk, 2)[short],
            np.abs(offset[short]),
            np.vstack([fixed, parks[~park_hits], curb]),
        )
    print(
        "Driveway conflicts:",
        len(np.unique(trunk)),
        "trunks,",
        len(shifted),
        "relocated",
    )

    # Try a short move through the nearest wall to the open side. Discard
    # ambiguous points directly on an edge. A proposed location must clear
    # the road, all neighboring buildings and every retained or moved trunk.
    wall = walls.geometries[which]
    edge = sh.boundary(wall)
    boundary = sh.get_coordinates(
        sh.line_interpolate_point(edge, sh.line_locate_point(edge, points[hits]))
    )
    direction = boundary - xy[hits]
    distance = np.linalg.norm(direction, axis=1)
    outward = sh.contains(wall, points[hits])
    direction[~outward] *= -1
    legal = (distance > 0.001) & (distance < 3.12)
    moved = np.round(
        boundary[legal] + direction[legal] * (0.8 / distance[legal, None]), 1
    )
    source = hits[legal]
    freed = place(
        moved,
        source,
        distance[legal],
        np.vstack([fixed, parks[~park_hits], curb, shifted]),
    )
    print(
        "Wall conflicts:",
        len(np.unique(hits)),
        "trees at",
        len(np.unique(which)),
        "footprints,",
        len(freed),
        "relocated",
    )
    replacements = np.vstack([curb, shifted, freed])

    def record(layer, rows):
        for x, z in rows.tolist():
            edits[layer].setdefault(f"{int(x // 250)}_{int(z // 250)}", []).append(
                [x, z]
            )

    if ages:
        # Reattach ages by source, including sidewalk moves across tile
        # boundaries. Never transfer age to a discarded or neighboring tree.
        seen = set(map(tuple, fixed))
        edits["young"] = {}
        for _, x, z, months in ages:
            pos = (x, z)
            if pos in moved_from:
                x, z = moved_from[pos]
            elif pos not in seen:
                continue
            tile = f"{int(x // 250)}_{int(z // 250)}"
            edits["young"].setdefault(tile, []).append([x, z, months])

    record("remove", xy[blocked])
    record("add", replacements)
    print(
        "Street trees:",
        len(trees),
        "records,",
        len(xy),
        "unique,",
        len(fixed),
        "unchanged,",
        len(replacements),
        "moved,",
        int(blocked.sum()) - len(replacements),
        "omitted,",
        int(park_hits.sum()),
        "park exclusions",
    )
    return np.vstack([fixed, replacements]), edits
