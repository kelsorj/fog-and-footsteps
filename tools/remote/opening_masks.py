"""Find window, door and obstruction regions in the registered street-wall projections."""

import hashlib
import sqlite3
import time
import zlib

import cv2 as cv
import numpy as np
from paint_masks import BATCH, frame, manifest
from reconstruct import OCCLUDERS, SIGNS, Segmenter

SIZE = 160
VERSION = 1


def masks(net, images):
    torch = net.torch
    with torch.inference_mode(), torch.autocast("cuda", dtype=torch.bfloat16):
        x = torch.from_numpy(np.stack(images)).to("cuda").permute(0, 3, 1, 2) / 255.0
        p = net.model((x - net.mean) / net.std).logits.float().softmax(dim=1)
        obstruction = p[:, OCCLUDERS + SIGNS].sum(dim=1)
        structure = p[:, (0, 1, 25)].sum(dim=1)
        q = torch.stack((p[:, 8], p[:, 14], obstruction, structure), dim=1)
        q = torch.nn.functional.adaptive_avg_pool2d(q, (SIZE, SIZE))
        return (q * 15).round().clamp_(0, 15).to(torch.uint8).cpu().numpy()


def run():
    revision, faces, files = manifest()
    db = sqlite3.connect("/output/openings.sqlite3")
    db.execute(
        "CREATE TABLE IF NOT EXISTS openings (snapshot TEXT,version INTEGER,wall TEXT,digest TEXT,mask BLOB,PRIMARY KEY(snapshot,version,wall))"
    )
    done = {
        k
        for (k,) in db.execute(
            "SELECT wall FROM openings WHERE snapshot=? AND version=?",
            (revision, VERSION),
        )
    }
    todo = sorted(
        faces.keys() - done, key=lambda k: hashlib.sha256(k.encode()).digest()
    )
    print(revision, len(faces), len(todo), flush=True)
    if not todo:
        return
    net = Segmenter()
    if [net.model.config.id2label[i] for i in (8, 14)] != ["windowpane", "door"]:
        raise ValueError("Unexpected class ids")
    net.model.to(memory_format=net.torch.channels_last)
    cv.setNumThreads(1)
    start = time.monotonic()
    for n in range(0, len(todo), BATCH):
        keys = todo[n : n + BATCH]
        frames = [frame(k, faces[k], files.get(k, ("legacy", None))) for k in keys]
        layers = masks(net, [rgb for rgb, sha in frames])
        with db:
            for k, (_, sha), mask in zip(keys, frames, layers, strict=True):
                payload = zlib.compress((mask[::2] * 16 + mask[1::2]).tobytes(), 2)
                db.execute(
                    "INSERT INTO openings VALUES (?,?,?,?,?)",
                    (revision, VERSION, k, sha, payload),
                )
        if n % 600 == 0 or n + len(keys) >= len(todo):
            print(
                n + len(keys), len(todo), round(time.monotonic() - start, 1), flush=True
            )
    db.close()


if __name__ == "__main__":
    run()
