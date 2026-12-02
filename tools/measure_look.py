#!/usr/bin/env python3
"""Measure look metrics for reference and ours. No opinions, only numbers.
usage: python tools/measure_look.py <dir_ref1> <dir_ref2> <dir_ours>
All frames are normalised to 360x640 before measuring.
"""
import os, sys, json
import numpy as np
from PIL import Image
from scipy import ndimage

W, H = 360, 640

def load(path):
    im = Image.open(path).convert('RGB').resize((W, H))
    return np.asarray(im).astype(np.float32) / 255.0

def metrics(path):
    a = load(path)
    y = 0.2126*a[:,:,0] + 0.7152*a[:,:,1] + 0.0722*a[:,:,2]
    mx, mn = a.max(2), a.min(2)
    sat = np.where(mx > 1e-6, (mx-mn)/np.maximum(mx, 1e-6), 0)
    bright = float(y.mean()*100)
    shadow = float((y < 0.28).mean()*100)
    saturation = float(sat.mean()*100)
    contrast = float((np.percentile(y, 90)-np.percentile(y, 10))*100)
    # ink runs: short dark horizontal runs bordered by bright pixels
    dark = y < 0.26
    runs = []
    for r, row in enumerate(dark):
        d = np.diff(np.r_[False, row, False].astype(np.int8))
        for s, e in zip(np.where(d == 1)[0], np.where(d == -1)[0]):
            L = int(e-s)
            if 1 <= L <= 10 and s > 0 and e < W and y[r, s-1] > 0.48 and y[r, e] > 0.48:
                runs.append(L)
    line = float(np.median(runs)) if runs else float('nan')
    # white ball heads: bright, low-saturation blobs of plausible head size
    mask = (y > 0.78) & (sat < 0.10)
    lab, n = ndimage.label(mask)
    objs = ndimage.find_objects(lab)
    heads = []
    for i, sl in enumerate(objs, 1):
        if sl is None: continue
        area = int((lab[sl] == i).sum())
        if 250 <= area <= 9000:
            h = sl[0].stop-sl[0].start; w = sl[1].stop-sl[1].start
            if 12 <= w <= 150 and 12 <= h <= 150 and 0.55 <= w/h <= 1.6:
                heads.append((w/h, h/H*100))
    roundness = float(np.median([x[0] for x in heads])) if heads else float('nan')
    headsize = float(np.median([x[1] for x in heads])) if heads else float('nan')
    return dict(brightness=bright, shadow=shadow, saturation=saturation, contrast=contrast,
                line=line, roundness=roundness, headsize=headsize, heads=len(heads))

def sample(d, n=20):
    fs = sorted(f for f in os.listdir(d) if f.lower().endswith('.png'))
    if len(fs) <= n: return [os.path.join(d, f) for f in fs]
    idx = np.linspace(0, len(fs)-1, n, dtype=int)
    return [os.path.join(d, fs[i]) for i in idx]

sets = {name: sample(d) for name, d in zip(['ref1','ref2','ours'], sys.argv[1:4])}
rows = {}
for name, files in sets.items():
    ms = [metrics(f) for f in files]
    rows[name] = {k: float(np.nanmean([m[k] for m in ms])) for k in ms[0] if k != 'heads'}
    rows[name]['heads'] = float(np.mean([m['heads'] for m in ms]))

keys = ['brightness','shadow','saturation','contrast','line','roundness','headsize']
print('metric'.ljust(12), 'ref1'.rjust(9), 'ref2'.rjust(9), 'ref-avg'.rjust(9), 'ours'.rjust(9), 'diff'.rjust(9))
for k in keys:
    r = (rows['ref1'][k]+rows['ref2'][k])/2
    o = rows['ours'][k]
    print(k.ljust(12), *[f'{rows[n][k]:9.2f}' for n in ['ref1','ref2']], f'{r:9.2f}', f'{o:9.2f}', f'{o-r:+9.2f}')
print('heads/frame'.ljust(12), f"{rows['ref1']['heads']:9.2f}", f"{rows['ref2']['heads']:9.2f}", '', f"{rows['ours']['heads']:9.2f}")
json.dump({k: rows[k] for k in rows}, open(os.path.join(os.path.dirname(sys.argv[3]), 'measure.json'), 'w'), indent=2)
