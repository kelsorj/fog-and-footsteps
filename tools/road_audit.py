"""Flag long surface street centerlines inside legacy building footprints.

A plan intersection can be a passage, a parking deck or a survey error.
Never remove a building or move a road based on this screen alone.
"""

import re
from collections import defaultdict

import numpy as np
import shapely as sh
from geo import utm
from pyproj import Transformer
from street_revisions import RETIRED
from street_rules import replaced, retired_segments


class RoadAudit:
    def __init__(self, omit, detail=None):
        self.retired = retired_segments(detail) if detail else RETIRED
        self.omit = set(omit)
        self.roads = {}
        self.lots = {}

    def tile(self, data, ground=None):
        for name, width, path in data["r"]:
            if not replaced(name, path,self.retired):
                self.roads[tuple(map(tuple, path))] = (name, width)
        for lot in data["b"]:
            if ground and lot["id"] in ground:
                for i, ring in enumerate(ground[lot["id"]]):
                    self.lots[f"{lot['id']}-{i}"] = ring
            elif lot["id"] not in self.omit:
                self.lots[lot["id"]] = lot["p"]

    def report(self, detail, areas):
        for name, width, path, *_ in detail:
            self.roads[tuple(map(tuple, path))] = (name, width)
        names = list(self.roads.values())
        streets = sh.STRtree([sh.LineString(p) for p in self.roads])

        # Vectorize the larger building layer. Repair invalid survey rings
        # before overlay so a single self-intersection cannot abort a run.
        ids = list(self.lots)
        rings = list(self.lots.values())
        shapes = sh.polygons(
            sh.linearrings(
                [pt for ring in rings for pt in ring],
                indices=np.repeat(np.arange(len(rings)), list(map(len, rings))),
            )
        )
        invalid = ~sh.is_valid(shapes)
        shapes[invalid] = sh.buffer(shapes[invalid], 0)
        i, j = streets.query(shapes, predicate="intersects")
        clips = sh.intersection(shapes[i], streets.geometries[j])
        hits = defaultdict(list)
        for a, b, clip in zip(i, j, clips):
            if clip.length >= 4:
                hits[(ids[a], names[b][0])].append((b, clip))

        # Combine split survey lines on the same block. Keep a stable ID
        # for notes even if an endpoint is resurveyed or the ranking changes.
        coordinates = Transformer.from_crs(26910, 4326, always_xy=True)
        rows = []
        for (lot, street), parts in hits.items():
            parts.sort(key=lambda pair: pair[1].length, reverse=True)
            midpoint = max(
                sh.get_parts(parts[0][1]), key=lambda p: p.length
            ).interpolate(0.5, normalized=True)
            x, z = midpoint.coords[0]
            lon, lat = coordinates.transform(*utm(x, z))
            name = next((n for n, p in areas if p.contains(midpoint)), "San Francisco")
            key = re.sub(r"[^a-z0-9]+", "-", street.lower()).strip("-")
            rows.append(
                {
                    "id": f"road-{lot}-{key}",
                    "label": re.sub(
                        r"^0?(\d+)(St|Nd|Rd|Th)$", lambda m: m[1] + m[2].lower(), street
                    )
                    or "Unnamed street",
                    "name": name,
                    "x": round(x),
                    "z": round(z),
                    "kind": "Street overlap",
                    "lot": lot,
                    "outline": self.lots[lot],
                    "lines": [
                        [names[k][1], list(streets.geometries[k].coords)]
                        for k, _ in parts
                    ],
                    "length": round(
                        sh.union_all([clip for _, clip in parts]).length, 1
                    ),
                    "source": f"https://www.openstreetmap.org/#map=19/{lat:.6f}/{lon:.6f}",
                }
            )
        return {
            "streets": len(self.roads),
            "buildings": len(self.lots),
            "segments": sum(map(len, hits.values())),
            "locations": sorted(rows, key=lambda r: (-r["length"], r["id"])),
        }
