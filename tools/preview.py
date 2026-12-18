"""Resolve a single indexed wall on the local server, without returning Graph credentials or URLs."""

import base64
import json
import math
import re
import sys

from facades import mapillary_source
from imagery import CACHE, mapillary_photo


def preview(tile, building_id):
    if not re.fullmatch(r"-?\d{1,3}_-?\d{1,3}", tile) or not re.fullmatch(r"\d{7}", building_id):
        raise ValueError("Invalid selection")
    data = json.loads((CACHE / "tiles" / (tile + ".json")).read_text())
    item = next(b for b in data if b["id"] == building_id and b["mapillary"])
    p = item["p"]
    edge = max(map(int, item["mapillary"]), key=lambda i: math.dist(p[i], p[(i + 1) % len(p)]))
    key = item["mapillary"][str(edge)]
    path, meta, credit = mapillary_photo(key, preview=True)
    photo = mapillary_source(key, meta, credit)
    (x, z), (x2, z2) = p[edge], p[(edge + 1) % len(p)]
    vx = photo["x"] - (x + x2) / 2
    vz = photo["z"] - (z + z2) / 2
    depth = ((x2 - x) * vz - (z2 - z) * vx) / math.hypot(x2 - x, z2 - z)
    if not 4 < depth < 42 or math.hypot(vx, vz) > depth * 1.65:
        raise ValueError("Camera no longer faces selected building")
    photo["image"] = "data:image/jpeg;base64," + base64.b64encode(path.read_bytes()).decode("ascii")
    return {"edge": edge, "photo": photo}


if __name__ == "__main__":
    print(json.dumps(preview(*sys.argv[1:]), allow_nan=False))
