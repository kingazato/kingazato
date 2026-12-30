"""
isle.py: ham sözleri (ham/<kişi>-<anahtar>.wav, 48 kHz) tanrı ya da insan sesine çevirir ve src/assets/ses/<kişi>.kses paketini yazar.
Her tanrının mekânı ayrıdır: beden (perde), ikinci fısıltı, demir çınlaması, gök yankısı. Kullanım: isle.py <çalışma klasörü> <çıktı klasörü> [kbit]
"""
import sys, os, glob, json, struct, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
if os.environ.get('SES_PK'): sys.path.append(os.environ['SES_PK'])
import numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt, fftconvolve
SR = 48000
# beden: çalma hızı (küçükse kalın ve iri) · yanki: süre sn, pay, tiz sınırı · ikiz: gecikme ms, pay, alt sınır Hz · demir: tarak ms, pay
A = {'yigit': dict(beden=.92, yanki=(1.1, .12, 4200), sicak=.35), 'barbar': dict(beden=.97, yanki=(.8, .08, 5200), sicak=.25), 'suikast': dict(beden=.98, yanki=(1.5, .16, 3400), ikiz=(31, .30, 1400)),
     'saman': dict(beden=.97, yanki=(2.4, .20, 4800)), 'ayca': dict(beden=1.0, yanki=(1.9, .17, 9000)), 'demir': dict(beden=.94, yanki=(1.4, .13, 3600), demir=((7.1, 11.3), .20), sicak=.45),
     # V58.1 · Bölüm VI kişileri: insan sesi, yalnız açık havanın kısa yankısı. Demir Ağa boş bir zırhın içinden konuşur.
     'kam': dict(tavan=.48, beden=.97, yanki=(.45, .045, 4200), sicak=.15), 'temur': dict(tavan=.48, beden=1.0, yanki=(.4, .04, 4500), sicak=.2), 'kiyan': dict(tavan=.48, beden=1.0, yanki=(.45, .045, 5200)),
     'nukuz': dict(tavan=.48, beden=1.0, yanki=(.45, .045, 4200), sicak=.15), 'borte': dict(tavan=.48, beden=1.0, yanki=(.4, .04, 7000)),
     # V59.1 · I-V. bölümler ve yan işler: Toyun kapının önündeki boşlukta, Kerey göğe yakın, ötekiler obada konuşur
     'toyun': dict(tavan=.48, beden=1.0, yanki=(.6, .07, 3600), sicak=.2), 'kerey': dict(tavan=.48, beden=1.0, yanki=(.6, .06, 4600), sicak=.15), 'kazan': dict(tavan=.48, beden=1.0, yanki=(.45, .045, 4400), sicak=.2),
     'basat': dict(tavan=.48, beden=1.0, yanki=(.4, .04, 5000), sicak=.15), 'ayse': dict(tavan=.48, beden=1.0, yanki=(.4, .04, 5600)), 
     # V60.1 · Bölüm VII: Ay Ata göğün boşluğunda, Gün Ana parlak ve yakın; Yelbeğen iri gövdeli, sesi karnında döner
     'ayata': dict(tavan=.48, beden=.98, yanki=(1.7, .16, 5200), sicak=.15), 'gunana': dict(tavan=.48, beden=1.0, yanki=(1.1, .09, 8000)), 'yelbegen': dict(tavan=.48, beden=.84, yanki=(1.2, .16, 2400), ikiz=(38, .22, 500), sicak=.5),
     # V60.1 · az konuşanlar: Şahmeran ve ruhlar taş boşlukta, hanlar kendi salonunda, obalılar açık havada
     'sahmeran': dict(tavan=.48, beden=1.0, yanki=(1.6, .17, 4200), ikiz=(27, .16, 1600)), 'temirhan': dict(tavan=.48, beden=.97, yanki=(.9, .10, 3400), sicak=.3), 'karas': dict(tavan=.48, beden=.93, yanki=(1.3, .14, 2900), sicak=.4),
     'badis': dict(tavan=.48, beden=.97, yanki=(1.2, .13, 3600), sicak=.2), 'singay': dict(tavan=.48, beden=1.0, yanki=(1.4, .15, 4200)), 'elci': dict(tavan=.48, beden=1.03, yanki=(.7, .07, 4600)), 'obali': dict(tavan=.48, beden=1.0, yanki=(.4, .04, 5000), sicak=.1),
     'genc': dict(tavan=.48, beden=1.0, yanki=(.45, .05, 5400)), 'ataalp': dict(tavan=.48, beden=.94, yanki=(1.9, .20, 3400), sicak=.35), 'erlik': dict(tavan=.48, beden=.86, yanki=(1.9, .24, 2300), ikiz=(43, .18, 400), sicak=.5), 'iye': dict(tavan=.48, beden=1.0, yanki=(2.0, .22, 6200)),
     'demiraga': dict(tavan=.48, beden=.86, yanki=(1.7, .24, 2600), demir=((8.7, 13.9), .30), sicak=.5)}
rng = np.random.default_rng(57); f = lambda n, kind, fr: butter(n, np.array(fr) / (SR / 2), kind, output='sos')
def ir(sn, tiz):
    n = int(sn * SR); t = np.arange(n) / SR; w = rng.standard_normal(n) * np.exp(-6.2 * t / sn); w = sosfilt(f(2, 'low', tiz), sosfilt(f(2, 'high', 180), w)); w[:int(.012 * SR)] = 0; return w / np.sqrt(np.sum(w ** 2))
IR = {k: ir(v['yanki'][0], v['yanki'][2]) for k, v in A.items()}
def kirp(a):  # baş ve sondaki sessizlik
    h = 480; e = np.array([np.sqrt(np.mean(a[i:i + h] ** 2)) for i in range(0, len(a) - h, h)]); k = np.where(e > max(e.max() * .02, 1e-4))[0]
    return a if not len(k) else a[max(0, k[0] * h - 960):min(len(a), (k[-1] + 1) * h + 2400)]
def isle(p, g):
    a, r = sf.read(p, dtype='float32'); a = a.mean(1) if a.ndim > 1 else a; K = A[g]
    if r != SR: q = np.gcd(r, SR); a = resample_poly(a, SR // q, r // q)
    a = kirp(a); n = len(a); fd = int(.008 * SR); a[:fd] *= np.linspace(0, 1, fd); a[-fd * 3:] *= np.linspace(1, 0, fd * 3)
    if K['beden'] != 1: a = resample_poly(a, 100, round(100 * K['beden']))
    a = sosfilt(f(2, 'high', 65), a); a = a / (np.sqrt(np.mean(a ** 2)) + 1e-9) * .1
    if K.get('sicak'): lo = sosfilt(f(2, 'low', 260), a); a = a + lo * K['sicak']; a = np.tanh(a * 2.2) / 2.2
    s = int(min(.75, K['yanki'][0]) * SR); x = np.concatenate([a, np.zeros(s)]); o = x.copy()
    if K.get('ikiz'): d, m, lo = K['ikiz']; z = sosfilt(f(2, 'high', lo), x); k = int(d * SR / 1000); o[k:] += z[:-k] * m; k = int(d * 2.3 * SR / 1000); o[k:] += z[:-k] * m * .5
    if K.get('demir'):
        for d in K['demir'][0]: k = int(d * SR / 1000); o[k:] += x[:-k] * K['demir'][1]; o[2 * k:] += x[:-2 * k] * K['demir'][1] * .5
    o = o + fftconvolve(x, IR[g])[:len(x)] * K['yanki'][1]; e = min(int(.5 * SR), s); o[-e:] *= np.linspace(1, 0, e) ** 1.5
    # konuşma düzeyi: sesli bölümün ortalaması eşitlenir, tepe yumuşak sınırlanır
    fr = np.array([np.mean(o[i:i + 2400] ** 2) for i in range(0, len(o) - 2400, 2400)]); o *= .125 / np.sqrt(np.mean(fr[fr > fr.max() * .05])); T = K.get('tavan', .6); o = np.where(np.abs(o) > T, np.sign(o) * (T + .3 * np.tanh((np.abs(o) - T) / .3)), o)
    return o.astype('float32')
def opus(a, kb):
    with tempfile.TemporaryDirectory() as d:
        sf.write(d + '/a.wav', a, SR, subtype='PCM_16'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', d + '/a.wav', '-ac', '1', '-c:a', 'libopus', '-b:a', f'{kb}k', '-vbr', 'on', '-application', 'voip', '-frame_duration', '40', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', d + '/a.ogg'], check=True); return open(d + '/a.ogg', 'rb').read()
def tepe(o):  # tarayıcıdaki çözücüyle (libopus) ölçülür
    r = subprocess.run(['ffmpeg', '-v', 'error', '-c:a', 'libopus', '-i', 'pipe:0', '-f', 'f32le', '-ac', '1', '-ar', '44100', 'pipe:1'], input=o, capture_output=True, check=True).stdout; return float(np.abs(np.frombuffer(r, 'float32')).max())
if __name__ == '__main__':
    W, out = sys.argv[1:3]; kb = sys.argv[3] if len(sys.argv) > 3 else '20'; L = json.load(open(W + '/satirlar.json')); os.makedirs(out, exist_ok=True); os.makedirs(W + '/son', exist_ok=True); T = 0
    for g in (os.environ['KIM'].split(',') if os.environ.get('KIM') else A):  # KIM=kam,temur: yalnız bu kişiler
        J = [x for x in L if x['g'] == g and os.path.exists(f"{W}/ham/{g}-{x['k']}.wav")]
        if not J: continue
        def yap(x):
            a = isle(f"{W}/ham/{g}-{x['k']}.wav", g); sf.write(f"{W}/son/{g}-{x['k']}.wav", a, SR); o = opus(a, kb); t = tepe(o)
            if t > .8: o = opus(a * (.76 / t), kb)  # sıkıştırma tek örnekte tepeyi büyütebilir: o söz biraz kısılır
            return x['k'], o, len(a) / SR
        with ThreadPoolExecutor(3) as ex: R = list(ex.map(yap, J))
        for e in glob.glob(f'{out}/{g}-[0-9]*.kses'): os.remove(e)
        D, b, n = {}, b'', sum(len(o) for _, o, _ in R)
        if n > 1.5e6:  # büyük paket (Kam Bögü): sözler hikâye sırasıyla ~1 MB'lık parçalara, <id>.kses yalnız başlık (Speech.bytes)
            m = -(-n // 1050000); P = [b''] * m; t = 0
            for k, o, s in R: i = min(m - 1, t * m // n); D[k] = [len(P[i]), len(o), round(s, 2), i + 1]; P[i] += o; t += len(o)
            for i, x in enumerate(P): open(f'{out}/{g}-{i + 1}.kses', 'wb').write(x)
        else:
            for k, o, s in R: D[k] = [len(b), len(o), round(s, 2)]; b += o
        h = json.dumps(D, separators=(',', ':')).encode(); open(f'{out}/{g}.kses', 'wb').write(struct.pack('<I', len(h)) + h + b); T += n + len(h); b = b or b'\0' * n; print(g, len(R), 'söz', round(sum(r[2] for r in R)), 'sn', round((len(b) + len(h)) / 1024), 'KB', flush=True)
    print('toplam', round(T / 1024), 'KB')
