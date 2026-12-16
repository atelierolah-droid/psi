import json, calendar
from pathlib import Path
import numpy as np
from scipy.signal import find_peaks, detrend, periodogram
from scipy.ndimage import maximum_filter1d
from scipy.stats import binomtest

rows=json.loads(Path('data/fixed.json').read_text())
x=np.array([v for d,v,k in rows])
psi=1.324717957244746
controls={'ψ':psi,'φ':(1+5**.5)/2,'4:3':4/3,'5:4':1.25,'6:5':1.2,'√2':2**.5,'√3':3**.5,'∛2':2**(1/3),'e':np.e,'π':np.pi,'1+√2':1+2**.5}
controls.update({f'R{i+1}':v for i,v in enumerate(np.exp(np.random.default_rng(270126).uniform(np.log(1.2),np.log(1.5),8)))})
targets=np.array(list(controls.values()))
ii,jj=np.triu_indices(len(x),1)
def validate():
    assert len(x)==249 and len(ii)==30876 and np.all((x>0)&(x<100))
    for i,(d,v,k) in enumerate(rows):
        y,m=divmod(2006*12+2+i,12)
        assert k==11 and d==f'{y}-{m+1:02}-{calendar.monthrange(y,m+1)[1]:02}'
    assert abs(psi**3-psi-1)<1e-12

def ratios(v):
    return np.maximum(v[ii],v[jj])/np.minimum(v[ii],v[jj])

def extrema(v,w):
    high=maximum_filter1d(v,w*2+1)
    return [int(i) for i in np.flatnonzero(high==v) if w<=i<len(v)-w and np.count_nonzero(v[i-w:i+w+1]==v[i])==1]

def cycles(v,w=6):
    p=extrema(v,w)
    result=[]
    for a,b in zip(p,p[1:]):
        t=a+1+int(np.argmin(v[a+1:b]))
        if v[t]<min(v[a],v[b]):
            result.append(dict(start=a,trough=t,end=b,months=b-a,fall=t-a,rise=b-t,amplitude=float(v[b]-v[t])))
    return result

def relative(a,b):
    return max(a,b)/min(a,b)

def stats(c):
    if len(c)<2:return np.full(3,np.nan)
    pairs=[(a,b) for a,b in zip(c,c[1:]) if a['end']==b['start']]
    if not pairs:return np.full(3,np.nan)
    sets=[[relative(a[k],b[k]) for a,b in pairs] for k in ('months','amplitude')]
    sets.append([relative(a['fall'],a['rise']) for a in c])
    return np.array([np.mean(np.abs(np.log(np.array(z)/psi))) for z in sets])

def surrogate(v,rng,n,kind):
    y=np.log(v/(100-v)) if kind=='logit' else np.log(v)
    f=np.fft.rfft(y)
    phase=rng.uniform(-np.pi,np.pi,(n,len(f)))
    phase[:,0]=0
    if len(y)%2==0:phase[:,-1]=0
    z=np.fft.irfft(f*np.exp(1j*phase),n=len(v))
    return 100/(1+np.exp(-z)) if kind=='logit' else np.exp(z)

def test_tail(a,t,m):
    a=a[np.isfinite(a)]
    k=int((a<=t).sum())
    n=len(a)
    if not n:return None
    p=(k+1)/(n+1)
    return dict(n=n,hits=k,p=p,adjusted=min(1.,m*p),ci95=list(binomtest(k,n).proportion_ci()),ci99=list(binomtest(k,n).proportion_ci(.99)))

def spectrum():
    f,p=periodogram(detrend(x),window='hann',detrend=False,scaling='spectrum')
    ix=[int(i) for i in find_peaks(p)[0] if 1/83<=f[i]<=1/3]
    return [[1/f[i],p[i]] for i in sorted(ix,key=lambda i:-p[i])[:8]]

def run():
    validate()
    np.testing.assert_allclose(x*2196/25,np.rint(x*2196/25),atol=1e-8,rtol=0)
    r=ratios(x)
    out={}
    for name,q in controls.items():
        err=abs(r/q-1)
        j=err.argmin()
        out[name]=dict(q=q,i=int(ii[j]),j=int(jj[j]),ratio=r[j],error=err[j],hits001=int((err<=.001).sum()),hits01=int((err<=.01).sum()))
    result=dict(targets=out,top=[[int(ii[j]),int(jj[j]),r[j]] for j in np.argsort(abs(r/psi-1))[:3]],cycles=cycles(x),highs=extrema(x,6),lows=extrema(-x,6),spectrum=spectrum(),windows={w:len(cycles(x,w)) for w in [3,6,9,12]})
    observed=stats(result['cycles'])
    result['cycleTests']=[]
    for kind in ['logit','log','grid']:
        rng=np.random.default_rng(160126)
        errors=[];metrics=[]
        for v in surrogate(x,rng,10000,'logit' if kind=='grid' else kind):
            if kind=='grid':v=np.maximum(1,np.rint(v*2196/25))*25/2196
            a=np.sort(ratios(v))
            j=np.searchsorted(a,targets)
            errors.append(np.minimum(abs(a[np.maximum(0,j-1)]/targets-1),abs(a[np.minimum(len(a)-1,j)]/targets-1)))
            if kind=='logit':metrics.append(stats(cycles(v)))
        for rec,col in zip(out.values(),np.array(errors).T):
            rec[kind]=test_tail(col,rec['error']+1e-12,len(controls))
        if metrics:
            for label,t,col in zip(['duration','amplitude','riseFall'],observed,np.array(metrics).T):
                result['cycleTests'].append(dict(metric=label,error=t,**test_tail(col,t,3)))
    result['histogram']=np.histogram(r,bins=np.linspace(1,2,51))[0].tolist()
    return result
if __name__=='__main__':
    data=run()
    Path('computed.json').write_text(json.dumps(data,ensure_ascii=False,allow_nan=False))
    for k,v in data.items():print('RESULT',k,json.dumps(v,ensure_ascii=False,allow_nan=False))
