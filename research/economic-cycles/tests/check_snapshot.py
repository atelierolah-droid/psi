import json, math
from pathlib import Path
def check(a,b):
    if isinstance(a,dict):
        assert a.keys()==b.keys()
        for k in a: check(a[k],b[k])
    elif isinstance(a,list):
        assert len(a)==len(b)
        for x,y in zip(a,b):check(x,y)
    elif isinstance(a,float):assert math.isclose(a,b,abs_tol=1e-10,rel_tol=1e-10)
    else:assert a==b
check(*[json.loads(Path(f).read_text()) for f in ('computed.json','results/baseline.json')])
print('All archived values reproduced')
