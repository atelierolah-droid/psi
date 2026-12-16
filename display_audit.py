"""Paired display sensitivity study, protocol 007. No human data."""
import json
import math
from random import Random
from psi_math import PSI

TARGETS = math.log(PSI), math.log(4/3)

def gaps(widths, groups):
    centers = sorted(sum(math.log(widths[i]) for i in g)/len(g) for g in groups)
    return [b-a for a,b in zip(centers, centers[1:])]

def winner(values):
    delta = sum(values)/len(values) - sum(TARGETS)/2
    return 0 if abs(delta)<1e-12 else (1 if delta>0 else -1)

def simulate(n=20000):
    rng = Random(16012026)
    rows = [dict(span=r, dpr=d, eligible=0, ties=0, toPsi=0, to43=0)
            for r in (4,5,6) for d in (1,2,3)]
    for _ in range(n):
        u = [rng.random() for _ in range(36)]
        groups = [[] for _ in range(6)]
        for i,v in enumerate(u):
            groups[int(6*v)].append(i)
        if not all(groups):
            continue
        for offset,span in enumerate((4,5,6)):
            widths = [60*span**(v-1) for v in u]
            nominal = winner(gaps(widths,groups))
            for row in rows[3*offset:3*offset+3]:
                d = row['dpr']
                rounded = winner(gaps([round(x*d)/d for x in widths],groups))
                row['eligible'] += 1
                if not nominal or not rounded:
                    row['ties'] += 1
                elif rounded != nominal:
                    row['toPsi' if rounded<0 else 'to43'] += 1
    return rows

if __name__ == '__main__':
    print('DISPLAY', json.dumps(simulate()))
