#!/usr/bin/env python3
"""Build contact sheets from every-Nth rendered PNG frames (5x4, timestamp burned in)."""
import os, sys
from PIL import Image, ImageDraw

src, out = sys.argv[1], sys.argv[2]
every = float(sys.argv[3]) if len(sys.argv) > 3 else 0.5
os.makedirs(out, exist_ok=True)
files = sorted(f for f in os.listdir(src) if f.lower().endswith('.png'))
thumbs = []
for f in files:
    im = Image.open(os.path.join(src, f)).convert('RGB')
    w = 180
    h = round(im.height * w / im.width)
    thumbs.append((f, im.resize((w, h))))
n = 20
for s in range(0, len(thumbs), n):
    chunk = thumbs[s:s + n]
    w, h = chunk[0][1].size
    sheet = Image.new('RGB', (5 * w, 4 * h), 'black')
    d = ImageDraw.Draw(sheet)
    for k, (name, im) in enumerate(chunk):
        x, y = (k % 5) * w, (k // 5) * h
        sheet.paste(im, (x, y))
        d.rectangle([x, y, x + 56, y + 15], fill='black')
        d.text((x + 2, y + 1), f'{int(name[1:5]) / 30:.1f}s', fill='yellow')
    p = os.path.join(out, f'sheet_{s // n:02d}.jpg')
    sheet.save(p, quality=88)
    print(p)
print(len(thumbs), 'frames ->', len(range(0, len(thumbs), n)), 'sheets')
