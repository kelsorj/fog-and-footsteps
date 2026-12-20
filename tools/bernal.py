"""Bernal Heights Park. © OpenStreetMap contributors (ODbL), USGS 2023."""

import json
from itertools import chain
from pathlib import Path

import numpy as np
import osmium
import shapely as sh
from geo import local
from mount_sutro import coords, crowns, survey
from street_survey import WORLD, read

BOUNDS = (-1610, 5050, -850, 5460)
PARK = 16752188
GARDEN = 257177970
LOOP = 25292306
DRIVE = 25292315
YARD = 1044387727
# The perimeter is visible on the 2022 NAIP mosaic. Leave the trail along
# the north wall and the switchback east of the equipment yard outside.
FENCE = [
    (-1416, 5261),
    (-1358, 5262),
    (-1345, 5271),
    (-1345, 5287),
    (-1358, 5301),
    (-1419, 5296),
]


def ways():
    area = sh.box(*BOUNDS)
    for obj in osmium.FileProcessor(".cache/SanFrancisco.osm.pbf").with_locations():
        if not obj.is_way() or len(obj.nodes) < 2 or not obj.nodes[0].location.valid():
            continue
        n = obj.nodes[0]
        if not (37.728 < n.lat < 37.76 and -122.436 < n.lon < -122.396):
            continue
        if obj.id not in {PARK, GARDEN} and not obj.tags.get("highway"):
            continue
        line = sh.LineString(
            np.column_stack(local(*np.array([(n.lon, n.lat) for n in obj.nodes]).T))
        )
        if line.intersects(area):
            yield obj.id, (obj.tags.get("highway"), line)


def layout():
    features = dict(ways())
    park = sh.Polygon(features[PARK][1]).difference(sh.Polygon(features[GARDEN][1]))
    ring = features[LOOP][1]
    drive = features[DRIVE][1]
    fence = sh.Polygon(FENCE)
    keep = [
        fence.boundary.buffer(1),
        features[YARD][1].buffer(3),
        ring.buffer(5.5),
        drive.buffer(4),
    ]
    trails, steps = [], []
    for key, (kind, line) in features.items():
        if key in (PARK, GARDEN, LOOP, DRIVE, YARD):
            continue
        if kind in {"steps", "footway", "path", "track"}:
            keep.append(line.buffer(2.5))
            if (
                key == 25291492
            ):  # Esmeralda stairs continue to the street outside the park
                steps.append(coords(line))
                continue
            for part in sh.get_parts(line.intersection(park).difference(fence)):
                if part.length > 1:
                    (steps if kind == "steps" else trails).append(coords(part))
        else:
            keep.append(line.buffer(6))
    for i in range(-7, -3):
        for j in range(20, 22):
            tile = read(WORLD / f"{i}_{j}.json")
            for _, width, line in tile["r"]:
                keep.append(sh.LineString(line).buffer(width / 2 + 2))
            keep.extend(sh.Polygon(b["p"]).buffer(4) for b in tile["b"])
            keep.extend(sh.Point(t[:2]).buffer(4) for t in tile["t"])
    # Map the paved drive to the yard separately from the gated ridge walk.
    floor = [coords(r) for p in sh.get_parts(park) for r in (p.exterior, *p.interiors)]
    mask = park.difference(sh.union_all(keep))
    # Scatter small clumps in the remaining grassland, clear of the paths,
    # stairs, access drive and summit enclosure. These are scenery.
    field = mask.difference(fence).buffer(-0.5)
    rng = np.random.default_rng(PARK)
    points = rng.uniform(BOUNDS[:2], BOUNDS[2:], size=(4500, 2)).round(1)
    data = {
        "bunches": points[sh.contains_xy(field, *points.T)].tolist(),
        "floor": floor,
        "loop": coords(ring),
        "drive": coords(drive),
        "yard": coords(features[YARD][1]),
        "trails": trails,
        "steps": steps,
        "fence": [list(point) for point in FENCE],
    }
    return data, mask


if __name__ == "__main__":
    data, mask = layout()
    samples = chain(survey(BOUNDS), survey(BOUNDS, [7]))
    data["trees"] = crowns(samples, mask, BOUNDS)
    print(len(data["trees"]), len(data["trails"]), len(data["steps"]))
    Path("src/bernalHill.json").write_text(
        json.dumps(data, separators=(",", ":")) + "\n"
    )
