"""Independent user service. Wait across restarts for the complete primary survey."""

import json
import os
import sqlite3
import time
from pathlib import Path

ROOT = Path(".cache/facades/pipeline")
OUT = ROOT / "recovered"
IMAGE = "nvcr.io/nvidia/pytorch:26.01-py3"


def ready(root):
    if not (root / "delivery.json").is_file() or not (root / "status.json").is_file():
        return False
    survey = json.loads((root / "status.json").read_bytes())
    return survey["phase"] == "complete" and survey["remaining"] == 0 and not survey.get("staged", 0)


def launch(source, world, out, ticket):
    # Never mount the run directory, service account, token, or SSH credentials.
    args = [
        "docker",
        "run",
        "--rm",
        "--pull=never",
        "--network=none",
        "--gpus=all",
        "--init",
        "--user",
        f"{os.getuid()}:{os.getgid()}",
        "--cap-drop=ALL",
        "--security-opt=no-new-privileges",
        "--read-only",
        "--tmpfs",
        "/tmp:rw,nosuid,nodev,size=1g",
        "--memory=12g",
        "--cpus=4",
    ]
    for v in (
        "USER=survey",
        "HOME=/tmp",
        "PYTHONPATH=/deps",
        "HF_HUB_OFFLINE=1",
        "HF_HUB_DISABLE_TELEMETRY=1",
        "OPENBLAS_NUM_THREADS=1",
        "OMP_NUM_THREADS=2",
    ):
        args.extend(["-e", v])
    mounts = {
        "/input": source,
        "/world": world,
        "/output": out,
        "/ticket.json": ticket,
        "/review.json": Path("public/facades/reviewed/reviewed.json"),
        "/tools": Path("tools/remote"),
        "/model": Path("../recovery/model"),
        "/deps": Path("../recovery/python"),
    }
    for dest, path in mounts.items():
        mode = "" if dest == "/output" else ",readonly"
        args.extend(["--mount", f"type=bind,src={path.resolve(strict=True)},dst={dest}{mode}"])
    args.extend(["--entrypoint", "python", IMAGE, "-u", "/tools/recover.py"])
    os.execvp("docker", args)


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True, mode=0o700)
    status = OUT / "status.json"
    if (
        (OUT / "delivery.json").exists()
        and status.exists()
        and json.loads(status.read_bytes())["phase"] == "complete"
    ):
        raise SystemExit(0)
    if not status.exists():
        status.with_suffix(".tmp").write_text('{"phase":"waiting"}')
        status.with_suffix(".tmp").replace(status)
    while not ready(ROOT):
        time.sleep(45)
    source = ROOT / "recovery"
    # The offline reader uses an immutable, read-only mount. Checkpoint all
    # WAL pages once, after the survey coordinator has stopped writing.
    con = sqlite3.connect("file:" + str(source / "views.sqlite3") + "?mode=rw", uri=True)
    if con.execute("PRAGMA wal_checkpoint(TRUNCATE)").fetchone()[0]:
        raise RuntimeError("Archive busy")
    con.close()
    launch(source, Path("public/world"), OUT, ROOT / "delivery.json")
