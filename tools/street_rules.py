"""Which original lines are replaced by the detailed street layer. See streetDetail.ts."""


def replaced(name, path):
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
