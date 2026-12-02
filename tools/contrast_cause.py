#!/usr/bin/env python3
"""Find the CAUSE of the contrast gap: percentiles and face/highlight/shadow samples."""
import os, sys
import numpy as np
from PIL import Image

W, H = 360, 640

def sample(d, n=20):
    fs = sorted(f for f in os.listdir(d) if f.lower().endswith('.png'))
    idx = np.linspace(0, len(fs)-1, n, dtype=int)
    return [os.path.join(d, fs[i]) for i in idx]

def stats(files):
    ps, whites, blacks, mids = [], [], [], []
    for p in files:
        a = np.asarray(Image.open(p).convert('RGB').resize((W,H))).astype(np.float32)/255
        y = 0.2126*a[:,:,0]+0.7152*a[:,:,1]+0.0722*a[:,:,2]
        ps.append([np.percentile(y, q)*100 for q in (1,5,10,25,50,75,90,95,99)])
        whites.append((y > 0.92).mean()*100)
        blacks.append((y < 0.08).mean()*100)
        mids.append(((y > 0.28) & (y < 0.72)).mean()*100)
    return dict(p1=np.mean([p[0] for p in ps]), p5=np.mean([p[1] for p in ps]),
                p10=np.mean([p[2] for p in ps]), p25=np.mean([p[3] for p in ps]),
                p50=np.mean([p[4] for p in ps]), p75=np.mean([p[5] for p in ps]),
                p90=np.mean([p[6] for p in ps]), p95=np.mean([p[7] for p in ps]),
                p99=np.mean([p[8] for p in ps]), nearwhite=np.mean(whites),
                nearblack=np.mean(blacks), midtones=np.mean(mids))

for name, d in zip(['ref1','ref2','ours'], sys.argv[1:4]):
    s = stats(sample(d))
    print(name, ' '.join(f'{k}={v:6.2f}' for k,v in s.items()))
