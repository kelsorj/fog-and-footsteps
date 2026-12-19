import unittest

import numpy as np

from neighborhoods import low_structures
from shallow_survey import cap


class ShallowSurvey(unittest.TestCase):
    def test_cap_at_highest_corner_requires_two_samples(self):
        train = np.full(10, 11.9)
        held = np.full(30, 12.1)

        def measure(a=train, b=held, high=10.5, peak=5):
            return cap(10, 1.5, peak, 10, high, a, b)

        self.assertEqual(measure()["height"], 1.4)
        self.assertIsNone(measure(train[:-1]))
        self.assertIsNone(measure(train, held[:-1]))
        self.assertIsNone(measure(train, held + 1))
        self.assertIsNone(measure(high=12))
        self.assertIsNone(measure(peak=10))
        self.assertIsNone(measure(np.r_[train, 17]))
        self.assertIsNone(measure(train, np.r_[held, [17] * 4]))
        self.assertIsNone(measure(train - 2, held - 2))
        self.assertEqual(measure(train + 0.7, held + 0.5)["height"], 2)

    def test_large_peak_needs_exact_extra_record(self):
        p = [[1, 1], [1, 3], [3, 3], [3, 1]]
        lot = dict(id="1", sourceId="shed", p=p, base=10, top=19)
        row = dict(sf16_bldgid="sf.shed", gnd_min_m=10, hgt_median_m=1.5, peak_1st_m=16)
        record = {"1": dict(source=[10, 19, p], height=1.4, median=1.5, peak=6)}

        def install(b=lot, r=row):
            return low_structures([[r]], [b], {"1": [42, 11.5, 1, 7.5]}, shallow=record)

        self.assertEqual(install(), {"1": 1.4})
        self.assertEqual(low_structures([[row]], [lot], dense=record), {})
        self.assertEqual(install(dict(lot, p=p[::-1])), {})
        self.assertEqual(install(dict(lot, top=18)), {})
        self.assertEqual(install(r=dict(row, peak_1st_m=15)), {})
        self.assertEqual(install(r=dict(row, hgt_median_m=1.6)), {})
