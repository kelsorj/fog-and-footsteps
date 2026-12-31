"""Rank matched street views on sparky. Scores are review hints only."""
import hashlib
import json
import subprocess
from pathlib import Path
from PIL import Image

CACHE = Path(".cache/secondTown")
REMOTE = ".local/share/sf-walk-survey/waterfront"


def frames(key, shot, phase):
    prefix = CACHE / ("pilot" + phase + key)
    meta = json.loads(prefix.with_suffix(".json").read_text())
    if meta["photo"]["id"] != shot["id"] or any(
        meta[k] != v for k, v in shot.items() if k != "id"
    ):
        raise ValueError(f"Camera or reference changed for {key}")
    raw = bytearray()
    for i, expected in enumerate(meta["hashes"]):
        path = Path(f"{prefix}{i}.png")
        if not expected or hashlib.sha256(path.read_bytes()).hexdigest() != expected:
            raise ValueError(f"Missing or changed image {path}")
        with Image.open(path) as im:
            if im.size != (640, 400):
                raise ValueError(path)
            raw.extend(im.convert("L").tobytes())
    return meta, raw


def score(line):
    a, hit_a, b, hit_b = map(int, line.split())
    if min(a, b) < 100:
        return None
    return round(1 - (hit_a / a + hit_b / b) / 2, 4)


def main():
    shots = json.loads(Path("tools/waterfront.json").read_text())
    result = []
    ssh = ["ssh", "-oBatchMode=yes", "-oStrictHostKeyChecking=yes", "sparky"]
    with subprocess.Popen(ssh + [REMOTE + "/compare"], stdin=subprocess.PIPE,
                          stdout=subprocess.PIPE) as proc:
        for key, shot in shots.items():
            row = dict(view=key, status="review")
            for phase in ("Before", "After"):
                if phase == "After" and not (CACHE / f"pilotAfter{key}.json").exists():
                    break
                meta, raw = frames(key, shot, phase)
                identity = (meta["center"], meta["hashes"][0])
                if phase == "Before":
                    baseline = identity
                    row.update(building=meta["center"], source=meta["photo"]["source"],
                               date=meta["photo"]["date"], author=meta["photo"]["by"])
                elif identity != baseline:
                    raise ValueError(f"Target or source changed for {key}")
                proc.stdin.write(raw)
                proc.stdin.flush()
                row[phase] = score(proc.stdout.readline())
            result.append(row)
        proc.stdin.close()
        if proc.wait():
            raise RuntimeError("Spark comparison failed")
    result.sort(key=lambda r: r["Before"] or 0, reverse=True)
    target = CACHE / "waterfront-review.json"
    target.write_text(json.dumps(result, indent=2))
    print(len(result), "views,", sum("After" in r for r in result), "rechecked", target)


if __name__ == "__main__":
    main()
