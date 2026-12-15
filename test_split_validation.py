import unittest
from split_validation import *
class SplitTests(unittest.TestCase):
    def test_ambiguous(self): self.assertEqual(set(compare([(PSI,1)],.02)["compatible"]),{"plastic","four_thirds"})
    def test_precise(self): self.assertEqual(compare([(PSI,1)]*100,.01)["compatible"],["plastic"])
    def test_power(self): self.assertGreater(required_n(.02),required_n(.01))
    def test_invalid(self):
        with self.assertRaises(ValueError): compare([(0,1)],.01)
