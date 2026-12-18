"""Small persistent downtown mesh input, built from the same lots as the streaming tiles."""

import json
from pathlib import Path

import numpy as np
import shapely as sh
from imagery import city_pages

# Include even the low podiums and construction sites that need custom silhouettes.
SITES = {
    "0006230",
    "0000687",
    "0000548",
    "0003335",
    "0007679",
    "0000534",
    "0000769",
    "0000518",
    "0000060",
    "0001035",
    "0001104",
}


def bake(buildings, boxes, west, north):
    result = []
    for building, box in zip(buildings, boxes, strict=True):
        key = building["id"]
        x, z = west + int(box[0]) / 4, north + int(box[1]) / 4
        height = round(building["top"] - building["base"], 2)
        if key not in SITES and not (0 < x < 1750 and -565 < z < 1240 and height >= 45):
            continue
        # Keep secondary roof structures inside even L-shaped footprints.
        circle = sh.maximum_inscribed_circle(sh.Polygon(building["p"]), tolerance=0.25)
        cx, cz = circle.coords[0]
        plant = [
            round(cx, 2),
            round(cz, 2),
            round(circle.length, 2),
            round(int(box[6]) / 10000 - np.pi, 4),
        ]
        result.append(
            {
                "id": key,
                "x": x,
                "z": z,
                "height": height,
                "p": building["p"],
                "plant": plant,
            }
        )
    remaining = {b["id"] for b in result}
    if len(remaining) != len(result) or SITES - remaining:
        raise ValueError("Check changed downtown footprint IDs")
    # The measured first-return peak is often a small penthouse, not a floor.
    peaks = {}
    for page in city_pages():
        for item in page:
            key = item["sf16_bldgid"].split(".")[-1]
            if key in remaining:
                peaks[key] = round(float(item.get("peak_1st_m") or 0), 2)
                remaining.remove(key)
        if not remaining:
            break
    for b in result:
        b["peak"] = peaks.get(b["id"], 0)
    Path("src/skyline.json").write_text(
        json.dumps(result, separators=(",", ":")) + "\n"
    )
    print(f"{len(result)} skyline footprints")


if __name__ == "__main__":
    world = Path("public/world")
    index = json.loads((world / "index.json").read_text())
    buildings = [
        b
        for k in index["tiles"]
        for b in json.loads((world / f"{k}.json").read_text())["b"]
    ]
    data = np.fromfile(world / "skyline.bin", dtype="<u2")
    boxes = data[2 + data[1] :].reshape(-1, 7)[: len(buildings)]
    bake(buildings, boxes, *index["grid"][:2])
