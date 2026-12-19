import unittest
from functools import partial

import numpy as np
import shapely as sh
from driveway_survey import candidates, encode, plans
from planting import driveway_paths, planting


class DrivewayTest(unittest.TestCase):
    # The curb and the centerline run east-west in front of a 9 m wall.
    home = sh.box(0, 0, 9, 10, ccw=False)
    parcel = sh.box(0, -3, 9, 20)
    curb = ((1, -4), (4, -4))

    def hits(
        self,
        cuts=None,
        obstacles=(),
        homes=None,
        parcel=None,
        segment="300",
        center=-8,
        match=candidates,
    ):
        homes = [self.home] if homes is None else homes
        cuts = [self.curb] if cuts is None else cuts
        lines = [sh.LineString([(-10, center), (25, center)])] * len(homes)
        return list(
            match(
                np.array(homes),
                np.array(["300"] * len(homes)),
                np.array(cuts, dtype=float),
                np.array([segment] * len(cuts)),
                sh.STRtree(homes + list(obstacles)),
                np.array(lines),
                np.array([self.parcel if parcel is None else parcel] * len(homes)),
            )
        )

    def test_curb_projection(self):
        result = self.hits()
        self.assertEqual(len(result), 1)
        house, edge, center, width, cut, access, depth = result[0]
        self.assertEqual(depth, 4)
        self.assertEqual(access, 1)
        p, q = np.array(self.home.exterior.coords)[edge : edge + 2]
        self.assertEqual((house, width, cut), (0, 2.675, 0))
        np.testing.assert_allclose(p + center * (q - p) / 9, [2.5, 0])
        self.assertEqual(result, self.hits([self.curb[::-1]]))
        self.assertEqual(self.hits([[[0, -4], [5.4, -4]]])[0][3], 4.75)

    def test_crossing_and_conflicting_paths(self):
        self.assertEqual(self.hits(segment="999"), [])
        self.assertEqual(self.hits(center=-2), [])
        self.assertEqual(self.hits(parcel=sh.box(2, -4, 10, 15)), [])
        self.assertEqual(self.hits(obstacles=[sh.box(3.6, -3, 5, -2)]), [])
        self.assertEqual(self.hits([self.curb, [[5, -4], [8, -4]]]), [])

    def test_separate_foot_path(self):
        wing = sh.box(7, -2, 8, 0)
        self.assertEqual(self.hits(obstacles=[wing]), [])
        centered = [[[3, -4], [6, -4]]]
        self.assertEqual(self.hits(centered)[0][-2], 3)
        self.assertEqual(self.hits(centered, obstacles=[wing])[0][-2], 2)

    def test_angled_drive_must_clear_the_sidewalk_and_entrance(self):
        angled = partial(candidates, compact=True, angled=True)
        home = sh.box(0, 0, 5, 10, ccw=False)
        cut = [[[1, -4], [4, -4]]]
        regular = self.hits(cut, homes=[home], match=partial(candidates, compact=True))
        self.assertEqual(regular[0][-2], 0)
        result = self.hits(cut, homes=[home], match=angled)
        self.assertEqual(result[0][2:6], (3.2, 2.5, 0, 1))
        close = [[[1, -2.5], [4, -2.5]]]
        self.assertEqual(self.hits(close, homes=[home], match=angled)[0][-2], 0)
        self.assertEqual(
            self.hits(
                cut, homes=[home], match=angled, obstacles=[sh.box(2, -3, 2.4, -1)]
            ),
            [],
        )

    def test_compact_and_recessed_fronts(self):
        self.assertEqual(self.hits(), self.hits(match=plans))
        cut = [[[0.2, -4], [3.2, -4]]]
        narrow = sh.box(0, 0, 5, 9, ccw=False)
        self.assertEqual(self.hits(cut, homes=[narrow]), [])
        row = self.hits(cut, homes=[narrow], match=plans)
        self.assertEqual(len(row), 1)
        self.assertEqual(row[0][3:6], (2.5, 0, 1))
        # Only a vehicle can fit against the short front wall. The other
        # entrance is tucked back beside the projection.
        home = sh.Polygon([(0, 0), (0, 9), (8, 9), (8, 2), (3.6, 2), (3.6, 0)])
        row = self.hits(cut, homes=[home], match=plans)
        self.assertEqual(len(row), 1)
        self.assertEqual(row[0][1], 5)
        self.assertEqual(row[0][5], 0)
        self.assertFalse(
            self.hits(cut, homes=[home], match=plans, obstacles=[sh.box(3.6, -2, 8, 0)])
        )
        self.assertFalse(
            self.hits(cut, homes=[home], match=plans, obstacles=[sh.box(1, -2, 2, 0)])
        )
        self.assertFalse(
            self.hits(cut, homes=[home], match=plans, parcel=sh.box(0, 0, 4, 10))
        )
        self.assertFalse(self.hits(cut, homes=[home], match=plans, segment="400"))

    def test_no_trunk_in_driveway(self):
        ring = list(self.home.exterior.coords)[:-1]
        _, edge, center, width, _, access, depth = self.hits()[0]
        record = encode(edge, center, width, len(ring), access, depth)
        paths = driveway_paths([{"id": "0000055", "p": ring}], [(55, record)])
        np.testing.assert_allclose(sh.Polygon(paths[0]).bounds, [1.1625, -4, 3.8375, 0])
        kept, edits = planting(
            [[2.5, -2], [0, -2]],
            {((-10, -8), (25, -8)): 8},
            [ring],
            {"summit": {"drives": []}, "marks": [], "parking": []},
            {
                "features": {"drive": [], "aisle": []},
                "basins": [],
                "planting": [[20, -2]],
            },
            {"ground": {"service": []}, "trees": []},
            driveways=paths,
        )
        self.assertCountEqual(kept.tolist(), [[0, -2], [4.6, -2]])
        self.assertEqual(edits["remove"], {"0_-1": [[2.5, -2]]})

    def test_steeply_skewed_or_unusable_cuts(self):
        for points in [
            [[1, -5], [4, -3]],
            [[1, -4], [1, -4]],
            [[1, -4], [3, -4]],
            [[1, -4], [8, -4]],
            [[1, 1], [4, 1]],
            [[1, -16], [4, -16]],
        ]:
            with self.subTest(points=points):
                self.assertEqual(self.hits([points]), [])


if __name__ == "__main__":
    unittest.main()
