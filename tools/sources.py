"""Cache unmodified public data separately from the distributable district."""

import concurrent.futures
import json
import time
from pathlib import Path

import requests

CACHE = Path(".cache")
CACHE.mkdir(exist_ok=True)
DEM = "https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1m/Projects/CA_SanFrancisco_B23/TIFF/USGS_1M_10_x55y419_CA_SanFrancisco_B23.tif"
BOUNDS = (37.797, -122.420, 37.786, -122.400)


def bbox(field):
    return f"within_box({field}," + ",".join(map(str, BOUNDS)) + ")"


DATA = {
    "streets": ("3psu-pn9h", "cnn,street,f_st,t_st,line", bbox("line") + " and active=true"),
    "curbs": ("emxt-b6yg", "objectid,layer,the_geom", bbox("the_geom")),
    "trees": (
        "tkzw-k3nq",
        "treeid,species,latitude,longitude,mapdbh,planttype",
        "latitude between 37.789 and 37.795 and longitude between -122.416 and -122.406",
    ),
    "buildings": ("ynuv-fyni", "sf16_bldgid,gnd_min_m,hgt_median_m,peak_1st_m,shape", bbox("shape")),
    "parks": ("gtr9-ntp6", "property_name,shape", bbox("shape")),
    "downtown": (
        "ynuv-fyni",
        "sf16_bldgid,gnd_min_m,hgt_median_m,peak_1st_m,shape",
        "within_box(shape,37.803,-122.403,37.781,-122.391) and hgt_median_m::number > 23",
    ),
}


def download(path, url, params=None):
    if path.exists():
        return
    for attempt in range(4):
        try:
            response = requests.get(url, params=params, timeout=90)
            response.raise_for_status()
            content = response.content
            if params:
                rows = response.json()
                assert 0 < len(rows) < 20000, (path, len(rows))
                print(path, len(rows), flush=True)
            path.write_bytes(content)
            return
        except requests.RequestException:
            if attempt == 3:
                raise
            time.sleep(2**attempt)


def fetch(name):
    id, cols, where = DATA[name]
    download(
        CACHE / (name + ".json"),
        f"https://data.sf.gov/resource/{id}.json",
        {"$select": cols, "$where": where, "$limit": 20000, "$order": cols.split(",")[0]},
    )


def sync():
    download(CACHE / "elevation.tif", DEM)
    with concurrent.futures.ThreadPoolExecutor(5) as pool:
        list(pool.map(fetch, DATA))


def rows(name):
    return json.loads((CACHE / (name + ".json")).read_text())


if __name__ == "__main__":
    sync()
