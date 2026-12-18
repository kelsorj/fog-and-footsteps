"""Geometric checks for street references. These never approve a wall texture."""

import itertools
import math

import numpy as np
import shapely as sh
from geo import utm
from scipy.spatial import cKDTree


def faces_wall(x, z, target, heading, half_angle=32):
    # A camera facing along the road may be close to a wall beside it
    # while the wall is wholly outside the frame.
    if not 0 <= heading <= 360:
        return False
    angle = math.radians(heading - 80.96)
    dx, dz = target[0] - x, target[1] - z
    return dx * math.cos(angle) + dz * math.sin(angle) > math.cos(
        math.radians(half_angle)
    ) * math.hypot(dx, dz)


def in_frame(toward, headings, half_angle=30):
    """Panoramas have no horizontal clipping. Reject missing flat headings."""
    angle = np.deg2rad(headings - 80.96)
    forward = toward[:, 0] * np.cos(angle) + toward[:, 1] * np.sin(angle)
    return (headings == -999) | (
        forward > np.cos(np.deg2rad(half_angle)) * np.linalg.norm(toward, axis=1)
    )


def panels(polys, missing, subdivide=False, edge_widths=(1.5,)):
    for i in missing:
        ring = polys[i].exterior
        orientation = -1 if ring.is_ccw else 1
        for a, b in itertools.pairwise(np.asarray(ring.coords)):
            length = np.linalg.norm(b - a)
            if length < 1.8:
                continue
            tangent = (b - a) / length
            normal = np.array([-tangent[1], tangent[0]]) * orientation
            if subdivide:
                # When the ends and full facade are blocked, look through
                # gaps between obstacles. Keep the same angular size and
                # obstruction checks and skip previously tested end panels.
                for width in (1.5, 3, 4.8, 7.5):
                    if length <= width + 0.6 or length < 2.4:
                        continue
                    lo = 0.15 + width / 2
                    count = min(24, 1 + int(np.ceil((length - 2 * lo) / (0.8 * width))))
                    offsets = np.linspace(lo, length - lo, count)
                    if width == 1.5 and length > 2.5:
                        offsets = offsets[1:-1]
                    for t in offsets:
                        yield i, a + tangent * t, normal, tangent * width / 2
                continue
            # Keep both edges inside the wall. Test long facades at intervals
            # and try the ends separately for partially hidden shorter walls.
            width = min(length - 0.3, 12)
            count = min(15, 1 + int(np.ceil((length - 0.3 - width) / 8)))
            for t in np.linspace(0.15 + width / 2, length - 0.15 - width / 2, count):
                yield i, a + tangent * t, normal, tangent * width / 2
            if length > 2.5:
                for size in edge_widths:
                    if size >= width:
                        continue
                    inset = 0.15 + size / 2
                    for t in (inset, length - inset):
                        yield i, a + tangent * t, normal, tangent * size / 2


def upper_panels(obstacles, fans, source, end, half, owner, heading, at, tops):
    """Check for an elevated strip visible over shorter foreground buildings."""
    eye = at(source) + 2.35
    rise = tops[owner] - 1.8 - eye
    length = np.linalg.norm(end - source, axis=1)
    ok = (
        (length > 6)
        & (rise < length * np.where(heading == -999, 0.55, 0.25))
        & (rise > -0.22 * length)
    )
    active = np.flatnonzero(ok)
    if not len(active):
        return ok
    # Sample terrain along the two outer rays as well as the center.
    for offset in (-half[active], 0, half[active]):
        delta = end[active] + offset - source[active]
        steps = int(np.ceil(np.linalg.norm(delta, axis=1).max() / 5))
        for t in np.arange(1, steps) / steps:
            ok[active] &= (
                eye[active] + t * rise[active] > at(source[active] + t * delta) + 0.65
            )
    i, j = obstacles.query(fans[active], predicate="intersects")
    if len(i):
        i = active[i]
        # For an ascending view, the distance to the closest point on
        # each obstacle divided by the longest ray bounds the rise below.
        # For a descending view the target height is the lower bound.
        longest = np.maximum(
            np.linalg.norm(end + half - source, axis=1),
            np.linalg.norm(end - half - source, axis=1),
        )
        near = sh.distance(sh.points(source[i]), obstacles.geometries[j])
        low = eye[i] + np.where(rise[i] > 0, rise[i] * near / longest[i], rise[i])
        ok[i[(low <= tops[j] + 1.4) | (j == owner[i])]] = False
    return ok


def panel_views(
    polys,
    missing,
    cameras,
    keys,
    heading,
    at,
    aim,
    *,
    subdivide=False,
    tops=None,
    edge_widths=(1.5,),
    allow=None,
):
    """Find additional close or set-back panels without relaxing the camera FOV.
    Require the whole patch (>=1.5 m and >=3 degrees) to be unobstructed.
    Check terrain at 5 m intervals or closer. With tops, test only the upper wall.
    """
    obstacles = sh.STRtree(polys)
    tree = cKDTree(cameras)
    results = {}
    stream = iter(panels(polys, missing, subdivide, edge_widths))
    while group := list(itertools.islice(stream, 384)):
        owner, mid, normal, half = map(np.asarray, zip(*group))
        width = 2 * np.linalg.norm(half, axis=1)
        # A panel cannot subtend 3 degrees beyond this radius even head-on.
        radius = np.minimum(125, width / (2 * np.tan(np.deg2rad(1.5))))
        near = tree.query_ball_point(mid, radius)
        k = np.repeat(np.arange(len(group)), [len(v) for v in near])
        if not len(k):
            continue
        c = np.concatenate(near).astype(int)
        delta = mid[k] - cameras[c]
        depth = -np.sum(delta * normal[k], axis=1)
        length2 = np.sum(delta * delta, axis=1)
        # atan2 of the cross and dot products of the two edge rays.
        span = np.arctan2(width[k] * depth, length2 - (width[k] / 2) ** 2)
        valid = (depth > 1.75) & (depth**2 > 0.16 * length2) & (span >= np.deg2rad(3))
        k, c, span, delta = k[valid], c[valid], span[valid], delta[valid]
        framed = in_frame(delta - half[k], heading[c]) & in_frame(
            delta + half[k], heading[c]
        )
        if not framed.any():
            continue
        k, c, span = k[framed], c[framed], span[framed]
        end = mid[k] + normal[k] * 0.05
        fans = sh.polygons(np.stack([cameras[c], end - half[k], end + half[k]], axis=1))
        if tops is not None:
            ok = upper_panels(
                obstacles,
                fans,
                cameras[c],
                end,
                half[k],
                owner[k],
                heading[c],
                at,
                tops,
            )
        else:
            clear = np.ones(len(c), dtype=bool)
            clear[obstacles.query(fans, predicate="intersects")[0]] = False
            if not clear.any():
                continue
            source = cameras[c[clear]]
            end, k, c, span = end[clear], k[clear], c[clear], span[clear]
            eye, target = at(source) + 2.35, at(end) + 2.0
            length = np.linalg.norm(end - source, axis=1)
            ok = np.abs(eye - target) < length * np.where(
                heading[c] == -999, 0.55, 0.25
            )
            steps = int(np.ceil(length.max() / 5))
            for t in np.arange(1, steps) / steps:
                ok &= eye + t * (target - eye) > at(source + t * (end - source)) + 0.65
        # Prefer a large angular width with enough room for the whole facade.
        score = np.minimum(span, np.deg2rad(35)) + 0.02 * (heading[c] == -999)
        for j in np.flatnonzero(ok):
            ix = owner[k[j]]
            if ix not in results or results[ix][0] < score[j]:
                if allow is not None and not allow(ix, c[j]):
                    continue
                results[ix] = (score[j], keys[c[j]])
                aim[ix] = [round(float(v), 2) for v in utm(*mid[k[j]])]
    return {i: key for i, (_, key) in results.items()}
