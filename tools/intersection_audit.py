"""Compare the walking mesh to city curb lines around every DataSF street node."""

import csv
import json
import subprocess
from collections import Counter
from pathlib import Path

import numpy as np
import shapely as sh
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
                ]
            )
            summary["multi" if len(names) > 1 else "single", values[0]] += 1
    print(len(points), "city nodes", dict(sorted(summary.items())))


def main():
    import corner_curbs
    from curb_survey import survey_lines
    from geo import local
    from sources import download

    CACHE.mkdir(parents=True, exist_ok=True)
    source = CACHE / "nodes.json"
    download(source, NODES + "?%24limit=50000&%24order=cnn,st_name,st_type")
    rows = json.loads(source.read_bytes())
    if not 0 < len(rows) < 50000:
        raise ValueError("Incomplete street node inventory")
    points = inventory(rows, local)
    lines = survey_lines()
    corner_curbs.bake([g for g, layer in lines if layer == "CURBS"], points)
    data = CACHE / "continental.json"
    download(data, CONTINENTAL + "?%24limit=20000")
    records = json.loads(data.read_bytes())
    if not 0 < len(records) < 20000:
        raise ValueError("Incomplete continental crossing inventory")
    reported = {row["cnn"] for row in records if row.get("continental") == "YES"}
    mesh = CACHE / "game.bin"
    stripes = CACHE / "marks.json"
    with mesh.open("wb") as output:
        subprocess.run(
            [
                "node",
                "--experimental-strip-types",
                "tools/intersection-mesh.mjs",
                str(stripes),
            ],
            stdout=output,
            check=True,
        )
    city = edges([g for g, _ in lines])
    model = np.memmap(mesh, mode="r", dtype="f4").reshape(-1, 2, 2)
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
