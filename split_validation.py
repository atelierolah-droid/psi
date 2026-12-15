"""Paired daughter masses: fixed candidate likelihoods under known Gaussian log-ratio error."""
import math
from statistics import mean, NormalDist
from psi_math import PSI
CANDIDATES={"plastic":PSI,"four_thirds":4/3,"golden":(1+5**.5)/2}
def compare(pairs,sigma):
    if not math.isfinite(sigma) or sigma<=0: raise ValueError("positive known log-ratio uncertainty required")
    x=[]
    for a,b in pairs:
        if not all(math.isfinite(v) and v>0 for v in (a,b)): raise ValueError("positive finite masses required")
        x.append(math.log(a)-math.log(b))
    if not x: raise ValueError("empty sample")
    m=mean(x)
    scores={k:sum(((v-math.log(r))/sigma)**2 for v in x) for k,r in CANDIDATES.items()}
    se=sigma/math.sqrt(len(x))
    ci=(m-1.96*se,m+1.96*se)
    return {"n":len(x),"ratio":math.exp(m),"ci95":tuple(map(math.exp,ci)),"chi_square":scores,"compatible":[k for k,r in CANDIDATES.items() if ci[0]<=math.log(r)<=ci[1]]}
def required_n(sigma,alpha=.05,power=.8):
    if not math.isfinite(sigma) or sigma<=0 or not 0<alpha<1 or not .5<power<1: raise ValueError("invalid design")
    z=NormalDist()
    delta=abs(math.log(4/3)-math.log(PSI))
    return math.ceil(((z.inv_cdf(1-alpha/2)+z.inv_cdf(power))*sigma/delta)**2)
