"""Fit San Francisco subway entrances to game sidewalks. Needs the transit and world caches."""

import csv
import io
import json
import math
import zipfile
from pathlib import Path

from geo import local
from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon

# BART parent id, Muni platform ids, station axis toward downtown/north,
# platform services, optional approximate extra stair or lift anchor (lon, lat).
SITES = [
    (
        "embr",
        "Embarcadero",
        "EMBR",
        "6992 7217",
        -0.625,
        "JKLMN",
        (-122.39645, 37.79338),
    ),
    (
        "mont",
        "Montgomery Street",
        "MONT",
        "6994 5731",
        -0.625,
        "JKLMN",
        (-122.40168, 37.78922),
    ),
    (
        "powl",
        "Powell Street",
        "POWL",
        "6995 5417",
        -0.625,
        "JKLMN",
        (-122.40658, 37.78540),
    ),
    ("civc", "Civic Center / UN Plaza", "CIVC", "6997 5727", -0.625, "JKLMN", None),
    ("vann", "Van Ness", "", "5419 6996", -0.625, "JKLMN", (-122.41944, 37.77517)),
    ("church", "Church Street", "", "6998 5726", -0.625, "KLM", (-122.42899, 37.76747)),
    ("castro", "Castro Street", "", "6991 5728", -0.625, "KLM", (-122.43518, 37.76244)),
    ("forest", "Forest Hill", "", "6993 5730", -0.47, "KLM", (-122.4589, 37.74816)),
    ("rose", "Chinatown – Rose Pak", "", "7876", -1.57, "T", (-122.40813, 37.79499)),
    (
        "union",
        "Union Square / Market",
        "",
        "7874 7877",
        -1.57,
        "T",
        (-122.40631, 37.78731),
    ),
    (
        "yerba",
        "Yerba Buena / Moscone",
        "",
        "7873 7878",
        -0.99,
        "T",
        (-122.40174, 37.78228),
    ),
    ("16th", "16th Street / Mission", "16TH", "", -1.49, "", None),
    ("24th", "24th Street / Mission", "24TH", "", -1.49, "", None),
    ("glen", "Glen Park", "GLEN", "", -1.02, "", (-122.4339, 37.73321)),
    ("balb", "Balboa Park", "BALB", "", -1.28, "", None),
]


def stops(feed):
    with zipfile.ZipFile(f".cache/mobility/{feed}.zip") as src:
        return {
            r["stop_id"]: r
            for r in csv.DictReader(
                io.TextIOWrapper(src.open("stops.txt"), encoding="utf-8-sig")
            )
        }


def xy(row):
    return local(float(row["stop_lon"]), float(row["stop_lat"]))


def obstacles(x, z):
    solid, roads = [], []
    for i in range(int(x // 250) - 1, int(x // 250) + 2):
        for j in range(int(z // 250) - 1, int(z // 250) + 2):
            path = Path(f"public/world/{i}_{j}.json")
            if not path.exists():
                continue
            tile = json.loads(path.read_bytes())
            solid.extend(Polygon(b["p"]).buffer(0.45) for b in tile["b"])
            solid.extend(Point(t).buffer(0.75) for t in tile["t"])
            roads.extend(
                LineString(p).buffer(w / 2 - 0.9)
                for _, w, p in tile["r"]
                if len(p) >= 2
            )
    return STRtree(solid), STRtree(roads)


def fit(start, yaw, kind, trees, taken):
    # Fit the entire headhouse, its approach and a safe spawn, allowing the
    # approach to cross the curb. Avoid pushing a doorway into an extruded lot.
    sx, sz = start
    half = 1.15 if kind == "lift" else 2.7
    for r in range(52):
        count = max(1, r * 6)
        for j in range(count):
            x = sx + r * math.cos(j * math.tau / count)
            z = sz + r * math.sin(j * math.tau / count)
            for angle in (yaw, yaw + math.pi, yaw + math.pi / 2, yaw - math.pi / 2):
                u, v = math.cos(angle), math.sin(angle)

                def area(left, right, width, u=u, v=v, x=x, z=z):
                    return Polygon(
                        [
                            (x + a * u - b * v, z + a * v + b * u)
                            for a, b in (
                                (left, -width),
                                (right, -width),
                                (right, width),
                                (left, width),
                            )
                        ]
                    )

                house = area(-half - 0.15, half + 0.15, 1.28)
                if trees[1].query(house, predicate="intersects").size:
                    continue
                approach = area(-half - 5, half + 0.3, 1.26)
                if trees[0].query(approach, predicate="intersects").size or any(
                    approach.intersects(other) for other in taken
                ):
                    continue
                taken.append(approach)
                return {
                    "x": round(x, 2),
                    "z": round(z, 2),
                    "angle": round(angle, 5),
                    "kind": kind,
                    "offset": r,
                }
    raise ValueError(start)


def build():
    muni, bart = stops("muni"), stops("bart")
    sites = []
    taken = []
    for key, name, parent, ids, yaw, lines, lift in SITES:
        centers = [xy(muni[i]) for i in ids.split()]
        x, z = xy(bart[parent]) if parent else (sum(a) / len(a) for a in zip(*centers))
        anchors = []
        if parent:
            for code, row in bart.items():
                if row.get("parent_station") == parent and row["location_type"] == "2":
                    kind = (
                        "lift"
                        if "elevator" in row["stop_name"].lower()
                        else "ramp"
                        if "ramp" in row["stop_name"].lower()
                        else "stairs"
                    )
                    anchors.append((kind, xy(row), code))
        else:
            for side in (
                (1, -1) if key in ("vann", "church", "castro", "union") else (1,)
            ):
                distance = 11 if lines == "T" else 14
                anchors.append(
                    (
                        "stairs",
                        (
                            x + side * distance * math.sin(yaw),
                            z - side * distance * math.cos(yaw),
                        ),
                        None,
                    )
                )
        if lift:
            anchors.append(("lift", local(*lift), None))
        trees = obstacles(x, z)
        doors = []
        for kind, center, code in anchors:
            door = fit(center, yaw, kind, trees, taken)
            if code == "POWL_7":
                door["angle"] = 2.51659  # Down into Hallidie Plaza
            if code:
                door["gtfs"] = code
            doors.append(door)
        assert {"lift", "stairs"} <= {d["kind"] for d in doors}
        doors.sort(
            key=lambda d: (d["kind"] != "stairs", math.hypot(d["x"] - x, d["z"] - z))
        )
        sites.append(
            {
                "id": key,
                "name": name,
                "x": round(x, 2),
                "z": round(z, 2),
                "angle": yaw,
                "muni": lines,
                "bart": bool(parent),
                "doors": doors,
            }
        )
        print(key, [d["offset"] for d in doors], flush=True)
    Path("src/stations.json").write_text(
        json.dumps(sites, indent=2, ensure_ascii=False) + "\n"
    )


if __name__ == "__main__":
    build()
