"""Recheck narrow lane widths against independent pairs of DataSF curb lines.

Only remeasure accepted straight segments. Before adding new fits, also replay
the whole walking mesh through intersection_audit and compare both directions.
"""

import json
from pathlib import Path

import numpy as np
from scipy.spatial import cKDTree

from curb_survey import survey_lines
from intersection_audit import edges


def measure(path, lines, index):
    a, b = np.asarray(path)
    length = np.linalg.norm(b - a)
    if length < 28:
        return None
    direction = (b - a) / length
    subset = lines[index.query_ball_point((a + b) / 2, length / 2 + 6)]
    along = (subset - a) @ direction
    offsets = (subset - a) @ np.array([-direction[1], direction[0]])
    # Avoid the flared ends. Reject stations with extra curbs or islands.
    stations = np.linspace(10, length - 10, max(7, int((length - 20) / 3)))
    pairs = []
    for t in stations:
        crosses = (along[:, 0] > t) != (along[:, 1] > t)
        x, y = along[crosses], offsets[crosses]
        ratio = (t - x[:, 0]) / (x[:, 1] - x[:, 0])
        hits = y[:, 0] + ratio * (y[:, 1] - y[:, 0])
        hits = np.sort(hits[abs(hits) < 6])
        if len(hits) == 2 and hits[0] <= -1 and hits[1] >= 1:
            pairs.append(hits)
    if len(pairs) < 0.75 * len(stations):
        return None
    lo, hi = np.median(pairs, axis=0)
    if abs(lo + hi) > 0.5 or not 2.2 < hi - lo <= 6.5:
        return None
    if np.max(abs(np.asarray(pairs) - [lo, hi])) > 0.35:
        return None
    return round(float(hi - lo), 2)


if __name__ == "__main__":
    survey = edges([line for line, _ in survey_lines()])
    tree = cKDTree(survey.mean(axis=1))
    lanes = json.loads(Path("src/surveyedLanes.json").read_bytes())
    for name, original, path, span in lanes:
        measured = measure(path, survey, tree)
        if original != 9 or measured != span:
            raise ValueError(f"{name} at {path[0]} expected {span}, got {measured}")
    print(f"Confirmed both curbs along {len(lanes)} lane segments")
