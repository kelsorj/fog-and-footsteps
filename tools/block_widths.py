"""Fit ordinary street widths to curb lines on both sides of the approach."""

from pathlib import Path

import numpy as np
import shapely as sh

OUTPUT = Path("src/blockWidths.json")

# Hand-modelled approaches are registered to these existing edges. Moving
# just the roadway leaves apron cuts in the roadway or duplicates a planting.
CUSTOM = {
    # streetDetail.ts fits both Washington approaches to the Hotaling gutters.
    ("Washington", (621, -300.6)),
    ("Balboa", (-7950.48, 565.45)),  # Theatre planter strip
    ("Cabrillo", (-7971.4, 771.85)),  # cabrilloDrives
    ("Cabrillo", (-7689.28, 800.48)),
    # The park-side curb polyline includes the J Church embankment.
    # streetDetail.ts moves all three junctions with their side streets.
    ("Church", (-2212.23, 3192.53)),
    ("Church", (-2219.58, 3281.17)),
    ("Church", (-2226.95, 3370)),
    ("Hancock", (-2212.23, 3192.53)),
    ("19Th", (-2219.58, 3281.17)),
    ("Cumberland", (-2226.95, 3370)),
    ("Escolta", (-7767.26, 4874.38)),  # eastSite picket planting
}


def sections(curbs, line, stations):
    a, points, b = [
        sh.get_coordinates(sh.line_interpolate_point(line, stations + d))
        for d in (-3, 0, 3)
    ]
    delta = b - a
    lengths = np.linalg.norm(delta, axis=1)
    if lengths.min() < 5.9:
        return
    normals = delta[:, ::-1] * [-1, 1] / lengths[:, None]
    return np.array(
        [[curbs.edges(p, n), curbs.edges(p, -n)] for p, n in zip(points, normals)]
    )


def measure(curbs, line, width, buildings):
    """Return a safe width, leaving the routed centerline and all turns intact."""
    length = line.length
    if length < 27 or width < 6 or width > 19:
        return
    # Stay clear of the corner arcs. Long blocks also need measurements
    # close to BOTH intersections, not just around the middle of the block.
    setback = min(18, length * 0.34)
    stations = np.linspace(setback, length - setback, max(7, int(length / 16)))
    cuts = sections(curbs, line, stations)
    if cuts is None:
        return
    sides = cuts[:, :, 0]
    # A cross street can interrupt a curb, and the end cuts may fall
    # inside a wide intersection. Drop only outward gaps, never a closer
    # curb or an island. Both ends still need paired measurements.
    center = np.median(sides, axis=0)
    if not np.isfinite(center).all() or sides.min() < 2.45:
        return
    present = sides < center + 3
    for i in (0, -1):
        present[i] &= sides[i] < center + 0.7
    paired = present.all(axis=1)
    if paired.mean() < 0.7 or not paired[:2].any() or not paired[-2:].any():
        return
    if cuts[:, :, 1].min() < sides[present].max():
        return
    runs = [sides[present[:, i], i] for i in (0, 1)]
    spread = max(np.ptp(run) for run in runs)
    if spread > 0.7:
        # A small diagonal drift in the routing line changes the two
        # offsets in opposite directions. Accept only a constant total
        # width with at most one metre of centerline error at every cut.
        pairs = sides[paired]
        if (
            spread > 1.3
            or np.ptp(pairs.sum(axis=1)) > 0.3
            or np.max(np.abs(pairs[:, 0] - pairs[:, 1])) > 2
            or not np.all(present[:, 0] == present[:, 1])
        ):
            return
    left, right = (np.median(run) for run in runs)
    if abs(left - right) > 1.3:
        return
    target = round(float(left + right), 2)
    if target < 5.3 or target > 21 or abs(width - target) > 12:
        return
    # A default residential width can hide a much wider through street.
    # Require two continuous curb lines and a stable width for such jumps.
    if target - width > 8 and (
        not paired.all() or spread > 0.7 or np.ptp(sides.sum(axis=1)) > 0.3
    ):
        return
    if target < width:
        # A block can have a genuinely wider mouth at either end. Do
        # not carry a narrower mid-block width into that intersection.
        d = np.linspace(0.6 * setback, setback, 4)
        tips = sections(curbs, line, np.r_[d, length - d])
        if tips is None or tips[:, :, 1].min() <= width / 2:
            return
        edge = tips[:, :, 0]
        matched = (np.abs(edge.sum(axis=1) - target) < 0.55) & (
            np.abs(edge - target / 2).max(axis=1) < 0.7
        )
        if matched.reshape(2, 4).sum(axis=1).min() < 3:
            return
    span = target
    if target > width and len(buildings):
        # A projecting roof or bay extends all the way down in this model.
        # Reserve an unobstructed walk along the entire block, including caps.
        clearance = line.distance(buildings.geometries[buildings.nearest(line)])
        span = min(target, float(np.floor((clearance - 1.6) * 200) / 100))
        if span <= width:
            return
    if abs(width - span) < 0.25:
        return
    return span


def fits(curbs, roads, previous, buildings):
    changes = []
    for name, paths in sorted(roads.items()):
        if name.startswith(("Hwy ", "I-")) or name.endswith((" Ramp", " On", " Off")):
            continue
        if name in ("Christmas Tree Point", "Twin Peaks", "Stockton Tunnel"):
            continue
        for path, width in sorted(paths.items()):
            if (name, path) in previous or any(
                (name, p) in CUSTOM for p in (path[0], path[-1])
            ):
                continue
            # Custom House Place to Battery uses the surveyed gutter
            # alignment in streetDetail.ts. Keep both neighboring fits.
            if name == "Washington" and path == ((822.05, -299.8), (766.33, -299.49)):
                continue
            span = measure(curbs, sh.LineString(path), width, buildings)
            # Third continues at the Channel width past Toni Stone.
            # Outer gutters are 8.6 m west and 9.7 m east of the axis.
            if name == "03Rd" and path == ((1390.74, 1989.75), (1381.74, 2095.19)):
                span = 18.28
            if span:
                # Preserve walking space along the district lots outside
                # this buildings index after realigning Powell at Clay.
                if name == "Powell" and path[0] == (-0.33, -104.34) and path[-1] == (-0.6, -203.38):
                    span = min(span, 14.49)
                # 2023 ground returns continue behind the projecting
                # east bays. hydePlan clears that walk at street level.
                if name == "Hyde" and width == 11:
                    span = {
                        ((-733.51, -501.11), (-733.54, -529.5)): 11.94,
                        ((-733.39, -400.4), (-733.51, -501.11)): 13.79,
                        ((-733.46, -301.14), (-733.39, -400.4)): 13.79,
                    }.get(tuple(map(tuple, path)), span)
                # Along Stockton the source silhouettes include suspended
                # awnings. stocktonPlan and nobRow8 restore the shop walls.
                if name == "Stockton" and width == 11:
                    span = {
                        ((145.5, -302.45), (145.76, -401.61)): 14.68,
                        ((145.76, -401.61), (145.66, -500.52)): 14.71,
                    }.get(tuple(map(tuple, path)), span)
                changes.append([name, width, path, span])
    print(len(changes), "additional blocks fitted to both outer curbs")
    return changes
