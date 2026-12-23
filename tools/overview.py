"""Build lightweight, oriented city blocks and a land-use map for distant views.
All inputs are local game geometry. Does not read the imagery cache or credentials.
"""

import json
from pathlib import Path

import block_widths
import junctions
import numpy as np
import pier70
import rasterio as rio
import shapely as sh
from planting import driveway_paths, planting
from rasterio.features import rasterize
from street_rules import replaced, retired_segments

WORLD = Path("public/world")
CORE = Path("public/city")


def bake(land_only=False):
    index = json.loads((WORLD / "index.json").read_text())
    west, north, nx, nz, res = index["grid"]
    grid = np.fromfile(WORLD / "relief.bin", dtype="<i2").reshape(nz, nx) / 100
    district = json.loads((CORE / "district.json").read_text())
    keys = index["tiles"]
    buildings = []
    parks = []
    roads = {}
    trees = []
    counts = []
    detail_path = WORLD / "street-detail.json"
    detail = json.loads(detail_path.read_text()) if detail_path.exists() else None
    retired = retired_segments(detail) if detail else set()
    # Use the same exact-match survey as StreetDetail.tile for ground
    # paint and for the collision check on every tree, including medians.
    measured = {}
    for name, _, a, b in json.loads(Path("src/carriageways.json").read_bytes()):
        for width, path, span, middle in (a, b):
            measured[name, width, tuple(map(tuple, path))] = (
                span, tuple(map(tuple, [path[0], *middle, path[-1]]))
            )
    for name, width, path, span, fitted, _ in json.loads(Path("src/curbFits.json").read_bytes()):
        measured[name, width, tuple(map(tuple, path))] = span, tuple(map(tuple, fitted or path))
    for name, width, path, span in json.loads(block_widths.OUTPUT.read_bytes()):
        line = tuple(map(tuple, path))
        measured[name, width, line] = span, line
    junction_fits = {}
    for key, path, openings in junctions.surfaces(json.loads(junctions.OUTPUT.read_bytes())):
        junction_fits[key] = path
        for span, opening in openings:
            roads[tuple(map(tuple, opening))] = span
    for key in keys:
        b = json.loads((WORLD / (key + ".json")).read_text())
        counts.append(len(b["b"]))
        buildings.extend(b["b"])
        parks.extend(p for p in b["p"] if len(p) >= 3)
        for name, width, line in b["r"]:
            if detail and replaced(name, line, retired):
                continue
            path = tuple(map(tuple, line))
            width, path = measured.get((name, width, path), (width, path))
            path = junction_fits.get((name, width, path), path)
            roads[path] = max(width, roads.get(path, 0))
        trees.extend(b["t"])
    spaces = json.loads((WORLD / "open-spaces.json").read_text())
    waterfront = json.loads((WORLD / "waterfront.json").read_text())
    # Both obsolete footprints share a fenced parcel on University.
    vacant_university = {"0142068": -1559.61, "0150774": -1563.73}
    vacant = {b["id"] for b in buildings if len(b["p"]) == 4 and vacant_university.get(b["id"]) == b["p"][0][0]}
    if detail:
        crossings = {tuple(old): new for old, new, _ in json.loads(junctions.CROSSINGS.read_bytes())}
        detail["marks"] = [crossings.get(tuple(m), m) for m in detail["marks"]]
        for _, width, line, _ in detail["roads"]:
            path = tuple(map(tuple, line))
            roads[path] = max(width, roads.get(path, 0))
        planting_roads = roads.copy()
        for p in spaces["works"]:
            planting_roads[tuple(map(tuple, p))] = 8
        landscape = json.loads((WORLD / "landscapes.json").read_text())
        landscape["planting"].extend(spaces["trees"])
        islands = json.loads((WORLD / "islands.json").read_text())
        tracks = json.loads((WORLD / "railways.json").read_text())
        plans = {**detail["groundPlans"], **tracks["clearance"]}
        omit = set(spaces["omit"] + waterfront["omit"] + islands["omit"])
        omit.update(("0015294", "0168809"))
        omit.update(vacant)
        ground = []
        yard_roofs = spaces.get("yardRoofs", {})
        for lot in buildings:
            key = lot["id"]
            if key in plans:
                ground.extend(plans[key])
            elif key not in omit:
                ground.append(yard_roofs.get(key, lot)["p"])
        ground.extend(b["p"] for b in waterfront["lots"] + islands["lots"])
        ground.extend(
            b["p"] for tile in district["tiles"]
            for b in json.loads((CORE / (tile["id"] + ".json")).read_bytes())["buildings"]
        )
        ground.extend(spaces["yard"][name] for name in pier70.SHELLS.values())
        ground.extend(spaces["sunnydale"].values())
        ground.extend(spaces["harbor"]["sheds"].values())
        ground.extend(spaces["housing"].values())
        ground.extend(b["p"] for b in spaces["griffith"]["lots"])
        ground.append(detail["toll"]["patrol"])
        trees, edits = planting(
            trees, planting_roads, ground, detail, landscape, islands,
            protected=[spaces["fort"]["walls"]],
            ages=json.loads(Path("tools/tree_years.json").read_bytes())["trees"],
            driveways=driveway_paths(
                buildings,
                np.vstack([
                    np.fromfile(WORLD / layer, dtype="<u4").reshape(-1, 2)
                    for layer in ("driveways.bin", "angled-drives.bin")
                ]),
                json.loads((WORLD / "bay-garages.json").read_bytes()),
            ),
        )
        assert edits["add"].keys() <= set(keys)
        (WORLD / "planting.json").write_text(json.dumps(edits, separators=(",", ":")))
    if not land_only:
        bake_buildings(buildings, counts, district, grid, index["grid"], vacant)
    # One byte per terrain sample. The game shades this land-use layer and
    # draws streets and public parks even where there are no buildings.
    transform = rio.Affine(res, 0, west - res / 2, 0, res, north - res / 2)
    surfaces = [(sh.Polygon(p), 2) for p in parks]
    if detail:
        summit = detail["summit"]
        surfaces.extend((sh.Polygon(p), 2) for p in (summit["west"], summit["east"]))
        surfaces.extend(
            (sh.Polygon(p), 3)
            for p in [*detail["parking"], summit["north"], summit["inner"]]
        )
    surfaces.extend(
        (sh.Polygon(p), 2) for p in waterfront["parks"] + waterfront["lawns"]
    )
    surfaces.extend((sh.Polygon(p), 1) for p in waterfront["paving"])
    surfaces.append((sh.Polygon(waterfront["field"]), 2))
    surfaces.append((sh.Polygon(waterfront["creek"]), 0))
    for key, tone in (
        ("park", 2),
        ("paving", 1),
        ("wetland", 2),
        ("grass", 2),
        ("wood", 5),
        ("garden", 5),
        ("scrub", 2),
        ("sand", 1),
        ("beach", 1),
        ("parking", 1),
        ("yardPaving", 1),
        ("swimming", 1),
    ):
        surfaces.extend((sh.Polygon(p[0], p[1:]), tone) for p in spaces[key])
    surfaces.extend(
        (sh.Polygon(f["rings"][0], f["rings"][1:]), 1) for f in spaces["tracks"]
    )
    surfaces.extend(
        (sh.Polygon(f["rings"][0], f["rings"][1:]), 2) for f in spaces["fields"]
    )
    if detail:
        surfaces.extend((sh.Polygon(p[0], p[1:]), 5) for p in detail["stairGardens"])
        surfaces.extend(
            (sh.LineString(p).buffer(w / 2), 1) for _, w, p, _ in detail["paths"]
        )
    surfaces.extend((sh.Polygon(spaces["yard"][key]), 1) for key in ("slip", "beach"))
    for path, width in roads.items():
        surfaces.append(
            (
                sh.LineString(path).buffer(width * 0.52, quad_segs=2),
                3 if width < 14 else 4,
            )
        )
    land = rasterize(
        surfaces, out_shape=grid.shape, transform=transform, fill=1, dtype=np.uint8
    )
    x, z = np.asarray(trees).T
    i, j = np.rint((x - west) / res).astype(int), np.rint((z - north) / res).astype(int)
    # The 5 m grid can round a sidewalk tree back onto a road pixel.
    i, j = np.clip(i, 0, nx - 1), np.clip(j, 0, nz - 1)
    clear = land[j, i] < 3
    land[j[clear], i[clear]] = 5
    land[grid < 0] = 0
    land.tofile(WORLD / "land.bin")
    print(
        "Overview",
        len(buildings),
        "footprints",
        len(roads),
        "road segments",
        len(trees),
        "trees",
        len(parks),
        "park fragments",
    )


def bake_buildings(buildings, counts, district, grid, info, vacant):
    west, north, nx, nz, res = info
    omit = set(json.loads((WORLD / "islands.json").read_text())["omit"])
    omit.update(json.loads((WORLD / "waterfront.json").read_text())["omit"])
    spaces = json.loads((WORLD / "open-spaces.json").read_text())
    omit.update(spaces["omit"])
    yard_roofs = spaces.get("yardRoofs", {})
    # Pier 33 has a persistent open canopy and covered ramp. The Pier 70
    # apron and split equipment pad have no corresponding solid box.
    omit.update(("0130700", "0138827", "0165299", "0163987", "0164141"))
    omit.add("0015294")  # overlapping 5th St ramp footprint, also omitted in world.ts
    omit.update(vacant)
    # Four open sites and three roofs on posts. Keep their source slots.
    omit.update(("0167994", "0169087", "0168938", "0162981", "0173184", "0152521", "0175110"))
    measurements = json.loads(Path("src/surveyLevels.json").read_bytes())
    flat = json.loads((WORLD / "flat-roofs.json").read_bytes())
    blocks = []
    core = [
        b
        for tile in district["tiles"]
        for b in json.loads((CORE / (tile["id"] + ".json")).read_text())["buildings"]
    ]
    counts.append(len(core))
    buildings.extend(core)
    # Preserve one overview slot per source ID. The near mesh adds the
    # lower courtyard links between the three main wings on Sloat.
    sloat = json.loads(Path("src/sloatCourt.json").read_text())
    c, s = np.cos(sloat["rotation"]), np.sin(sloat["rotation"])
    wings = {
        b["id"]: {**b, "p": np.asarray(b["p"]) @ [[c, s], [-s, c]] + sloat["origin"]}
        for b in sloat["wings"]
    }
    # The western section on Moraga spans a gap in the source outlines.
    moraga = json.loads(Path("src/moragaPlans.json").read_bytes())
    townsend = json.loads(Path("src/townsendPlans.json").read_bytes())
    for lot in buildings:
        site = measurements.get(lot["id"])
        if site and "p" in site and lot["p"][0][0] == site["x"] and len(lot["p"]) == site["vertices"]:
            lot["p"] = site["p"]
            lot["survey_top"] = lot["base"] + site["height"]
        equipment = townsend.get(lot["id"])
        if equipment and lot["p"] == equipment["source"]:
            lot["p"] = equipment["p"]
            lot["survey_top"] = equipment["top"]
        site = moraga.get(lot["id"])
        if site and lot["p"] == site["source"]:
            lot["p"] = site["p"]
            lot["survey_top"] = max(section[2] for section in site["sections"])
    # Fit a rotated box to each actual exterior ring. Shrink very concave lots
    # to limit overlaps. Store one transform per building, grouped by tile.
    for start in range(0, len(buildings), 4096):
        batch = [wings.get(b["id"], b) for b in buildings[start : start + 4096]]
        rings = [yard_roofs.get(b["id"], b)["p"] for b in batch]
        pts = np.concatenate(rings)
        owners = np.repeat(np.arange(len(batch)), list(map(len, rings)))
        polys = sh.polygons(sh.linearrings(pts, indices=owners))
        # GEOS tests zero-length edges on some repeated ring vertices.
        with np.errstate(divide="ignore", invalid="ignore"):
            rect = sh.oriented_envelope(polys)
        coords = sh.get_coordinates(rect)
        if len(coords) != len(batch) * 5 or not np.isfinite(coords).all():
            raise ValueError("Invalid footprint envelope")
        a, b, c = coords.reshape(-1, 5, 2)[:, :3, :].transpose(1, 0, 2)
        x, z = ((a + c) / 2).T
        u, v = b - a, c - b
        shrink = np.sqrt(
            np.clip(sh.area(polys) / np.maximum(1, sh.area(rect)), 0.34, 1)
        )
        width = np.linalg.norm(u, axis=1) * shrink
        depth = np.linalg.norm(v, axis=1) * shrink
        angle = np.arctan2(u[:, 1], u[:, 0])
        px, pz = pts.T
        y = grid[
            np.clip(np.rint((pz - north) / res).astype(int), 0, nz - 1),
            np.clip(np.rint((px - west) / res).astype(int), 0, nx - 1),
        ]
        levels = np.bincount(owners, weights=y) / np.bincount(owners)
        low = np.full(len(batch), np.inf)
        high = np.full(len(batch), -np.inf)
        np.minimum.at(low, owners, y)
        np.maximum.at(high, owners, y)
        bottom = low - 3
        top = np.maximum(
            high + 2, levels + np.asarray([b["top"] - b["base"] for b in batch])
        )
        for i, lot in enumerate(batch):
            site = measurements.get(lot["id"])
            if site and lot["p"][0][0] == site["x"] and len(lot["p"]) == site["vertices"]:
                # One skyline box per lot. The booth sits above the east
                # stand and would exaggerate the height of all ten rows.
                top[i] = lot["base"] + site.get("overview", site["height"])
            elif "survey_top" in lot:
                top[i] = lot["survey_top"]
            elif lot["id"] in flat:
                px, pz, sides, original, level = flat[lot["id"]]
                if lot["p"][0] == [px, pz] and len(lot["p"]) == sides and lot["top"] == original:
                    top[i] = level
            elif lot["id"] in yard_roofs:
                top[i] = high[i] + yard_roofs[lot["id"]]["height"]
            elif lot["id"] in spaces["low"]:
                top[i] = high[i] + spaces["low"][lot["id"]]
        # 25 cm horizontal offsets, 10 cm elevations and dimensions, angle in radians.
        rows = np.column_stack(
            (
                (x - west) * 4,
                (z - north) * 4,
                (bottom + top + 20) * 5,
                width * 10,
                (top - bottom) * 10,
                depth * 10,
                (angle + np.pi) * 10000,
            )
        )
        # Some city source records extend south into Daly City, beyond
        # the playable terrain. Retain their slots but omit floating proxies.
        rows[high <= 0, 4] = 0
        rows[[b["id"] in omit for b in batch], 4] = 0
        blocks.append(np.clip(np.rint(rows), 0, 65535).astype("<u2"))
    with (WORLD / "skyline.bin").open("wb") as out:
        np.asarray([1, len(counts), *counts], dtype="<u2").tofile(out)
        np.concatenate(blocks).tofile(out)
    from skyline import bake as bake_skyline

    n = len(buildings) - len(core)
    bake_skyline(buildings[:n], np.concatenate(blocks)[:n], west, north)


if __name__ == "__main__":
    import sys

    bake("--land-only" in sys.argv)
