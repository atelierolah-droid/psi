import numpy as np
from scipy.signal import detrend, lfilter
from engine import x
import json

periods=np.geomspace(6,48,25)
scales=periods*(6+np.sqrt(38))/(4*np.pi)
n=len(x)
t=np.arange(n)
valid=np.minimum(t,n-1-t)[None,:]>=np.sqrt(2)*scales[:,None]
u=(np.arange(512)-256)[None,:]/scales[:,None]
kernels=np.fft.fft(np.fft.ifftshift((np.exp(6j*u)-np.exp(-18))*np.exp(-u*u/2)/np.sqrt(scales[:,None])/np.pi**.25,axes=1))
def norm(y):
    a=detrend(y,axis=-1)
    return a/a.std(axis=-1,keepdims=True)
def power(y):
    f=np.fft.fft(norm(y),512,axis=-1)
    return abs(np.fft.ifft(f[...,None,:]*kernels,axis=-1)[...,:n])**2

def run():
    assert valid.shape==(25,n) and not valid[:,0].any()
    assert abs(periods[power(np.sin(2*np.pi*t/24))[:,124].argmax()]-24)<1
    z=norm(x)
    rho=float(np.corrcoef(z[:-1],z[1:])[0,1])
    rng=np.random.default_rng(216031)
    ref=(1-rho*rho)/(1+rho*rho-2*rho*np.cos(2*np.pi/periods))
    def field(y):
        return np.where(valid,power(y)/ref[:,None],-1)
    a=field(x)
    maxima=[]
    for i in range(200):
        noise=rng.normal(size=(50,n+500))
        sims=lfilter([1],[1,-rho],noise,axis=1)[:,500:]
        maxima.extend(field(sims).max(axis=(1,2)))
    k,j=map(int,np.unravel_index(a.argmax(),a.shape))
    hits=int(np.sum(np.array(maxima)>=a[k,j]))
    summary=dict(rho=rho,peakPeriod=periods[k],month=j,peak=a[k,j],hits=hits,p=(hits+1)/10001,critical95=np.quantile(maxima,.95),critical99=np.quantile(maxima,.99),seed=216031,n=10000)
    print('WAVE',json.dumps(summary))
    out=dict(summary=summary,periods=periods.tolist(),power=[[None if v<0 else round(v,3) for v in row] for row in a])
    for key,v in out.items():print('MAPDATA',key,json.dumps(v))
    open('wave.json','w').write(json.dumps(out))
if __name__=='__main__':run()
