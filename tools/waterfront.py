"""Local OSM additions to the older city survey. Run before overview.py."""

import json
from pathlib import Path

import numpy as np
import osmium
import shapely as sh
from geo import local

WORLD = Path("public/world")
# The four Mission Rock blocks, UCSF, housing, Chase Center and its neighbors.
# Fallback heights are estimates in metres, used when no height or level is mapped.
blocks = {
    1204801750: (36, "bronze"),
    1204801755: (60, "ribbon"),
    1311373437: (73, "precast"),
    1311373438: (9, "precast"),
    1311373439: (73, "bronze"),
    1311373440: (19, "bronze"),
    1311373441: (19, "bronze"),
    1311373442: (8, "bronze"),
    1311373443: (19, "bronze"),
    46264111: (19, "precast"),
    182062847: (18, "bronze"),
    189142019: (19, "precast"),
    574616994: (45, "curtain"),
    676621359: (22, "bronze"),
    899281899: (44, "curtain"),
    976652370: (26, "ribbon"),
    1047709621: (54, "curtain"),
    1047709622: (32, "curtain"),
    1252742106: (18, "ribbon"),
    1252742107: (34, "precast"),
    1255153247: (23, "precast"),
    1255153248: (23, "bronze"),
    1255820208: (23, "curtain"),
    1255820209: (19, "ribbon"),
    1410182008: (43, "curtain"),
    1410183655: (40, "curtain"),
    1540828346: (15, "precast"),
    84808580: (19, "ribbon"),
    760209329: (7, "precast"),
    760209330: (7, "precast"),
    1372789570: (6, "ribbon"),
    579646390: (38, "arena"),
}
parks = [
    27369705,
    27656676,
    48569996,
    56656116,
    84821725,
    257344295,
    352690312,
    375747149,
    446183018,
    579664205,
    641734127,
    1329130170,
]
lawns = [
    1473749580,
    1473749581,
    1473749582,
    1473749583,
    84812337,
    692748802,
    1047715319,
    1340902895,
    1340902906,
    1365464723,
    1456364245,
    196670573,
    196670574,
    196670576,
    132238428,
]
paving = [196662089, 196662072, 196662092, 196662099, 979811996]
sites = {
    "creek": 579720319,
    "field": 500283910,
    "plaza": 27146063,
    "parking": 817076992,
    "stadium": 24352572,
}
arena = [1473745656, 1473747628]
keys = {*arena, *blocks, *parks, *lawns, *paving, *sites.values()}
marina = [129382270, 28842113, *range(23605177, 23605185)]
piers = {}
ways = {}
trails = []
for f in osmium.FileProcessor(".cache/SanFrancisco.osm.pbf").with_locations():
    if not f.is_way() or len(f.nodes) < 2:
        continue
    if f.id not in keys and f.id not in marina:
        if f.tags.get("highway") not in ("footway", "cycleway", "path", "pedestrian"):
            continue
        n = f.nodes[0]
        if not n.location.valid() or not (
            -122.403 < n.lon < -122.38 and 37.761 < n.lat < 37.7987
        ):
            continue
        if f.tags.get("area") == "yes" or f.tags.get("indoor"):
            continue
    if not all(n.location.valid() for n in f.nodes):
        continue
    line = sh.LineString(
        np.column_stack(local(*zip(*[(n.lon, n.lat) for n in f.nodes])))
    )
    if f.id in marina:
        piers[f.id] = line
    elif f.id in keys:
        ways[f.id] = (dict(f.tags), sh.Polygon(line))
    else:
        trails.append(line)


def coords(line):
    return np.round(line.simplify(0.35).coords, 2).tolist()


def ring(i):
    return coords(ways[i][1].exterior)[:-1]


lots = []
for i, (fallback, style) in blocks.items():
    tags, poly = ways[i]
    height = float(
        tags.get(
            "height",
            float(tags["building:levels"]) * 3.65
            if "building:levels" in tags
            else fallback,
        )
    )
    lots.append(
        {"id": f"osm-{i}", "p": ring(i), "height": round(height, 2), "style": style}
    )

# Clip the walk network to parks. This excludes crosswalks and campus interiors.
green = sh.union_all([ways[i][1].buffer(0) for i in parks])
walks = []
for line in trails:
    if not green.intersects(line):
        continue
    for part in sh.get_parts(green.intersection(line)):
        if part.length > 3:
            walks.append(coords(part))

# Remove the two full-block roofs, old terminal sheds and obsolete lots
# superseded by the mapped Mission Rock, campus and arena footprints.
omit = {
    "0000058",
    "0000003",
    "0002116",
    "0008789",
    "0005521",
    "0000177",
    "0130316",
    "0139723",
    "0161825",
    "0164363",
    "0169560",
    "0172557",
}
built = sh.union_all([ways[i][1].buffer(0) for i in blocks])
roads = []
for x in range(1, 8):
    for z in range(6, 15):
        path = WORLD / f"{x}_{z}.json"
        if not path.exists():
            continue
        tile = json.loads(path.read_text())
        for b in tile["b"]:
            shape = sh.Polygon(b["p"]).buffer(0)
            if built.intersection(shape).area > shape.area * 0.25:
                omit.add(b["id"])
        for _, width, line in tile["r"]:
            roads.append(sh.LineString(line).buffer(width / 2 + 3))
# Keep new trees off paved paths, streets, water, structures and the main lawn.
mask = green.buffer(-4).difference(
    sh.union_all(
        [
            *roads,
            built.buffer(3),
            *(sh.LineString(p).buffer(2.8) for p in walks),
            *(ways[i][1] for i in lawns),
            ways[446183018][1],
        ]
    )
)
rng = np.random.default_rng(1934)
x, z = rng.uniform([490, 1950], [1690, 3310], size=(11500, 2)).T
points = []
for a, b in zip(x[sh.contains_xy(mask, x, z)], z[sh.contains_xy(mask, x, z)]):
    if all((a - u) ** 2 + (b - v) ** 2 > 56 for u, v in points):
        points.append([round(a, 1), round(b, 1)])
data = dict(
    omit=sorted(omit),
    lots=lots,
    parks=list(map(ring, parks)),
    lawns=list(map(ring, lawns)),
    paving=list(map(ring, paving)),
    arena=list(map(ring, arena)),
    walks=walks,
    piers=[coords(piers[i]) for i in marina],
    trees=points,
    **{k: ring(i) for k, i in sites.items()},
)
(WORLD / "waterfront.json").write_text(json.dumps(data, separators=(",", ":")))
print(
    len(lots),
    "building outlines,",
    len(points),
    "trees,",
    len(walks),
    "paths",
    data["omit"],
)
