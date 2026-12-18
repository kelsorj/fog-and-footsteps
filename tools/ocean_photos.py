"""Return public attribution and camera poses for the selected Ocean panoramas."""
from pathlib import Path
import json
import sys

from pyproj import Transformer

from facades import mapillary_source
from geo import utm
from imagery import mapillary_photo

directory = Path(sys.argv[1])
directory.mkdir(parents=True, exist_ok=True)
ll = Transformer.from_crs(26910, 4326, always_xy=True)
result = {}
for key in sys.argv[2:]:
    _, meta, credit = mapillary_photo(key, preview=False, directory=directory)
    pose = mapillary_source(key, meta, credit)
    lng, lat = ll.transform(*utm(pose["x"], pose["z"]))
    result[key] = dict(pose, lat=round(lat, 6), lng=round(lng, 6))
print(json.dumps(result))
