"""Join the DataSF street network to SFMTA's block-level parking inventory."""

import csv
import json
import subprocess
from collections import defaultdict
from pathlib import Path
from statistics import median

from geo import geometry, local
from sources import download

data = Path(".cache/mobility")
data.mkdir(parents=True, exist_ok=True)


def read(name, fields, dataset="3psu-pn9h"):
    path = data / (name + ".json")
    url = f"https://data.sf.gov/resource/{dataset}.json?$limit=50000&$select={fields}"
    download(path, url + ("&active=true" if dataset == "3psu-pn9h" else ""))
    return json.loads(path.read_text())


def value(row, column):
    s = row[column].replace(",", "").strip()
    return int(s) if s.isdigit() else 0


direction = {r["cnn"]: r["oneway"] for r in read("directions", "cnn,oneway")}
layers = {r["cnn"]: r["layer"] for r in read("street-layers", "cnn,streetname,layer")}
supply = {
    r["cnn"]: int(r["prkg_sply"])
    for r in read("parking", "cnn,prkg_sply", "9ivs-nf5y")
    if r.get("cnn") and r.get("prkg_sply")
}
# Each observation is one direction on one day. Pool typical weekday
# values per CNN first so a repeated survey does not dominate a corridor.
path = data / "corridors.csv"
download(path, "https://www.sfmta.com/media/40635/download?inline")
counts = defaultdict(list)
with path.open(encoding="latin-1") as stream:
    for row in csv.DictReader(stream):
        if not row["DIRECTION"] or row["DAY_OF_WEEK"].upper() in ("SATURDAY", "SUNDAY"):
            continue
        # For daily-only counts estimate a peak hour as 8.5% of weekday volume.
        estimate = round(0.085 * value(row, "VOLUME_ADT"))
        am = value(row, "VOLUME_AM_PEAK") or estimate
        pm = value(row, "VOLUME_PM_PEAK") or estimate
        if 0 < am <= 6500 and 0 < pm <= 6500:
            counts[row["CNN"]].append((am, pm, value(row, "AVERAGE_SPEED")))


def typical(samples):
    return [round(median([v for v in col if v] or [0])) for col in zip(*samples)]


roads = read("roads", "cnn,street,line,classcode")
profiles = {cnn: typical(rows) for cnn, rows in counts.items()}
corridors = defaultdict(list)
classes = defaultdict(list)
for r in roads:
    if r["cnn"] in profiles:
        profile = profiles[r["cnn"]]
        corridors[r["street"], r["classcode"]].append(profile)
        classes[r["classcode"]].append(profile)
corridors = {k: typical(v) for k, v in corridors.items()}
classes = {k: typical(v) for k, v in classes.items()}
print("Typical AM, PM and mph by street class", classes)
network = []
for r in roads:
    cnn = r["cnn"]
    layer = layers.get(cnn, "")
    if not (
        layer in ("STREETS", "STREETS_TI", "STREETS_YBI") or layer.startswith("PARKS")
    ):
        continue
    if (
        not r.get("line")
        or cnn not in direction
        or r.get("classcode") not in ("2", "3", "4", "5")
    ):
        continue
    p = r["line"]["coordinates"]
    ends = [round(float(v), 2) for xy in (p[0], p[-1]) for v in local(*xy)]
    rank = r["classcode"]
    corridor = corridors.get((r["street"], rank))
    am, pm, mph = profiles.get(cnn, corridor or classes[rank])
    source = 2 if cnn in profiles else 1 if corridor else 0
    network.append(
        [
            ends,
            int(cnn),
            int(rank),
            direction[cnn],
            supply.get(cnn, 0),
            [am, pm, mph or classes[rank][2], source],
            # Same endpoints, different CNNs. Match the actual bends as
            # simplified by world.py when the endpoint key is ambiguous.
            [[round(x, 2), round(z, 2)] for x, z in geometry(r["line"]).simplify(0.55).coords],
        ]
    )
subprocess.run(
    ["node", "--experimental-strip-types", "tools/car-roads.mjs"],
    input=json.dumps(network),
    text=True,
    check=True,
)
