"""Geometric checks for street references. These never approve a wall texture."""

import itertools

import numpy as np
import shapely as sh
from geo import utm
from scipy.spatial import cKDTree


def in_frame(toward, headings, half_angle=30):
    """Panoramas have no horizontal clipping. Reject missing flat headings."""
    angle = np.deg2rad(headings - 80.96)
    forward = toward[:, 0] * np.cos(angle) + toward[:, 1] * np.sin(angle)
    return (headings == -999) | (
        forward > np.cos(np.deg2rad(half_angle)) * np.linalg.norm(toward, axis=1)
    )


def panels(polys, missing):
    for i in missing:
        ring = polys[i].exterior
        orientation = -1 if ring.is_ccw else 1
        for a, b in itertools.pairwise(np.asarray(ring.coords)):
            length = np.linalg.norm(b - a)
            if length < 1.8:
                continue
            tangent = (b - a) / length
            normal = np.array([-tangent[1], tangent[0]]) * orientation
            # Keep both edges inside the wall. Test long facades at intervals
            # and try the ends separately for partially hidden shorter walls.
            width = min(length - 0.3, 12)
            count = min(15, 1 + int(np.ceil((length - 0.3 - width) / 8)))
            for t in np.linspace(0.15 + width / 2, length - 0.15 - width / 2, count):
                yield i, a + tangent * t, normal, tangent * width / 2
            if length > 2.5:
                for t in (0.9, length - 0.9):
                    yield i, a + tangent * t, normal, tangent * 0.75


def panel_views(polys, missing, cameras, keys, heading, at, aim):
    """Find additional close or set-back panels without relaxing the camera FOV.
    Require the whole patch (>=1.5 m and >=3 degrees) to be unobstructed.
    Check the center ray against terrain at 5 m intervals or closer.
    """
    obstacles = sh.STRtree(polys)
    tree = cKDTree(cameras)
    results = {}
    stream = iter(panels(polys, missing))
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
        clear = np.ones(len(c), dtype=bool)
        clear[obstacles.query(fans, predicate="intersects")[0]] = False
        if not clear.any():
            continue
        source = cameras[c[clear]]
        end, k, c, span = end[clear], k[clear], c[clear], span[clear]
        eye, target = at(source) + 2.35, at(end) + 2.0
        length = np.linalg.norm(end - source, axis=1)
        ok = np.abs(eye - target) < length * np.where(heading[c] == -999, 0.55, 0.25)
        steps = int(np.ceil(length.max() / 5))
        for t in np.arange(1, steps) / steps:
            ok &= eye + t * (target - eye) > at(source + t * (end - source)) + 0.65
        # Prefer a large angular width with enough room for the whole facade.
        score = np.minimum(span, np.deg2rad(35)) + 0.02 * (heading[c] == -999)
        for j in np.flatnonzero(ok):
            ix = owner[k[j]]
            if ix not in results or results[ix][0] < score[j]:
                results[ix] = (score[j], keys[c[j]])
                aim[ix] = [round(float(v), 2) for v in utm(*mid[k[j]])]
    return {i: key for i, (_, key) in results.items()}
