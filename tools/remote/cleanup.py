"""Remove only this service's scratch and dedicated access token at completion."""

import json
import shutil
from pathlib import Path


def cleanup():
    root = Path.home() / ".local/share/sf-walk-survey/run"
    if Path.cwd().resolve() != root.resolve() or not Path("base.json").is_file():
        return
    scratch = Path(".cache/facades/pipeline")
    workers = scratch / "workers"
    if workers.is_dir() and not workers.is_symlink():
        shutil.rmtree(workers)
    if not (scratch / "delivery.json").is_file():
        return
    status = json.loads((scratch / "status.json").read_bytes())
    path = Path(".env.local")
    if (
        status["phase"] == "complete"
        and not status["remaining"]
        and path.is_file()
        and not path.is_symlink()
    ):
        lines = path.read_text().splitlines()
        if len(lines) == 1 and lines[0].startswith("MAPILLARY_ACCESS_TOKEN="):
            path.unlink()


if __name__ == "__main__":
    cleanup()
