#!/usr/bin/env python3
"""Cause check: saturation by luminance zone + zone occupancy, v1 vs v2 vs refs."""
import os, sys
import numpy as np
from PIL import Image

W, H = 360, 640
BANDS = [(0, .25), (.25, .5), (.5, .75), (.75, 1.01)]

def sample(d, n=20):
    fs = sorted(f for f in os.listdir(d) if f.lower().endswith('.png'))
    i = np.linspace(0, len(fs)-1, n, dtype=int)
    return [os.path.join(d, fs[k]) for k in i]

def zones(files):
    occ, sat = np.zeros(4), np.zeros(4)
    for p in files:
        a = np.asarray(Image.open(p).convert('RGB').resize((W,H))).astype(np.float32)/255
        y = .2126*a[:,:,0]+.7152*a[:,:,1]+.0722*a[:,:,2]
        mx, mn = a.max(2), a.min(2)
        s = np.where(mx > 1e-6, (mx-mn)/np.maximum(mx,1e-6), 0)
        for i,(lo,hi) in enumerate(BANDS):
            m = (y>=lo)&(y<hi)
            occ[i] += m.mean()
            sat[i] += (s[m].mean() if m.any() else 0)
    return occ/len(files), sat/len(files)

for name, d in zip(['ref1','ref2','v1','v2'], sys.argv[1:5]):
    o, s = zones(sample(d))
    print(name, 'occupancy', ' '.join(f'{x*100:5.1f}' for x in o),
          ' sat', ' '.join(f'{x*100:5.1f}' for x in s))
