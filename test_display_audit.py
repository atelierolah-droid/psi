import unittest
from display_audit import TARGETS, gaps, winner, simulate

class DisplayTest(unittest.TestCase):
    def test_loss(self):
        for values in ([.1,.2,.3],[.08,.44,.33],[.4,.31,.16],[.29,.29]):
            a,b = [sum((v-x)**2 for v in values) for x in TARGETS]
            self.assertEqual(winner(values),1 if a>b else -1)
        self.assertEqual(winner([sum(TARGETS)/2]),0)

    def test_interior(self):
        groups = [[0],[1],[2]]
        a,b = [gaps([1,x,1.8],groups) for x in (1.01,1.35)]
        self.assertNotEqual(a,b)
        self.assertAlmostEqual(sum(a),sum(b))
        self.assertEqual(winner(a),winner(b))

    def test_pairing(self):
        rows = simulate(100)
        self.assertEqual(len(rows),9)
        self.assertEqual(len({r['eligible'] for r in rows}),1)
        self.assertGreater(rows[0]['eligible'],0)
        self.assertEqual(rows,simulate(100))
