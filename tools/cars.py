"""Bake locally served, metre-scale parked cars from attributed Objaverse meshes."""

import json
from collections import defaultdict
from pathlib import Path

import numpy as np
import trimesh
from scipy.spatial import cKDTree
from sources import CACHE, download

# Material numbers refer to these particular source revisions. Group trim by
# colour for a single vertex-coloured draw, keeping glass and paint separate.
SILVER = 0xB5BCC1
LIGHT = 0xEEEEE8
RED = 0xCE1913
AMBER = 0xFFAE21
BLACK = 0x17191B
MODELS = {
    # archive, length, rotation about Y (quarter turns), paint, glass, trim
    "miata": (
        "108/d51fcd44b74f4daf8012c41e0400c041",
        3.97,
        1,
        0,
        [4, 5],
        {2: LIGHT, 3: SILVER, 7: SILVER, 8: LIGHT, 9: SILVER, 10: 0x232326},
    ),
    "model3": (
        "135/3a602469d7874d1397efa67182198705",
        4.69,
        1,
        0,
        [2, 3],
        {
            4: AMBER,
            5: SILVER,
            6: SILVER,
            7: LIGHT,
            8: SILVER,
            9: RED,
            10: 0x242326,
            11: 0x94989C,
            12: 0x54585A,
            13: SILVER,
            15: 0x888888,
            16: 0x444445,
            19: LIGHT,
            20: 0x133152,
            21: RED,
            22: AMBER,
        },
    ),
    "cybertruck": (
        "156/75ab7668aad54e5886712f556ab78abc",
        5.68,
        1,
        0,
        [2, 4],
        {1: LIGHT, 3: RED, 6: LIGHT, 7: 0x44494F, 9: 0x303234},
    ),
    "civic": (
        "110/f81da34570b145deb463fa091604d251",
        4.08,
        1,
        3,
        [7],
        {0: 0x232326, 1: SILVER, 2: SILVER, 6: LIGHT, 9: SILVER, 10: LIGHT},
    ),
    "italia": (
        "128/57bf6cc56931426e87494f554df1dab6",
        4.53,
        2,
        18,
        [10],
        {
            0: 0x2F3135,
            3: SILVER,
            4: 0x424244,
            6: 0x68696A,
            11: SILVER,
            15: AMBER,
            16: SILVER,
            25: RED,
            26: RED,
            27: RED,
            28: 0x971413,
            32: 0x66686C,
            33: 0x232326,
            35: LIGHT,
            36: SILVER,
            39: LIGHT,
            40: AMBER,
            48: AMBER,
        },
    ),
}


def build(name, archive, length, turns, paint, glass, trim):
    trim = trim.copy()
    original = CACHE / "assets" / (name + ".glb")
    original.parent.mkdir(parents=True, exist_ok=True)
    archive_url = (
        f"https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs/000-{archive}.glb"
    )
    download(original, archive_url)
    raw = original.read_bytes()
    doc = json.loads(raw[20 : 20 + int.from_bytes(raw[12:16], "little")])
    credit = doc["asset"]["extras"]
    if not credit["license"].startswith("CC-BY-4.0 ") or archive.split("/")[1] not in credit["source"]:
        raise ValueError(f"Check origin and licence of {name}")
    names = [m["name"] for m in doc["materials"]]
    model = trimesh.load_scene(original, process=False)
    rotate = trimesh.transformations.rotation_matrix(turns * np.pi / 2, [0, 1, 0])
    parts = defaultdict(list)
    for node in model.graph.nodes_geometry:
        matrix, key = model.graph[node]
        source = model.geometry[key]
        if not isinstance(source, trimesh.Trimesh):
            continue  # omit exported construction lines
        index = names.index(source.visual.material.name)
        mesh = trimesh.Trimesh(source.vertices.copy(), source.faces.copy(), process=False)
        mesh.apply_transform(rotate @ matrix)
        parts[index].append(mesh)

    meshes = {i: trimesh.util.concatenate(group) for i, group in parts.items()}
    low, high = (
        np.min([m.bounds[0] for m in meshes.values()], axis=0),
        np.max([m.bounds[1] for m in meshes.values()], axis=0),
    )
    origin = (low + high) / 2
    origin[1] = low[1]
    for mesh in meshes.values():
        mesh.apply_translation(-origin)
        mesh.apply_scale(length / (high[0] - low[0]))
        mesh.merge_vertices()
        mesh.update_faces(mesh.nondegenerate_faces() & mesh.unique_faces())
        mesh.remove_unreferenced_vertices()

    if name == "italia":
        # This export has a second, charcoal copy of every painted panel.
        # Remove coincident back faces before simplifying each material.
        lining = meshes[0]
        outer = np.concatenate([m.triangles_center for i, m in meshes.items() if i != 0])
        distances, _ = cKDTree(outer).query(lining.triangles_center)
        lining.update_faces(distances > 1e-6)
        lining.remove_unreferenced_vertices()

    if name in ("model3", "italia"):
        # The windows and lamp covers share a source material. Keep the lamps
        # separate from our opaque window tint.
        for index in glass:
            lens = meshes[index]
            x, y, _ = lens.triangles_center.T
            for mask, tint in ((x > 1.4, 0xB0BDC7), ((x < -1.8) & (y < 1.01), 0xAE0D10)):
                if not mask.any():
                    continue
                key = max(meshes) + 1
                meshes[key] = lens.submesh([mask], append=True, repair=False)
                trim[key] = tint
            lens.update_faces((x <= 1.4) & ((x >= -1.8) | (y >= 1.01)))
            lens.remove_unreferenced_vertices()
    out = trimesh.Scene()
    for level, budget in (("near", 48000), ("far", 4500)):
        groups = defaultdict(list)
        # Favour the silhouette over hidden engine and cabin components.
        weights = {i: len(m.faces) * (3 if i == paint else 1) for i, m in meshes.items()}
        total = sum(weights.values())
        for i, source in meshes.items():
            group = "paint" if i == paint else "glass" if i in glass else "trim"
            count = max(72, round(budget * weights[i] / total))
            mesh = source.copy()
            if len(mesh.faces) > count and (level == "far" or group == "trim"):
                mesh = mesh.simplify_quadric_decimation(face_count=count, aggression=6)
            if not len(mesh.faces):
                continue
            mesh = mesh.smooth_shaded
            if group == "trim":
                color = trim.get(i, BLACK)
                rgb = np.array([color >> 16, (color >> 8) & 255, color & 255])
                # glTF vertex colours are linear.
                rgba = np.r_[np.maximum(1, np.rint((rgb / 255) ** 2.2 * 255)), 255].astype(np.uint8)
                mesh.visual.vertex_colors = np.tile(rgba, (len(mesh.vertices), 1))
                if (name == "civic" and i == 6) or (name == "miata" and i == 2):
                    mesh.visual.vertex_colors[mesh.vertices[:, 0] < -1.65] = [175, 2, 1, 255]
            groups[group].append(mesh)
        for group, components in groups.items():
            key = f"{level}_{group}"
            joined = trimesh.util.concatenate(components)
            out.add_geometry(joined, geom_name=key, node_name=key)

    def attribute(tree):
        tree["asset"]["extras"] = {
            **credit,
            "archive": archive_url,
            "changes": "Scaled, simplified, recoloured and combined for Nob Hill.",
        }

    blob = trimesh.exchange.gltf.export_glb(out, include_normals=True, tree_postprocessor=attribute)
    dest = Path("public/cars")
    dest.mkdir(exist_ok=True)
    (dest / (name + ".glb")).write_bytes(blob)
    print(
        name,
        out.extents.round(2),
        len(blob),
        sum(len(m.faces) for m in out.geometry.values()),
        flush=True,
    )


if __name__ == "__main__":
    for name, args in MODELS.items():
        build(name, *args)
