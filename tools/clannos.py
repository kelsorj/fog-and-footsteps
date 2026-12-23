"""Import the San Francisco 2023 Clannos solids into the game's street frame.

The original dataset and Microsoft's corroborating footprints are build inputs
only. District GLBs split buildings at their edges. Reassemble by roof ID in
the source grid *before* reprojection or comparison with individual lots.
"""

import csv
import gzip
import hashlib
import io
import json
import struct
import zipfile
from collections import defaultdict
from pathlib import Path

import numpy as np
import shapely as sh
from pyproj import Transformer

CACHE = Path(".cache/clannos")
REVISION = "63ac27e7439f1efa5b03645788fe503e54b6485f"
BASE = f"https://huggingface.co/datasets/clannos/san-francisco-clean-base/resolve/{REVISION}/"
MANIFEST = "9c3f3f73c6c812edbf17db7d4d3455b0516867ec427546dfee4e4dbd63c3ddda"
MS = "https://bfppub.blob.core.windows.net/%24web/2026-11-12/dataset-links.csv"
TILES = {
    "023010203": "b64ca203ee36cac8b2e4c72d245673295b77b8b35f680e20492b38b29e750cb3",
    "023010221": "14d89fc384e75baf767b249d489f003218ab9eb0372ab0b72d135f81817a2182",
}


def source(name, url, expected=None):
    from sources import download

    path = CACHE / name
    path.parent.mkdir(exist_ok=True, parents=True)
    download(path, url)
    data = path.read_bytes()
    if expected and hashlib.sha256(data).hexdigest() != expected:
        raise ValueError(f"Unexpected edition of {name}")
    return data


def solids(data):
    """Read exactly the packed, untransformed extrusion format of this release."""
    if len(data) < 28:
        raise ValueError("Truncated GLB")
    magic, version, size, length, kind = struct.unpack_from("<4sIII4s", data)
    if (magic, version, size, kind) != (b"glTF", 2, len(data), b"JSON"):
        raise ValueError("Expected a binary glTF 2.0 file")
    if 28 + length > len(data) or struct.unpack_from("<I4s", data, 20 + length) != (
        len(data) - 28 - length,
        b"BIN\0",
    ):
        raise ValueError("Expected one binary buffer")
    doc = json.loads(data[20 : 20 + length])
    for node in doc["nodes"]:
        if node["name"] != "02_INFERRED_BUILDINGS_USGS_LIDAR" or "mesh" not in node:
            continue
        mesh = doc["meshes"][node["mesh"]]
        (prim,) = mesh["primitives"]
        pos = doc["accessors"][prim["attributes"]["POSITION"]]
        view = doc["bufferViews"][pos["bufferView"]]
        if (pos["componentType"], pos["type"], view.get("byteStride", 12)) != (
            5126,
            "VEC3",
            12,
        ):
            raise ValueError("Unknown vertex format")
        offset = 28 + length + view["byteOffset"] + pos.get("byteOffset", 0)
        vertices = np.frombuffer(data, "<f4", pos["count"] * 3, offset).reshape(-1, 3)
        vertices = vertices + node["translation"]
        extras = mesh["extras"]
        i = 0
        for n, key in zip(extras["rings"], extras["roof_ids"], strict=True):
            base, top = vertices[i : i + n], vertices[i + n : i + 2 * n]
            if (
                n < 3
                or not np.array_equal(base[:, ::2], top[:, ::2])
                or np.ptp(top[:, 1])
                or top[0, 1] <= base[0, 1]
            ):
                raise ValueError(f"Invalid extrusion {key}")
            yield key, top[:, ::2] * [1, -1], top[0, 1]
            i += 2 * n
        if i != len(vertices):
            raise ValueError("Incomplete GLB")


def clannos():
    from geo import local

    manifest = json.loads(
        source("manifest.json", BASE + "FULL-SF-PACK-MANIFEST.json", MANIFEST)
    )
    districts = set()
    pieces = defaultdict(list)
    levels = {}
    for pack in manifest["packs"]:
        path = pack["path"]
        with zipfile.ZipFile(
            io.BytesIO(source(path, BASE + path, pack["sha256"]))
        ) as archive:
            meta = json.loads(archive.read("DISTRICTS.json"))
            for district in pack["districts"]:
                if district in districts:
                    raise ValueError("Duplicate district")
                districts.add(district)
                for key, ring, top in solids(archive.read(f"districts/{district}.glb")):
                    pieces[key].append(sh.Polygon(ring))
                    if levels.setdefault(key, top) != top:
                        raise ValueError("Conflicting roof heights")
    if (len(districts), sum(map(len, pieces.values())), len(pieces)) != (
        manifest["districts_included"],
        meta["closed_solids"],
        meta["unique_roof_components"],
    ):
        raise ValueError("Partial import")
    origin = meta["origin"]
    enu = Transformer.from_pipeline(
        f"+proj=pipeline +step +inv +proj=topocentric +ellps=WGS84 +lat_0={origin['lat']} +lon_0={origin['lon']} +h_0=0 "
        "+step +inv +proj=cart +ellps=WGS84 +step +proj=unitconvert +xy_in=rad +xy_out=deg"
    )

    def project(east, north):
        lon, lat, _ = enu.transform(east, north, np.zeros_like(east))
        return local(lon, lat)

    roofs = np.array(
        [
            p[0] if len(p) == 1 else sh.union_all(sh.buffer(p, 0))
            for p in pieces.values()
        ]
    )
    return sh.transform(roofs, project, interleaved=False), np.array(
        list(levels.values())
    )


def microsoft():
    from geo import local

    rows = csv.DictReader(source("links.csv", MS).decode().splitlines())
    urls = {r["QuadKey"]: r["Url"] for r in rows if r["Location"] == "UnitedStates"}
    rings = []
    for tile, digest in TILES.items():
        url = urls[tile]
        if not url.startswith(
            "https://bfppub.z5.web.core.windows.net/2026-11-12/global-buildings.geojsonl/"
        ):
            raise ValueError("Unexpected data location")
        with gzip.GzipFile(
            fileobj=io.BytesIO(source(tile + ".gz", url, digest))
        ) as stream:
            for line in stream:
                item = json.loads(line)
                ring = item["geometry"]["coordinates"][0]
                lon, lat = ring[0]
                if not (-122.525 < lon < -122.345 and 37.70 < lat < 37.835):
                    continue
                confidence = item["properties"]["confidence"]
                if confidence is not None and confidence < 0.75:
                    continue
                rings.append(sh.Polygon(ring))
    return sh.transform(np.array(rings), local, interleaved=False)


WORLD = Path("public/world")


def best_overlap(lots, shapes):
    """Coverage is per address, not per detected blob (often a whole row)."""
    index = sh.STRtree(shapes)
    match = np.full(len(lots), -1)
    ratio = np.zeros(len(lots))
    for start in range(0, len(lots), 10000):
        i, j = index.query(lots[start : start + 10000], predicate="intersects")
        i += start
        area = sh.area(sh.intersection(lots[i], shapes[j]))
        order = np.lexsort((j, -area, i))
        first = order[np.unique(i[order], return_index=True)[1]]
        selected = i[first]
        match[selected] = j[first]
        ratio[selected] = area[first] / np.maximum(sh.area(lots[selected]), 1e-6)
    return match, ratio


def clean(shapes):
    invalid = ~sh.is_valid(shapes)
    shapes[invalid] = sh.buffer(shapes[invalid], 0)
    return shapes


def roof_clip(lot, model):
    # Keep the original wall, bay projections and roof drainage edge. Avoid
    # filling courtyards, tiny slivers or joining disconnected detected roofs.
    inside = lot.buffer(-0.18, join_style="mitre")
    cap = inside.intersection(model)
    if cap.geom_type != "Polygon" or cap.area < 12 or len(cap.interiors):
        return
    simple = cap.simplify(0.25)
    if (
        len(simple.exterior.coords) > 25
        or abs(simple.area - cap.area) > 0.05 * cap.area
    ):
        return
    ring = np.round(sh.get_coordinates(simple)[:-1], 2)
    cap = sh.Polygon(ring)
    if (
        not cap.is_valid
        or not lot.contains_properly(cap)
        or np.min(np.linalg.norm(np.roll(ring, 1, axis=0) - ring, axis=1)) < 0.18
    ):
        return
    return ring


def signature(points):
    # Same centimetre precision and cheap ring identity check as src/cityRoofs.ts.
    value = 2166136261
    for pair in points:
        for coord in pair:
            value = ((value ^ round(coord * 100)) * 16777619) & 0xFFFFFFFF
    return value


def encode(records):
    out = bytearray()
    for key, (lot, y, ring) in sorted(records.items(), key=lambda pair: int(pair[0])):
        # A zero-length outline reuses the existing cadastral walls.
        if ring is None:
            out.extend(
                struct.pack("<IIHHI", int(key), signature(lot), round(y * 100), 0, 0)
            )
            continue
        relative = np.rint((ring - lot[0]) * 100)
        if np.max(abs(relative)) > 32767:
            raise ValueError("Building exceeds local coordinate range")
        out.extend(
            struct.pack("<IIHH", int(key), signature(lot), round(y * 100), len(ring))
        )
        out.extend(relative.astype("<i2").tobytes())
        if len(ring) % 2 == 0:
            out.extend(b"\0" * 4)
    return out


def grade(lots):
    west, north, w, h, step = json.loads((WORLD / "index.json").read_bytes())["grid"]
    terrain = np.fromfile(WORLD / "relief.bin", dtype="<i2").reshape(h, w) / 100
    xy, idx = sh.get_coordinates(sh.get_exterior_ring(lots), return_index=True)
    keep = np.flatnonzero(np.diff(idx, append=-1) == 0)
    xy, idx = xy[keep], idx[keep]
    x, z = np.clip((xy - [west, north]) / step, 0, [w - 1.001, h - 1.001]).T
    u, v = x.astype(int), z.astype(int)
    a, b = x - u, z - v
    heights = (terrain[v, u] * (1 - a) + terrain[v, u + 1] * a) * (1 - b) + (
        terrain[v + 1, u] * (1 - a) + terrain[v + 1, u + 1] * a
    ) * b
    high = np.full(len(lots), -np.inf)
    low = np.full(len(lots), np.inf)
    np.maximum.at(high, idx, heights)
    np.minimum.at(low, idx, heights)
    return (
        low,
        high,
        np.bincount(idx, weights=heights, minlength=len(lots))
        / np.maximum(np.bincount(idx, minlength=len(lots)), 1),
    )


def build(ids, lots, heights, roofs, tops, ms):
    original = sh.is_valid(lots)
    low, high, mean = grade(lots)
    match, cover = best_overlap(clean(lots), clean(roofs))
    _, confirm = best_overlap(lots, clean(ms))
    top = np.maximum(high + 2, mean + heights)
    rise = tops[match] - top
    # MS sometimes merges adjoining houses. It can corroborate occupancy
    # but must never replace cadastral boundaries or supply floor counts.
    agreed = (confirm >= 0.65) & (cover >= 0.48)
    valid = original & (low > 0.1) & (heights >= 3.5) & (heights <= 50)
    cap = (
        (agreed | (cover >= 0.80))
        & (rise >= 0.24)
        & (rise <= np.minimum(3.6, heights * 0.32))
    )
    flat = (
        agreed & (cover >= 0.70) & (rise >= -1.4) & (rise < 0.24) & (abs(rise) > 0.03)
    )
    valid &= (cap | flat) & (tops[match] >= high + 2.7)
    spaces = json.loads((WORLD / "open-spaces.json").read_bytes())
    excluded = set(spaces["low"]) | set(spaces["yardRoofs"]) | set(spaces["omit"])
    for path in [
        "src/surveyLevels.json",
        "src/townsendPlans.json",
        "public/world/roof-profiles.json",
        "public/world/flat-roofs.json",
        "public/world/roof-sections.json",
    ]:
        excluded.update(json.loads(Path(path).read_bytes()))
    result = {}
    accepted = []
    for i in np.flatnonzero(valid):
        key = ids[i]
        if not key.isdigit() or key in excluded:
            continue
        ring = None
        if cap[i]:
            ring = roof_clip(lots[i], roofs[match[i]])
            if ring is None:
                continue
        result[key] = (sh.get_coordinates(lots[i])[:-1].tolist(), tops[match[i]], ring)
        accepted.append(i)
    print(
        f"{len(result)} roofs ({int(cap[accepted].sum())} raised solids), {len(np.unique(match[accepted]))} distinct Clannos components, {int(agreed[accepted].sum())} also supported by Microsoft"
    )
    return result


def main():
    from street_survey import footprints

    records = build(*footprints(), *clannos(), microsoft())
    (WORLD / "clannos.bin").write_bytes(encode(records))


if __name__ == "__main__":
    main()
