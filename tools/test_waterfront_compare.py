import unittest
from waterfront_compare import score


class Comparison(unittest.TestCase):
    def test_sparse_images_need_review(self):
        self.assertIsNone(score(b'0 0 120 0'))
        self.assertIsNone(score(b'120 0 20 3'))

    def test_bidirectional(self):
        self.assertEqual(score(b'100 100 200 200'), 0)
        self.assertEqual(score(b'100 100 200 0'), 0.5)
        self.assertEqual(score(b'200 0 100 100'), 0.5)
        self.assertEqual(score(b'100 0 100 0'), 1)
