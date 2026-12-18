"""Watch the three sealed deliveries, keeping review isolated from survey writers."""

import os
import subprocess
import time
from pathlib import Path

from recovery_service import IMAGE, ROOT

AUDIT = ROOT / "audit"
STAGES = (
    ("first", ROOT / "first-pass", ROOT / "first-pass"),
    ("survey", ROOT, Path("public/world")),
    ("recovery", ROOT / "recovered", ROOT / "recovered"),
)


def launch(stage, path, assets):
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
        "--memory=10g",
        "--cpus=3",
    ]
    for env in (
        "USER=survey",
        "HOME=/tmp",
        "PYTHONPATH=/deps",
        "HF_HUB_OFFLINE=1",
        "HF_HUB_DISABLE_TELEMETRY=1",
        "OPENBLAS_NUM_THREADS=1",
        "OMP_NUM_THREADS=1",
        "STAGE=" + stage,
    ):
        args.extend(["-e", env])
    sources = {
        "/ticket.json": path / "delivery.json",
        "/catalog.json": assets / "photos.json",
        "/source": assets / "photos",
        "/legacy": AUDIT / "legacy",
        "/output": AUDIT / "results",
        "/tools": Path("tools/remote"),
        "/model": Path("../recovery/model"),
        "/deps": Path("../recovery/python"),
    }
    if stage == "masks":
        sources["/district"] = AUDIT / "district"
    for dest, src in sources.items():
        mode = "" if dest == "/output" else ",readonly"
        args.extend(
            ["--mount", f"type=bind,src={src.resolve(strict=True)},dst={dest}{mode}"]
        )
    script = "car_masks" if stage == "masks" else "inspect_walls"
    subprocess.run(
        [*args, "--entrypoint", "python", IMAGE, "-u", "/tools/" + script + ".py"],
        check=True,
    )


if __name__ == "__main__":
    (AUDIT / "results").mkdir(exist_ok=True, parents=True)
    for stage, path, assets in STAGES:
        while not (path / "delivery.json").is_file():
            time.sleep(45)
        launch(stage, path, assets)
