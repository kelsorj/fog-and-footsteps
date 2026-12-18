"""Which original lines are replaced by the detailed street layer. See streetDetail.ts."""


def replaced(name, path):
    if any(3100 < x < 5000 and -4200 < z < -900 for x, z in path):
        return True
    if name in ("The Embarcadero", "Christmas Tree Point"):
        return True
    if name == "Twin Peaks":
        return any(abs(x + 3770) < 4 and abs(z - 3458) < 5 for x, z in path)
    return name in ("Sansome", "Chestnut", "Lombard") and any(
        x > 725 and z < -1200 for x, z in path
    )
