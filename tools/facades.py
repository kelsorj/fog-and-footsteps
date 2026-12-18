"""Match georeferenced panoramas to actual SF building walls in the game's metric coordinates."""

import argparse
import json
import math
import re
import subprocess
from collections import defaultdict
from datetime import UTC, datetime
from pathlib import Path

import numpy as np
import shapely as sh
from geo import local
from imagery import (
    CACHE,
    CATALOG,
    LICENSE,
    census,
    city_pages,
    mapillary_photo,
    panoramax,
    permitted,
    token,
)
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation
from sources import download

CITY = Path("public/city")
OUT = Path("public/facades")
OUT.mkdir(parents=True, exist_ok=True)
GRID = 250
PROTECTED = {"0000210", "0000550", "0004352", "0004653"}
DISTRICT = json.loads((CITY / "district.json").read_text())
DEM = np.fromfile(CITY / "heights.bin", dtype="<f4").reshape(DISTRICT["grid"][3], -1)


def elevation(x, z, base):
    x0, z0, w, h, res = DISTRICT["grid"]
    u, v = (x - x0) / res, (z - z0) / res
    if not (0 <= u < w - 1 and 0 <= v < h - 1):
        return base
    i, j = math.floor(u), math.floor(v)
    return float(np.array([1 - v + j, v - j]) @ DEM[j : j + 2, i : i + 2] @ np.array([1 - u + i, u - i]))


def write(file, data):
    file.write_text(json.dumps(data, allow_nan=False, separators=(",", ":")))


def district():
    buildings = [
        b
        for t in DISTRICT["tiles"]
        for b in json.loads((CITY / (t["id"] + ".json")).read_text())["buildings"]
    ]
    return buildings, sh.polygons([sh.linearrings(b["p"]) for b in buildings])


def city():
    buildings = []
    all_polys = []
    for page in city_pages():
        shapes = sh.from_geojson([json.dumps(r["shape"]) for r in page])
        pieces, indices = sh.get_parts(shapes, return_index=True)
        pieces = sh.transform(pieces, local, interleaved=False)
        pieces = sh.orient_polygons(sh.simplify(pieces, 0.48), exterior_cw=True)
        valid = (sh.area(pieces) > 4) & sh.is_valid(pieces)
        pieces = pieces[valid]
        all_polys.append(pieces)
        for p, k in zip(pieces, indices[valid]):
            item = page[k]
            base = float(item.get("gnd_min_m") or 0)
            h = float(item.get("hgt_median_m") or 9)
            key = item["sf16_bldgid"].split(".")[-1]
            # Under the trees north of Sloat the source height includes canopy.
            # USGS 2023 last returns inside this ring put the roof at 36.89 m.
            if key == "0075945" and round(base, 2) == 32.63 and round(h, 2) == 51.87:
                h = 36.89 - base
            buildings.append(
                {
                    "id": key,
                    "p": np.round(sh.get_coordinates(sh.get_exterior_ring(p))[:-1], 2),
                    "base": round(base, 2),
                    "top": round(base + (h if 2 < h < 330 else 9), 2),
                }
            )
    return buildings, np.concatenate(all_polys)


def walls(polys):
    # Preserve the original edge index in the manifest, including skipped short edges.
    coords, owner = sh.get_coordinates(sh.get_exterior_ring(polys), return_index=True)
    starts = np.flatnonzero(np.r_[True, owner[1:] != owner[:-1]])
    index = np.arange(len(owner)) - starts[owner]
    delta = np.diff(coords, axis=0)
    lengths = np.linalg.norm(delta, axis=1)
    good = (owner[:-1] == owner[1:]) & (lengths >= 4) & (lengths <= 68)
    return owner[:-1][good], index[:-1][good], coords[:-1][good], delta[good], lengths[good]


def sight(tree, xy, a, delta, normal):
    """Check centre and both ends. Stop just outside the wall to avoid hitting its own footprint."""
    visible = np.ones(len(xy), bool)
    for fraction in (0.5, 0.09, 0.91):
        live = np.flatnonzero(visible)
        if not len(live):
            break
        target = a[live] + fraction * delta[live] + normal[live] * 0.1
        rays = sh.linestrings(np.stack([xy[live], target], axis=1))
        blocked = tree.query(rays, predicate="intersects")[0]
        visible[live[blocked]] = False
    return visible


def match(polys, edges, cameras, quality):
    tree = sh.STRtree(polys)
    points = cKDTree(cameras)
    owners, indices, starts, deltas, lengths = edges
    # Search near an ideal camera on the sidewalk or opposite lane. Evaluate in
    # batches so a dense downtown block never creates a city-size distance matrix.
    for offset in range(0, len(owners), 10000):
        sl = slice(offset, offset + 10000)
        a, d, l = starts[sl], deltas[sl], lengths[sl]
        normal = np.column_stack((-d[:, 1], d[:, 0])) / l[:, None]
        mid = a + d * 0.5
        ideal = np.clip(l * 0.63, 12, 23)
        dist, ix = points.query(mid + normal * ideal[:, None], k=12, distance_upper_bound=21)
        row, col = np.where(np.isfinite(dist))
        if not len(row):
            continue
        cam = ix[row, col]
        diff = cameras[cam] - mid[row]
        depth = np.sum(diff * normal[row], axis=1)
        along = abs(np.sum(diff * d[row], axis=1) / l[row])
        valid = (
            (depth >= 6) & (depth <= 38) & (along < depth * 0.88) & (along + l[row] * 0.5 < depth * 2.1)
        )
        row, cam, depth, along = row[valid], cam[valid], depth[valid], along[valid]
        cost = (
            (along / depth) * 1.35
            + abs(depth - ideal[row]) / ideal[row] * 0.52
            + (1 - quality[cam]) * 0.54
        )
        order = np.lexsort((cost, row))
        pending = np.ones(len(a), dtype=bool)
        while len(order):
            first = np.r_[True, np.diff(row[order]) != 0]
            trial = order[first]
            r = row[trial]
            ok = sight(tree, cameras[cam[trial]], a[r], d[r], normal[r])
            pending[r[ok]] = False
            for w, c in zip(r[ok] + offset, cam[trial[ok]]):
                yield int(owners[w]), int(indices[w]), int(c)
            order = order[(~first) & pending[row[order]]]


def pano_cameras():
    pictures = sorted((f for f in panoramax().values() if permitted(f)), key=lambda f: f["id"])
    xy = np.column_stack(local(*np.array([f["geometry"]["coordinates"][:2] for f in pictures]).T))
    return pictures, xy


def road_grade(x, z, heading):
    angle = math.radians(heading - 80.96)
    dx, dz = math.cos(angle), math.sin(angle)
    slope = (
        elevation(x + 8 * dx, z + 8 * dz, math.nan) - elevation(x - 8 * dx, z - 8 * dz, math.nan)
    ) / 16
    if not math.isfinite(slope) or abs(slope) > 0.29:
        return [0, 0]
    return [round(slope * v, 4) for v in [dx, dz]]


def pano_source(f, point):
    p = f["properties"]
    return {
        "id": f["id"],
        "by": p["geovisio:producer"],
        "source": CATALOG + "/collections/" + f["collection"] + "/items/" + f["id"],
        "license": LICENSE,
        "date": p["datetime"][:10],
        "grade": road_grade(*point, p["view:azimuth"]),
        "heading": (p["view:azimuth"] + 90) % 360,
        "x": round(float(point[0]), 2),
        "z": round(float(point[1]), 2),
    }


def survey():
    buildings, polys = city()
    edges = walls(polys)
    print(len(polys), "footprints,", len(edges[0]), "eligible walls", flush=True)
    photos, xy = pano_cameras()
    by_building = defaultdict(dict)
    sources = {}
    for i, e, c in match(polys, edges, xy, np.ones(len(xy))):
        f = photos[c]
        sources[f["id"]] = pano_source(f, xy[c])
        by_building[i][e] = f["id"]
    atlas = []
    for i, faces in by_building.items():
        b = buildings[i]
        atlas.append({**b, "p": b["p"].tolist(), "faces": faces})
    write(OUT / "preview.json", {"buildings": atlas, "photos": sources})
    print(len(atlas), "buildings with Panoramax candidates", flush=True)
    data = census()
    data = data[data["pano"] & np.isfinite(data["heading"])]
    points = np.column_stack(local(data["lon"], data["lat"]))
    tile_ids = np.floor(sh.get_coordinates(sh.centroid(polys)) / GRID).astype(int)
    tiles = defaultdict(lambda: [0, 0, 0, 0])
    for i, key in enumerate(map(tuple, tile_ids.tolist())):
        tiles[key][0] += 1
        if i in by_building:
            tiles[key][3] += 1
    chosen = defaultdict(dict)
    for i, e, c in match(polys, edges, points, np.nan_to_num(data["quality"])):
        chosen[i][e] = str(data["id"][c])
    folder = CACHE / "tiles"
    folder.mkdir(exist_ok=True)
    batches = defaultdict(list)
    for i in sorted(chosen.keys() | by_building.keys()):
        faces = chosen.get(i, {})
        key = tuple(tile_ids[i].tolist())
        tiles[key][1] += bool(faces)
        tiles[key][2] += len(faces)
        b = buildings[i]
        batches[key].append(
            {**b, "p": b["p"].tolist(), "mapillary": faces, "panoramax": by_building.get(i, {})}
        )
    for (x, z), items in batches.items():
        write(folder / f"{x}_{z}.json", items)
    stats = {
        "footprints": len(buildings),
        "eligibleWalls": len(edges[0]),
        "mapillaryBuildings": len(chosen),
        "mapillaryWalls": sum(map(len, chosen.values())),
        "panoramaxBuildings": len(atlas),
        "panoramaxWalls": sum(map(len, by_building.values())),
        "panoramaxCameras": len(photos),
    }
    write(
        OUT / "survey.json",
        dict(**stats, grid=GRID, tiles=[[*key, *value] for key, value in sorted(tiles.items())]),
    )
    print(stats)


def mapillary_source(key, meta, credit, *, survey_preview=False):
    """Mapillary computed positions and headings share the census reference frame."""
    geometry = meta.get("computed_geometry") or meta["geometry"]
    x, z = local(*geometry["coordinates"][:2])
    angle = meta.get("computed_compass_angle")
    if angle is None:
        angle = meta["compass_angle"]
    bearing = float(angle)
    if not 0 <= bearing <= 360 or not math.isfinite(x + z):
        raise ValueError("Invalid camera pose")
    source = {
        **credit,
        "id": key,
        "heading": bearing,
        "date": datetime.fromtimestamp(int(meta["captured_at"]) / 1000, UTC).date().isoformat(),
        "x": round(float(x), 2),
        "z": round(float(z), 2),
    }
    rotation = meta.get("computed_rotation")
    if rotation and len(rotation) == 3 and np.isfinite(rotation).all():
        # OpenSfM transforms world east/north/up to camera right/down/forward.
        angle = math.radians(9.04)
        c, s = math.cos(angle), math.sin(angle)
        grid_to_enu = np.array([[c, 0, s], [s, 0, -c], [0, 1, 0]])
        frame = Rotation.from_rotvec(rotation).as_matrix() @ grid_to_enu
        # Grossly tilted reconstructions sometimes conflict with a levelled JPEG.
        # Only offer the extra orientation in the interactive panorama viewer.
        if frame[1, 1] < -0.90:
            source["frame"] = np.round(frame, 8).ravel().tolist()
        elif (
            survey_preview
            and frame[1, 1] < 0
            and meta.get("camera_type") in ("spherical", "equirectangular")
        ):
            source["tiltedFrame"] = np.round(frame, 8).ravel().tolist()
    return source


def importance(candidate, buildings, data):
    i, e, c = candidate
    ring = buildings[i]["p"]
    x, z = ring[e]
    u, v = ring[(e + 1) % len(ring)]
    width = math.hypot(x - u, z - v)
    # Spend the district budget on broad, street-facing walls near the walk.
    if width < 7 or not (-400 <= x <= 80 and abs(z) <= 158):
        return -20
    side = min(abs(z), abs(v), abs(x), abs(u), abs(x + 146), abs(x + 288))
    return (
        min(32, width) * 0.95
        + float(data["quality"][c]) * 34
        - side * 0.48
        - 0.025 * math.hypot(x, z)
        + (24 if max(abs(z), abs(v)) < 24 else 0)
    )


def still_visible(building, edge, photo, tree):
    ring = building["p"]
    a = np.array(ring[edge])
    delta = np.array(ring[(edge + 1) % len(ring)]) - a
    normal = np.array([-delta[1], delta[0]]) / np.linalg.norm(delta)
    xy = np.array([photo["x"], photo["z"]])
    offset = xy - a - delta * 0.5
    depth = offset @ normal
    if not 5 < depth < 40 or np.linalg.norm(offset) > depth * 1.5:
        return False
    return sight(tree, xy[None], a[None], delta[None], normal[None])[0]


def prepare(use_mapillary=False, limit=25, tile=None, reviewed=False):
    if tile and not re.fullmatch(r"-?\d+_-?\d+", tile):
        raise SystemExit("Supply a tile ID such as --tile=-23_0")

    if use_mapillary:
        token()
    photos, xy = pano_cameras()
    if tile:
        index = CACHE / "tiles" / (tile + ".json")
        if not index.exists():
            raise SystemExit(
                "Tile not indexed. Run npm run facades:city, then choose a tile with matches."
            )
        buildings = json.loads(index.read_text())

        def matches(provider, lookup):
            for i, b in enumerate(buildings):
                for edge, key in b[provider].items():
                    if key in lookup:
                        yield i, int(edge), lookup[key]

        pano_matches = matches("panoramax", {f["id"]: i for i, f in enumerate(photos)})
    else:
        buildings, polys = district()
        edges = walls(polys)
        pano_matches = match(polys, edges, xy, np.ones(len(xy)))

    selected = {}
    review = json.loads(Path("tools/facade-review.json").read_text())
    local_files = {
        f["id"]: str(Path("public/photos") / f["photo"])
        for f in json.loads(Path("public/photos/panoramas.json").read_text())
    }
    for i, e, c in pano_matches:
        if buildings[i]["id"] in PROTECTED:
            continue
        f = photos[c]
        item = review.get(buildings[i]["id"] + "-" + str(e), {})
        if item.get("id") == f["id"] and item["offset"] is None:
            continue
        path = Path(local_files.get(f["id"], CACHE / (f["id"] + ".jpg")))
        selected[i, e] = (pano_source(f, xy[c]), path, f["assets"]["hd"]["href"])
    corrections = json.loads(Path("tools/mapillary-review.json").read_text())
    if use_mapillary:
        data = census()
        data = data[data["pano"] & np.isfinite(data["heading"])]
        points = np.column_stack(local(data["lon"], data["lat"]))
        tried = {}
        candidates = (
            matches("mapillary", {str(v): i for i, v in enumerate(data["id"])})
            if tile
            else match(polys, edges, points, np.nan_to_num(data["quality"]))
        )
        if not tile:
            tree = sh.STRtree(polys)
            candidates = sorted(
                candidates, key=lambda item: importance(item, buildings, data), reverse=True
            )
        for i, e, c in candidates:
            if (i, e) in selected or buildings[i]["id"] in PROTECTED:
                continue
            key = str(data["id"][c])
            item = corrections.get(buildings[i]["id"] + "-" + str(e), {})
            if reviewed and item.get("id") != key:
                continue
            if item.get("id") == key and item.get("offset") is None:
                continue
            if key not in tried:
                if len(tried) >= limit:
                    continue
                tried[key] = None
                try:
                    path, meta, credit = mapillary_photo(key)
                    source = mapillary_source(key, meta, credit)
                    tried[key] = (source, path, None)
                except (KeyError, TypeError, ValueError) as ex:
                    print("Skipped", key, type(ex).__name__)
            if tried[key]:
                source = tried[key][0]
                drift = np.linalg.norm(points[c] - [source["x"], source["z"]])
                if drift > 1 and (tile or drift > 9 or not still_visible(buildings[i], e, source, tree)):
                    print("Position changed", key)
                    continue
                selected[i, e] = tried[key]
        if tried and not any(tried.values()):
            raise SystemExit(
                "Mapillary returned no usable photographs. Check API access and image availability."
            )
    jobs = []
    seen = set()
    output = {}
    for (i, e), (photo, path, url) in sorted(selected.items()):
        b = buildings[i]
        p = b["p"]
        if not path.exists() and url:
            print("Downloading", photo["id"], flush=True)
            download(path, url)
        if not path.exists():
            continue
        a, end = p[e], p[(e + 1) % len(p)]
        key = b["id"] + "-" + str(e)
        if key in seen:
            continue
        seen.add(key)
        y = elevation(photo["x"], photo["z"], b["base"] + (0 if tile else 1.2)) + 2.35
        # Reviewed camera adjustments are per wall, with an optional tilt override.
        pose = {**photo, "y": round(y, 2)}
        item = (corrections if "profile" in photo else review).get(key, {})
        if item.get("id") == photo["id"] and item["offset"]:
            dx, dy, dz, *grade = item["offset"]
            pose.update(x=pose["x"] + dx, y=pose["y"] + dy, z=pose["z"] + dz)
            if grade:
                pose["grade"] = grade
        obj = output.setdefault(i, {k: b[k] for k in ("id", "p", "top", "base")} | {"faces": {}})
        obj["faces"][e] = photo["id"]
        jobs.append(
            {
                "key": key,
                "a": a,
                "b": end,
                "base": b["base"] if tile else b["base"] - 2,
                "top": b["top"],
                "photo": pose,
                "path": str(path),
            }
        )
    if not jobs:
        raise SystemExit("No eligible photos in this selection.")
    batch = CACHE / (("jobs-" + tile) if tile else "jobs")
    write(batch.with_suffix(".json"), {"jobs": jobs, "buildings": list(output.values())})
    subprocess.run(
        ["node", "--experimental-strip-types", "tools/bake.mjs", *([tile] if tile else [])], check=True
    )
    print(len(jobs), "walls selected from", len({j["path"] for j in jobs}), "cameras")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--city", action="store_true", help="Build the citywide candidate index and 3D preview metadata"
    )
    parser.add_argument(
        "--mapillary", action="store_true", help="Fill gaps using authorized Mapillary API access"
    )
    parser.add_argument(
        "--limit", type=int, default=25, help="Maximum additional Mapillary photos to request"
    )
    parser.add_argument("--tile", help="Bake a specific indexed city tile outside the game district")
    parser.add_argument(
        "--reviewed",
        action="store_true",
        help="Use only matching reviewed Mapillary photo and wall pairs",
    )
    options = parser.parse_args()
    if options.city:
        survey()
    else:
        prepare(options.mapillary, options.limit, options.tile, options.reviewed)
