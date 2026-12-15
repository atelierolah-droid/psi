import unittest
import math
from psi_math import PSI
class BranchingTests(unittest.TestCase):
    def test_conservation(self):
        self.assertAlmostEqual(PSI**-2+PSI**-3,1)
    def test_dimension(self):
        for d in (1,2,3):
            q=PSI**(1/d)
            self.assertAlmostEqual(q**(-2*d)+q**(-3*d),1)
    def test_not_linear_volume(self):
        self.assertLess(PSI**-6+PSI**-9,1)
