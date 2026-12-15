import itertools
import unittest
from psi_math import PSI

def count(n, parts=(2,3)):
    a=[1]+[0]*n
    for k in range(1,n+1):
        a[k]=sum(a[k-p] for p in parts if k>=p)
    return a[n]

class CompositionTests(unittest.TestCase):
    def test_enumeration(self):
        for n in range(13):
            brute=sum(sum(w)==n for k in range(n//2+1) for w in itertools.product((2,3),repeat=k))
            self.assertEqual(count(n),brute)
    def test_growth(self):
        self.assertAlmostEqual(count(201)/count(200),PSI,places=12)
    def test_control(self):
        self.assertAlmostEqual(count(201,(1,2))/count(200,(1,2)),(1+5**.5)/2,places=12)
