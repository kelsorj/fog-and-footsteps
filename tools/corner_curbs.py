"""Extract rounded curb returns without shifting straight approaches."""

import struct
from collections import defaultdict
from itertools import pairwise
from pathlib import Path

import numpy as np
import shapely as sh
from scipy.spatial import cKDTree

OUTPUT = Path("public/world/corner-curbs.bin")


def arcs(line, *, detailed=False):
    """Find circular arcs between two long tangent runs on a curb line."""
    points = sh.get_coordinates(line)
    if len(points) < 7:
        return
    if line.is_closed:
        # Start within a straight run, even if the ring starts mid-arc.
        pivot = np.argmax(np.linalg.norm(np.diff(points, axis=0), axis=1))
        points = np.roll(points[:-1], -pivot, axis=0)
        points = np.vstack([points, points[:2]])
    segments = np.diff(points, axis=0)
    length = np.linalg.norm(segments, axis=1)
    tangents = np.flatnonzero(length >= 4)
    for i, j in pairwise(tangents):
        if not 5 <= j - i <= 30:
            continue
        u, v = segments[i] / length[i], segments[j] / length[j]
        if not -0.5 <= u @ v <= 0.5:
            continue
        curve = points[i + 1 : j + 1]
        chord = curve[-1] - curve[0]
        radius = np.linalg.norm(chord) / np.sqrt(2 - 2 * (u @ v))
        if not 1.1 <= radius <= 7:
            continue
        # Both tangents must lead to the same circle, and every sample
        # must be on it. Reject compound corners, skew flares and islands.
        normal = np.array([-u[1], u[0]]) * np.sign(u[0] * v[1] - u[1] * v[0])
        center = curve[0] + normal * radius
        if np.max(np.abs(np.linalg.norm(curve - center, axis=1) - radius)) > 0.13:
            continue
        radial = (curve[0] + curve[-1]) / 2 - center
        axis = radial / np.linalg.norm(radial)
        mid = center + axis * radius
        if detailed:
            yield (
                mid,
                radius,
                np.arctan2(axis[1], axis[0]),
                np.arccos(np.clip(u @ v, -1, 1)) / 2,
            )
        else:
            yield mid, radius


def encode(corners):
    # A 12-bit decimetre position on each axis plus 8 bits of blend.
    # Include the full 6 m halo so neighbouring tiles sample identical arcs.
    groups = defaultdict(list)
    for (x, z), radius in corners:
        x, z = round(10 * x), round(10 * z)
        # For perpendicular strokes the smooth minimum offsets their
        # bisector by blend*sqrt(2)/4, versus radius*(sqrt(2)-1) for an arc.
        blend = round(20 * min(6.6, max(1.4, (4 - 2 * np.sqrt(2)) * radius)))
        if blend == 60:
            continue
        for u in range((x - 60) // 2500, (x + 60) // 2500 + 1):
            for v in range((z - 60) // 2500, (z + 60) // 2500 + 1):
                groups[u, v].append(
                    (x - 2500 * u + 60) | ((z - 2500 * v + 60) << 12) | (blend << 24)
                )
    buf = bytearray()
    for (u, v), words in sorted(groups.items()):
        if len(words) % 2:
            words.append(0)
        buf.extend(struct.pack("<IbbH", 0x53464A31, u, v, len(words)))
        buf.extend(np.asarray(words, dtype="<u4").tobytes())
    return buf


def surveyed(lines, points):
    nodes = cKDTree([p for p, names in points.values() if len(names) > 1])
    near = [(p, r) for line in lines for p, r in arcs(line) if nodes.query(p)[0] <= 23]
    # Nearby candidates for the same corner are ambiguous. Do not average
    # radii across narrow alleys or duplicated survey lines.
    isolated = (
        cKDTree([p for p, _ in near]).query([p for p, _ in near], k=2)[0][:, 1] >= 6
    )
    corners = [c for c, ok in zip(near, isolated) if ok]
    return corners
