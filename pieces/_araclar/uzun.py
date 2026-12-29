#!/usr/bin/env python3
"""python3 uzun.py <parça> — uzun video sesleri. metin.txt: her satır bir replik; "K|" kuzgun, "B|" bölüm başı (önünde uzun es). Son satır son.mp3 olarak eklenir. voice/, src/words.js, voice/plan.json yazar."""
import sys, os, subprocess, shutil, json, re
from concurrent.futures import ThreadPoolExecutor
P = sys.argv[1]; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = f'{R}/{P}'; Z = f'{R}/hezarfen'
for q in ('src', 'voice/ai', 'renders'): os.makedirs(f'{D}/{q}', exist_ok=True)
L = [x.strip() for x in open(f'{D}/metin.txt') if x.strip()]; N = len(L); K = [i + 1 for i, x in enumerate(L) if x.startswith('K|')]; BL = [i + 1 for i, x in enumerate(L) if x.startswith('B|')]; T = [re.sub(r'^[KB]\|', '', x) for x in L]
for f in ('mix.py', 'wb.py', 'tl.py'):
    s = open(f'{Z}/{f}').read().replace('hezarfen', P).replace('HZ_WORDS', 'WORDS')
    if f == 'tl.py':
        s = re.sub(r'PAUSE = \{.*?\}; GAP = \{.*?\}', 'PAUSE = {}; GAP = ' + repr({**{b: 1.25 for b in BL}, **{k: 0.5 for k in K}, **{k + 1: 0.6 for k in K if k + 1 not in BL}, N + 1: 0.7}), s).replace('PAUSE.get(n, 0.42)', 'PAUSE.get(n, 0.36)').replace('range(1, 12)', f'range(1, {N + 2})').replace('n != 11', f'n != {N + 1}').replace('GAP.get(n, 0.42)', 'GAP.get(n, 0.5)')
    open(f'{D}/{f}', 'w').write(s)
def go(n):
    f = f'{D}/voice/l{n}'; k = n in K
    if os.path.exists(f + '.txt') and open(f + '.txt').read() == T[n - 1] and os.path.exists(f + '.json'): return
    open(f + '.txt', 'w').write(T[n - 1]); env = {**os.environ, 'SSL_CERT_FILE': '/root/.ccr/ca-bundle.crt', 'VOICE': 'tr-TR-EmelNeural' if k else 'tr-TR-AhmetNeural', 'PITCH': '+0Hz' if k else '-6Hz'}
    for _ in range(4):
        if subprocess.run([sys.executable, 'wb.py', f'voice/l{n}.txt', f'voice/l{n}'], cwd=D, env=env).returncode == 0: break
    else: raise SystemExit(f'ses {n}')
    if k: shutil.copy(f + '.mp3', f'{D}/voice/ai/l{n}-emel.mp3')
with ThreadPoolExecutor(6) as x: list(x.map(go, range(1, N + 1)))
for e in ('mp3', 'json', 'txt'): shutil.copy(f'{Z}/voice/l11.{e}', f'{D}/voice/l{N + 1}.{e}')
r = subprocess.run([sys.executable, 'tl.py'], cwd=D, capture_output=True, text=True); print(r.stdout, r.stderr[-800:]); json.dump({'kuzgun': K + [N + 1], 'bolum': BL}, open(f'{D}/voice/plan.json', 'w'))
