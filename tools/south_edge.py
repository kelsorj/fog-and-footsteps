"""Terrain beyond the SF neighborhood boundary, limited to the source buildings.

The edge follows the inland extent of the 2023 USGS 1 m survey and the
southernmost DataSF buildings. Keep the scenery boundary inland to preserve
the Bay, ocean and Lake Merced.
"""

from geo import geometry


def extent():
    return geometry(
        {
            "type": "Polygon",
            "coordinates": [
                [
                    (-122.487, 37.7094),
                    (-122.4862, 37.70482),
                    (-122.460, 37.70485),
                    (-122.420, 37.70535),
                    (-122.4172, 37.70448),
                    (-122.405, 37.70445),
                    (-122.3985, 37.70525),
                    (-122.3958, 37.70715),
                    (-122.3958, 37.7094),
                    (-122.487, 37.7094),
                ]
            ],
        }
    )


def surface_streets(ways, existing, walls, neighborhoods):
    """Add the portions of named OSM surface roads outside the city survey.

    DataSF centerlines sometimes continue beyond the neighborhoods. Trim
    matching continuations to those stubs before adding any new pavement.
    Width is an estimate, limited by clearance to the nearest building.
    """
    import numpy as np
    import shapely as sh
    from shapely.ops import nearest_points

    area = (
        extent()
        .buffer(-12)
        .difference(sh.union_all(neighborhoods).buffer(3).buffer(-3))
    )
    buildings = sh.STRtree(walls)
    old = {}
    for name, line in existing:
        if sh.dwithin(line, area, 15):
            old.setdefault(name.lower(), set()).add(line)
    # Keep the suffix when displaying the street but match the survey's bare names.
    old = {k: sh.union_all(sorted(v, key=lambda road: road.wkb)) for k, v in old.items()}
    for name, kind, lanes, line in ways:
        if not line.intersects(area):
            continue
        prev = old.get(name.rsplit(" ", 1)[0].lower())
        section = line.intersection(area)
        if prev is not None:
            section = section.difference(prev.buffer(5, cap_style="flat"))
        for piece in sh.get_parts(section):
            if piece.length < 2:
                continue
            coords = list(piece.simplify(0.35).coords)
            if prev is not None:
                for k in (0, -1):
                    end = sh.Point(coords[k])
                    if sh.dwithin(end, prev, 7):
                        coords[k] = nearest_points(end, prev)[1].coords[0]
            path = np.round(coords, 2)
            road = sh.LineString(path)
            if road.length < 2 or not road.is_simple:
                continue
            # Leave at least a narrow shoulder even on the oldest blocks.
            gap = road.distance(walls[buildings.nearest(road)])
            width = min(
                max(3.6, lanes * 3.2 + (2 if kind == "residential" else 1)),
                gap * 2 - 0.8,
            )
            if width >= 3:
                yield [
                    name,
                    round(width, 1),
                    path.tolist(),
                    min(lanes, max(1, int(width / 2.65))),
                ]
