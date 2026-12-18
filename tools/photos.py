"""Fetch the unmodified Commons thumbnails used in src/photos.ts.

See public/credits.html for each creator, source page and licence.
"""

import json
from pathlib import Path

import requests
from sources import download

PHOTOS = {
    "cathedral": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/23/Grace_Cathedral1.jpg/1920px-Grace_Cathedral1.jpg",
    "fairmont": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/San_Francisco_%28CA%2C_USA%29%2C_Hotel_Fairmont_--_2022_--_2943.jpg/1920px-San_Francisco_%28CA%2C_USA%29%2C_Hotel_Fairmont_--_2022_--_2943.jpg",
    "club": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bc/Cable_car_58_at_Powell_and_California_20250612.jpg/1920px-Cable_car_58_at_Powell_and_California_20250612.jpg",
    "tower": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/Cable_car_control_tower%2C_July_2019.JPG/1280px-Cable_car_control_tower%2C_July_2019.JPG",
    "california": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/1055_California_Street.jpg/1920px-1055_California_Street.jpg",
    "brick": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/Nob_Hill_Fire_Escape_2014.jpg/960px-Nob_Hill_Fire_Escape_2014.jpg",
    "cistern": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/Cistern_-_S.F.F.D._-_San_Francisco%2C_CA.jpg/500px-Cistern_-_S.F.F.D._-_San_Francisco%2C_CA.jpg",
    "bell": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/Pacific_Bell_manhole_cover_-_San_Francisco%2C_CA.jpg/500px-Pacific_Bell_manhole_cover_-_San_Francisco%2C_CA.jpg",
}

if __name__ == "__main__":
    directory = Path("public/photos")
    directory.mkdir(exist_ok=True)
    for name, url in PHOTOS.items():
        download(directory / (name + ".jpg"), url)

    for item in json.loads((directory / "panoramas.json").read_text()):
        dest = directory / item["photo"]
        if dest.exists():
            continue
        url = "https://api.panoramax.xyz/api/collections/" + item["collection"] + "/items/" + item["id"]
        r = requests.get(url, timeout=20)
        r.raise_for_status()
        data = r.json()
        if (
            data["properties"]["license"] != "CC-BY-SA-4.0"
            or data["properties"]["geovisio:producer"] != item["by"]
            or data["assets"]["hd"]["href"] != item["source"]
        ):
            raise ValueError("Recheck photo attribution for " + item["photo"])
        download(dest, item["source"])
