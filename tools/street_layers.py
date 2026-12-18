"""Separate Public Works addressing lines from physical streets.

The active CNN list also includes assessor lines over the bay, unbuilt
freeway rights of way, pedestrian streets and unimproved land. A block in
one of those layers can still have a real path or a shorter service drive.
See the layer field at https://data.sf.gov/api/views/3psu-pn9h.
"""

import json
import re
from collections import Counter

import numpy as np
import shapely as sh
from geo import geometry, local
from sources import download
from street_revisions import endpoints
from street_rules import replaced
from transit import DATA, ROADS

PAPER = {"PAPER", "PAPER_FWYS", "PAPER_WATER", "PSEUDO"}
WALK = {"steps": 1.95, "footway": 2.1, "path": 1.65, "cycleway": 3, "pedestrian": 3}
DRIVE = {
    "service": 3.8,
    "living_street": 4.5,
    "residential": 6.8,
    "unclassified": 6.8,
    "tertiary": 8,
}


def city_layers():
    """Join by CNN, never by file order or by the road's display name."""
    DATA.mkdir(parents=True, exist_ok=True)
    path = DATA / "street-layers.json"
    download(path, ROADS.replace("cnn,street,line,classcode", "cnn,streetname,layer"))
    download(DATA / "roads.json", ROADS)
    layers = {r["cnn"]: r for r in json.loads(path.read_text())}
    return classify(json.loads((DATA / "roads.json").read_text()), layers)


def classify(roads, layers):
    blocks = {}
    for row in roads:
        if not row.get("line"):
            continue
        info = layers[row["cnn"]]
        layer = info["layer"]
        if layer not in PAPER and layer not in ("STREETS_PEDESTRI", "UPROW"):
            continue
        p = geometry(row["line"]).simplify(0.55)
        pts = np.round(p.coords, 2).tolist()
        # Previously reviewed local alignments and grade separations win.
        if replaced(row["street"].title(), pts):
            continue
        code = endpoints(pts)
        assert code not in blocks, (row["cnn"], code)
        blocks[code] = (p, info)
    return blocks


def stem(name):
    return re.sub(r"^0(?=\d)", "", name.lower().split(" ")[0])


def parallel(street, part):
    """Check progress along the block, excluding paths cutting across it."""
    if part.geom_type != "LineString" or part.length < 1:
        return False
    a, b = (street.project(sh.Point(part.coords[i])) for i in (0, -1))
    return abs(a - b) >= 0.73 * part.length


class RightsOfWay:
    def __init__(self, blocks):
        self.blocks = blocks
        self.records = list(blocks.values())
        self.index = sh.STRtree([p for p, _ in self.records])
        self.used = set()
        self.seen = set()

    def collect(self, way, roads, walks):
        t = way.tags
        kind = t.get("highway")
        if kind not in WALK and kind not in DRIVE and kind != "track":
            return
        if (
            t.get("area") == "yes"
            or t.get("tunnel")
            or t.get("bridge")
            or t.get("footway") in ("sidewalk", "crossing")
            or t.get("service") in ("driveway", "parking_aisle")
        ):
            return
        points = np.column_stack(local(*zip(*[(q.lon, q.lat) for q in way.nodes])))
        line = sh.LineString(points)
        for j in sorted(self.index.query(line, "dwithin", distance=7)):
            p, info = self.records[j]
            self.match(p, info, line, t.get("name", ""), kind, roads, walks)

    def match(self, p, info, line, name, kind, roads, walks):
        label = info["streetname"].title()
        same = name and stem(name) == stem(label)
        # Do not extend a crossing street, driveway or frontage road into
        # a paper block just because its end lies near that block.
        if (
            kind in DRIVE
            and not same
            and (name or kind != "service" or info["layer"] in PAPER)
        ):
            return
        # A named road can end just inside a paper extension. Suppress
        # those stubs while preserving short service links and stair landings.
        minimum = (
            1.2
            if same and kind not in DRIVE
            else min(12, 0.55 * p.length, 0.6 * line.length)
        )
        corridor = p.buffer(7 if same else 4.5, cap_style="flat")
        for part in sh.get_parts(line.intersection(corridor)):
            if part.length < minimum or not parallel(p, part):
                continue
            points = np.round(part.simplify(0.07).coords, 1).tolist()
            key = tuple(map(tuple, points))
            self.used.add(info["cnn"])
            if key in self.seen or key[::-1] in self.seen:
                continue
            self.seen.add(key)
            if kind in DRIVE:
                roads.append([label, DRIVE[kind], points, 1])
            else:
                tag = "path" if kind == "track" else kind
                walks.append([label, WALK[tag], points, tag])

    def finish(self, walks):
        # A pedestrian street is positive evidence of a walk. The other
        # categories alone do not identify a physical route or its alignment.
        for p, info in self.records:
            if info["layer"] == "STREETS_PEDESTRI" and info["cnn"] not in self.used:
                walks.append(
                    [
                        info["streetname"].title(),
                        2.1,
                        np.round(p.coords, 2).tolist(),
                        "footway",
                    ]
                )
        print(
            "Survey layers",
            dict(Counter(info["layer"] for _, info in self.records)),
            len(self.used),
            "matched",
        )
