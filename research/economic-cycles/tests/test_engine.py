import unittest
from engine import *
class Check(unittest.TestCase):
 def test_source(self):
    validate()
    self.assertEqual(len(set(d for d,_,_ in rows)),249)
 def test_replication(self):
    r=ratios(x)
    self.assertAlmostEqual(r[abs(r-psi).argmin()],1.324720497,9)
    self.assertEqual(int((abs(r/psi-1)<=.001).sum()),61)
 def test_extrema(self):
    self.assertEqual(extrema(np.array([1.,3.,3.,1.]),1),[])
    self.assertEqual(len(extrema(x,6)),11)
 def test_phases(self):
    y=surrogate(x,np.random.default_rng(42),1,'logit')[0]
    f=lambda z:abs(np.fft.rfft(np.log(z/(100-z))))
    np.testing.assert_allclose(f(x),f(y),atol=1e-10)
    self.assertFalse(np.allclose(x,y))
 def test_counts(self):
    self.assertEqual(test_tail(np.array([1.,2.,3.]),1.,3)['p'],.5)
 def test_origin(self):
    self.assertFalse(np.allclose(ratios(x+1),ratios(x)))
    np.testing.assert_allclose(stats(cycles(x+1)),stats(cycles(x)))
