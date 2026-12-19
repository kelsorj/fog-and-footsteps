"""Screen every streamed tile and compare the game layers to independent map features.

These are leads for a visual review, not confirmed errors. In particular, some
fields and ponds are seasonal or supplied by a custom mesh instead of a layer.
"""

import json
from pathlib import Path

import osmium
import pier70
import shapely as sh
from geo import geometry
from road_audit import RoadAudit

world = Path("public/world")


def read(name):
    return json.loads((world / (name + ".json")).read_text())


info = read("index")
site = read("landscapes")
streets = read("street-detail")
# Survey walls plus the replacement street-level shells at Pier 70 and Fort Point.
# Elevated trusses and crane frames need separate clearance tests.
spaces = read("open-spaces")
waterfront = read("waterfront")
islands = read("islands")
audit = RoadAudit(
    [
        *spaces["omit"],
        *waterfront["omit"],
        *islands["omit"],
        *(b["id"] for b in json.loads(Path("src/skyline.json").read_text())),
        "0015294",
        "0168809",
        "0006044",
        "0156289",
        "0166526",
        "0167407",
        "0013855",
        "0014815",
        "0009087",
        "0062170",
        "0168289",
        "0174042",
        "0174050",
        "0174209",
        "0174214",
        "0024950",
        "0026189",
        "0158446",
        "0167870",
        "0167872",
    ], streets
)
for key, p in spaces["harbor"]["sheds"].items():
    audit.lots["wharf-" + key] = p
for b in spaces["griffith"]["lots"]:
    audit.lots["griffith-" + b["id"]] = b["p"]
for key, p in spaces["housing"].items():
    audit.lots["housing-" + key] = p
for key, p in spaces["sunnydale"].items():
    audit.lots["sunnydale-" + key] = p
audit.lots["fort-point"] = spaces["fort"]["walls"]
for name in pier70.SHELLS.values():
    audit.lots["yard-" + name] = spaces["yard"][name]
grid = {}
green = []
for key in info["tiles"]:
    t = read(key)
    # Screen the actual street-level wall rings, including the mall passage.
    audit.tile(t, streets["groundPlans"])
    assert all(len(p) >= 2 and width > 0 for name, width, p in t["r"]), key
    assert all(b["p"] and b["top"] >= b["base"] for b in t["b"]), key
    grid[key] = [len(t["b"]), len(t["r"]), len(t["p"]), len(t["t"])]
    green.extend(sh.Polygon(p).buffer(0) for p in t["p"] if len(p) > 2)


def polys(*keys):
    return [
        sh.Polygon(p).buffer(0)
        for key in keys
        for p in site["features"][key]
        if len(p) > 2
    ]


green.extend(polys("lawn", "forest", "headland", "garden", "course", "scrub"))
green.extend(sh.Polygon(streets["summit"][k]).buffer(0) for k in ["east", "west"])
water = [sh.Polygon(b["rings"][0], b["rings"][1:]).buffer(0) for b in site["basins"]]
field = polys("field", "diamond", "soccer", "court", "stadium")
green.extend(sh.Polygon(p).buffer(0) for p in waterfront["parks"] + waterfront["lawns"])
field.append(sh.Polygon(waterfront["field"]))
water.append(sh.Polygon(waterfront["creek"]))
island = islands["ground"]
for layer, keys in (
    (field, ["soccer", "field", "court", "baseball"]),
    (green, ["lawn", "scrub", "plaza", "sand"]),
):
    layer.extend(sh.Polygon(p).buffer(0) for k in keys for p in island[k] if len(p) > 2)
layers = {
    k: sh.STRtree(v)
    for k, v in [("Water", water), ("Green space", green), ("Playing field", field)]
}
# Keep former gaps available as comparisons. Only compare the features
# actually painted in the game and do not count a park boundary as fill.
ground = [
    sh.Polygon(p[0], p[1:]).buffer(0)
    for k in (
        "park",
        "grass",
        "wood",
        "garden",
        "scrub",
        "wetland",
        "paving",
        "beach",
        "sand",
    )
    for p in spaces[k]
]
deck = spaces["roof"]["deck"][0]
ground.append(sh.Polygon(deck[0], deck[1:]).buffer(0))
new_layers = {
    "Green space": sh.STRtree(ground),
    "Playing field": sh.STRtree(
        [sh.Polygon(f["rings"][0], f["rings"][1:]).buffer(0) for f in spaces["fields"]]
    ),
}
rechecks = []
areas = [(n, sh.Polygon(p).buffer(0)) for n, p in info["areas"]]
fac = osmium.geom.GeoJSONFactory()
leads = []
for f in (
    osmium.FileProcessor(".cache/SanFrancisco.osm.pbf").with_locations().with_areas()
):
    if not f.is_area() or not f.num_rings()[0]:
        continue
    t = f.tags
    if (
        t.get("natural") == "water"
        and t.get("water") in ("lake", "pond", "reservoir")
        and not t.get("covered")
    ):
        kind = "Water"
    elif t.get("leisure") == "park" and t.get("name"):
        kind = "Green space"
    elif (
        t.get("leisure") == "pitch"
        or (
            t.get("leisure") == "sports_centre"
            and t.get("sport") == "baseball"
            and t.get("location") == "outdoor"
        )
    ) and t.get("indoor") in (None, "no"):
        kind = "Playing field"
    else:
        continue
    p = geometry(json.loads(fac.create_multipolygon(f))).buffer(0)
    if p.area < (400 if kind == "Water" else 2000):
        continue
    middle = p.representative_point()
    name = next((n for n, g in areas if g.contains(middle)), None)
    if not name:
        continue
    layer = layers[kind]
    hits = layer.query(p, predicate="intersects")
    cover = p.intersection(sh.union_all(layer.geometries.take(hits))).area
    if cover >= p.area * 0.25:
        continue
    initial = round(100 * cover / p.area)
    if kind in new_layers:
        extra = new_layers[kind]
        more = extra.query(p, predicate="intersects")
        cover = p.intersection(
            sh.union_all([*layer.geometries.take(hits), *extra.geometries.take(more)])
        ).area
    ref = ("way/" if f.from_way() else "relation/") + str(f.orig_id())
    label = t.get("name") or t.get("sport") or t.get("water") or kind
    rows = rechecks if cover >= p.area * 0.25 else leads
    rows.append(
        {
            "id": ref.replace("/", "-"),
            "label": label.replace("_", " "),
            "name": name,
            "x": round(middle.x),
            "z": round(middle.y),
            "area": round(p.area),
            "kind": kind,
            "initial": initial,
            "coverage": round(100 * cover / p.area),
            "source": "https://www.openstreetmap.org/" + ref,
        }
    )
leads.sort(key=lambda l: -l["area"])
audit.lots["bridge-patrol"] = streets["toll"]["patrol"]
for i, ring in enumerate(streets["toll"]["booths"]):
    audit.lots[f"toll-booth-{i}"] = ring
roads = audit.report(streets["roads"] + streets["paths"], areas)
print(roads["segments"], "road overlaps at", len(roads["locations"]), "locations")
report = {
    "roads": roads,
    "tiles": grid,
    "areas": info["areas"],
    "leads": leads,
    "rechecks": sorted(rechecks, key=lambda r: -r["area"]),
    "credit": streets["source"],
}
out = Path("public/audit")
out.mkdir(exist_ok=True)
(out / "coverage.js").write_text(
    "const coverage = " + json.dumps(report, separators=(",", ":")) + "\n"
)
print(
    len(grid),
    "tiles screened,",
    len(leads),
    "below threshold,",
    len(rechecks),
    "to recheck",
)
for kind in layers:
    rows = [l for l in leads if l["kind"] == kind]
    print(kind, len(rows), [(l["label"], l["name"]) for l in rows[:6]])
