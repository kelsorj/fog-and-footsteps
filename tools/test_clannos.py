"""Exercise the model importer with a tiny, local district and adjoining lots."""

import json
import struct
import unittest

import numpy as np
import shapely as sh
from clannos import best_overlap, encode, roof_clip, signature, solids


def district():
    bottom = np.array([[0, 1, 0], [5, 1, 0], [5, 1, 4], [0, 1, 4]])
    vertices = np.vstack((bottom, bottom + [0, 10, 0])).astype("<f4").tobytes()
    header = {
        "nodes": [
            {"name": "TERRAIN"},
            {
                "name": "02_INFERRED_BUILDINGS_USGS_LIDAR",
                "mesh": 0,
                "translation": [9, 30, -5],
            },
        ],
        "meshes": [
            {
                "primitives": [{"attributes": {"POSITION": 0}}],
                "extras": {"rings": [4], "roof_ids": ["A"]},
            }
        ],
        "accessors": [
            {"bufferView": 0, "componentType": 5126, "type": "VEC3", "count": 8}
        ],
        "bufferViews": [{"byteOffset": 0}],
    }
    doc = json.dumps(header).encode()
    doc += b" " * (-len(doc) % 4)
    size = 28 + len(doc) + len(vertices)
    return (
        struct.pack("<4sIII4s", b"glTF", 2, size, len(doc), b"JSON")
        + doc
        + struct.pack("<I4s", len(vertices), b"BIN\0")
        + vertices
    )


class ClannosTest(unittest.TestCase):
    def test_translates_positions_and_reverses_south_axis(self):
        [(key, ring, top)] = solids(district())
        self.assertEqual((key, top), ("A", 41))
        np.testing.assert_array_equal(ring, [[9, 5], [14, 5], [14, 1], [9, 1]])

    def test_rejects_truncation_and_malformed_extrusions(self):
        data = district()
        for invalid in (
            data[:8],
            data[:-1],
            data.replace(b"BIN", b"IMG"),
            data.replace(b"VEC3", b"VEC2"),
            data[:-48] + data[-96:-48],
        ):
            with self.assertRaises(ValueError):
                list(solids(invalid))

    def test_merged_roof_is_measured_for_each_lot(self):
        lots = np.array([sh.box(x, 0, x + 10, 10) for x in (0, 10, 30)])
        index, cover = best_overlap(
            lots, np.array([sh.box(1, 0, 18, 10), sh.box(0, 2, 4, 5)])
        )
        np.testing.assert_array_equal(index, [0, 0, -1])
        np.testing.assert_allclose(cover, [0.9, 0.8, 0])
        index, cover = best_overlap(lots, np.array([], dtype=object))
        np.testing.assert_array_equal(index, [-1] * 3)
        np.testing.assert_array_equal(cover, [0] * 3)

    def test_setbacks_do_not_fill_courtyards_or_bridge_gaps(self):
        lot = sh.box(0, 0, 10, 10)
        ring = roof_clip(lot, sh.box(-1, 3, 11, 14))
        self.assertTrue(lot.contains_properly(sh.Polygon(ring)))
        self.assertIsNone(roof_clip(lot, sh.box(0, 0, 1, 8)))
        self.assertIsNone(roof_clip(lot, lot - sh.box(2, 2, 8, 8)))
        self.assertIsNone(roof_clip(lot, lot - sh.box(4, -1, 6, 11)))

    def test_packing_orders_ids_and_preserves_signed_coordinates(self):
        lot = [[8, 1], [0, 1], [0, 9], [8, 9]]
        ring = np.array([[7, 2], [1, 2], [1, 8], [7, 8]])
        data = encode({"0000100": (lot, 23.71, ring), "0000023": (lot, 15, None)})
        self.assertEqual(len(data), 48)
        self.assertEqual(
            struct.unpack_from("<IIHHI", data), (23, signature(lot), 1500, 0, 0)
        )
        self.assertEqual(
            struct.unpack_from("<IIHHhh", data, 16),
            (100, signature(lot), 2371, 4, -100, 100),
        )
        with self.assertRaises(ValueError):
            encode({"001": (lot, 22, ring + 500)})
