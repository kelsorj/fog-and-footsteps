"""Show one indexed street reference at a time in the local survey."""

import base64
import json
import math
import sys

from facades import mapillary_source
from geo import C, E, N, S
from imagery import mapillary_photo
from photo_worker import pose_for


def preview(key, east, north):
    path, meta, credit = mapillary_photo(key, preview=True, allow_flat=True)
    photo = mapillary_source(key, meta, credit)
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
        "yaw": math.atan2(dz, dx),
        "panorama": kind in ("spherical", "equirectangular"),
        "image": "data:image/jpeg;base64,"
        + base64.b64encode(path.read_bytes()).decode("ascii"),
    }


if __name__ == "__main__":
    print(json.dumps(preview(*sys.argv[1:]), allow_nan=False))
