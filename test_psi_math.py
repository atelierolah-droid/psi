import unittest
from psi_math import *
class Mathematics(unittest.TestCase):
    def test_root(self): self.assertAlmostEqual(PSI**3,PSI+1,places=14)
    def test_identity(self): self.assertAlmostEqual(PSI**-2+PSI**-3,1,places=14)
    def test_padovan(self): self.assertEqual(sequence(10),[1,1,1,2,2,3,4,5,7,9])
    def test_perrin(self): self.assertEqual(perrin(8),[3,0,2,3,2,5,5,7])
    def test_convergence(self):
        a=sequence(200); self.assertAlmostEqual(a[-1]/a[-2],PSI,places=12)
    def test_generalization(self): self.assertAlmostEqual(root(2),(1+5**.5)/2)
    def test_invalid(self):
        with self.assertRaises(ValueError): deviation(1,0)
    def test_deviation(self): self.assertAlmostEqual(deviation(PSI,1),0)
