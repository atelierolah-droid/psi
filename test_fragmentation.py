import unittest
from fragmentation import *
from psi_math import PSI
class FragmentationTests(unittest.TestCase):
    def test_counts(self):
        for d in range(12):
            c=exponent_counts(d)
            self.assertEqual(sum(c.values()),2**d)
            self.assertEqual(len(c),d+1)
            self.assertEqual(list(c.values()),[math.comb(d,k) for k in range(d+1)])
    def test_mass(self):
        for d in range(12):
            self.assertAlmostEqual(sum(v*PSI**-k for k,v in exponent_counts(d).items()),1)
    def test_control(self):
        a=random_control(8)
        self.assertAlmostEqual(sum(a),1)
        self.assertEqual(len(a),256)
        self.assertEqual(a,random_control(8))
