"""Fort Point ground walls and its connection to Marine Drive."""

import numpy as np
import shapely as sh


# Relation 5504536 has a parade ground within the walls. The footpath
# (258565518) meets the sally port halfway along the southeast facade.
# Cut a ground-level passage on its axis. Width is an estimate.
def fort_plan(shape):
    assert len(shape.interiors) == 1
    gate = sh.LineString([(-5568.42, -2939.81), (-5581.76, -2968.23)])
    walls = shape.difference(gate.buffer(2.35))
    assert walls.geom_type == "Polygon" and not walls.interiors
    assert walls.area > 0.96 * shape.area

    def outline(ring):
        return np.round(ring.coords[:-1], 2).tolist()

    shell = sh.orient_polygons(shape, exterior_cw=True)
    return {
        "exterior": outline(shell.exterior),
        "court": outline(shell.interiors[0]),
        "walls": outline(sh.orient_polygons(walls, exterior_cw=True).exterior),
    }


def headlands():
    """Low-resolution scenery across the strait, past the city terrain."""
    import rasterio as rio
    from geo import utm
    from pyproj import Transformer
    from sources import CACHE, download

    name = "USGS_1_n38w123.tif"
    download(
        CACHE / name,
        "https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1/TIFF/current/n38w123/"
        + name,
    )
    west, north, step = -15000, -10800, 45
    x, z = np.meshgrid(np.arange(west, -3550, step), np.arange(north, -4300, step))
    with rio.open(CACHE / name) as dem:
        transform = Transformer.from_crs(26910, dem.crs, always_xy=True)
        lon, lat = transform.transform(*utm(x, z))
        u, v = (~dem.transform) * (lon, lat)
        heights = dem.read(1)[v.astype(int), u.astype(int)]
    # Soften the distant map boundary. Put offshore samples below the sea mesh.
    weight = np.clip(np.minimum.reduce([x - west, z - north, x.max() - x]) / 650, 0, 1)
    h = np.where(heights > 1, heights * weight - 1, -8)
    # Limit the coarsely sampled hills to the underside of the north viaduct.
    approach = np.abs(x + 5483 + 0.065 * (z + 4982))
    h = np.where((z >= -5355) & (z <= -4880) & (approach < 48), np.minimum(51, h), h)
    h[[0, -1], :] = -8
    h[:, [0, -1]] = -8
    assert 200 < h.max() < 400 and np.all(h[-1] < 0)
    return [west, north, step, h.shape[1], np.rint(h).astype(int).flatten().tolist()]
