"""Receive finished SF facade assets over SSH, without syncing source photographs."""

import hashlib
import json
import os
import re
import shlex
import shutil
import subprocess
import time
from pathlib import Path

PROJECT = Path(__file__).resolve().parents[1]
WORLD = PROJECT / "public/world"
ROOT = PROJECT / ".cache/facades/pipeline"
MARKER = ROOT / "remote.json"
STATUS = ROOT / "remote-status.json"
DONE = ROOT / "delivered.json"
FIRST = ROOT / "first-delivered.json"
SURVEY = ROOT / "survey-delivered.json"
PIPELINE = ".cache/facades/pipeline/"
INCOMING = ROOT / "delivery"
REMOTE = ".local/share/sf-walk-survey/run/"
HOST = "sparky"
SSH = [
    "/usr/bin/ssh",
    "-oBatchMode=yes",
    "-oStrictHostKeyChecking=yes",
    "-oConnectTimeout=10",
    "-oServerAliveInterval=30",
    "-oServerAliveCountMax=4",
]
UNIT = "sf-photo-survey.service"
RECOVERY = "sf-photo-recovery.service"
AUDIT = "sf-photo-audit.service"


def digest(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def write(path, data):
    tmp = path.with_suffix("." + str(os.getpid()) + ".tmp")
    tmp.write_text(json.dumps(data, separators=(",", ":")))
    tmp.replace(path)


def ssh(command):
    return subprocess.check_output([*SSH, HOST, command], timeout=40).decode().strip()


def remote_status():
    if DONE.exists():
        return json.loads(STATUS.read_text())
    raw = ssh(
        f"cd {REMOTE} && cat {PIPELINE}status.json && echo && "
        f"(systemctl --user is-active {UNIT} || true) && "
        f"(test -f {PIPELINE}first-pass/delivery.json && echo ready || echo pending) && "
        f"(systemctl --user is-active {RECOVERY} || true) && "
        f"(cat {PIPELINE}recovered/status.json 2>/dev/null || printf null) && echo && "
        f"(systemctl --user is-active {AUDIT} || true) && "
        f"for s in recovery survey first; do f={PIPELINE}audit/results/$s.json; "
        'if test -f "$f"; then cat "$f"; exit; fi; done; printf null'
    )
    payload, state, ready, service, progress, audit, report = raw.rsplit("\n", 6)
    status = json.loads(payload)
    if status.get("archive") is not None or progress != "null":
        status["recovery"] = json.loads(progress) or {"phase": "waiting"}
        status["recovery"]["service"] = service
    if report != "null":
        status["audit"] = {**json.loads(report), "service": audit}
    status["service"] = state
    status["first_ready"] = ready == "ready"
    write(STATUS, status)
    return status


def control(action):
    if DONE.exists():
        return
    if action in ("start", "stop"):
        op = "enable" if action == "start" else "disable"
        ssh(
            f"systemctl --user {op} --now {UNIT} && "
            f"if test -f ~/.config/systemd/user/{RECOVERY}; then systemctl --user {op} --now {RECOVERY}; fi && "
            f"if test -f ~/.config/systemd/user/{AUDIT}; then systemctl --user {op} --now {AUDIT}; fi"
        )


def copy(relative, destination, extra=()):
    subprocess.run(
        [
            "/usr/bin/rsync",
            "-rt",
            "--partial",
            "--timeout=240",
            "-e",
            shlex.join(SSH),
            *extra,
            f"{HOST}:{REMOTE}{relative}",
            str(destination),
        ],
        check=True,
    )


def credited(face):
    return (
        face["license"] == "CC-BY-SA-4.0"
        and face["by"]
        and face["photo"].isdigit()
        and face["source"] == "https://www.mapillary.com/app/?pKey=" + face["photo"]
        and face["profile"].startswith("https://www.mapillary.com/app/user/")
    )


def checked_assets(base, manifest, files, *, recovery=False):
    expected = set()
    count = 0
    for tile, faces in manifest["catalog"].items():
        if not re.fullmatch(r"-?\d+_-?\d+", tile):
            raise ValueError("Invalid tile")
        previous = base["catalog"].get(tile, {})
        for key, face in faces.items():
            count += 1
            if not re.fullmatch(r"\d{7}-\d+", key):
                raise ValueError("Invalid wall key")
            if previous.get(key) == face:
                continue
            if not (
                84 <= face["score"] <= 100
                and face["score"] > previous.get(key, {}).get("score", 0)
                and credited(face)
                and 1 <= face["w"] <= 1200
                and 1 <= face["h"] <= 1200
            ):
                raise ValueError("Invalid credit or replacement score")
            if recovery or "recovery" in face:
                info = face.get("recovery", {})
                if not (
                    recovery
                    and key not in previous
                    and info.get("method") == "upernet-v1"
                    and 0.64 <= info["coverage"] <= 1
                    and 0.71 <= info["certainty"] <= 1
                    and 0 <= info["drift"] <= 0.058
                    and len(info["donors"]) < 6
                    and all(credited(p) for p in info["donors"])
                ):
                    raise ValueError("Invalid recovery or uncredited donor")
            expected.add(key)
    for tile, faces in base["catalog"].items():
        if not faces.keys() <= manifest["catalog"].get(tile, {}).keys():
            raise ValueError("Lost existing wall")
    if count != manifest["summary"]["accepted"] or expected != files.keys():
        raise ValueError("Incomplete texture set")
    return expected


def install(ticket, incoming, receipt_path=None, *, recovery=False, audit_stage=None):
    catalog = incoming / "photos.json"
    if digest(catalog) != ticket["manifest"]:
        raise ValueError("Catalog checksum failed")
    live = WORLD / "photos.json"
    current = digest(live)
    if current not in (ticket["base"], ticket["manifest"]):
        raise ValueError("Local catalog changed since handoff")
    manifest = json.loads(catalog.read_bytes())
    if current != ticket["manifest"]:
        keys = checked_assets(
            json.loads(live.read_bytes()), manifest, ticket["files"], recovery=recovery
        )
        target = WORLD / "photos"
        staged = incoming / "photos"
        # Validate all files before changing the first live texture. Hard links
        # let an interrupted activation retry with zero extra network transfer.
        for key in keys:
            path = staged / (key + ".webp")
            if path.is_symlink() or digest(path) != ticket["files"][key]:
                path.unlink(missing_ok=True)
                raise ValueError("Texture checksum failed")
            with path.open("rb") as f:
                header = f.read(12)
            if header[:4] != b"RIFF" or header[8:] != b"WEBP":
                raise ValueError("Invalid WebP")
    audit = None
    if audit_stage and (ROOT / "audit/enabled.json").exists():
        from photo_audit import prepare

        audit = prepare(audit_stage, manifest, ticket, incoming, copy)
    if current != ticket["manifest"]:
        for key in keys:
            tmp = target / (key + ".tmp")
            tmp.unlink(missing_ok=True)
            os.link(staged / (key + ".webp"), tmp)
            tmp.replace(target / (key + ".webp"))
            tmp.unlink(missing_ok=True)
        tmp = live.with_suffix(".tmp")
        shutil.copyfile(catalog, tmp)
        tmp.replace(live)
    receipt = {
        "revision": manifest["revision"],
        "accepted": manifest["summary"]["accepted"],
    }
    if audit:
        receipt["audit"] = audit
    write(WORLD / "revision.json", receipt)
    write(receipt_path or DONE, {**receipt, "manifest": ticket["manifest"]})


def receive(status):
    if DONE.exists():
        return True
    base = None
    if status.get("first_ready"):
        if not FIRST.exists():
            transfer(
                PIPELINE + "first-pass/",
                PIPELINE + "first-pass/",
                FIRST,
                json.loads(MARKER.read_text())["base"],
            )
        base = json.loads(FIRST.read_text())["manifest"]
    if (
        status["phase"] != "complete"
        or status["remaining"] != 0
        or status.get("staged", 0)
    ):
        return False
    survey_receipt = SURVEY if "recovery" in status else DONE
    if not survey_receipt.exists():
        transfer(
            PIPELINE,
            "public/world/",
            survey_receipt,
            base or json.loads(MARKER.read_text())["base"],
        )
    if "recovery" in status:
        if status["recovery"]["phase"] != "complete":
            return False
        folder = PIPELINE + "recovered/"
        transfer(folder, folder, DONE, json.loads(SURVEY.read_bytes())["manifest"])
    return True


def transfer(tickets, assets, receipt, base):
    INCOMING.mkdir(mode=0o700, exist_ok=True)
    copy(tickets + "delivery.json", INCOMING)
    ticket = json.loads((INCOMING / "delivery.json").read_bytes())
    if ticket["base"] != base:
        raise ValueError("Different survey")
    copy(assets + "photos.json", INCOMING, ["-z"])
    index = INCOMING / "textures.txt"
    names = sorted(ticket["files"])
    if any(not re.fullmatch(r"\d{7}-\d+", k) for k in names):
        raise ValueError("Invalid delivery key")
    index.write_text("".join(k + ".webp\n" for k in names))
    textures = INCOMING / "photos"
    textures.mkdir(exist_ok=True)
    if names:
        copy(assets + "photos/", textures, ["--files-from=" + str(index), "--checksum"])
    recovery = assets == PIPELINE + "recovered/"
    stage = "recovery" if recovery else "first" if receipt == FIRST else "survey"
    install(ticket, INCOMING, receipt, recovery=recovery, audit_stage=stage)
    shutil.rmtree(INCOMING)


def watch():
    if not MARKER.exists():
        raise SystemExit("No remote handoff")
    while not DONE.exists():
        try:
            if receive(remote_status()):
                return
        except (subprocess.SubprocessError, ValueError, KeyError, OSError) as e:
            print("Delivery will retry", type(e).__name__, flush=True)
        time.sleep(300)


if __name__ == "__main__":
    watch()
