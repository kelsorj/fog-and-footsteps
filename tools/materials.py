"""Fetch local CC0 source materials (Poly Haven). No API calls in-game."""

import concurrent.futures
import hashlib
from pathlib import Path

import requests
from sources import download

OUT = Path("public/materials")
OUT.mkdir(exist_ok=True, parents=True)
materials = [
    "asphalt_02",
    "concrete_pavement",
    "grey_plaster",
    "brick_wall_001",
    "grass_ground",
    "kloofendal_38d_partly_cloudy_puresky",
]


def material(name):
    files = requests.get("https://api.polyhaven.com/files/" + name, timeout=30).json()
    maps = ["hdri"] if "hdri" in files else ["Diffuse", "nor_gl"]
    for channel in maps:
        spec = files[channel]["1k"]["hdr" if channel == "hdri" else "jpg"]
        file = OUT / spec["url"].split("/")[-1]
        download(file, spec["url"])
        assert hashlib.md5(file.read_bytes()).hexdigest() == spec["md5"]
        print(file)


if __name__ == "__main__":
    with concurrent.futures.ThreadPoolExecutor(5) as pool:
        list(pool.map(material, materials))
