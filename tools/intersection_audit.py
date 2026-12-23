"""Compare the walking mesh to city curb lines around every DataSF street node."""

import csv
import json
import subprocess
from collections import Counter
from pathlib import Path

import numpy as np
import shapely as sh
from crossing_insets import bake
from scipy.spatial import cKDTree

CACHE = Path(".cache/intersections")
NODES = "https://data.sf.gov/resource/gmfx-8h6i.json"
CONTINENTAL = "https://data.sf.gov/resource/g9zy-srvv.json"
RADIUS = 21
LIMIT = 1


def inventory(rows, project):
    points = {}
    for r in rows:
        key = r["cnntext"]
        loc = tuple(np.round(project(*r["the_geom"]["coordinates"]), 2))
        pt, names = points.setdefault(key, (loc, set()))
        if pt != loc:
            raise ValueError(f"Conflicting coordinates for intersection {key}")
        names.add((r["st_name"] + " " + r.get("st_type", "")).strip())
    return points


def edges(lines):
    # Use spacing comparable to the 1 m triangles in the walking grid.
    coordinates, ids = sh.get_coordinates(sh.segmentize(lines, 1), return_index=True)
    i = np.where(ids[1:] == ids[:-1])[0]
    return np.stack([coordinates[i], coordinates[i + 1]], axis=1)


def sample(segments):
    # Midpoints of half-edges, weighted by length so dense mesh triangles
    # or a heavily digitized circular arc cannot dominate a comparison.
    a, b = segments[:, 0], segments[:, 1]
    length = np.linalg.norm(b - a, axis=1)
    pts = np.vstack([a * 0.75 + b * 0.25, a * 0.25 + b * 0.75])
    return pts, np.tile(length * 0.5, 2)


def compare(a, b, center):
    p, weights = sample(a)
    q = sample(b)[0]
    within = np.linalg.norm(p - center, axis=1) <= RADIUS
    total = float(weights[within].sum())
    if total < 1 or not len(q):
        return total, None
    dist = cKDTree(q).query(p[within])[0]
    # Count the length meeting the screen, even on partial matches.
    return total, float(weights[within][dist <= LIMIT].sum())


def score(city, model, point):
    a, i = compare(city, model, point)
    b, j = compare(model, city, point)
    if a < 8:
        status = "insufficient-survey"
    elif b < 8:
        status = "insufficient-game"
    elif min(a, b) < 24:
        status = "partial"
    elif min(i / a, j / b) >= 0.9:
        status = "within-tolerance"
    else:
        status = "discrepancy"
    return (
        status,
        round(a, 1),
        round(b, 1),
        *[
            round(100 * match / size, 1) if match is not None else ""
            for size, match in [(a, i), (b, j)]
        ],
    )


def crossing_counts(points, marks):
    # SFMTA flags at least one continental crossing, without specifying
    # an arm. Assign each striped mark to at most one nearby street node.
    nodes = list(points)
    tree = cKDTree([points[key][0] for key in nodes])
    counts = Counter()
    for x, z, u, v, parallel in marks:
        if parallel:
            continue
        d, i = tree.query([(x + u) / 2, (z + v) / 2])
        if d <= RADIUS:
            counts[nodes[i]] += 1
    return counts


def audit(points, city, model, path, *, reported, marks):
    # Add a halo so samples at the edge can match curbs just outside it.
    # A gutter edge is at most the diagonal of a 1 m terrain cell.
    ct = cKDTree(city.mean(axis=1))
    mt = cKDTree(model.mean(axis=1))
    summary = Counter()
    stripes = crossing_counts(points, marks)
    insets = bake(points, marks, city, ct, model, mt)
    with path.open("w", newline="") as f:
        out = csv.writer(f, lineterminator="\n")
        out.writerow(
            [
                "cnn",
                "streets",
                "x",
                "z",
                "status",
                "survey_m",
                "game_m",
                "survey_near_game_pct",
                "game_near_survey_pct",
                "sfmta_continental",
                "nearby_game_stripe_bands",
                "curb_fitted_crosswalks",
            ]
        )
        for key, (point, names) in sorted(points.items()):
            a = ct.query_ball_point(point, RADIUS + LIMIT + 1)
            b = mt.query_ball_point(point, RADIUS + LIMIT + 1)
            values = score(city[a], model[b], point)
            out.writerow(
                [
                    key,
                    " / ".join(sorted(names)),
                    *point,
                    *values,
                    "yes" if key in reported else "unknown",
                    stripes[key],
                    insets[key],
                ]
            )
            summary["multi" if len(names) > 1 else "single", values[0]] += 1
    print(len(points), "city nodes", dict(sorted(summary.items())))


def walking_mesh(name, corners, alignments=b""):
    import corner_curbs

    config = CACHE / (name + ".corners")
    config.write_bytes(corner_curbs.encode(corners))
    aligned = CACHE / (name + ".arcs")
    aligned.write_bytes(alignments)
    mesh = CACHE / (name + ".bin")
    with mesh.open("wb") as output:
        subprocess.run(
            [
                "node",
                "--experimental-strip-types",
                "tools/intersection-mesh.mjs",
                str(CACHE / "marks.json"),
                str(config),
                str(aligned),
            ],
            stdout=output,
            check=True,
        )
    return np.memmap(mesh, mode="r", dtype="f4").reshape(-1, 2, 2)


def safe_change(base, candidate):
    # Preserve both curb-length scores and every passing classification.
    if base[0] not in ("discrepancy", "within-tolerance") or candidate[0] not in (
        "discrepancy",
        "within-tolerance",
    ):
        return False
    return (base[0] != "within-tolerance" or candidate[0] == base[0]) and all(
        new >= old for old, new in zip(base[3:], candidate[3:])
    )


def calibrate(points, city, corners):
    # The earlier 4.8 m smooth-min cap truncates broad measured returns.
    # Test a wider blend in the actual walking mesh before accepting it.
    cap = 4.8 / (4 - 2 * np.sqrt(2))
    baseline = [(p, min(r, cap)) for p, r in corners]
    changed = [i for i, (_, r) in enumerate(corners) if r > cap]
    if not changed:
        return corners
    before = walking_mesh("narrow", baseline)
    after = walking_mesh("broad", corners)
    keep = improving_groups(
        points, city, before, after, [corners[i][0] for i in changed], 6
    )
    for i in keep:
        baseline[changed[i]] = corners[changed[i]]
    print(len(keep), "broader returns retained out of", len(changed), "candidates")
    return baseline


def improving_groups(points, city, before, after, centers, reach):
    if not len(centers):
        return set()
    tree = cKDTree(centers)
    ct = cKDTree(city.mean(axis=1))
    bt = cKDTree(before.mean(axis=1))
    at = cKDTree(after.mean(axis=1))
    blocked = set()
    groups = []
    improved = set()
    for point, _ in points.values():
        # Include the comparison halo, correction radius and grid diagonal.
        near = set(tree.query_ball_point(point, RADIUS + reach + 4))
        if not near:
            continue
        groups.append(near)
        radius = RADIUS + LIMIT + 1
        survey = city[ct.query_ball_point(point, radius)]
        old = score(survey, before[bt.query_ball_point(point, radius)], point)
        new = score(survey, after[at.query_ball_point(point, radius)], point)
        if old == new:
            continue
        if not safe_change(old, new):
            blocked.update(near)
        elif old[3:] != new[3:] or old[0] != new[0]:
            improved.update(near)
    # A sampled junction can include neighbours' corners. Treat overlapping
    # neighbourhoods as a unit so no new combination goes untested.
    while True:
        size = len(blocked) + len(improved)
        for group in groups:
            if group & blocked:
                blocked.update(group)
            if group & improved:
                improved.update(group)
        if size == len(blocked) + len(improved):
            break
    return improved - blocked


def main():
    import corner_curbs
    from curb_survey import survey_lines
    from geo import local
    from sources import download
    from surveyed_arcs import OUTPUT, align, encode_arcs

    CACHE.mkdir(parents=True, exist_ok=True)
    source = CACHE / "nodes.json"
    download(source, NODES + "?%24limit=50000&%24order=cnn,st_name,st_type")
    rows = json.loads(source.read_bytes())
    if not 0 < len(rows) < 50000:
        raise ValueError("Incomplete street node inventory")
    points = inventory(rows, local)
    lines = survey_lines()
    corners = corner_curbs.surveyed(
        [g for g, layer in lines if layer == "CURBS"], points
    )
    data = CACHE / "continental.json"
    download(data, CONTINENTAL + "?%24limit=20000")
    records = json.loads(data.read_bytes())
    if not 0 < len(records) < 20000:
        raise ValueError("Incomplete continental crossing inventory")
    reported = {row["cnn"] for row in records if row.get("continental") == "YES"}
    stripes = CACHE / "marks.json"
    city = edges([g for g, _ in lines])
    selected = calibrate(points, city, corners)
    before = walking_mesh("unaligned", selected)
    suggestions = align([g for g, layer in lines if layer == "CURBS"], points, before)
    after = walking_mesh("proposed", selected, encode_arcs(suggestions))
    keep = improving_groups(points, city, before, after, [a[0] for a in suggestions], 8)
    final = encode_arcs([a for i, a in enumerate(suggestions) if i in keep])
    model = walking_mesh("game", selected, final)
    OUTPUT.write_bytes(final)
    print(len(keep), "surveyed alignments retained out of", len(suggestions))
    corner_curbs.OUTPUT.write_bytes(corner_curbs.encode(selected))
    print(len(selected), "surveyed curb returns")
    audit(
        points,
        city,
        model,
        Path("docs/intersection-audit.csv"),
        reported=reported,
        marks=json.loads(stripes.read_bytes()),
    )


if __name__ == "__main__":
    main()
