"""Check the baked freeway network against the local OSM extract.

Run after street_detail.py. Re-scan the mainland instead of limiting the
source check to the curated list, so new ramps are visible on refresh.
"""

import itertools
import json
from collections import defaultdict
from pathlib import Path

import numpy as np
import osmium
import shapely as sh
from freeway_grade import MAIN
from freeway_routes import FREEWAYS
from geo import local
from street_rules import replaced, retired_segments
from west_approach import WAY_IDS


def inventory():
    owners = {i: name for name, ids in FREEWAYS.items() for i in ids}
    assert len(owners) == sum(map(len, FREEWAYS.values())), "Repeated way"
    source = {}
    missing = set()
    for f in osmium.FileProcessor(".cache/SanFrancisco.osm.pbf").with_locations():
        if not f.is_way() or len(f.nodes) < 2:
            continue
        kind = f.tags.get("highway")
        if kind not in ("motorway", "motorway_link"):
            continue
        if f.id in owners:
            lon, lat = zip(*[(n.lon, n.lat) for n in f.nodes])
            line = sh.LineString(np.column_stack(local(lon, lat)))
            source[f.id] = (owners[f.id], line, int(f.tags.get("layer", "0")), kind)
        # Include the terminal ramp stubs where they start inside SF.
        elif (
            f.id not in WAY_IDS
            and f.tags.get("ref") != "CA 1"
            and any(
                n.location.valid()
                and -122.49 < n.lon < -122.37
                and 37.70829 < n.lat < 37.784
                for n in f.nodes
            )
        ):
            missing.add(f.id)
    assert not missing, ("Unassigned mainland ways", missing)
    assert source.keys() == owners.keys(), (
        "Retired ways",
        owners.keys() - source.keys(),
    )
    return source


def street_ends(data, paths, nodes):
    """Every street end should touch a street stroke or a raised bridge."""
    world = Path("public/world")
    retired = retired_segments(data)
    streets = [(sh.LineString(p), w) for _, w, p, _ in data["roads"]]
    for key in json.loads((world / "index.json").read_text())["tiles"]:
        tile = json.loads((world / (key + ".json")).read_text())
        streets.extend(
            (sh.LineString(p), w) for n, w, p in tile["r"] if not replaced(n, p, retired)
        )
    index = sh.STRtree([line for line, _ in streets])
    bridges = {
        tuple(p[:3])
        for r in data["approach"]
        if r["name"] not in FREEWAYS
        for p in r["points"]
    }
    for name, (line, _, y) in paths.items():
        for i in (0, -1):
            x, z = line.coords[i]
            if len(nodes[x, z]) > 1 or (x, z, y[i]) in bridges:
                continue
            if z > 9300 or (z > 8300 and x < -6500):
                continue  # city line
            point = sh.Point(x, z)
            nearby = index.query(point, predicate="dwithin", distance=20)
            assert any(
                streets[j][0].distance(point) <= streets[j][1] / 2 + 0.05
                for j in nearby
            ), ("Missing street connection", name, x, z)


def audit():
    source = inventory()
    data = json.loads(Path("public/world/street-detail.json").read_text())
    paths = {}
    nodes = defaultdict(list)
    for road in data["approach"]:
        name = road["name"]
        if name not in FREEWAYS:
            continue
        p = np.array(road["points"])
        length = np.hypot(*np.diff(p[:, :2], axis=0).T)
        assert length.min() > 0, name
        paths[name] = (sh.LineString(p[:, :2]), np.r_[0, length.cumsum()], p[:, 2])
        for x, z, y, _, _, mask in p:
            nodes[x, z].append((name, y, mask))
    assert paths.keys() == FREEWAYS.keys()
    street_ends(data, paths, nodes)
    for name in FREEWAYS.keys() - MAIN:
        line = paths[name][0]
        ends = [nodes[line.coords[i]] for i in (0, -1)]
        assert any(len(group) > 1 for group in ends), ("Detached ramp", name)
        for group in ends:
            if len(group) > 1:
                assert len({y for _, y, _ in group}) == 1 and any(
                    mask == 0 for _, _, mask in group
                ), group

    # Check the order along each road and the layer ordering independently
    # of the height solver. The county line can truncate a way at either end.
    for name, raw, _, _ in source.values():
        line = paths[name][0]
        a, b = map(sh.Point, (raw.coords[0], raw.coords[-1]))
        assert line.project(a) < line.project(b), ("Reversed or absent way", name, a, b)
        middle = raw.interpolate(0.5, normalized=True)
        if middle.y < 9355:
            assert middle.distance(line) < 0.05, (name, middle)

    def height(name, at):
        line, run, y = paths[name]
        return np.interp(line.project(at), run, y)

    gaps = []
    for (n, a, h, _), (m, b, k, _) in itertools.combinations(source.values(), 2):
        if n == m or not a.crosses(b):
            continue
        for q in sh.get_parts(a.intersection(b)):
            gap = (height(n, q) - height(m, q)) * np.sign(h - k)
            assert gap >= 7.0, ("Check crossing", n, m, q, gap)
            gaps.append(gap)
    print(
        f"{len(source)} OSM ways including {sum(kind == 'motorway_link' for *_, kind in source.values())} motorway links"
    )
    print(
        f"{len(FREEWAYS) - len(MAIN)} ramp and connector paths, {len(gaps)} grade-separated crossings"
    )
    print(
        f"Smallest model pavement height difference at these crossings: {min(gaps):.2f} m"
    )


if __name__ == "__main__":
    audit()
