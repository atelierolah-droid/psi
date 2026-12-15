"""Mathematical baseline, independent of empirical claims."""
import math

def root(n=3):
    if not isinstance(n,int) or n<2: raise ValueError("n >= 2 required")
    lo,hi=1.0,2.0
    for _ in range(60):
        m=(lo+hi)/2
        if n*math.log(m)>math.log1p(m): hi=m
        else: lo=m
    return (lo+hi)/2

PSI=root()
def sequence(count, initial=(1,1,1)):
    if not isinstance(count,int) or count<0: raise ValueError("nonnegative count required")
    a=list(initial)
    if len(a)!=3: raise ValueError("three seeds required")
    while len(a)<count: a.append(a[-2]+a[-3])
    return a[:count]

def perrin(count): return sequence(count,(3,0,2))

def deviation(a,b):
    if not all(math.isfinite(x) and x>0 for x in (a,b)): raise ValueError("positive finite measurements required")
    return abs(a/b/PSI-1)*100
