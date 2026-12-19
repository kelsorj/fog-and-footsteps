"""Estimate a diffuse paint swatch from the screened, rectified street panels.

Keep the underlying CC BY-SA wall IDs. Fragment-only panels can support a
color measurement without ever becoming a facade texture. Do not infer paint
from panels rejected for obstructions, skew, geometry, vehicles or road area.
"""

import hashlib
import json
import math
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image

PUBLIC = Path("public")
WORLD = PUBLIC / "world"
FACADES = PUBLIC / "facades"
SIZE = 96


def sample(rgb, clear, parity):
    """Vote in lightness and two opponent channels, omitting alternate strips."""
    r, g, b = rgb.transpose(2, 0, 1)
    light = (r + 2 * g + b) // 4
    # Require large, relatively smooth patches. Avoid dark glass, saturated
    # signs, leaves, specular reflections and the blue of reflected sky.
    valid = clear & (light > 78) & (light < 246)
    valid &= (g - (r + b) // 2 < 26) & (b - r < 54) & (np.ptp(rgb, axis=2) <= 94)
    group = np.arange(SIZE)[None, :] // 12
    rows, cols = np.where(valid & (group % 2 == parity))
    if len(rows) < 410:
        return
    colors = rgb[rows, cols]
    bright = light[rows, cols]
    # A dominant light wall or siding is more informative than a run of
    # windows in deep shadow. Use the brightest well-supported cluster.
    good = bright >= np.percentile(bright, 27)
    values = colors[good]
    luma = bright[good]
    u = values[:, 0] - values[:, 1]
    v = values[:, 2] - values[:, 1]
    key = ((luma // 24) * 16 + (u + 112) // 16) * 16 + (v + 112) // 16
    hist = np.bincount(key, weights=1 + luma / 255)
    center = np.median(values[key == np.argmax(hist)], axis=0)
    diff = colors - center
    match = (np.max(abs(diff), axis=1) <= 28) & (np.ptp(diff, axis=1) <= 21)
    if match.sum() < max(280, 0.24 * len(rows)):
        return
    # Reject a single feature (a sign, cornice, door or strip of pavement).
    if (
        np.count_nonzero(np.bincount(cols[match] // 12) >= 36) < 3
        or np.count_nonzero(np.bincount(rows[match] // 16) >= 30) < 3
    ):
        return
    return np.median(colors[match], axis=0)


def paint(image):
    # Stay below the sky and well above parked vehicles. Transparent areas
    # in recovered panels supply no evidence, including their boundary.
    w, h = image.size
    crop = image.crop(
        (round(0.06 * w), round(0.14 * h), round(0.94 * w), round(0.69 * h))
    )
    data = np.asarray(
        crop.convert("RGBA").resize((SIZE, SIZE), Image.Resampling.BOX), dtype=np.int16
    )
    rgb = data[:, :, :3]
    clear = data[:, :, 3] == 255
    for axis in (0, 1):
        change = np.max(abs(np.diff(rgb, axis=axis)), axis=2) > 13
        if axis == 0:
            clear[1:] &= ~change
            clear[:-1] &= ~change
        else:
            clear[:, 1:] &= ~change
            clear[:, :-1] &= ~change
    first = sample(rgb, clear, 0)
    if first is None:
        return
    second = sample(rgb, clear, 1)
    if second is None:
        return
    delta = first - second
    if max(abs(delta)) > 17 or np.ptp(delta) > 12:
        return
    return np.rint((first + second) / 2).astype(int), float(np.mean(abs(delta)))


def eligible(key, face, audit, excluded):
    if face["license"] != "CC-BY-SA-4.0" or face["photo"] in excluded.get(key, ()):
        return False
    rule = audit["hidden"].get(key)
    if rule and rule != [face["photo"], "fragment"]:
        return False
    # A cut or vehicle mask was kept for gameplay. Skip its color entirely.
    return (
        key not in audit.get("cuts", {})
        and key not in audit.get("masks", {})
        and min(face["w"], face["h"]) >= 110
        and math.dist(face["a"], face["b"]) >= 2.5
        and 3.1 <= face["roof"] - face["bottom"] <= 32
    )


def measure(item):
    key, face = item
    with Image.open(WORLD / "photos" / (key + ".webp")) as image:
        if image.size != (face["w"], face["h"]):
            raise ValueError("Changed wall " + key)
        return paint(image)


def read(p):
    return json.loads(p.read_bytes())


def main():
    marker = read(WORLD / "revision.json")
    raw = (FACADES / "audit" / (marker["audit"] + ".json")).read_bytes()
    if hashlib.sha256(raw).hexdigest() != marker["audit"]:
        raise ValueError("Changed wall audit")
    audit = json.loads(raw)
    survey = read(WORLD / "photos.json")
    if (
        audit["revision"] != marker["revision"]
        or marker["revision"] != survey["revision"]
    ):
        raise ValueError("Inconsistent catalog")
    reviewed = read(FACADES / "reviewed/reviewed.json")
    panes = [(k, v) for part in survey["catalog"].values() for k, v in part.items()]
    # The first inspection predates the street furniture pass. Sampling those
    # patches would put the discarded sign or vehicle back into the wall tint.
    foreground = read(Path("src/foreground.json"))
    skip = set()
    if foreground["audit"] == marker["audit"]:
        skip.update(foreground["hidden"])
        skip.update(foreground["masks"])
    selected = [
        (k, v)
        for k, v in panes
        if k not in skip and eligible(k, v, audit, reviewed["excluded"])
    ]
    print("Eligible wall panels", len(selected), flush=True)
    out, errors = {}, []
    counts = Counter()
    with ThreadPoolExecutor(max_workers=5) as pool:
        for j, ((key, face), result) in enumerate(
            zip(selected, pool.map(measure, selected), strict=True)
        ):
            if j % 2000 == 0:
                print(j, len(out), flush=True)
            if result is not None:
                color, difference = result
                out[key] = [face["photo"], int(color @ [65536, 256, 1])]
                errors.append(difference)
                counts["fragment" if key in audit["hidden"] else "full"] += 1
    if (
        not out
        or read(WORLD / "revision.json") != marker
        or read(FACADES / "reviewed/reviewed.json") != reviewed
    ):
        raise ValueError("Missing results or wall sources changed during measurements")
    report = {
        "revision": marker["revision"],
        "audit": marker["audit"],
        "panels": len(panes),
        "checked": len(selected),
        "measured": len(out),
        "kind": counts,
        "buildings": len({k.split("-")[0] for k in out}),
        "medianStripDifference": round(float(np.median(errors)), 2),
    }
    print(report)
    release = {"revision": marker["revision"], "audit": marker["audit"], "colors": out}
    (WORLD / "wall-tones.json").write_text(
        json.dumps(release, separators=(",", ":")) + "\n"
    )
    Path("docs/wall-tones.json").write_text(json.dumps(report, indent=2) + "\n")


if __name__ == "__main__":
    main()
