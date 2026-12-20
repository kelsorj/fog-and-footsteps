"""John McLaren Park. © OpenStreetMap contributors (ODbL), USGS 2023."""

import json
from collections import defaultdict
from itertools import chain
from pathlib import Path

import numpy as np
import osmium
import shapely as sh
from geo import geometry, local
from mount_sutro import coords, crowns, survey
from street_survey import WORLD, read

BOUNDS = (-3520, 7220, -1140, 8740)
PARK = 28716696
CROCKER_AMAZON = 82480273


def ways():
    area = sh.box(*BOUNDS)
    factory = osmium.geom.GeoJSONFactory()
    for obj in (
        osmium.FileProcessor(".cache/SanFrancisco.osm.pbf")
        .with_locations()
        .with_areas()
    ):
        if obj.is_area() and not obj.from_way() and obj.tags.get("golf") == "fairway":
            region = geometry(json.loads(factory.create_multipolygon(obj)))
            if area.intersects(region):
                yield -obj.orig_id(), (dict(obj.tags), region)
            continue
        if not obj.is_way() or len(obj.nodes) < 2 or not obj.nodes[0].location.valid():
            continue
        n = obj.nodes[0]
        if not (37.699 < n.lat < 37.74 and -122.465 < n.lon < -122.383):
            continue
        if not any(
            obj.tags.get(k)
            for k in (
                "highway",
                "leisure",
                "golf",
                "landuse",
                "natural",
                "amenity",
                "building",
            )
        ):
            continue
        line = sh.LineString(
            np.column_stack(local(*np.array([(n.lon, n.lat) for n in obj.nodes]).T))
        )
        if line.intersects(area):
            yield obj.id, (dict(obj.tags), line)


def layout():
    features = dict(ways())
    park = sh.union_all([sh.Polygon(features[i][1]) for i in [PARK, CROCKER_AMAZON]])
    keep, paved, woods = [], [], []
    layers = defaultdict(list)
    # Leave real water and islands to the lake renderer. Include its margin
    # for the banks even where a lake is a relation rather than a single way.
    land = read(WORLD / "landscapes.json")
    for lake in land["basins"]:
        if lake["name"] in {"Upper Reservoir", "McNab Lake", "Yosemite Marsh"}:
            keep.append(sh.Polygon(lake["rings"][0]).buffer(4))
    for trees in (land["planting"], read(WORLD / "open-spaces.json")["trees"]):
        for x, z, *_ in trees:
            if -3530 < x < -1130 and 7210 < z < 8750:
                keep.append(sh.Point(x, z).buffer(5))
    for i in range(-15, -4):
        for j in range(28, 36):
            tile = WORLD / f"{i}_{j}.json"
            if not tile.exists():
                continue
            block = read(tile)
            for _, width, path in block["r"]:
                road = sh.LineString(path)
                paved.append(road.buffer(width / 2 + 1.2))
                keep.append(road.buffer(width / 2 + 3))
            for b in block["b"]:
                p = sh.Polygon(b["p"]).buffer(0)
                if p.distance(park) < 6:
                    keep.append(p.buffer(5))
                    paved.append(p.buffer(0.8))
            keep.extend(sh.Point(t[:2]).buffer(5) for t in block["t"])

    for key, (tags, line) in features.items():
        if line.distance(park) > 8:
            continue
        if key < 0 and park.contains(line.centroid):
            for p in sh.get_parts(line):
                layers["fairway"].append(coords(p.exterior))
                keep.append(p.buffer(1))
            continue
        kind = tags.get("highway")
        if kind:
            if kind in {
                "service",
                "pedestrian",
                "cycleway",
                "footway",
                "path",
                "steps",
            }:
                hard = tags.get("surface") in {"asphalt", "concrete", "paved"}
                layer = (
                    "steps"
                    if kind == "steps"
                    else "service"
                    if kind == "service"
                    else "walk"
                    if hard or kind in {"pedestrian", "cycleway"}
                    else "trail"
                )
                keep.append(line.buffer(4.5 if layer == "service" else 2.8))
                if tags.get("access") != "private":
                    for part in sh.get_parts(line.intersection(park)):
                        if part.length > 1:
                            layers[layer].append(coords(part))
            else:
                keep.append(line.buffer(6))
            continue
        if (
            not line.is_closed
            or len(line.coords) < 4
            or not park.contains(line.centroid)
        ):
            continue
        p = sh.Polygon(line).buffer(0)
        if tags.get("building"):
            keep.append(p.buffer(5))
            continue
        if tags.get("natural") == "wood" or tags.get("landuse") == "forest":
            woods.append(p)
            continue
        layer = tags.get("golf")
        if layer not in {"green", "tee", "bunker", "fairway"}:
            layer = None
        if tags.get("leisure") == "pitch":
            sport = tags.get("sport", "").split(";")[0]
            layer = (
                sport
                if sport in {"baseball", "soccer", "basketball", "tennis", "pickleball"}
                else "field"
            )
        if tags.get("leisure") == "playground":
            layer = "play"
        if tags.get("amenity") in {"parking", "stage"}:
            layer = tags["amenity"]
        if key == 430142485:
            layer = "seating"
        if key == 1278965973:
            layer = "bike"
        if tags.get("amenity") == "theatre":
            keep.append(p.buffer(3))
        if layer:
            layers[layer].append(coords(line))
            keep.append(p.buffer(2))
    walkable = park.difference(sh.union_all(paved))
    forest = sh.union_all(woods).intersection(walkable)
    mask = park.buffer(-1).difference(sh.union_all(keep))

    def rings(shape):
        return [
            coords(r)
            for p in sh.get_parts(shape)
            if p.area > 4
            for r in [p.exterior, *p.interiors]
        ]

    return dict(floor=rings(walkable), wood=rings(forest), **layers), mask


def write(samples):
    data, mask = layout()
    data["trees"] = crowns(samples, mask, BOUNDS)
    print({key: len(value) for key, value in data.items()})
    Path("src/mclarenPark.json").write_text(
        json.dumps(data, separators=(",", ":")) + "\n"
    )


if __name__ == "__main__":
    write(chain(survey(BOUNDS, range(7)), survey(BOUNDS, [7])))
