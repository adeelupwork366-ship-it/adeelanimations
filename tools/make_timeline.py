#!/usr/bin/env python3
"""One-off helper: build a story timeline.ts with estimated word timings scaled to the real voice WAV.
Usage: python tools/make_timeline.py <marked_script.txt> <voice.wav> <out/timeline.ts>
Replace the estimates with engine/tools/timeline.py once Whisper word timings exist.
"""
import json, re, subprocess, sys

script, wav, out = sys.argv[1:4]
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]).decode())

# tokens: shot markers + words (keep punctuation attached to the word)
tokens, marks = [], {}
for raw in open(script, encoding='utf-8').read().split():
    m = re.fullmatch(r'\[(\w+)\]', raw)
    if m:
        marks[len(tokens)] = m.group(1)
    else:
        tokens.append(raw.replace('\u2014', '--'))

# weight ~ speaking time: characters + a little for punctuation pauses
def weight(w):
    core = re.sub(r'[^A-Za-z0-9\']', '', w)
    x = 0.55 + 0.085 * max(1, len(core))
    if w.endswith(('.', '!', '?')):
        x += 0.44
    elif w.endswith(','):
        x += 0.17
    elif w.endswith(':'):
        x += 0.22
    if w.endswith('--'):
        x += 0.22
    return x

ws = [weight(t) for t in tokens]
total = sum(ws)
scale = dur / total
starts, ends, t = [], [], 0.0
for x in ws:
    starts.append(round(t, 3))
    t += x * scale
    ends.append(round(min(t, dur), 3))
words = [[w, starts[i], ends[i]] for i, w in enumerate(tokens)]

shot_real = {}
for i, name in sorted(marks.items()):
    shot_real[name] = 0.0 if not shot_real else starts[i]

# captions: 1-3 words, hard break at sentence punctuation or a sizeable pause
caps, i = [], 0
while i < len(words):
    j = i
    while j + 1 < len(words) and j - i < 2 and not re.search(r'[,.!?;:]$|--$', words[j][0]) and (words[j + 1][1] - words[j][2]) < 0.3:
        j += 1
    caps.append([i, j])
    i = j + 1

J = lambda o: json.dumps(o)
src = f'''// GENERATED from the approved script; word timings estimated and scaled to the {dur:.2f}s voice.
// Swap for engine/tools/timeline.py output once Whisper word timings are available.
export const FPS = 30;
export const OLD_TOTAL = {round(dur * 30)};
export const WORDS: [string, number, number][] = {J(words)};
export const CAPS: [number, number][] = {J(caps)};
export const SHOT_START: Record<string, number> = {J({k: round(v * 30) for k, v in shot_real.items()})};
export const SHOT_REAL: Record<string, number> = {J(shot_real)};
export const WORDS_REAL = WORDS;
export const END_REAL = {dur:.2f};
export const VOICE_END = {dur:.3f};
export const WARP: [number, number][] = [[0, 0], [{dur:.3f}, {dur:.3f}]];
export const warp = (t: number) => t;
'''
open(out, 'w', encoding='utf-8').write(src)
print('shots', len(shot_real), 'words', len(words), 'caps', len(caps), 'dur', round(dur, 2))
print('shot starts:', {k: round(v, 2) for k, v in shot_real.items()})
