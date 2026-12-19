"""Identify wall pixels independently of the whole-texture acceptance decision."""

import hashlib
import json
import re
import sqlite3
import time
import zlib
from pathlib import Path

import cv2 as cv
import numpy as np
from reconstruct import OCCLUDERS, SIGNS, Segmenter

VERSION = 1
BATCH = 12
SIZE = 320


def masks(net, images):
    torch = net.torch
    with torch.inference_mode(), torch.autocast("cuda", dtype=torch.bfloat16):
        x = torch.from_numpy(np.stack(images)).to("cuda").permute(0, 3, 1, 2) / 255.0
        p = net.model((x - net.mean) / net.std).logits.float().softmax(dim=1)
        # Only wall, building and house. Explicitly avoid doors, pillars,
        # signs, vehicles, vegetation, glass and other classes.
        wall = p[:, [0, 1, 25]].sum(dim=1)
        obstruction = p[:, OCCLUDERS + SIGNS].sum(dim=1)
        clean = (wall >= 0.86) & (obstruction < 0.04)
        return clean.cpu().numpy()


def manifest():
    raw = Path("/recovery/photos.json").read_bytes()
    current = hashlib.sha256(raw).hexdigest()
    rows = {k: v for t in json.loads(raw)["catalog"].values() for k, v in t.items()}
    previous = None
    files = {}
    for stage in ("first", "survey", "recovery"):
        ticket = json.loads(Path("/" + stage + "/delivery.json").read_bytes())
        if previous is not None and ticket["base"] != previous:
            raise ValueError("Unexpected parent " + stage)
        previous = ticket["manifest"]
        for key, digest in ticket["files"].items():
            files[key] = (stage, digest)
    if previous != current:
        raise ValueError("Unexpected recovery snapshot")
    return current, rows, files


def frame(key, face, file):
    if not re.fullmatch(r"\d{7}-\d+", key) or face["license"] != "CC-BY-SA-4.0":
        raise ValueError(key)
    stage, digest = file
    raw = Path("/" + stage + "/photos/" + key + ".webp").read_bytes()
    sha = hashlib.sha256(raw).hexdigest()
    if digest and sha != digest:
        raise ValueError("Source changed " + key)
    im = cv.imdecode(np.frombuffer(raw, np.uint8), cv.IMREAD_UNCHANGED)
    if im.shape[:2] != (face["h"], face["w"]):
        raise ValueError("Dimensions changed " + key)
    rgb = cv.cvtColor(cv.resize(im, (SIZE, SIZE)), cv.COLOR_BGR2RGB)
    return rgb, sha


def run():
    revision, faces, files = manifest()
    db = sqlite3.connect("/output/paint.sqlite3")
    db.execute(
        "CREATE TABLE IF NOT EXISTS paint (snapshot TEXT, version INTEGER, wall TEXT, "
        "digest TEXT, size INTEGER, mask BLOB, PRIMARY KEY(snapshot,version,wall))"
    )
    done = {
        k
        for (k,) in db.execute(
            "SELECT wall FROM paint WHERE snapshot=? AND version=?", (revision, VERSION)
        )
    }
    # Scatter adjacent buildings across batches for representative early checks.
    todo = sorted(
        faces.keys() - done, key=lambda k: hashlib.sha256(k.encode()).digest()
    )
    print(revision, len(faces), len(todo), flush=True)
    if not todo:
        return
    net = Segmenter()
    net.model.to(memory_format=net.torch.channels_last)
    cv.setNumThreads(1)
    stamp = time.monotonic()
    for start in range(0, len(todo), BATCH):
        keys = todo[start : start + BATCH]
        frames = [frame(k, faces[k], files.get(k, ("legacy", None))) for k in keys]
        layers = masks(net, [rgb for rgb, sha in frames])
        with db:
            for key, (_, sha), mask in zip(keys, frames, layers, strict=True):
                if mask.shape[0] != mask.shape[1] or mask.shape[0] % 8:
                    raise ValueError("Unexpected mask size")
                payload = zlib.compress(np.packbits(mask).tobytes(), 2)
                db.execute(
                    "INSERT INTO paint VALUES (?,?,?,?,?,?)",
                    (revision, VERSION, key, sha, mask.shape[0], payload),
                )
        if start == 0 or start % 600 == 0 or start + BATCH >= len(todo):
            print(
                start + len(keys),
                len(todo),
                round(time.monotonic() - stamp, 1),
                flush=True,
            )
    db.close()


if __name__ == "__main__":
    run()
