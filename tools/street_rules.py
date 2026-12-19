"""Which original lines are replaced by the detailed street layer. See streetDetail.ts."""

from street_revisions import RETIRED, endpoints


def parkway(name, path):
    return name.startswith("Hwy 101 ") and any(
        -4670 < x < -3720 and -1900 < z < -1720 for x, z in path
    )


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
    # The Golden Gate approaches have independent carriageways and cover.
    if name.startswith(("Hwy 1 ", "Hwy 101 To Hwy 1")) and any(
        -5700 < x < -4800 and -2410 < z < -200 for x,z in path
    ):
        return True
    if name in ("Hwy 101 Northbound", "Hwy 101 Southbound") and any(
        -5450 < x < -4700 and -2500 < z < -1750 for x,z in path
    ):
        return True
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
