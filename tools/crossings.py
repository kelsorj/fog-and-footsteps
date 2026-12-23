"""Keep crossing paint separate at shared curb ramps without moving routes."""

import numpy as np
import shapely as sh


class CrossingConflict(ValueError):
    def __init__(self, message, pairs):
        super().__init__(message)
        self.indices = set(pairs.ravel().tolist())


def crossing_trims(marks):
    """Return sparse start/end paint insets, in metres along the mapped paths."""
    if not marks:
        return {}
    points = np.asarray(marks, dtype=float)[:, :4].reshape(-1, 2, 2)
    # Include the outer edges of both zebra stripes and parallel lines.
    bands = sh.buffer(sh.linestrings(points), 1.5, cap_style="flat")
    a, b = sh.STRtree(bands).query(bands, predicate="intersects")
    pairs = np.column_stack((a[a < b], b[a < b]))
    if not len(pairs):
        return {}

    # For each pair work inwards from the two ends nearest the overlap.
    center = sh.get_coordinates(
        sh.centroid(sh.intersection(bands[pairs[:, 0]], bands[pairs[:, 1]]))
    )
    distance = np.linalg.norm(points[pairs] - center[:, None, None], axis=-1)
    side = distance.argmin(axis=-1)
    start, end = points[pairs, side], points[pairs, 1 - side]
    length = np.linalg.norm(end - start, axis=-1)
    direction = (end - start) / length[:, :, None]
    limit = np.floor((length - 2) * 100) / 100

    # Binary-search the smallest common setback to within a centimetre.
    # Flat caps mean shortening a stripe band can never introduce a new hit.
    lo, hi = np.zeros(len(pairs)), length.max(axis=1)
    while np.max(hi - lo) > 0.01:
        step = (lo + hi) / 2
        inset = np.minimum(step[:, None], limit)
        head = start + direction * inset[:, :, None]
        strips = sh.buffer(
            sh.linestrings(np.stack((head, end), axis=2)), 1.5, cap_style="flat"
        )
        hits = sh.intersects(strips[:, 0], strips[:, 1])
        lo[hits], hi[~hits] = step[hits], step[~hits]

    # Use the most restrictive corner for each end and leave 5 cm for rounding.
    trims = np.zeros((len(points), 2))
    np.maximum.at(
        trims, (pairs, side), np.minimum(np.ceil(hi[:, None] * 100 + 5) / 100, limit)
    )
    short = (
        trims.sum(axis=1) > np.linalg.norm(points[:, 1] - points[:, 0], axis=1) - 1.999
    )
    if short.any():
        raise CrossingConflict(
            "Crossing paint shorter than two metres, inspect shared ramps",
            pairs[short[pairs].any(axis=1)],
        )
    # A mid-block intersection may be impossible to clear by trimming ends.
    # Check the rounded result for the original pairs, including both-end trims.
    axis = points[:, 1] - points[:, 0]
    axis /= np.linalg.norm(axis, axis=1)[:, None]
    inset = points + axis[:, None, :] * (trims * [1, -1])[:, :, None]
    paint = sh.buffer(sh.linestrings(inset), 1.5, cap_style="flat")
    hits = sh.intersects(paint[pairs[:, 0]], paint[pairs[:, 1]])
    if hits.any():
        raise CrossingConflict(
            f"Crossing paint still overlaps at pairs {pairs[hits].tolist()}",
            pairs[hits],
        )
    return {i: row.tolist() for i, row in enumerate(trims) if row.any()}
