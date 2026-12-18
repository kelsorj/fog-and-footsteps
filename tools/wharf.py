"""Fisherman's Wharf. Piers, landings and slips in the OSM extract."""

import json

import numpy as np
import shapely as sh
from geo import geometry, local

# Retire the survey boxes for A, B and D, Scoma's, and the former Shed C.
# The latter burned in 2020. See the Port documents in landmark-review.md.
OMIT = ["0000164", "0000166", "0000201", "0003032", "0000150"]
SHEDS = {
    25372350: "shedA",
    25372352: "shedB",
    25372355: "shedD",
    288391506: "restaurant",
}
PIERS = {
    456528981: "hyde",
    456529232: "scoma",
    1255058987: "fish",
    1092465160: "landing",
}
FLOATS = {
    23605132,
    23605133,
    23605134,
    23623469,
    28329487,
    28329495,
    224941179,
    224941180,
    495086229,
    1295699457,
}


def ring(p, tolerance=0.12):
    shape = max(sh.get_parts(p), key=lambda a: a.area)
    return np.round(
        sh.orient_polygons(shape.simplify(tolerance), exterior_cw=True).exterior.coords[
            :-1
        ],
        2,
    ).tolist()


class Harbor:
    def __init__(self):
        self.sheds = {}
        self.piers = {}
        self.docks = []
        self.water = []
        self.breakwater = []
        self.sub = []

    def collect(self, f, fac):
        if f.is_way():
            if (
                f.id in FLOATS
                or 587550505 <= f.id <= 587550559
                and f.tags.get("man_made") == "pier"
                or f.id == 587550500
            ):
                coords = np.column_stack(
                    local(*zip(*[(n.lon, n.lat) for n in f.nodes]))
                )
                if f.id == 587550500:
                    self.breakwater = np.round(coords, 2).tolist()
                else:
                    self.docks.append(np.round(coords, 2).tolist())
        elif f.is_area() and f.num_rings()[0]:
            i = f.orig_id()
            if not f.from_way() and i == 14551822:
                basins = geometry(json.loads(fac.create_multipolygon(f))).buffer(0)
                self.water = [ring(p) for p in sh.get_parts(basins)]
            if f.from_way() and (i in SHEDS or i in PIERS or i == 165601339):
                shape = geometry(json.loads(fac.create_multipolygon(f))).buffer(0)
                if i in PIERS:
                    self.piers[PIERS[i]] = ring(shape)
                elif i in SHEDS:
                    self.sheds[SHEDS[i]] = ring(shape, 0.5)
                else:
                    # The two farthest points locate the submarine's long axis.
                    pts = ring(shape)
                    self.sub = list(
                        max(
                            ((a, b) for a in pts for b in pts),
                            key=lambda ab: sum((u - v) ** 2 for u, v in zip(*ab)),
                        )
                    )

    def record(self):
        assert self.piers.keys() == set(PIERS.values()) and self.sheds.keys() == set(
            SHEDS.values()
        )
        assert (
            len(self.water) == 3
            and len(self.docks) >= 40
            and self.breakwater
            and self.sub
        )
        return vars(self)
