"""Bake the terrain, curb edges and spatially indexed feature tiles for the browser."""

import json
from pathlib import Path

import numpy as np
import rasterio
import shapely as sh
import trimesh
from geo import E, N, geometry, local, streets, theta, utm
from rasterio.windows import Window
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.spatial import Delaunay
from shapely.geometry import LineString, Point, Polygon, box
from shapely.geometry.polygon import orient
from sources import CACHE, rows, sync

OUT = Path("public/city")
OUT.mkdir(exist_ok=True, parents=True)
X, Z, SIZE = -400, -160, 160
COLS, ROWS = 3, 2
WIDTH, DEPTH = COLS * SIZE, ROWS * SIZE
AREA = box(X, Z, X + WIDTH, Z + DEPTH)
CONTEXT = box(-720, -490, 1650, 510)
SIDEWALK = 0.15

# Survey line 101 stops on both sides of the mouth of Miller Place.
# Its closing chord is a grid seam, not a curb. Keep the surveyed ends
# and follow the 2023 ground returns to the grade break at the blind end.
MILLER = LineString(
    [
        (27.117, -111.993),
        (27.9, -114.55),
        (27.8, -142),
        (27.75, -154),
        (33.5, -154),
        (33.4, -142),
        (33.4, -114.6),
        (34.887, -111.994),
    ]
)


def write(file, data):
    (OUT / file).write_text(json.dumps(data, separators=(",", ":"), allow_nan=False))


def points(pairs):
    return np.round(np.asarray(pairs), 2).tolist()


def digits(n):
    return round(float(n), 2)


def load_dem():
    # Crop around the origin, then sample in the same local axes as the streets.
    global dem, col, row
    with rasterio.open(CACHE / "elevation.tif") as src:
        assert src.crs.to_epsg() == 26910
        row, col = src.index(E, N)
        col -= 1000
        row -= 1100
        dem = gaussian_filter(src.read(1, window=Window(col, row, 3100, 2200)), 1.35)
        row = src.transform.f + src.transform.e * row
        col = src.transform.c + src.transform.a * col


def ground(x, z):
    e, n = utm(x, z)
    return map_coordinates(dem, [row - n - 0.5, e - col - 0.5], order=1, mode="nearest")


def sample(x, z):
    return digits(ground(np.array([x]), np.array([z]))[0])


def lots():
    blocks = []
    for obj in rows("curbs"):
        line = geometry(obj["the_geom"])
        if line.distance(AREA) > 0:
            continue
        # Most contours are closed. The service lanes off Mason and Pine
        # have open curb ends, close those two at the end of their driveways.
        coords = list(line.simplify(0.12).coords)
        if obj["objectid"] == "61":
            coords.append((-186.8, 55.1))
        if obj["objectid"] == "49":
            coords.append((-186.8, 55.1))
        # The short Mason sidewalk between the two alleys is a separate
        # U-shaped curb (about 84 m²). Its ends join the back of curb 98.
        if obj["objectid"] == "97" and len(coords) >= 3:
            coords.extend([(coords[-1][0] - 0.1, coords[-1][1]), (coords[0][0] - 0.1, coords[0][1])])
        if len(coords) < 3:
            continue
        polygon = Polygon(coords).buffer(0)
        if polygon.area > 100 or (obj["objectid"] == "97" and polygon.area > 80):
            blocks.append(polygon)
    park = next(geometry(p["shape"]) for p in rows("parks") if "Huntington" in p["property_name"])
    center = Point(-258, -54)
    paths = [
        center.buffer(9),
        LineString([(-258, -105), (-258, -6)]).buffer(1.9),
        LineString([(-293, -54), (-220, -54)]).buffer(1.9),
    ]
    for x in (-286, -230):
        for z in (-100, -9):
            paths.append(LineString([center, (x, z)]).buffer(1.4))
    return sh.union_all(blocks), park.buffer(-1).difference(sh.union_all(paths))


def mesh(scene, name, vertices, faces):
    if not len(faces):
        return
    ids, idx = np.unique(faces.flatten(), return_inverse=True)
    m = trimesh.Trimesh(vertices[ids], idx.reshape(-1, 3), process=False)
    scene.add_geometry(m, geom_name=name, node_name=name)


def street_ground(x, z):
    """Keep the Masonic terrace out of the Taylor Street sidewalk."""
    y = ground(x, z)
    # The filtered elevation model interpolates across the retaining wall.
    # Use the 2023 USGS ground returns at the sidewalk instead, leaving the
    # road, curb line and upper terrace intact. The mesh adds SIDEWALK later.
    edge = (x >= -306) & (x <= -301) & (z >= 12) & (z <= 36)
    if edge.any():
        level = np.interp(
            z[edge], np.arange(12, 37, 2),
            [88.3, 87.9, 87.5, 86.9, 86.4, 85.9, 85.5, 85, 84.6, 84.1, 83.6, 83.1, 82.7],
        )
        y[edge] = np.minimum(y[edge], level - SIDEWALK)
    return y


def miller_place(pts, faces, blocks):
    # Adding the curb points to the district Delaunay pass flips unrelated
    # grid diagonals. Reuse the existing boundary of this small patch.
    x, z = pts.T
    inside = (x >= 26) & (x <= 36) & (z >= -156) & (z <= -111.9)
    indices = np.flatnonzero(inside)
    if not all(np.any((pts[indices] == end).all(axis=1)) for end in (MILLER.coords[0], MILLER.coords[-1])):
        return pts, faces, blocks
    selected = inside[faces].all(axis=1)
    patch = sh.coverage_union_all(sh.polygons(pts[faces[selected]]))
    extra = np.round(sh.get_coordinates(sh.segmentize(MILLER, 1.25))[1:-1], 3)
    # Retire interior grid points next to the curb. Otherwise a point
    # just inside the road can pull a short curb segment into the lane.
    interior = sh.contains_xy(patch, *pts[indices].T)
    near = sh.dwithin(sh.points(pts[indices]), MILLER, 0.3)
    indices = indices[~(interior & near)]
    indices = np.r_[indices, len(pts) + np.arange(len(extra))]
    pts = np.vstack((pts, extra))
    local = indices[Delaunay(pts[indices]).simplices[:, ::-1]]
    keep = sh.contains_xy(patch, *pts[local].mean(axis=1).T)
    return pts, np.vstack((faces[~selected], local[keep])), blocks.difference(Polygon(MILLER))


def bake_surfaces(blocks, lawn, tiles):
    x, z = np.meshgrid(np.arange(X, X + WIDTH + 1, 2.0), np.arange(Z, Z + DEPTH + 1, 2.0))
    grid = np.column_stack([x.ravel(), z.ravel()])
    lines = [sh.intersection(p.boundary, AREA) for p in (blocks, lawn)]
    borders = np.concatenate([sh.get_coordinates(sh.segmentize(line, 1.25)) for line in lines])
    pts = np.unique(np.round(np.concatenate([grid, borders]), 3), axis=0)
    faces = Delaunay(pts).simplices[:, ::-1].copy()
    pts, faces, blocks = miller_place(pts, faces, blocks)
    centers = pts[faces].mean(axis=1)
    land = sh.contains_xy(blocks, *centers.T)
    # Miller has a pale concrete roadway at street level, below the walks.
    paved = ~land & sh.contains_xy(Polygon(MILLER), *centers.T)
    # The brick-red apron continues under the canopy and into the lobby.
    apron = land & sh.contains_xy(box(33.39, -130, 36.2, -112.65), *centers.T)
    green = sh.contains_xy(lawn, *centers.T)
    ir = np.floor((centers[:, 0] - X) / SIZE).astype(int)
    jr = np.floor((centers[:, 1] - Z) / SIZE).astype(int)
    # Joice south of Sacramento. The imported gutter runs 27 cm from
    # the service doors and through the bollards. The 2023 ground returns
    # place the step at x=70.95 to 71.02 until the next driveway. Move the
    # shared edge only after classifying the faces so the two sides agree.
    px, pz = pts.T
    joice = (px > 70.20) & (px < 70.36) & (pz >= -98.46) & (pz <= -73)
    px[joice] += 0.70
    y = street_ground(*pts.T)
    v = np.column_stack([pts[:, 0], y, pts[:, 1]])
    up = v + [0, SIDEWALK, 0]
    # The shutter has a depressed apron between the two raised walks.
    up[joice & (pz > -92) & (pz < -86.5), 1] -= 0.13
    # A shared triangulation gives the same curb line to the road and block.
    edges = np.concatenate([faces[land][:, [i, (i + 1) % 3]] for i in range(3)])
    _, ind, cnt = np.unique(np.sort(edges, axis=1), axis=0, return_index=True, return_counts=True)
    edge = edges[ind[cnt == 1]]
    mid = pts[edge].mean(axis=1)
    a, b = edge.T
    walls = np.concatenate(
        [np.column_stack([a, b, b + len(v)]), np.column_stack([b + len(v), a + len(v), a])]
    )
    for t in tiles:
        in_tile = (ir == t["i"]) & (jr == t["j"])
        center = np.array([t["x"], t["z"]])
        delta = mid - center
        border = np.tile(((delta >= 0) & (delta < SIZE)).all(axis=1), 2)
        scene = trimesh.Scene()
        mesh(scene, "asphalt", v, faces[in_tile & ~land & ~paved])
        mesh(scene, "paved", v, faces[in_tile & paved])
        mesh(scene, "apron", up, faces[in_tile & apron])
        mesh(scene, "concrete", up, faces[in_tile & land & ~green & ~apron])
        mesh(scene, "lawn", up, faces[in_tile & green])
        mesh(scene, "curb", np.concatenate([v, up]), walls[border])
        scene.export(str(OUT / (t["id"] + ".glb")))
    # The renderer samples this grid for props, rails and road markings.
    street_ground(x, z).astype("<f4").tofile(OUT / "heights.bin")
    x, z = np.meshgrid(np.arange(-720, 1650, 16), np.arange(-496, 512, 16))
    ground(x, z).astype("<f4").tofile(OUT / "horizon.bin")
    return blocks


def buildings():
    visited = set()
    for src in ["buildings", "downtown"]:
        for data in rows(src):
            key = data.get("sf16_bldgid", "")
            if not key or key in visited:
                continue
            visited.add(key)
            for poly in geometry(data["shape"]).geoms:
                if poly.area < 28 or not CONTEXT.intersects(poly):
                    continue
                detailed = poly.intersects(AREA)
                if not detailed and poly.area < 75:
                    continue
                poly = orient(poly.simplify(0.48 if detailed else 1.6), sign=-1)
                if poly.is_empty or poly.area < 10:
                    continue
                ring = np.array(poly.exterior.coords[:-1])
                y = ground(*ring.T)
                h = float(data.get("hgt_median_m") or 0)
                if not 2 < h < 330:
                    h = 9
                base = float(np.min(y))
                top = max(float(np.max(y)) + 3, float(np.median(y)) + h)
                if src == "downtown":
                    top = max(top, float(data.get("peak_1st_m") or 0) - 3)
                building = {
                    "id": key.split(".")[-1],
                    "p": points(ring),
                    "base": digits(base - 1.2),
                    "top": digits(top),
                }
                if detailed or poly.area > 530:
                    circle = sh.maximum_inscribed_circle(poly, tolerance=0.45)
                    building["roof"] = [*points(circle.coords[0]), digits(circle.length)]
                yield building, poly, detailed


def street_trees(blocks):
    # The original Nob Hill district has surveyed curb polygons instead of
    # centerline strokes. Leave room for the full trunk and its collider.
    inside = blocks.buffer(-0.4)
    seen = set()
    for r in rows("trees"):
        if "Planting" in r.get("species", "") or r.get("planttype") != "Tree":
            continue
        x, z = local(float(r["longitude"]), float(r["latitude"]))
        point = Point(x, z)
        if not AREA.contains(point) or not blocks.contains(point):
            continue
        if not inside.covers(point):
            line = sh.shortest_line(point, inside)
            if line.length > 0.6:
                continue
            x, z = line.coords[-1]
        xy = digits(x), digits(z)
        if xy in seen:
            continue
        seen.add(xy)
        diameter = float(r.get("mapdbh") or 8)
        yield [*xy, digits(max(0.6, min(1.65, 0.48 + 0.034 * diameter)))]


def run():
    sync()
    load_dem()
    tiles = [
        {"i": i, "j": j, "id": f"block-{i}-{j}", "x": X + i * SIZE, "z": Z + j * SIZE}
        for i in range(COLS)
        for j in range(ROWS)
    ]
    parts = {t["id"]: {"buildings": [], "trees": []} for t in tiles}

    def tile(x, z):
        i = max(0, min(COLS - 1, int((x - X) // SIZE)))
        j = max(0, min(ROWS - 1, int((z - Z) // SIZE)))
        return parts[f"block-{i}-{j}"]

    blocks, lawn = lots()
    blocks = bake_surfaces(blocks, lawn, tiles)
    outer = []
    for b, p, detail in buildings():
        if detail:
            tile(p.centroid.x, p.centroid.y)["buildings"].append(b)
        else:
            outer.append(b)
    for tree in street_trees(blocks):
        tile(*tree[:2])["trees"].append(tree)
    for key, data in parts.items():
        write(key + ".json", data)
    lines = [points(geometry(s["line"]).coords) for s in streets]
    write("context.json", {"buildings": outer, "streets": lines})
    route = [
        geometry(s["line"])
        for s in streets
        if s["street"] == "CALIFORNIA" and geometry(s["line"]).intersects(AREA)
    ]
    nodes = sorted({(round(x, 2), round(z, 2)) for s in route for x, z in s.coords if -300 < x < 1})
    checkpoints = [[x, z, sample(x, z)] for x, z in nodes]
    print("California St (east, south, elevation)", checkpoints)
    print(
        len(outer),
        "backdrop buildings,",
        sum(len(p["buildings"]) for p in parts.values()),
        "detailed buildings",
    )
    write(
        "district.json",
        {
            "origin": [E, N],
            "rotation": theta,
            "crs": "EPSG:26910",
            "tiles": tiles,
            "grid": [X, Z, WIDTH // 2 + 1, DEPTH // 2 + 1, 2],
            "horizon": [-720, -496, 149, 63, 16],
            "checkpoints": checkpoints,
        },
    )


if __name__ == "__main__":
    run()
