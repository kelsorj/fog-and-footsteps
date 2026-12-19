"""Build a local GTFS timetable for San Francisco in the game's metric grid.

Run from the repository root. The ZIPs are retained verbatim in .cache/mobility
and the compact client data contains the source dates and licence notices.
"""

import csv
import io
import json
import re
import sys
import zipfile
from collections import defaultdict
from pathlib import Path

import numpy as np
from geo import geometry, local
from shapely.geometry import LineString, Point
from shapely.ops import unary_union
from sources import CACHE, download
from south_edge import extent

DATA = CACHE / "mobility"
OUT = Path("public/transit")
FEEDS = {
    "muni": "https://muni-gtfs.apps.sfmta.com/data/muni_gtfs-current.zip",
    "bart": "https://www.bart.gov/dev/schedules/google_transit.zip",
    "caltrain": "https://data.trilliumtransit.com/gtfs/caltrain-ca-us/caltrain-ca-us.zip",
}
LAND = "https://data.sf.gov/resource/j2bu-swwd.geojson?$limit=100"
ROADS = "https://data.sf.gov/resource/3psu-pn9h.json?$limit=50000&$select=cnn,street,line,classcode&active=true"
NOTICE = "See ../credits.html for data sources, terms and required notices."


def pack(file, data):
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / (file + ".json")
    path.write_text(json.dumps(data, separators=(",", ":")))
    print(path, path.stat().st_size, flush=True)


def base_map():
    download(DATA / "neighborhoods.json", LAND)
    download(DATA / "roads.json", ROADS)
    features = json.loads((DATA / "neighborhoods.json").read_text())["features"]
    polygons = [geometry(f["geometry"]) for f in features]
    land = unary_union(polygons).buffer(3).buffer(-3).simplify(12)
    rings = [np.rint(p.exterior.coords).astype(int).tolist() for p in land.geoms if p.area > 20000]
    rings.append(np.rint(extent().exterior.coords).astype(int).tolist())
    download(DATA / "names.json", ROADS.replace("cnn,street,line,classcode", "cnn,streetname,st_type"))
    names = {
        r["cnn"]: r["streetname"]
        for r in json.loads((DATA / "names.json").read_text())
        if r.get("streetname")
    }
    roads = [r for r in json.loads((DATA / "roads.json").read_text()) if r.get("line")]
    streets = [np.rint(geometry(r["line"]).simplify(6).coords).astype(int).tolist() for r in roads]

    def name(r):
        text = names.get(r["cnn"], r.get("street", "")).title()
        text = re.sub(r"^0(?=\d)", "", text)
        return re.sub(r"(\d)(Th|Nd|St|Rd)\b", lambda m: m.group().lower(), text).replace(
            "Mcallister", "McAllister"
        )

    street_names = [name(r) for r in roads]
    labels = [
        [f["properties"]["nhood"], round(p.centroid.x), round(p.centroid.y)]
        for f, p in zip(features, polygons)
    ]
    pack("map", {"land": rings, "streets": streets, "names": street_names, "labels": labels})


def seconds(t):
    h, m, s = map(int, t.split(":"))
    return h * 3600 + m * 60 + s


def timetable(agency, url, refresh):
    target = DATA / (agency + ".zip")
    if refresh:
        temp = target.with_suffix(".tmp")
        temp.unlink(missing_ok=True)
        download(temp, url)
        with zipfile.ZipFile(temp) as z:
            if z.testzip():
                raise ValueError("Invalid GTFS archive")
        temp.replace(target)
    download(target, url)
    archive = zipfile.ZipFile(target)

    def rows(name):
        with archive.open(name + ".txt") as file:
            yield from csv.DictReader(io.TextIOWrapper(file, encoding="utf-8-sig"))

    exceptions = defaultdict(dict)
    for r in rows("calendar_dates"):
        exceptions[r["service_id"]][r["date"]] = int(r["exception_type"])
    calendar = {}
    for r in rows("calendar"):
        key = r["service_id"]
        days = "".join(
            r[d] for d in ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
        )
        calendar[key] = [r["start_date"], r["end_date"], days, exceptions.pop(key, {})]
    for key, dates in exceptions.items():
        calendar[key] = [min(dates), max(dates), "0000000", dates]
    services = {k: i for i, k in enumerate(calendar)}
    # Preserve agency route IDs for joining the optional vehicle-position feed.
    routes = {}
    for r in rows("routes"):
        kind = (
            agency
            if agency != "muni"
            else {"3": "bus", "0": "tram", "5": "cable"}.get(r["route_type"], "bus")
        )
        routes[r["route_id"]] = [kind, r["route_short_name"] or r["route_id"], r["route_long_name"]]
    stops = {}
    for r in rows("stops"):
        x, z = local(float(r["stop_lon"]), float(r["stop_lat"]))
        stops[r["stop_id"]] = [r["stop_name"], round(x), round(z)]
    raw = defaultdict(list)
    for r in rows("shapes"):
        raw[r["shape_id"]].append(
            (
                int(r["shape_pt_sequence"]),
                float(r["shape_pt_lon"]),
                float(r["shape_pt_lat"]),
                float(r["shape_dist_traveled"] or 0),
            )
        )
    shapes = {}
    for key, points in raw.items():
        _, lon, lat, units = np.transpose(sorted(points))
        x, z = local(lon, lat)
        line = LineString(np.column_stack((x, z)))
        distance = np.r_[0, np.cumsum(np.hypot(np.diff(x), np.diff(z)))]
        # Keep cumulative metres alongside simplified vertices. Re-projecting
        # onto a line would lose direction at loops and repeated stops.
        xy = np.column_stack((x, z))
        keep = np.r_[True, np.hypot(np.diff(x), np.diff(z)) > 0.01]
        simple = np.asarray(LineString(xy[keep]).simplify(1.1, preserve_topology=False).coords)
        indices = []
        i = 0
        for point in simple:
            while i < len(x) - 1 and not np.array_equal(point, xy[i]):
                i += 1
            indices.append(i)
        shapes[key] = (
            line,
            units,
            distance,
            [[round(x[j], 1), round(z[j], 1), round(distance[j], 1)] for j in indices],
        )
    times = defaultdict(list)
    for r in rows("stop_times"):
        times[r["trip_id"]].append(
            (
                int(r["stop_sequence"]),
                r["stop_id"],
                seconds(r["arrival_time"]),
                seconds(r["departure_time"]),
                r["shape_dist_traveled"],
            )
        )
    patterns = {}
    timings = {}
    trips = []
    used = set()
    for trip in rows("trips"):
        sid = trip["shape_id"]
        if not sid:
            continue  # e.g. unsurveyed temporary BART bus bridges
        tid = trip["trip_id"]
        visits = sorted(times[tid])
        if agency != "muni":
            # Only retain journeys through SF. Include adjacent stops for
            # interpolation across the city limits and the Transbay Tube.
            near = [
                i
                for i, (_, stop, *_) in enumerate(visits)
                if abs(stops[stop][1]) < 12500 and -5100 < stops[stop][2] < 10100
            ]
            if not near:
                continue
            visits = visits[max(0, min(near) - 1) : max(near) + 2]
        if len(visits) < 2:
            continue
        line, units, distance, _ = shapes[sid]
        locations = tuple(t[1] for t in visits)
        key = (sid, locations, trip["route_id"], trip["trip_headsign"], tuple(t[4] for t in visits))
        if key not in patterns:
            if all(t[4] for t in visits):
                offsets = np.interp([float(t[4]) for t in visits], units, distance)
            else:
                offsets = [line.project(Point(stops[s][1:])) for s in locations]
            if np.min(np.diff(offsets)) < -20:
                raise ValueError((agency, tid, sid, offsets))
            offsets = np.maximum.accumulate(offsets)
            patterns[key] = (
                len(patterns),
                [
                    sid,
                    trip["route_id"],
                    trip["trip_headsign"],
                    locations,
                    np.rint(offsets).astype(int).tolist(),
                ],
            )
        start = visits[0][2]
        offsets = tuple(t - start for v in visits for t in v[2:4])
        ix = timings.setdefault(offsets, len(timings))
        trips.append([tid, services[trip["service_id"]], patterns[key][0], start, ix])
        used.update(locations)
    used_shapes = {k[0] for k in patterns}
    print(agency, len(trips), "journeys", len(patterns), "patterns", len(timings), "timings")
    data = {
        "source": url,
        "notice": NOTICE,
        "calendar": list(calendar.values()),
        "routes": routes,
        "stops": {k: v for k, v in stops.items() if k in used},
        "shapes": {k: v[3] for k, v in shapes.items() if k in used_shapes},
        "patterns": [v[1] for v in patterns.values()],
        "times": list(timings),
        "trips": sorted(trips, key=lambda t: t[3]),
    }
    if agency == "muni":
        # Preserve the exact section 12 notice supplied by the agency.
        data["notice"] = (Path(__file__).parent / "sfmta-notice.txt").read_text().strip()
    pack(agency, data)


if __name__ == "__main__":
    DATA.mkdir(exist_ok=True)
    base_map()
    for agency, url in FEEDS.items():
        timetable(agency, url, "--refresh" in sys.argv)
