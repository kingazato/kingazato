"""Narration: Kokoro-82M (Apache-2.0, runs offline, free) -> per-line wav, word timings, timeline.json, .srt
usage: python audio/tts.py episodes/cavemen/demo.json <model_dir>"""
import sys, json, re, pathlib, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from faster_whisper import WhisperModel
from scipy.signal import butter, sosfilt, resample_poly
ep = json.load(open(sys.argv[1])); M = pathlib.Path(sys.argv[2]); out = pathlib.Path('out') / ep['id']; out.mkdir(parents=True, exist_ok=True)
SR = 48000; tts = Kokoro(str(M / 'kokoro.onnx'), str(M / 'voices.bin')); asr = WhisperModel(str(M / 'whisper'), compute_type='int8')
norm = lambda w: re.sub(r'[^a-z0-9]', '', w.lower())

def master(x):  # warm and close: low cut, slight body and air, gentle levelling. No robotic hard gating.
    x = resample_poly(x, 2, 1); x = sosfilt(butter(2, 75, 'hp', fs=SR, output='sos'), x)
    x = x + .22 * sosfilt(butter(2, [140, 320], 'bp', fs=SR, output='sos'), x) + .28 * sosfilt(butter(2, [4500, 11000], 'bp', fs=SR, output='sos'), x)
    env = np.sqrt(sosfilt(butter(1, 9, 'lp', fs=SR, output='sos'), x ** 2).clip(1e-9)); g = np.minimum(1, (.1 / env) ** .35)
    x = x * g; return x * .7 / np.abs(x).max()

def align(text, tim, off, audio):
    """word times from the model's own phoneme durations (exact); digit/hyphen words are re-joined"""
    words = text.split(); groups, cur = [], []
    for x in tim:
        if x.phoneme.strip() == '' or x.phoneme in '.,!?…:;—':
            if cur: groups.append(cur); cur = []
        else: cur.append(x)
    if cur: groups.append(cur)
    n = [len([p for p in w.split('-') if norm(p)]) for w in words]
    if len(groups) == len(words): n = [1] * len(words)
    seg = asr.transcribe(resample_poly(audio, 1, 3).astype('float32'), language='en', beam_size=5)[0]; heard = ' '.join(x.text.strip() for x in seg)
    if sum(n) != len(groups):  # espeak sometimes fuses small words: share the time by length
        a, b, L = groups[0][0].start, groups[-1][-1].end, [len(w) + 1 for w in words]; c = np.cumsum([0] + L) / sum(L) * (b - a) + a; print('  (proportional timing)', text)
        return words, [[c[i] - off, c[i + 1] - off] for i in range(len(words))], heard
    t, i = [], 0
    for k in n: t.append([groups[i][0].start - off, groups[i + k - 1][-1].end - off]); i += k
    return words, t, heard

shots, heard_all = [], []
for s in ep['shots']:
    parts, words, pos = [], [], 0.0
    for l in s['lines']:
        a, _, tim = tts.create_timed(l['t'], ep['voice'], l.get('s', 1.0)); a = master(a); act = np.nonzero(np.abs(a) > .012)[0]; o = max(0, act[0] - 960); a = a[o:act[-1] + 3400]; a[-1200:] *= np.linspace(1, 0, 1200)
        w, t, h = align(l['t'], tim, o / SR, a); heard_all.append((l['t'], h))
        words += [dict(w=x, a=round(pos + p[0], 3), b=round(pos + p[1], 3)) for x, p in zip(w, t)]
        p = int(l.get('p', .2) * SR); parts += [a, np.zeros(p)]; pos += (len(a) + p) / SR
    shots.append(dict(id=s['id'], day=s['day'], run=s.get('run'), audio=np.concatenate(parts), words=words, speech=pos))
total = ep['duration'] - ep['cover']; slack = total - sum(s['speech'] for s in shots); print(f"speech {total - slack:.2f}s, slack {slack:.2f}s")
if slack < 0: sys.exit('Narration is longer than the target duration: shorten the script or raise the speed')
# spare time becomes breathing room, weighted to the shots that asked for it ("pad")
W = [next(x for x in ep['shots'] if x['id'] == s['id']).get('pad', 1) for s in shots]; t = ep['cover']; mix = np.zeros(int(ep['duration'] * SR)); tl = []
for s, w in zip(shots, W):
    d = round((s['speech'] + slack * w / sum(W)) * 30) / 30; lead = min(.12, slack * w / sum(W) * .3); i = int((t + lead) * SR); a = s['audio'][:len(mix) - i]; mix[i:i + len(a)] += a
    tl.append(dict(id=s['id'], day=s['day'], run=s['run'], start=round(t, 4), dur=round(d, 4), words=[dict(w=x['w'], a=round(x['a'] + t + lead, 3), b=round(x['b'] + t + lead, 3)) for x in s['words']])); t += d
tl[-1]['dur'] = round(ep['duration'] - tl[-1]['start'], 4)
sf.write(out / 'voice.wav', mix, SR, subtype='PCM_16')
# captions: one sentence at a time, split into even pieces of at most 7 words (no orphans)
caps = []
for s in tl:
    cur = []
    for w in s['words']:
        cur.append(w)
        if (re.search(r'[.!?]$', w['w']) and not w['w'].endswith('...')) or w is s['words'][-1]:
            n = -(-len(cur) // 7); k = -(-len(cur) // n); caps += [cur[i:i + k] for i in range(0, len(cur), k)]; cur = []
C = [dict(a=c[0]['a'], b=max(c[-1]['b'] + .12, c[0]['a'] + .5), words=c) for c in caps]
for x, y in zip(C, C[1:]): x['b'] = min(x['b'] + .15, y['a'])
json.dump(dict(id=ep['id'], width=ep['width'], height=ep['height'], fps=30, duration=ep['duration'], cover=ep['cover'], shots=tl, captions=C), open(out / 'timeline.json', 'w'), indent=1)
f = lambda t: f"{int(t//3600):02}:{int(t//60%60):02}:{int(t%60):02},{int(round(t%1*1000))%1000:03}"
open(out / f"{ep['id']}.en.srt", 'w').write('\n'.join(f"{i+1}\n{f(c['a'])} --> {f(c['b'])}\n{' '.join(w['w'] for w in c['words'])}\n" for i, c in enumerate(C)))
for a, b in heard_all: print(' said:', a, '\n   heard:', b)
