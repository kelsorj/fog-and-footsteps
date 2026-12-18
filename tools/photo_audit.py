"""Apply the DGX visual inspection and a whole-frontage check to a sealed photo delivery."""

import gzip
import hashlib
import json
import math
import re
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WORLD = ROOT / "public/world"
PIPE = ROOT / ".cache/facades/pipeline"
AUDIT = PIPE / "audit"
REPORTS = ROOT / "public/facades/audit"
STAGES = ("first", "survey", "recovery")
VERSION = 1


def visual_reasons(m, recovered=False):
    """Keep a photographic wall only when both its center and outer edges are usable."""
    if not all(math.isfinite(n) and 0 <= n <= 1 for n in m.values()):
        raise ValueError("Invalid inspection measurements")
    reasons = []
    if m["traffic"] > 0.045:
        reasons.append("traffic")
    if m["sky"] > 0.04 or m["roofSky"] > 0.35:
        reasons.append("sky")
    if m["trees"] > 0.09 or m["blocked"] > 0.20:
        reasons.append("obstruction")
    if m["road"] > 0.095:
        reasons.append("street")
    if m["lean"] > 0.045 or m["slope"] > 0.068:
        reasons.append("tilt")
    # Recovery textures may legitimately be transparent, but the remaining
    # pixels must still be structural. Never let a thin central strip through.
    visible = max(0.68, m["visible"]) if recovered else 1
    if (
        m["structure"] < 0.72 * visible
        or m["center"] < 0.81 * visible
        or m["side"] < 0.48 * visible
        or m["confidence"] < 0.68
    ):
        reasons.append("structure")
    return reasons


def frontage(p, index, eligible):
    """Compare the projected widths of parallel panels along one side of a building.

    Count nearby recessed bays and returns on the same frontage, not the side
    walls of the building, opposite elevation, or blank space between wings.
    """
    x, z = p[index]
    dx, dz = p[(index + 1) % len(p)][0] - x, p[(index + 1) % len(p)][1] - z
    length = math.hypot(dx, dz)
    if length < 0.1:
        return 0
    u, v = dx / length, dz / length

    def distance(a):
        return (a[0] - x) * u + (a[1] - z) * v

    def offset(a):
        return abs((a[0] - x) * v - (a[1] - z) * u)

    segments = []
    for i, a in enumerate(p):
        b = p[(i + 1) % len(p)]
        lo, hi = distance(a), distance(b)
        if (
            hi - lo < max(0.25, 0.92 * math.dist(a, b))
            or max(offset(a), offset(b)) > 3.6
        ):
            continue
        segments.append((lo, hi, i))
    # A break wider than a bay splits two wings into independent fronts.
    runs = []
    right = -math.inf
    for lo, hi, i in sorted(segments):
        if lo - right > 3.5:
            runs.append([])
        runs[-1].append((lo, hi, i))
        right = max(right, hi)

    def span(parts):
        width = 0
        end = -math.inf
        for a, b in parts:
            width += max(0, b - max(a, end))
            end = max(end, b)
        return width

    for run in runs:
        if any(i == index for _, _, i in run):
            return span((a, b) for a, b, i in run if i in eligible) / span(
                (a, b) for a, b, i in run
            )
    return 0


def low_obstruction(face, metrics, polygons):
    """Certify a straight trim only when the whole mask is below the usable facade."""
    if (
        not polygons
        or "recovery" in face
        or metrics["traffic"] > 0.10
        or metrics["structure"] < 0.76
        or metrics["center"] < 0.88
        or metrics["confidence"] < 0.72
    ):
        return 0
    ys = [v for polygon in polygons for v in polygon[1::2]]
    # Normalized image Y grows downwards. Trim a small fringe above the mask
    # to prevent leakage from mipmaps. Do not stretch the remaining photograph.
    trim = round((1000 - min(ys)) / 1000 + 0.012, 4)
    if max(ys) < 900 or trim > 0.2 or (face["roof"] - face["bottom"]) * trim > 2.7:
        return 0
    return trim


def decide(ring, panels, trims=None):
    """Use only independently accepted neighbors to certify a whole frontage."""
    decisions = {}
    for i, (face, metrics) in panels.items():
        if (
            not 0 <= i < len(ring)
            or ring[i] != face["a"]
            or ring[(i + 1) % len(ring)] != face["b"]
        ):
            decisions[i] = ["geometry"]
            continue
        a, b = face["a"], face["b"]
        width = math.dist(a, b)
        height = face["roof"] - face["bottom"]
        if (
            min(width, height) < 0.5
            or abs(width / height * face["h"] / face["w"] - 1) > 0.10
        ):
            decisions[i] = ["geometry"]
            continue
        reasons = visual_reasons(metrics, "recovery" in face)
        if reasons == ["traffic"] and trims and trims.get(i):
            reasons = []
        if (
            min(face["w"] / width, face["h"] / height) < 10
            or min(face["w"], face["h"]) < 80
        ):
            reasons.append("resolution")
        decisions[i] = reasons
    eligible = {i for i, r in decisions.items() if not r}
    # Removing one patch can make a formerly complete adjacent group fail.
    while True:
        rejected = {i for i in eligible if frontage(ring, i, eligible) < 0.65}
        if not rejected:
            break
        eligible -= rejected
    for i in panels:
        if i < len(ring) and i >= 0 and frontage(ring, i, eligible | {i}) < 0.65:
            decisions[i].insert(0, "fragment")
    return decisions


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def review(
    catalog, results, original=WORLD, staged=None, changed=None, verify=True, masks=None
):
    cuts = {}
    hidden = {}
    counts = Counter()
    photos = set()
    n = 0
    for tile, faces in catalog.items():
        if not re.fullmatch(r"-?\d+_-?\d+", tile):
            raise ValueError("Unexpected tile")
        groups = defaultdict(dict)
        for key, face in faces.items():
            if not re.fullmatch(r"\d{7}-\d+", key):
                raise ValueError("Unexpected wall")
            if key not in results:
                raise ValueError("Missing visual inspection for " + key)
            photo, sha, metrics = results[key][:3]
            source = staged if changed and key in changed else original
            if photo != face["photo"] or (
                verify and sha != digest(source / "photos" / (key + ".webp"))
            ):
                raise ValueError("Stale visual inspection for " + key)
            building, edge = key.split("-")
            groups[building][int(edge)] = (face, metrics)
        if not groups:
            continue
        rings = {
            b["id"]: b["p"]
            for b in json.loads((original / (tile + ".json")).read_bytes())["b"]
        }
        for building, panels in groups.items():
            trims = {}
            for i, (face, metrics) in panels.items():
                key = building + "-" + str(i)
                if masks and key in masks and metrics["traffic"] > 0.045:
                    trims[i] = low_obstruction(face, metrics, masks[key][1])
            decisions = decide(rings[building], panels, trims)
            for i, reasons in decisions.items():
                key = building + "-" + str(i)
                n += 1
                if reasons:
                    counts.update(reasons)
                    hidden[key] = [panels[i][0]["photo"], *reasons]
                else:
                    photos.add(building)
                    if trims.get(i):
                        cuts[key] = trims[i]
    return {
        "checked": n,
        "hidden": hidden,
        "cuts": cuts,
        "kept": n - len(hidden),
        "buildings": len(photos),
        "reasons": dict(counts),
    }


def evidence(stage, receipt, transfer, base=PIPE):
    """Download each sealed set of measurements once, never the input images."""
    folder = base / "audit"
    folder.mkdir(parents=True, exist_ok=True)
    cached = folder / (stage + ".json.gz")
    if not cached.exists():
        remote = ".cache/facades/pipeline/audit/results/" + stage + ".json"
        transfer(remote, folder)
        info = json.loads((folder / (stage + ".json")).read_bytes())
        if info["checked"] != info["total"] or info["manifest"] != receipt:
            raise ValueError("Waiting for completed visual checks")
        incoming = folder / (stage + ".part")
        transfer(remote + ".gz", incoming)
    else:
        incoming = cached
    report = json.loads(gzip.decompress(incoming.read_bytes()))
    if (
        report["manifest"] != receipt
        or report["version"] != VERSION
        or report["stage"] != stage
        or report["checked"] != report["total"]
        or len(report["results"]) != report["total"]
    ):
        raise ValueError("Incomplete or unrelated visual checks")
    incoming.replace(cached)
    return report["results"]


def prepare(stage, manifest, ticket, incoming, transfer):
    """Re-evaluate neighboring panels even when only one of their photos changed."""
    if stage not in STAGES or not re.fullmatch(r"\d+", manifest["revision"]):
        raise ValueError("Bad audit stage")
    if digest(incoming / "photos.json") != ticket["manifest"]:
        raise ValueError("Catalog mismatch")
    results = {}
    for source in STAGES:
        if source == stage:
            rows = evidence(source, ticket["manifest"], transfer)
            if stage != "first" and rows.keys() != ticket["files"].keys():
                raise ValueError("Inspection delta differs from delivery")
            results.update(rows)
            break
        name = "first-delivered.json" if source == "first" else "survey-delivered.json"
        previous = json.loads((PIPE / name).read_bytes())
        results.update(evidence(source, previous["manifest"], transfer))
    # Initial audit predates the per-pixel masks. Bind its supplemental
    # GPU results to the exact same image bytes as the original measurements.
    supplemental = AUDIT / "first-masks.json.gz"
    extra = (
        json.loads(gzip.decompress(supplemental.read_bytes()))
        if supplemental.exists()
        else {}
    )
    masks = {}
    missing = set()
    for key, row in results.items():
        if len(row) == 4:
            contours = row[3]
        elif key in extra and extra[key][0] == row[1]:
            contours = extra[key][1]
        else:
            missing.add(key)
            continue
        if any(
            len(c) < 6
            or len(c) % 2
            or any(type(v) is not int or not 0 <= v <= 1000 for v in c)
            for c in contours
        ):
            raise ValueError("Bad vehicle mask")
        if contours:
            masks[key] = [row[0], contours]
    report = review(
        manifest["catalog"],
        results,
        staged=incoming,
        changed=ticket.get("files"),
        masks=masks,
    )
    if missing - report["hidden"].keys():
        raise ValueError("Missing vehicle inspection")
    report["masks"] = {k: v for k, v in masks.items() if k not in report["hidden"]}
    report.update(
        revision=manifest["revision"], manifest=ticket["manifest"], version=VERSION
    )
    REPORTS.mkdir(exist_ok=True, parents=True)
    raw = json.dumps(report, separators=(",", ":"), allow_nan=False).encode()
    sha = hashlib.sha256(raw).hexdigest()
    path = REPORTS / (sha + ".json")
    tmp = path.with_suffix(".tmp")
    tmp.write_bytes(raw)
    tmp.replace(path)
    return sha


def activate_first():
    """Opt this Mac's receiver in after inspecting its already installed first pass."""
    import remote_delivery as delivery

    receipt = json.loads(delivery.FIRST.read_bytes())
    live = json.loads((WORLD / "photos.json").read_bytes())
    marker = json.loads((WORLD / "revision.json").read_bytes())
    if (
        live["revision"] != marker["revision"]
        or marker["revision"] != receipt["revision"]
    ):
        raise ValueError("Different installed catalog")
    marker["audit"] = prepare("first", live, receipt, WORLD, delivery.copy)
    delivery.write(AUDIT / "enabled.json", {"stage": "first", "version": VERSION})
    delivery.write(WORLD / "revision.json", marker)
    details = json.loads((REPORTS / (marker["audit"] + ".json")).read_bytes())
    del details["hidden"]
    details["masked"] = len(details.pop("masks"))
    details["trimmed"] = len(details.pop("cuts"))
    print(details)


if __name__ == "__main__":
    activate_first()
