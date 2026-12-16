"""Exploratory one-month hindcast. Revised fixed scores only. No live forecasts."""
import json, math, random, statistics as st
from pathlib import Path
data=json.loads(Path('research/economic-cycles/data/fixed.json').read_text())
x=[v for _,v,k in data]
assert len(x)==249 and all(k==11 for _,v,k in data)
p=1.324717957244746
a=p**-2
assert abs(a+p**-3-1)<1e-12
def predict(y):
    last,prior=y[-1],y[-2]
    u,v=y[:-1],y[1:]
    m=st.mean(u)
    slope=sum((r-m)*s for r,s in zip(u,v))/sum((r-m)**2 for r in u)
    return dict(persistence=last,ar1=st.mean(v)+slope*(last-m),
        psi=last+(p-1)*(last-prior),third=last+(last-prior)/3,
        smooth=a*last+(1-a)*prior,equal=(last+prior)/2,w60=.6*last+.4*prior,w70=.7*last+.3*prior,w75=.75*last+.25*prior,
        padovan=a*prior+(1-a)*y[-3])
loss=[]
for i in range(120,len(x)):
    loss.append({k:min(100,max(0,v))-x[i] for k,v in predict(x[:i]).items()})
def metrics(rows):
    return {k:[round(st.mean(abs(r[k]) for r in rows),4),round(math.sqrt(st.mean(r[k]**2 for r in rows)),4)] for k in rows[0]}
print('RESULT',data[120][0],len(loss),metrics(loss))
for start in (0,43,86):print('PERIOD',data[120+start][0],metrics(loss[start:start+43]))
rng=random.Random(161226)
for control in ['persistence','ar1','equal','w60','w70','w75']:
    d=[abs(r['smooth'])-abs(r[control]) for r in loss]
    n=len(d)
    draws=sorted(st.fmean([d[(s+j)%n] for s in rng.choices(range(n),k=11) for j in range(12)][:n]) for _ in range(10000))
    print('DELTA',control,st.mean(d),draws[249],draws[9749])
