from datetime import date
import unittest

from planting import planting
from tree_age import young_trees


class TreeAgeTest(unittest.TestCase):
    def test_unique_dated_small_trunks(self):
        db = []
        for i, (d, size) in enumerate(
            [
                ("2026-12-05", 3),
                ("2021-12-05", 3),
                ("2026-12-27", 3),
                ("2026-05-06", 9),
                (None, 0),
                ("2024-09-11", 6),
                ("2025-09-04", 4),
                ("2026-02-01", 3),
                ("2026-07-04", 0),
            ]
        ):
            db.append(dict(treeid=str(i), planteddate=d, mapdbh=str(size)))
        positions = [[i, 5] for i in range(len(db))]
        positions[6] = positions[7]
        self.assertEqual(
            young_trees(db, positions, date(2026, 12, 19)),
            [[0, 0, 5, 0], [5, 5, 5, 27]],
        )

    def test_age_follows_relocation_but_not_removed_trunk(self):
        _, edits = planting(
            [[251, 15], [261, 14], [267, 16], [300, 12]],
            {((261, 0), (261, 24)): 8},
            [[[250, 0], [255, 0], [255, 30], [250, 30]]],
            {"summit": {"drives": []}, "marks": [], "parking": []},
            {
                "features": {"drive": [], "aisle": []},
                "basins": [],
                "planting": [[330, 10]],
            },
            {"ground": {"service": []}, "trees": [], "lots": []},
            ages=[[1, 251, 15, 8], [2, 261, 14, 27], [3, 300, 12, 53], [4, 289, 8, 21]],
        )
        self.assertEqual(
            edits["young"], {"0_0": [[249.2, 15, 8]], "1_0": [[300, 12, 53]]}
        )
