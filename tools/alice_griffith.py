"""Former Alice Griffith site and replacement housing. See docs/city-survey.md."""

import hashlib
import json

import numpy as np
import shapely as sh
from shapely.affinity import rotate, translate

SITE = 909254138
# OSM ways. Caps in game metres from the 2023 USGS first returns, 75 cm
# inside each footprint. Use three sections on the stepped northern wing.
CAPS = {
    679294800: 22.62,
    679294801: 22.81,
    679294810: 22.80,
    679294786: 16.35,
    679294790: 16.85,
    679294785: 16.70,
    1202938450: 15.24,
    1202938451: 8.65,
}
BLOCKS = {679294800: 679294786, 679294801: 679294790, 679294810: 679294785}


def ring(shape):
    assert shape.is_valid and not shape.interiors
    return np.round(
        sh.orient_polygons(shape, exterior_cw=True).exterior.coords[:-1], 2
    ).tolist()


def panels(shape):
    # Approximate banks on the broad flat wings. Fit complete racks, never
    # span the courtyard or step beyond a parapet.
    local = rotate(shape, -45, origin=shape.centroid)
    x, y, end, bottom = local.bounds
    for v in np.arange(y + 5, bottom - 2, 9.1):
        for u in np.arange(x + 5, end - 4, 10.6):
            if local.contains(sh.box(u - 4.8, v - 2, u + 4.8, v + 2)):
                point = rotate(sh.Point(u, v), 45, origin=shape.centroid)
                yield [round(point.x, 2), round(point.y, 2)]


def plan(ways, old):
    ordered = sorted(old, key=lambda b: b["id"])
    outlines = [b["p"] for b in ordered]
    digest = hashlib.sha256(
        json.dumps(outlines, separators=(",", ":")).encode()
    ).hexdigest()
    # A future survey could add real buildings in the redevelopment area.
    if (
        len(old) != 129
        or digest != "87d63d7a2be8b92bdcd72464eb1067194ed066c89fb37446e465d097934cf9e2"
    ):
        raise ValueError(
            "Recheck the changed Alice Griffith parcel before retiring any footprints"
        )
    pads = sh.union_all([sh.Polygon(p).buffer(0) for p in outlines])
    lots, courts = [], []
    for key, cap in CAPS.items():
        poly = ways[key].simplify(1.95)
        assert ways[SITE].disjoint(poly)
        lot = {"id": str(key), "p": ring(poly), "top": cap}
        if key in BLOCKS:
            lot["panels"] = list(panels(poly))
            envelope = sh.union_all([poly, ways[BLOCKS[key]]]).convex_hull
            courts.append(ring(envelope))
        elif key == 679294786:
            # The middle four-storey section rises between lower ends.
            origin = poly.centroid
            local = rotate(poly, 45, origin=origin)
            core = local.intersection(
                translate(sh.box(-15, -15, 25, 15), origin.x, origin.y)
            )
            lot["upper"] = ring(rotate(core, -45, origin=origin))
        lots.append(lot)
    return {
        "lots": lots,
        "courts": courts,
        "site": ring(ways[SITE].simplify(1)),
        "pads": [ring(p.simplify(0.18)) for p in pads.geoms],
    }, [b["id"] for b in ordered]
