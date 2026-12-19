"""Install, inspect or pause the local SF survey on macOS."""

import argparse
import json
import os
import plistlib
import re
import shutil
import subprocess
from datetime import datetime
from pathlib import Path

import remote_delivery as delivery

PROJECT = Path(__file__).resolve().parents[1]
DATA = PROJECT / ".cache/facades/pipeline"
LABEL = "local.sf.walk.mapillary"
PLIST = Path.home() / "Library/LaunchAgents" / (LABEL + ".plist")
DOMAIN = "gui/" + str(os.getuid())
SERVICE = DOMAIN + "/" + LABEL


def worker_path():
    return PROJECT / (
        "tools/remote_delivery.py"
        if delivery.MARKER.exists()
        else "tools/photo_worker.py"
    )


def config():
    node = shutil.which("node")
    if not node:
        raise SystemExit("Install Node before starting the importer.")
    return {
        "Label": LABEL,
        "ProgramArguments": [
            str(PROJECT / ".venv/bin/python"),
            "-u",
            str(worker_path()),
        ],
        "WorkingDirectory": str(PROJECT),
        "RunAtLoad": True,
        "KeepAlive": {"SuccessfulExit": False},
        "ThrottleInterval": 60,
        "ProcessType": "Background",
        "Nice": 10,
        "EnvironmentVariables": {
            "PATH": str(Path(node).parent)
            + ":/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin",
            "OPENBLAS_NUM_THREADS": "1",
            "OMP_NUM_THREADS": "1",
        },
        "StandardErrorPath": str(DATA / "agent.log"),
    }


def service():
    p = subprocess.run(
        ["launchctl", "print", SERVICE], capture_output=True, text=True, check=False
    )
    if p.returncode:
        return None
    if str(worker_path()) not in p.stdout:
        raise SystemExit("Another project already uses this launch agent name.")
    return p.stdout


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=["start", "stop", "status"])
    cmd = parser.parse_args().command
    active = service()
    if PLIST.exists() and plistlib.loads(PLIST.read_bytes()).get(
        "WorkingDirectory"
    ) != str(PROJECT):
        raise SystemExit("Another project owns this LaunchAgent.")
    remote = delivery.MARKER.exists()
    if remote and cmd in ("start", "stop"):
        delivery.control(cmd)
    if cmd == "start" and not active:
        DATA.mkdir(parents=True, exist_ok=True)
        PLIST.parent.mkdir(parents=True, exist_ok=True)
        tmp = PLIST.with_suffix(".tmp")
        tmp.write_bytes(plistlib.dumps(config()))
        tmp.chmod(0o600)
        tmp.replace(PLIST)
        subprocess.run(["launchctl", "bootstrap", DOMAIN, str(PLIST)], check=True)
        active = service()
    elif cmd == "stop":
        if active:
            subprocess.run(["launchctl", "bootout", SERVICE], check=True)
        PLIST.unlink(missing_ok=True)
        active = None
    if active:
        print(
            "Delivery LaunchAgent" if remote else "LaunchAgent",
            *re.findall(
                r"^\t(state = \S+|pid = \d+|last exit code = \d+)",
                active,
                flags=re.MULTILINE,
            )[:3],
        )
    else:
        print("LaunchAgent stopped. Saved progress is retained.")
    if remote:
        try:
            delivery.remote_status()
        except (subprocess.SubprocessError, ValueError, OSError):
            print("Sparky unreachable. Showing last known checkpoint.")
    path = delivery.STATUS if remote else DATA / "status.json"
    if not path.exists():
        return
    s = json.loads(path.read_text())
    if remote:
        archive = s.get("archive")
        if archive:
            print(
                f"Private cache on Sparky • {archive['images']:,} photos • {archive['views']:,} wall views • {archive['bytes'] / 1024**3:,.2f} GiB • {archive['skipped']:,} skipped for space"
            )
        audit = s.get("audit")
        if audit:
            print(
                f"Visual audit • {audit['stage']} • {audit['service']} • {audit['checked']:,} / {audit['total']:,} walls"
            )
        marker = json.loads((PROJECT / "public/world/revision.json").read_bytes())
        if marker.get("audit"):
            report = json.loads(
                (
                    PROJECT / "public/facades/audit" / (marker["audit"] + ".json")
                ).read_bytes()
            )
            print(
                f"Installed visual audit • {report['kept']:,} kept • {len(report['hidden']):,} withheld before site-specific adjustments"
                f" • {len(report.get('masks', {})):,} masked • {len(report.get('cuts', {})):,} trimmed"
            )
        job = s.get("recovery")
        if job:
            print(
                "AI recovery",
                job["phase"],
                "•",
                job["service"],
                f"• {job.get('checked', 0):,} / {job.get('total', 0):,} walls • {job.get('new_footprints', 0):,} additional footprints",
            )
        print(
            "Sparky",
            s.get("service"),
            "•",
            s.get("workers", 0),
            "workers",
            "• CUDA" if s.get("gpu") else "",
        )
        receipt = json.loads((PROJECT / "public/world/revision.json").read_text())
        print(
            f"{receipt['accepted']:,} survey walls on this Mac before visibility checks",
            "• delivered" if delivery.DONE.exists() else "• waiting for next delivery",
        )
        if s.get("first_total"):
            state = (
                "installed"
                if delivery.FIRST.exists()
                else "ready to transfer"
                if s.get("first_ready")
                else "screening"
            )
            if s.get("resume_at") and not s.get("first_ready"):
                state = "paused"
            print(
                f"Coverage first pass • {s['first_done']:,} / {s['first_total']:,} photos • {state}"
            )
    print("Last checkpoint", s["updated"], s["phase"], s.get("error", ""))
    if remote and s.get("started") and s.get("phase") == "screening":
        elapsed = datetime.fromisoformat(s["updated"]).timestamp() - s["started"]
        if elapsed >= 60:
            rate = (s["processed"] - s["initial_processed"]) / elapsed
            print(f"{rate * 3600:,.0f} photos/hour since this run started")
    if s.get("resume_at"):
        print("Next attempt", datetime.fromtimestamp(s["resume_at"]).astimezone())

    def count(key):
        return format(s.get(key, 0), ",")

    print(
        f"{count('inventory')} unique photos • {count('eligible')} possible building views"
    )
    print(
        f"{count('processed')} processed • {count('remaining')} remaining (including {count('retrying')} retries)"
    )
    print(
        f"{count('checked')} screened • {count('rejected')} unsuitable cameras • {count('unavailable')} unavailable • {count('failed')} exhausted retries"
    )
    print(
        f"{count('tested')} wall views tested • {count('passing_views')} passed • {count('staged')} queued for export"
    )
    if s.get("batch_ms"):
        seconds = s["batch_ms"] / 1000
        print(
            f"Last batch • {count('batch_photos')} photos in {seconds:.1f}s • {count('batch_graph')} metadata requests • {count('batch_mb')} MB of JPEGs • {s['batch_screen_ms'] / 1000:.1f}s screening and baking"
        )
    where = "on Sparky" if remote else "live"
    print(
        f"{count('published')} walls {where} across {count('published_tiles')} blocks"
    )


if __name__ == "__main__":
    main()
