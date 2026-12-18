"""Source metadata for coverage, matching and optional image retrieval. No keys in client assets."""

import csv
import gzip
import json
import os
import re
from pathlib import Path

import numpy as np
import requests
from sources import download

CACHE = Path(".cache/facades")
CACHE.mkdir(parents=True, exist_ok=True)
UW = "https://makeabilitylab.cs.washington.edu/public/streetscape-tracker/"
SF = "san-francisco--california--united-states"
RUN = SF + "_width_14000_height_15000_step_20_mapillary_2026-12-03.csv.gz"
BBOX = (-122.52, 37.706, -122.35, 37.816)
CATALOG = "https://api.panoramax.xyz/api"
LICENSE = "CC-BY-SA-4.0"


def census():
    """Published Mapillary census, keeping IDs as integers (too large for JS numbers)."""
    cache = CACHE / "census.npz"
    if not cache.exists():
        path = CACHE / RUN
        download(path, UW + "data/" + RUN)
        with gzip.open(path, "rt") as f:
            rows = csv.DictReader(f)
            data = np.fromiter(
                (
                    (
                        float(r["pano_lon"]),
                        float(r["pano_lat"]),
                        int(r["pano_id"]),
                        r["is_pano"] == "True",
                        float(r["compass_angle"] or "nan"),
                        float(r["quality_score"] or 0),
                    )
                    for r in rows
                    if r["status"] == "OK"
                ),
                dtype=[
                    ("lon", "f8"),
                    ("lat", "f8"),
                    ("id", "i8"),
                    ("pano", "?"),
                    ("heading", "f4"),
                    ("quality", "f4"),
                ],
            )
        np.savez(cache, records=data)
    return np.load(cache)["records"]


def uw_stats():
    path = CACHE / "streetwalks.gz"
    download(path, UW + "data/streetwalks.json.gz")
    with gzip.open(path) as file:
        walk = next(
            w
            for w in json.load(file)["walks"]
            if w["city_id"] == SF and w["provider"] == "mapillary" and w["network_type"] == "drive"
        )
    return {
        k: walk[k]
        for k in (
            "run_date",
            "spacing_m",
            "match_dist_m",
            "coverage_pct_by_length",
            "coverage_pct_by_length_any",
            "length_km",
            "length_km_covered",
            "length_km_covered_any",
        )
    } | {"source": UW + "streets.html"}


def panoramax(bounds=BBOX):
    """The federated search silently truncates, so bisect full rectangles and deduplicate."""
    w, s, e, n = bounds
    key = ",".join(str(v) for v in bounds)
    path = CACHE / f"panoramax-{key}.json"
    download(path, CATALOG + "/search?bbox=" + key + "&limit=1000")
    data = json.loads(path.read_text())["features"]
    if len(data) >= 1000:
        if max(n - s, e - w) < 1e-6:
            raise ValueError("Too many cameras at one location")
        if e - w > n - s:
            m = round((w + e) / 2, 8)
            return panoramax((w, s, m, n)) | panoramax((m, s, e, n))
        m = round((s + n) / 2, 8)
        return panoramax((w, s, e, m)) | panoramax((w, m, e, n))
    return {f["id"]: f for f in data}


def city_pages():
    """Fetch a stable order so adjoining chunks cannot skip footprints at tile borders."""
    step = 10000
    for offset in range(0, 1000000, step):
        file = CACHE / f"city-{offset}.json"
        if not file.exists():
            url = "https://data.sf.gov/resource/ynuv-fyni.json?$select=sf16_bldgid,gnd_min_m,hgt_median_m,peak_1st_m,shape"
            download(file, url + f"&$limit={step}&$order=sf16_bldgid&$offset={offset}")
        data = json.loads(file.read_text())
        yield data
        if len(data) < step:
            return


def permitted(f):
    # This mount has a +90° offset between reported travel direction and image centre.
    p = f["properties"]
    return (
        re.fullmatch(r"[a-f0-9-]{36}", f["id"]) is not None
        and p.get("license") == LICENSE
        and p.get("geovisio:producer") == "LowestPotential"
        and p.get("pers:interior_orientation", {}).get("field_of_view") == 360
        and isinstance(p.get("view:azimuth"), (int, float))
        and 0 <= p["view:azimuth"] <= 360
        and f["assets"]["hd"]["href"] == f"https://pano.locus.sbs/api/pictures/{f['id']}/hd.jpg"
    )


def token():
    value = os.getenv("MAPILLARY_ACCESS_TOKEN")
    path = Path(".env.local")
    if not value and path.exists():
        for line in path.read_text().splitlines():
            if line.startswith("MAPILLARY_ACCESS_TOKEN="):
                value = line.partition("=")[2].strip().strip('"').strip("'")
    if not value:
        raise SystemExit(
            "Mapillary image retrieval requires MAPILLARY_ACCESS_TOKEN in .env.local. See README."
        )
    return value


class MapillaryPause(SystemExit):
    """One provider-level error must pause the entire queue."""

    def __init__(self, response, status=None):
        self.status = status or response.status_code
        retry = str(response.headers.get("Retry-After", ""))
        self.retry_after = int(retry) if retry.isdecimal() else 0
        super().__init__(f"Mapillary HTTP {self.status}. Check credentials and quota before retrying.")


class TemporaryFailure(ValueError):
    pass


def check_response(response, *, graph=False):
    status = response.status_code
    if graph and status == 400:
        # A missing/private photo is a per-image failure. Expired credentials
        # and quota errors also arrive as HTTP 400 and affect every image.
        try:
            error = response.json().get("error", {})
            code = error.get("code")
        except (ValueError, AttributeError):
            raise TemporaryFailure("Invalid Graph response") from None
        if code in (102, 190):
            raise MapillaryPause(response, 401)
        if code in (4, 17, 32, 613, 80004):
            raise MapillaryPause(response, 429)
        if error.get("is_transient") or code in (1, 2):
            raise TemporaryFailure("Mapillary service unavailable")
        if code != 100 or error.get("error_subcode") != 33:
            raise MapillaryPause(response)
    if status == 429 or (graph and status in (401, 403)):
        raise MapillaryPause(response)
    if status >= 500 or status in (408, 425) or (not graph and status == 403):
        raise TemporaryFailure("Mapillary temporarily unavailable")
    if status != 200:
        raise ValueError(f"Mapillary returned HTTP {status}")


def mapillary_photo(
    image_id,
    *,
    preview=False,
    directory=None,
    allow_flat=False,
    metadata=None,
    client=requests,
    before_request=None,
    allow_half_turn=False,
):
    """Only for selected IDs with API access. Never save Graph responses or temporary URLs publicly."""
    from urllib.parse import quote, urlparse

    if not str(image_id).isdecimal():
        raise ValueError("Invalid image ID")
    orientations = (1, 3) if preview and allow_half_turn else (1,)
    variant = "-preview" if preview else ""
    path = (directory or CACHE) / f"mly-{image_id}{variant}.jpg"
    record = path.with_suffix(".json")
    if path.exists() and record.exists():
        item = json.loads(record.read_text())
        if item["id"] == str(image_id) and (
            (allow_flat and item["camera"].get("exif_orientation", 1) in orientations)
            or item["camera"].get("camera_type", "spherical") in ("spherical", "equirectangular")
        ):
            return path, item["camera"], item["credit"]
    url = f"https://graph.mapillary.com/{image_id}"
    rendition = "thumb_2048_url" if preview else "thumb_original_url"
    fields = (
        f"id,creator,geometry,compass_angle,camera_type,captured_at,{rendition},"
        "computed_geometry,computed_compass_angle,computed_rotation"
    )
    if allow_flat:
        fields += ",camera_parameters,width,height,exif_orientation"
    # The caller owns a single-camera, in-memory record for this batch only.
    # Request both renditions together but fetch the original only if it wins.
    if metadata is not None and preview:
        fields += ",thumb_original_url"
    try:
        if metadata:
            info = metadata
        else:
            if before_request:
                before_request(True)
            result = client.get(
                url,
                params={"fields": fields},
                headers={"Authorization": "OAuth " + token()},
                timeout=25,
                allow_redirects=False,
            )
            check_response(result, graph=True)
            info = result.json()
        if str(info["id"]) != str(image_id):
            raise ValueError("Mismatched image")
        if info["camera_type"] not in ("spherical", "equirectangular") and not (
            allow_flat
            and info["camera_type"] in ("perspective", "fisheye")
            and len(info.get("camera_parameters") or []) == 3
            and info.get("computed_rotation")
            and info.get("exif_orientation", 1) in orientations
            and info.get("width")
            and info.get("height")
        ):
            raise ValueError("Unsupported camera")
        username = info["creator"]["username"]
        remote = info[rendition]
        src = urlparse(remote)
        if (
            not username
            or src.scheme != "https"
            or not src.hostname
            or not src.hostname.endswith((".fbcdn.net", ".mapillary.com", ".fbsbx.com"))
        ):
            raise ValueError("Missing creator or unrecognized image server")
        if before_request:
            before_request(False)
        response = client.get(remote, timeout=45, allow_redirects=False)
        check_response(response)
        if not response.content.startswith(b"\xff\xd8"):
            raise ValueError("Mapillary JPEG unavailable")
        tmp = path.with_suffix(".part")
        tmp.write_bytes(response.content)
        tmp.replace(path)
    except requests.RequestException:
        raise TemporaryFailure("Mapillary network error") from None
    except (KeyError, TypeError):
        raise ValueError("Mapillary photo or attribution unavailable") from None
    credit = {
        "by": username,
        "profile": "https://www.mapillary.com/app/user/" + quote(username, safe=""),
        "source": "https://www.mapillary.com/app/?pKey=" + str(image_id),
        "license": LICENSE,
    }
    # Keep only projection inputs and permanent attribution, never the signed URL.
    camera = {
        k: info[k]
        for k in (
            "geometry",
            "computed_geometry",
            "compass_angle",
            "computed_compass_angle",
            "computed_rotation",
            "camera_type",
            "camera_parameters",
            "width",
            "height",
            "exif_orientation",
            "captured_at",
        )
        if k in info
    }
    if preview and metadata is not None:
        metadata.update(info)
    record.write_text(json.dumps({"id": str(image_id), "camera": camera, "credit": credit}))
    return path, camera, credit
