"""Recheck the exact sites compared in docs/city-survey.md with USGS 2023.

Changing this list also requires refreshing the source footprint and aerial
comparisons. A low first return on a new lot alone never removes a building.
"""

import json
from pathlib import Path

import shapely as sh
from island_ground import fingerprint, measure

REPORT = Path("docs/surface-survey.json")
# OSM areas associated with each old survey ID. Historic buildings that
# touch newer construction are kept out of the demolition set.
AREAS = {
    "r14391220": [
        "0006743",
        "0033195",
        "0106896",
        "0142984",
        "0146439",
        "0158349",
        "0158640",
        "0161714",
        "0163690",
        "0164343",
        "0166813",
        "0167894",
        "0168608",
        "0171677",
        "0172437",
        "0172453",
    ],
    "w1020203856": ["0141634", "0160496"],
    "w1059208181": ["0004548"],
    "w1093186102": ["0007989"],
    "w1093186106": ["0011980"],
    "w1169522819": ["0154764"],
    "w1195049111": [
        "0097037",
        "0097404",
        "0104671",
        "0108045",
        "0108695",
        "0109642",
        "0111950",
        "0116164",
    ],
    "w1210903385": ["0159211"],
    "w1223263918": ["0007971", "0166780", "0167024", "0168890"],
    "w1271202897": ["0129705", "0162851"],
    "w1292631339": ["0018690", "0020301"],
    "w1386417398": ["0174576"],
    "w1386883405": ["0163925", "0171095"],
    "w1540908094": ["0170314"],
    "w162470882": ["0007554", "0163379"],
    "w162470884": ["0006099", "0171146"],
    "w162591430": ["0119568"],
    "w162651466": ["0155859", "0165120"],
    "w226324839": [
        "0062182",
        "0062184",
        "0062185",
        "0062187",
        "0062204",
        "0062213",
        "0062214",
        "0062218",
        "0062220",
        "0062221",
        "0120585",
        "0160185",
    ],
    "w243464482": ["0000688", "0049696"],
    "w24460896": ["0001313", "0001382", "0002299", "0004564"],
    "w27369592": ["0165896"],
    "w28689314": ["0140342", "0158613", "0167075", "0168336"],
    "w28965902": ["0003668", "0168702"],
    "w402064640": ["0167399"],
    "w573287803": ["0007872"],
    "w602681551": ["0118262"],
    "w653629260": ["0004483"],
    "w661877857": ["0151710", "0167168"],
    "w681436080": ["0068945", "0164745", "0168998"],
    "w683240941": ["0157822"],
    "w690982861": ["0121359"],
    "w69707492": ["0119183", "0120356", "0120881", "0120913"],
    "w807874996": ["0000988"],
    "w807875002": ["0170742", "0171381"],
    "w82480067": ["0168340"],
    "w918129792": ["0016406", "0157770", "0168435", "0168603", "0168663"],
}
COURT_SITES = [
    "0001313",
    "0001382",
    "0002299",
    "0004564",
    "0011980",
    "0068945",
    "0108045",
    "0108695",
    "0119183",
    "0119568",
    "0120356",
    "0120881",
    "0120913",
    "0121359",
    "0151710",
    "0170314",
]
SITES = {k: ref for ref, keys in AREAS.items() for k in keys}


def verify(lots, areas):
    records = json.loads(REPORT.read_bytes())["candidates"]
    if records.keys() != SITES.keys() or lots.keys() != SITES.keys():
        raise ValueError("Changed outdoor site list. Repeat surface_survey.py")
    for key, ref in SITES.items():
        lot = lots[key]
        footprint = sh.Polygon(lot["p"]).buffer(0)
        if (
            fingerprint(lot) != records[key]["source"]
            or ref not in areas
            or areas[ref].intersection(footprint).area < footprint.area * 0.3
        ):
            raise ValueError(f"Recheck changed footprint or mapped surface at {key}")
    return sorted(lots)


if __name__ == "__main__":
    world = Path("public/world")
    lots = [
        b
        for tile in json.loads((world / "index.json").read_bytes())["tiles"]
        for b in json.loads((world / f"{tile}.json").read_bytes())["b"]
        if b["id"] in SITES
    ]
    survey = measure(lots, court_sites=COURT_SITES)
    if survey["candidates"].keys() != SITES.keys():
        raise ValueError(
            f"Repeat the ground check for {SITES.keys() - survey['candidates'].keys()}"
        )
    REPORT.write_text(json.dumps(survey, sort_keys=True, indent=2) + "\n")
