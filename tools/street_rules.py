"""Which original lines are replaced by the detailed street layer. See streetDetail.ts."""

import numpy as np
import shapely as sh
from street_revisions import RETIRED, endpoints


def parkway(name, path):
    return name.startswith("Hwy 101 ") and any(
        -4670 < x < -3720 and -1900 < z < -1720 for x, z in path
    )


def parkway_surface(name, width, path):
    """Cut the Battery and Main Post tunnels out of the survey surface lines."""
    # Both carriageways are monotone in local x. Portal stations come from
    # OSM 167952618, 167952611 (north), 251506305, 167952609/621/616 (south).
    north = name == "Hwy 101 Northbound"
    ramp = not north and -3600 < path[-1][0] < -3500
    tunnels = (
        [(-4605, -4385), (-3997, -3718)]
        if north
        else [(-4658, -4386), (-4033, -3729 if ramp else -3727)]
    )
    line = sh.LineString(path)
    for west, east in tunnels:
        line = line.difference(sh.box(west, -2100, east, -1500))
    for p in sh.get_parts(line):
        # East of Main Post the Girard interchange has its own surveyed decks.
        if p.length > 1 and p.bounds[0] < -3730:
            yield [
                name + (" Ramp" if ramp else ""),
                9 if ramp else width,
                np.round(p.coords, 2).tolist(),
                2 if ramp else 3 if north else 4,
            ]


def retired_segments(detail):
    return {tuple(code) for code in detail["retired"]}


def replaced(name, path, retired=RETIRED):
    if endpoints(path) in retired:
        return True
    # The survey includes the buried Broadway tunnel on both carriageways.
    # Narrow mapped alleys have their own centerlines. Lick Place now runs
    # into the Crocker Galleria block. See street_detail.py.
    if name == "Broadway" and all(-890 < x < 0 for x, z in path):
        return True
    if name == "Robert C Levy":
        return True
    if name in (
        "Old Chinatown",
        "Ross",
        "Mark",
        "Harlan",
        "Robert Kirk",
        "Emma",
        "Keyes",
        "Winter",
        "August",
        "Turk Murphy",
        "Lick",
    ) and all(-165 < x < 525 and -940 < z < 430 for x, z in path):
        return True
    if name == "Minna" and all(30 < x < 115 for x, z in path):
        return True
    if parkway(name, path):
        return True
    if name in ("French", "Graham", "Halleck") and all(
        -3930 < x < -3700 and -1960 < z < -1690 for x, z in path
    ):
        return True
    if any(3100 < x < 5000 and -4200 < z < -900 for x, z in path):
        return True
    if name == "Mission Creek":  # Survey line follows the channel, not a road.
        return True
    # Abandoned alignments under Chase Center and Bayfront Park.
    if name in ("Bridgeview", "Unnamed 191") and all(
        1325 < x < 1575 and 2825 < z < 3035 for x, z in path
    ):
        return True
    if name == "Terry A Francois" and any(
        x > 1620 and 2900 < z < 3010 for x, z in path
    ):
        return True
    # Preserve the US 101 approach to the Golden Gate in the north.
    if name.startswith(("I-80 ", "I-280 ")) or name in (
        "Alemany Blvd Off",
        "Bay Shore Blvd On",
        "Bay Shore Blvd Off",
    ):
        return True
    if name.startswith("Hwy 101 ") and min(z for x, z in path) > 1500:
        return True
    if name == "Perry" and min(x for x, z in path) < 500:
        return True
    if name == "Rincon" and min(x for x, z in path) < 1320:
        return True
    if name == "Sterling":
        return True
    if name in ("The Embarcadero", "Christmas Tree Point"):
        return True
    if name == "Twin Peaks":
        return any(abs(x + 3770) < 4 and abs(z - 3458) < 5 for x, z in path)
    return name in ("Sansome", "Chestnut", "Lombard") and any(
        x > 725 and z < -1200 for x, z in path
    )
