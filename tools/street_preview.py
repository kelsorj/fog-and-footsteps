"""Show one indexed street reference at a time in the local survey."""

import base64
import json
import math
import sys

from scipy.spatial.transform import Rotation

from facades import mapillary_source
from geo import C, E, N, S, project
from imagery import mapillary_photo
from photo_worker import pose_for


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


def preview(key, east, north):
    path, meta, credit = mapillary_photo(
        key, preview=True, allow_flat=True, allow_half_turn=True
    )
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
            # Still useful as a full-frame reference without a calibrated lens.
            pass
    return {
        "photo": photo,
        "positionShift": position_shift(meta),
        "yaw": math.atan2(dz, dx),
        "panorama": kind in ("spherical", "equirectangular"),
        "image": "data:image/jpeg;base64,"
        + base64.b64encode(path.read_bytes()).decode("ascii"),
    }


if __name__ == "__main__":
    print(json.dumps(preview(*sys.argv[1:]), allow_nan=False))
