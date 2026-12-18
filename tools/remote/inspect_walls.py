"""Compute independent visual evidence for immutable delivered textures on Sparky."""

import fcntl
import gzip
import hashlib
import json
import os
import re
import sqlite3
import time
from pathlib import Path

import cv2 as cv
import numpy as np
from car_masks import vehicle_mask
from reconstruct import OCCLUDERS, STRUCTURE, Segmenter, slopes

OUT = Path("/output")
VERSION = 1
BATCH = 12


def segment(net, images):
    """Class probabilities at the decoder resolution, before any mask threshold."""
    torch = net.torch
    with torch.inference_mode(), torch.autocast("cuda", dtype=torch.bfloat16):
        rgb = torch.from_numpy(np.stack(images)).to("cuda").permute(0, 3, 1, 2) / 255.0
        p = net.model((rgb - net.mean) / net.std).logits.float().softmax(dim=1)
        return (
            torch.stack(
                [
                    p[:, STRUCTURE].sum(dim=1),
                    p[:, OCCLUDERS].sum(dim=1),
                    p[:, 2],
                    p[:, [12, 20, 80, 83, 102, 116, 127]].sum(dim=1),
                    p[:, [4, 9, 17, 72]].sum(dim=1),
                    p[:, [6, 11, 52]].sum(dim=1),
                ],
                dim=3,
            )
            .cpu()
            .numpy()
        )


def measure(im, alpha, maps, aspect):
    wall, obstruction, sky, vehicles, trees, ground = cv.split(maps)
    h, w = wall.shape
    valid = cv.resize(alpha, (w, h), interpolation=cv.INTER_AREA) > 127
    usable = valid & (wall > 0.45) & (obstruction < 0.35)
    center = np.s_[h // 6 : 4 * h // 5, w // 5 : 4 * w // 5]
    sides = [usable[:, : w // 5], usable[:, -w // 5 :]]
    roof = [
        sky[: h // 5, : w // 3],
        sky[: h // 5, w // 3 : 2 * w // 3],
        sky[: h // 5, 2 * w // 3 :],
    ]
    mask = cv.resize(
        usable.astype("uint8"), im.shape[:2][::-1], interpolation=cv.INTER_NEAREST
    )
    # Estimate line slopes in original wall proportions, not the square model input.
    scale = 336 / max(1, aspect)
    dim = (max(32, round(scale * aspect)), max(32, round(scale)))
    v, u = slopes(
        cv.resize(im, dim), cv.resize(mask, dim, interpolation=cv.INTER_NEAREST)
    )

    def share(p, cut=0.40):
        return ((p > cut) & valid).mean()

    return {
        k: round(float(val), 4)
        for k, val in {
            "structure": usable.mean(),
            "center": usable[center].mean(),
            "side": min(a.mean() for a in sides),
            "confidence": wall[valid].mean() if valid.any() else 0,
            "blocked": share(obstruction),
            "sky": share(sky),
            "roofSky": max(a.mean() for a in roof),
            "traffic": share(vehicles, 0.32),
            "trees": share(trees),
            "road": share(ground),
            "lean": abs(v or 0),
            "slope": abs(u or 0),
            "visible": valid.mean(),
        }.items()
    }


def read(path):
    return json.loads(path.read_bytes())


def write(path, data):
    tmp = path.with_suffix(".tmp")
    raw = json.dumps(data, separators=(",", ":"), allow_nan=False).encode()
    tmp.write_bytes(gzip.compress(raw, 2) if path.suffix == ".gz" else raw)
    tmp.replace(path)


def run():
    phase = os.environ["STAGE"]
    ticket = read(Path("/ticket.json"))
    raw = Path("/catalog.json").read_bytes()
    digest = hashlib.sha256(raw).hexdigest()
    if digest != ticket["manifest"]:
        raise ValueError("Catalog mismatch")
    catalog = json.loads(raw)
    faces = {k: f for tile in catalog["catalog"].values() for k, f in tile.items()}
    keys = list(faces) if phase == "first" else list(ticket["files"])
    keys.sort(key=lambda k: (k != "0002842-4", float(faces[k]["w"]) / faces[k]["h"], k))
    db = sqlite3.connect(OUT / "audit.sqlite3")
    db.execute(
        "CREATE TABLE IF NOT EXISTS results (snapshot TEXT, wall TEXT, version INTEGER, payload TEXT, PRIMARY KEY(snapshot,wall,version))"
    )
    results = {
        k: json.loads(v)
        for k, v in db.execute(
            "SELECT wall,payload FROM results WHERE snapshot=? AND version=?",
            (digest, VERSION),
        )
    }
    todo = [k for k in keys if k not in results]

    def publish():
        state = {
            "stage": phase,
            "version": VERSION,
            "manifest": digest,
            "revision": catalog["revision"],
            "total": len(keys),
            "checked": len(results),
            "updated": int(time.time()),
        }
        write(OUT / (phase + ".json.gz"), {**state, "results": results})
        write(OUT / (phase + ".json"), state)
        print(state, flush=True)

    publish()
    if not todo:
        return
    model = Segmenter()
    model.model.to(memory_format=model.torch.channels_last)
    stamp = time.monotonic()
    for offset in range(0, len(todo), BATCH):
        batch = todo[offset : offset + BATCH]
        frames = []
        for key in batch:
            if not re.fullmatch(r"\d{7}-\d+", key):
                raise ValueError("Bad wall key")
            folder = "/source" if key in ticket["files"] else "/legacy"
            raw = (Path(folder) / (key + ".webp")).read_bytes()
            sha = hashlib.sha256(raw).hexdigest()
            if sha != ticket["files"].get(key, sha):
                raise ValueError("Texture digest mismatch: " + key)
            rgba = cv.imdecode(np.frombuffer(raw, np.uint8), cv.IMREAD_UNCHANGED)
            h, w = rgba.shape[:2]
            if (w, h) != (faces[key]["w"], faces[key]["h"]):
                raise ValueError("Texture size mismatch: " + key)
            alpha = (
                rgba[:, :, 3] if rgba.shape[2] == 4 else np.full((h, w), 255, "uint8")
            )
            rgb = cv.cvtColor(cv.resize(rgba, (320, 320)), cv.COLOR_BGR2RGB)
            frames.append((rgb, alpha, w / h, sha))
        predictions = segment(model, [f[0] for f in frames])
        with db:
            for key, (rgb, alpha, aspect, sha), maps in zip(
                batch, frames, predictions, strict=True
            ):
                stats = measure(rgb, alpha, maps, aspect)
                row = [faces[key]["photo"], sha, stats, vehicle_mask(maps, alpha)]
                db.execute(
                    "INSERT OR REPLACE INTO results VALUES(?,?,?,?)",
                    (digest, key, VERSION, json.dumps(row)),
                )
                results[key] = row
        if offset == 0 or time.monotonic() - stamp > 25:
            publish()
            stamp = time.monotonic()
    publish()
    db.close()


if __name__ == "__main__":
    cv.setNumThreads(1)
    with (OUT / "lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        run()
