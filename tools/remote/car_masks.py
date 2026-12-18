"""Generate small normalized occlusion polygons, never rewrite a source texture."""

import json
from pathlib import Path

import cv2 as cv
import numpy as np


def vehicle_mask(maps, alpha):
    # Combine cars, people, buses, trucks, vans and bikes. Lower-confidence
    # pixels are kept only when connected to a confident component.
    probabilities = maps[:, :, 3]
    h, w = probabilities.shape
    visible = cv.resize(alpha, (w, h), interpolation=cv.INTER_AREA) > 64
    n, labels, stats, _ = cv.connectedComponentsWithStats(
        ((probabilities > 0.09) & visible).astype("uint8")
    )
    mask = np.zeros((h, w), "uint8")
    for i in range(1, n):
        if stats[i, cv.CC_STAT_AREA] < 3:
            continue
        region = labels == i
        if probabilities[region].max() >= 0.36:
            mask[region] = 1
    if not mask.any():
        return []
    # Include tyres, roof highlights and the one-pixel fringe from resampling.
    mask = cv.dilate(mask, cv.getStructuringElement(cv.MORPH_ELLIPSE, (5, 5)))
    contours, _ = cv.findContours(mask, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE)
    return [
        [
            round(v * 1000 / (w - 1 if j % 2 == 0 else h - 1))
            for j, v in enumerate(cv.approxPolyDP(c, 0.65, True).flatten().tolist())
        ]
        for c in contours
        if cv.contourArea(c) >= 3
    ]


def existing():
    import gzip
    import hashlib

    from inspect_walls import BATCH, Segmenter, segment

    model = Segmenter()
    model.model.to(memory_format=model.torch.channels_last)
    root = Path("/district")
    manifest = json.loads((root / "manifest.json").read_bytes())
    out = Path("/output")
    frames = []
    results = {}

    def flush():
        if not frames:
            return
        predictions = segment(model, [f[1] for f in frames])
        for (key, _, alpha, ident), maps in zip(frames, predictions, strict=True):
            mask = vehicle_mask(maps, alpha)
            results[key] = [ident, mask]
        frames.clear()

    def add(key, im, ident):
        alpha = im[:, :, 3] if im.shape[2] == 4 else np.full(im.shape[:2], 255, "uint8")
        rgb = cv.cvtColor(cv.resize(im, (320, 320)), cv.COLOR_BGR2RGB)
        frames.append((key, rgb, alpha, ident))
        if len(frames) == BATCH:
            flush()

    for page in range(manifest["pages"]):
        im = cv.imread(str(root / f"walls-{page}.jpg"))
        h, w = im.shape[:2]
        for key, f in manifest["walls"].items():
            if f["page"] != page:
                continue
            l, b, r, t = f["uv"]
            panel = im[
                round((1 - t) * h) : round((1 - b) * h), round(l * w) : round(r * w)
            ]
            add(key, panel, [f["photo"], page, f["uv"]])
    for path in sorted((root / "reviewed").glob("*.webp")):
        add(
            path.stem,
            cv.imread(str(path), cv.IMREAD_UNCHANGED),
            hashlib.sha256(path.read_bytes()).hexdigest(),
        )
    flush()
    (out / "district.json").write_text(json.dumps(results, separators=(",", ":")))
    print(
        "District", len(results), sum(bool(m) for _, m in results.values()), flush=True
    )
    results.clear()
    for key, sha in json.loads((root / "first.json").read_bytes()).items():
        path = Path("/source") / (key + ".webp")
        if not path.is_file():
            path = Path("/legacy") / path.name
        raw = path.read_bytes()
        if hashlib.sha256(raw).hexdigest() != sha:
            raise ValueError(key)
        add(key, cv.imdecode(np.frombuffer(raw, "uint8"), cv.IMREAD_UNCHANGED), sha)
    flush()
    path = out / "first-masks.tmp"
    path.write_bytes(gzip.compress(json.dumps(results, separators=(",", ":")).encode()))
    path.replace(out / "first-masks.json.gz")
    print("Sealed", len(results), sum(bool(m) for _, m in results.values()), flush=True)


if __name__ == "__main__":
    cv.setNumThreads(1)
    existing()
