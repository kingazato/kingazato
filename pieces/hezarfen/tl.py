#!/usr/bin/env python3
"""Timing: shorten long pauses inside lines (voice/lN.mp3 -> voice/tN.mp3), place the lines, write voice/mix.json, src/words.js."""
import json, subprocess, os, re
os.chdir(os.path.dirname(os.path.abspath(__file__)))
PAUSE = {1: 0.34, 2: 0.24, 3: 0.24, 4: 0.36, 5: 0.32, 6: 0.36, 7: 0.34, 9: 0.34, 10: 0.32}; GAP = {2: 0.55, 4: 0.42, 5: 0.42, 6: 0.42, 7: 0.42, 8: 0.45, 9: 0.45, 10: 0.42, 11: 0.42}
norm = lambda s: re.sub(r"[^\wçğıöşüâîû]", '', s.replace('İ', 'i').replace('I', 'ı').lower())
t = 0.05; mix = []; words = []
for n in range(1, 12):
    W = json.load(open(f'voice/l{n}.json')); toks = open(f'voice/l{n}.txt').read().split(); keep = PAUSE.get(n, 0.42)
    cuts = []; out = []; sh = 0.0
    for i, (a, b, w) in enumerate(W):
        if i and n != 11 and a - W[i - 1][1] > keep + 0.1:
            c = a - W[i - 1][1] - keep; mid = (a + W[i - 1][1]) / 2 + 0.1; cuts.append((mid - c / 2, mid + c / 2)); sh += c
        out.append([a - sh, b - sh, toks[i]])
        assert norm(toks[i]) == norm(w), (toks[i], w)
    if cuts:
        segs = []; p = 0.0
        for a, b in cuts: segs.append((p, a)); p = b
        segs.append((p, None))
        fc = ';'.join(f'[0:a]atrim={a}' + (f':{b}' if b else '') + f',asetpts=PTS-STARTPTS,afade=t=in:d=0.01[s{i}]' for i, (a, b) in enumerate(segs)) + ';' + ''.join(f'[s{i}]' for i in range(len(segs))) + f'concat=n={len(segs)}:v=0:a=1[o]'
        subprocess.run(['ffmpeg', '-nostdin', '-y', '-loglevel', 'error', '-i', f'voice/l{n}.mp3', '-filter_complex', fc, '-map', '[o]', '-b:a', '96k', f'voice/t{n}.mp3'], check=True)
    else: subprocess.run(['cp', f'voice/l{n}.mp3', f'voice/t{n}.mp3'])
    if n > 1: t = round((prev + GAP.get(n, 0.42)) * 24) / 24
    mix.append([n, round(t, 3), 0, round(out[-1][1] + 0.35, 2)]); words += [[round(a + t, 3), round(b + t, 3), w, n] for a, b, w in out]
    print(n, round(t, 3), [(w, round(a + t, 2)) for a, b, w in out]); prev = t + out[-1][1]
print('end', prev, 'cut', (prev - 0.05) / 1.12 + 0.6)
json.dump(mix, open('voice/mix.json', 'w')); open('src/words.js', 'w').write('const HZ_WORDS = ' + json.dumps(words, ensure_ascii=False) + ';\n')
