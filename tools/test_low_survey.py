import unittest

import numpy as np

from low_survey import estimate
from neighborhoods import low_structures


class LowSurvey(unittest.TestCase):
    def test_independent_sample_and_grade(self):
        # Ground rises by 30 cm between the city datum and high edge.
        fit = np.full(8, 1.9)
        check = np.full(25, 2.1)
        result = estimate(1.5, 2.4, 0, 0.3, fit, check)
        self.assertEqual(result["height"], 1.6)
        self.assertEqual(result["check"], [25, 2.1, 2.1])
        self.assertIsNone(estimate(1.5, 2.4, 0, 0.3, fit[:-1], check))
        self.assertIsNone(estimate(1.5, 2.4, 0, 0.3, fit, check[:-1]))
        self.assertIsNone(estimate(1.5, 2.4, 0, 0.3, fit, check - 1))
        self.assertIsNone(estimate(1.5, 2.4, 0, 1.4, fit, check))
        self.assertIsNone(estimate(1.5, 4, 0, 0.3, fit, check))
        self.assertIsNone(estimate(1.5, 2.4, 0, 0.3, fit, np.r_[check, [6, 6, 6]]))

    def test_record_belongs_to_exact_source(self):
        p = [[0, 0], [1, 0], [1, 2], [0, 2]]
        lot = dict(id="shed", p=p, base=2, top=11)
        city = dict(sf16_bldgid="sf.shed", hgt_median_m=1.2, peak_1st_m=5, gnd_min_m=2)
        record = dict(source=[2, 11, p], median=1.2, peak=3, height=1.4)

        def resolve(b=lot, row=city, match=record):
            return low_structures([[row]], [b], dense={"shed": match})

        self.assertEqual(resolve(), {"shed": 1.4})
        self.assertEqual(resolve(dict(lot, top=6)), {})
        self.assertEqual(resolve(dict(lot, p=p[:-1] + [[0, 3]])), {})
        self.assertEqual(resolve(row=dict(city, hgt_median_m=1.6)), {})
        self.assertEqual(resolve(row=dict(city, peak_1st_m=8)), {})
        self.assertEqual(resolve(match=dict(record, height=9)), {})
