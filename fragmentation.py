"""Ideal binary fragmentation; no empirical claims."""
from collections import Counter
import math
def exponent_counts(depth):
    if not isinstance(depth,int) or depth<0: raise ValueError("nonnegative integer depth required")
    c=Counter({0:1})
    for _ in range(depth):
        nxt=Counter()
        for k,v in c.items():
            nxt[k+2]+=v
            nxt[k+3]+=v
        c=nxt
    return dict(sorted(c.items()))
def random_control(depth,seed=42):
    import random
    rng=random.Random(seed)
    masses=[1.]
    for _ in range(depth):
        nxt=[]
        for m in masses:
            a=rng.uniform(.25,.75)
            nxt.extend((m*a,m*(1-a)))
        masses=nxt
    return masses
