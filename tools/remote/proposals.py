"""Predict glazing or foreground objects for subsequent geometric and visibility checks."""

import argparse
import hashlib
import json
import sqlite3
import time

import cv2 as cv
import numpy as np
import torch
from paint_masks import frame, manifest
from transformers import BertTokenizerFast, GroundingDinoForObjectDetection

BATCH = 16
VERSION = 1
OPENINGS = "window . door . garage door . balcony ."
FOREGROUND = (
    "stop sign . speed limit sign . parking sign . traffic light . vehicle . person ."
)
SIZE = 448


def run():
    parser = argparse.ArgumentParser()
    parser.add_argument("--foreground", action="store_true")
    signals = parser.parse_args().foreground
    if signals:
        prompt, pool_name, database = FOREGROUND, "signs", "signs"
        indices = [1, 2, 4, 5, 6, 8, 9, 11, 12, 14, 16]
    else:
        prompt, pool_name, database = OPENINGS, "pool", "candidates"
        indices = [1, 3, 5, 8]
    revision, faces, files = manifest()
    db = sqlite3.connect(f"/output/{database}.sqlite3")
    db.execute(
        "CREATE TABLE IF NOT EXISTS candidates(snapshot TEXT,version INTEGER,wall TEXT,digest TEXT,boxes TEXT,PRIMARY KEY(snapshot,version,wall))"
    )
    done = {
        k
        for (k,) in db.execute(
            "select wall from candidates where snapshot=? and version=?",
            (revision, VERSION),
        )
    }
    with open(f"/output/{pool_name}.json") as f:
        pool = json.load(f)
    if pool["manifest"] != revision or not set(pool["keys"]) <= faces.keys():
        raise ValueError("Unexpected delivery")
    todo = sorted(
        set(pool["keys"]) - done, key=lambda k: hashlib.sha256(k.encode()).digest()
    )
    print(revision, len(todo), len(done), flush=True)
    if not todo:
        return
    tokenizer = BertTokenizerFast.from_pretrained("/model", local_files_only=True)
    print(tokenizer.tokenize(prompt), flush=True)
    if tokenizer.tokenize(prompt) != prompt.split():
        raise ValueError("Unexpected tokenization")
    net = (
        GroundingDinoForObjectDetection.from_pretrained(
            "/model", local_files_only=True, use_safetensors=True
        )
        .eval()
        .to("cuda")
    )
    mean = torch.tensor([0.485, 0.456, 0.406], device="cuda")[None, :, None, None]
    std = torch.tensor([0.229, 0.224, 0.225], device="cuda")[None, :, None, None]
    cv.setNumThreads(1)
    start = time.monotonic()
    with torch.inference_mode(), torch.autocast("cuda", dtype=torch.bfloat16):
        for n in range(0, len(todo), BATCH):
            keys = todo[n : n + BATCH]
            frames = [frame(k, faces[k], files.get(k, ("legacy", None))) for k in keys]
            rgb = (
                torch.from_numpy(np.stack([x for x, d in frames]))
                .to("cuda")
                .permute(0, 3, 1, 2)
                / 255
            )
            x = torch.nn.functional.interpolate(
                rgb, size=(SIZE, SIZE), mode="bilinear", align_corners=False
            )
            tokens = tokenizer([prompt] * len(keys), return_tensors="pt").to("cuda")
            out = net(pixel_values=(x - mean) / std, **tokens)
            scores = out.logits[:, :, indices].float().sigmoid()
            results = torch.cat((out.pred_boxes.float(), scores), dim=2).cpu().numpy()
            if not np.isfinite(results).all():
                raise ValueError("Bad result")
            with db:
                for k, (_, sha), r in zip(keys, frames, results, strict=True):
                    boxes = (
                        np.rint(10000 * r[r[:, 4:].max(axis=-1) > 0.16])
                        .astype(int)
                        .tolist()
                    )
                    db.execute(
                        "insert into candidates values(?,?,?,?,?)",
                        (
                            revision,
                            VERSION,
                            k,
                            sha,
                            json.dumps(boxes, separators=(",", ":")),
                        ),
                    )
            if n % 320 == 0 or n + len(keys) >= len(todo):
                print(
                    n + len(keys),
                    len(todo),
                    round(time.monotonic() - start, 1),
                    flush=True,
                )
    db.close()


if __name__ == "__main__":
    run()
