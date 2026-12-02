#!/usr/bin/env python3
"""Cause check for shadow area: 3x3 grid darkness, ref vs ours."""
import os, sys
import numpy as np
from PIL import Image

def sample(d, n=20):
    fs = sorted(f for f in os.listdir(d) if f.lower().endswith('.png'))
    i = np.linspace(0, len(fs)-1, n, dtype=int)
    return [os.path.join(d, fs[k]) for k in i]

def grid(files):
    out = np.zeros((3,3))
    for p in files:
        a = np.asarray(Image.open(p).convert('RGB').resize((360,640))).astype(np.float32)/255
        y = .2126*a[:,:,0]+.7152*a[:,:,1]+.0722*a[:,:,2]
        for r in range(3):
            for c in range(3):
                z = y[r*640//3:(r+1)*640//3, c*360//3:(c+1)*360//3]
                out[r,c] += (z < 0.28).mean()
    return out/len(files)*100

for name, d in zip(['ref1','ref2','v2','v3'], sys.argv[1:5]):
    g = grid(sample(d))
    print(name, 'mean', f'{g.mean():5.1f}')
    for row in g: print('   ', ' '.join(f'{x:5.1f}' for x in row))
