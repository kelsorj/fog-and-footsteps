"""Show one indexed street reference at a time in the local survey."""

import base64
import hashlib
import json
import math
import sqlite3
import sys
from contextlib import closing
from pathlib import Path

from scipy.spatial.transform import Rotation

from facades import mapillary_source
from geo import C, E, N, S, local, project
from imagery import mapillary_photo
from photo_worker import lens_for, pose_for


def upright_camera(meta):
    # The 2048px preview is already upright. Rotate the raw sensor's right
    # and down axes into the displayed frame, preserving its viewing ray.
    if (
        meta.get("camera_type") not in ("perspective", "fisheye")
        or meta.get("exif_orientation") != 3
    ):
        return meta
    rotation = meta.get("computed_rotation")
    if not rotation or len(rotation) != 3 or not all(map(math.isfinite, rotation)):
        raise ValueError("Missing camera rotation")
    upright = Rotation.from_rotvec([0, 0, math.pi]) * Rotation.from_rotvec(rotation)
    return {
        **meta,
        "computed_rotation": upright.as_rotvec().tolist(),
        "exif_orientation": 1,
    }


def position_shift(meta):
    """Distance in meters between the recorded and reconstructed camera points."""
    points = []
    for name in ("geometry", "computed_geometry"):
        geometry = meta.get(name)
        coords = geometry.get("coordinates") if isinstance(geometry, dict) else None
        if not isinstance(coords, (list, tuple)) or len(coords) < 2:
            return None
        if not all(isinstance(v, (int, float)) and math.isfinite(v) for v in coords[:2]):
            return None
        points.append(project(*coords[:2]))
    distance = math.dist(*points)
    return round(distance) if math.isfinite(distance) else None


def preview(key, east, north, *, check_gps_at=None, level_camera=False):
    path, meta, credit = mapillary_photo(
        key, preview=True, allow_flat=True, allow_half_turn=True
    )
    if check_gps_at is not None:
        # The reconstruction sometimes places a whole sequence a block away.
        # Only the saved camera is eligible, and its original GPS must agree
        # with the aligned view. Preserve the discrepancy in the response.
        shift = position_shift(meta)
        if shift is None or shift < 40:
            raise ValueError("Missing camera displacement")
        location = local(*meta["geometry"]["coordinates"][:2])
        if not math.dist(location, check_gps_at) <= 20:
            raise ValueError("Original GPS outside the aligned street")
    meta = upright_camera(meta)
    photo = mapillary_source(key, meta, credit, survey_preview=True)
    e, n = float(east) - E, float(north) - N
    dx = e * C + n * S - photo["x"]
    dz = e * S - n * C - photo["z"]
    if math.hypot(dx, dz) > 180:
        raise ValueError("Camera has moved outside the block")
    # Early preview caches predate flat-camera support and contain only panoramas.
    kind = meta.get("camera_type", "spherical")
    if kind in ("perspective", "fisheye"):
        try:
            photo = pose_for(key, photo["x"], photo["z"], meta, credit)
        except ValueError:
            level_camera = True
        if level_camera:
            # Reconstructed pitch can disagree with verticals in a side
            # photo even when calibration passed. Keep the calibrated pose
            # intact and offer a separate frame only for aligned comparisons.
            try:
                lens = lens_for(meta)
            except ValueError:
                pass  # Still useful as a full-frame reference.
            else:
                yaw = math.radians(photo["heading"] - 80.96)
                c, s = math.cos(yaw), math.sin(yaw)
                photo["level"] = {"frame": [-s, 0, c, 0, -1, 0, c, 0, s], "lens": lens}
    return {
        "photo": photo,
        "positionShift": position_shift(meta),
        "yaw": math.atan2(dz, dx),
        "panorama": kind in ("spherical", "equirectangular"),
        "image": "data:image/jpeg;base64,"
        + base64.b64encode(path.read_bytes()).decode("ascii"),
    }


def registered_preview(building, views, cameras):
    """Resolve a supplemental view by its saved digest within this block."""
    view = views.get(building)
    if not view or view["ref"] != f"registered/{building}":
        raise ValueError("No registered camera")
    x, z = view["x"], view["z"]
    use_gps = view.get("originalGPS") is True
    radius = 180 if use_gps else 50
    for (key,) in cameras.execute(
        "SELECT id FROM camera WHERE x BETWEEN ? AND ? AND z BETWEEN ? AND ?",
        (x - radius, x + radius, z - radius, z + radius),
    ):
        if hashlib.sha256(str(key).encode()).hexdigest() != view["source"]:
            continue
        # Aim along the registered ray. Keep the original pose in the response
        # so the survey can report displacement and independently check the ID.
        options = {"check_gps_at": (x, z)} if use_gps else {}
        if view.get("levelCamera") is True:
            options["level_camera"] = True
        x += 10 * math.cos(view["yaw"])
        z += 10 * math.sin(view["yaw"])
        return preview(str(key), E + x * C + z * S, N + x * S - z * C, **options)
    raise ValueError("Missing registered image in local camera index")


if __name__ == "__main__":
    if sys.argv[1] == "--registered":
        views = json.loads(Path("src/registeredViews.json").read_text())
        with closing(sqlite3.connect("file:.cache/facades/pipeline/queue.sqlite3?mode=ro", uri=True)) as db:
            result = registered_preview(sys.argv[2], views, db)
    else:
        result = preview(*sys.argv[1:])
    print(json.dumps(result, allow_nan=False))
