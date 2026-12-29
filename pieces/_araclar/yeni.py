#!/usr/bin/env python3
"""python3 yeni.py <parça> "<Başlık>" <stil> — hezarfen yapısından yeni Short kurar. Satırlar <parça>/metin.txt içinde (satır N = lN; 8 = kuzgun, 11 = kapanış, dosyaya yazılmaz).
Ahmet + geçici Emel seslerini üretir, zamanlamayı çıkarır."""
import sys, os, subprocess, shutil, json, re
from concurrent.futures import ThreadPoolExecutor
P, T, ST = sys.argv[1:4]; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = f'{R}/{P}'; Z = f'{R}/hezarfen'
for q in ('src', 'voice/ai', 'renders'): os.makedirs(f'{D}/{q}', exist_ok=True)
for f in ('mix.py', 'wb.py', 'tl.py', 'fin.sh'):
    s = open(f'{Z}/{f}').read().replace('hezarfen', P).replace('HZ_WORDS', 'WORDS')
    if f == 'tl.py': s = re.sub(r'PAUSE = \{.*?\}; GAP = \{.*?\}', 'PAUSE = {}; GAP = {2: 0.5}', s).replace("PAUSE.get(n, 0.42)", "PAUSE.get(n, 0.32)")
    if not (f == 'tl.py' and os.path.exists(f'{D}/{f}')): open(f'{D}/{f}', 'w').write(s)
L = [x.strip() for x in open(f'{D}/metin.txt') if x.strip()]; assert len(L) == 10
env = lambda n: {**os.environ, 'SSL_CERT_FILE': '/root/.ccr/ca-bundle.crt', 'VOICE': 'tr-TR-EmelNeural' if n == 8 else 'tr-TR-AhmetNeural', 'PITCH': '+0Hz' if n == 8 else '-6Hz'}
def go(n):
    f = f'{D}/voice/l{n}'
    if os.path.exists(f + '.txt') and open(f + '.txt').read() == L[n - 1] and os.path.exists(f + '.mp3'): return
    open(f + '.txt', 'w').write(L[n - 1])
    for _ in range(4):
        if subprocess.run([sys.executable, 'wb.py', f'voice/l{n}.txt', f'voice/l{n}'], cwd=D, env=env(n)).returncode == 0: return
    raise SystemExit(f'ses {n}')
with ThreadPoolExecutor(5) as x: list(x.map(go, range(1, 11)))
for e in ('mp3', 'json', 'txt'): shutil.copy(f'{Z}/voice/l11.{e}', f'{D}/voice/l11.{e}')
shutil.copy(f'{D}/voice/l8.mp3', f'{D}/voice/ai/l8-emel.mp3')
print(subprocess.run([sys.executable, 'tl.py'], cwd=D, capture_output=True, text=True))
