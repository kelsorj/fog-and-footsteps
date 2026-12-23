"""Extract just the San Francisco freeway mainlines from Caltrans PeMS metadata.

curl -fsS https://pems.dot.ca.gov/feeds/vds_config.xml | python3 tools/pems-stations.py
"""
import json
import sys
from pathlib import Path
from xml.etree import ElementTree

stations = {}
for _, element in ElementTree.iterparse(sys.stdin.buffer):
    attrs = element.attrib
    if element.tag == "vds" and attrs.get("county_id") == "75" and attrs.get("type") == "ML":
        stations[attrs["id"]] = [
            attrs["freeway_id"], attrs["freeway_dir"], float(attrs["longitude"]), float(attrs["latitude"])
        ]
    element.clear()

if not stations:
    raise ValueError("No SF mainline stations in PeMS data")
rows = [f'  "{key}": {json.dumps(stations[key])}' for key in sorted(stations)]
output = Path(__file__).resolve().parents[1] / "server" / "pems-stations.json"
output.write_text("{\n" + ",\n".join(rows) + "\n}\n")
