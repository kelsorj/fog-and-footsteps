"""Street aligned metric coordinates. +x down California Street, +z toward Pine."""

import math

import numpy as np
from pyproj import Transformer
from shapely.geometry import shape
from shapely.ops import transform
from sources import fetch, rows

project = Transformer.from_crs(4326, 26910, always_xy=True).transform
fetch("streets")
streets = rows("streets")
cal = next(s for s in streets if s["street"] == "CALIFORNIA" and s["f_st"] == "POWELL ST")
coords = cal["line"]["coordinates"]
E, N = project(*coords[0])
E2, N2 = project(*coords[-1])
theta = math.atan2(N - N2, E - E2)
C, S = math.cos(theta), math.sin(theta)


def local(lon, lat):
    e, n = project(lon, lat)
    x, y = np.asarray(e) - E, np.asarray(n) - N
    return x * C + y * S, x * S - y * C


def utm(x, z):
    return E + x * C + z * S, N + x * S - z * C


def geometry(data):
    return transform(local, shape(data))
