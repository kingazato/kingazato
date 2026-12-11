# Nyx videosu: gerçek fotoğraflar + uçan, konuşan maskot + altyazı.
# Kullanım: python3 tools/render.py scenes.json build/audio/tts.json sprites_dir out.mp4 [--preview SEC]
import json, math, subprocess, sys, pathlib
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS = 1920, 1080, 30
args = sys.argv[1:]
preview = None
if '--preview' in args:
    i = args.index('--preview'); preview = float(args[i + 1]); del args[i:i + 2]
scenes_p, tts_p, spr_dir, out = args
root = pathlib.Path(scenes_p).parent
scenes = json.loads(pathlib.Path(scenes_p).read_text())
tts = json.loads(pathlib.Path(tts_p).read_text())
audio_dir = pathlib.Path(tts_p).parent
assert len(scenes) == len(tts)

FB = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
F_CAP = ImageFont.truetype(FB, 62)
F_TITLE = ImageFont.truetype(FB, 104)
F_CHAP = ImageFont.truetype(FB, 40)
F_CRED = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20)
ACC = (255, 196, 64)

def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)]))

# ---- timeline
timeline, t0 = [], 0.0
for i, (sc, a) in enumerate(zip(scenes, tts)):
    lead = 2.2 if i == 0 else 1.1
    d = dur(audio_dir / a['audio'])
    length = lead + d + 0.6
    timeline.append({'start': t0, 'lead': lead, 'adur': d, 'len': length, 'sc': sc, 'words': a['words'], 'audio': a['audio'], 'title': a['title']})
    t0 += length
TOTAL = t0 if preview is None else min(t0, preview)

# ---- audio track
inputs, filt = [], []
for k, s in enumerate(timeline):
    inputs += ['-i', str(audio_dir / s['audio'])]
    ms = int((s['start'] + s['lead']) * 1000)
    filt.append(f'[{k}:a]adelay={ms}|{ms}[a{k}]')
filt.append(''.join(f'[a{k}]' for k in range(len(timeline))) + f'amix=inputs={len(timeline)}:normalize=0,apad,atrim=0:{TOTAL:.2f}[out]')
wav = root / 'build' / 'voice.wav'
subprocess.run(['ffmpeg', '-y', '-v', 'error', *inputs, '-filter_complex', ';'.join(filt), '-map', '[out]', '-ar', '48000', str(wav)], check=True)

# ---- images
def load_bg(path):
    im = Image.open(root / path).convert('RGB')
    SW, SH = int(W * 1.14), int(H * 1.14)
    r = im.width / im.height
    if r < 1.0:  # dar/dikey fotoğraf: bulanık dolgu + ortada tam görüntü
        fill = im.resize((SW, int(SW / r))).crop((0, 0, SW, SH)) if SW / r >= SH else im.resize((int(SH * r), SH))
        fill = fill.resize((SW, SH)).filter(ImageFilter.GaussianBlur(40))
        fill = Image.blend(fill, Image.new('RGB', fill.size, (10, 10, 20)), 0.45)
        h = SH; w = int(h * r)
        fill.paste(im.resize((w, h), Image.LANCZOS), ((SW - w) // 2, 0))
        return fill
    if r > SW / SH:
        h = SH; w = int(h * r)
    else:
        w = SW; h = int(w / r)
    im = im.resize((w, h), Image.LANCZOS)
    return im.crop(((w - SW) // 2, (h - SH) // 2, (w - SW) // 2 + SW, (h - SH) // 2 + SH))

def ok_img(p):
    try:
        Image.open(p).load(); return True
    except Exception:
        print('eksik görsel atlandı:', p); return False

shots = []  # her fotoğraf bir çekim
for k, s in enumerate(timeline):
    imgs = [im for im in s['sc']['images'] if ok_img(root / im['file'])] or [{'file': 'photos/AbuQirBay.png', 'credit': 'Aboukir Bay. NASA World Wind, public domain'}]
    seg = s['len'] / len(imgs)
    for j, im in enumerate(imgs):
        shots.append({'img': load_bg(im['file']), 'credit': im['credit'], 'start': s['start'] + j * seg, 'len': seg, 'dir': len(shots) % 4})

def kb(shot, t):
    """Ken Burns: yavaş yakınlaşma ve kayma."""
    img = shot['img']; p = min(max((t - shot['start']) / shot['len'], 0), 1)
    p = p * p * (3 - 2 * p) * 0.6 + p * 0.4
    z0, z1 = (1.0, 1.12) if shot['dir'] % 2 == 0 else (1.12, 1.0)
    z = z0 + (z1 - z0) * p
    cw, ch = img.width / z, img.height / z
    dx = [0.3, 0.7, 0.6, 0.4][shot['dir']]; dy = [0.4, 0.6, 0.3, 0.5][shot['dir']]
    fx = dx + (0.5 - dx) * p; fy = dy + (0.5 - dy) * p
    x = (img.width - cw) * fx; y = (img.height - ch) * fy
    return img.transform((W, H), Image.EXTENT, (x, y, x + cw, y + ch), Image.BILINEAR)

vign = Image.new('L', (W, H), 0)
vd = ImageDraw.Draw(vign)
for r in range(60):
    vd.rectangle((r * 6, r * 4, W - r * 6, H - r * 4), outline=int(150 * (1 - r / 60) ** 2))
vign = vign.filter(ImageFilter.GaussianBlur(60))
bottom = Image.new('L', (W, H), 0)
bd = ImageDraw.Draw(bottom)
for y in range(H - 320, H):
    bd.line((0, y, W, y), fill=int(170 * ((y - (H - 320)) / 320) ** 1.5))
shade = Image.new('RGB', (W, H), (0, 0, 0))

# ---- owl sprites
SZ = 400
spr = {}
for n in ['stand', 'talk', 'blink', 'flyup', 'flydown', 'flyup_talk', 'flydown_talk', 'shock']:
    im = Image.open(pathlib.Path(spr_dir) / f'{n}.png').convert('RGBA').resize((SZ, SZ), Image.LANCZOS)
    spr[n] = im
rot_cache = {}
def sprite(name, ang):
    key = (name, round(ang))
    if key not in rot_cache:
        rot_cache[key] = spr[name].rotate(round(ang), resample=Image.BICUBIC, expand=False)
    return rot_cache[key]

SPOTS = {'R': (1600, 720), 'L': (330, 720)}
def ease(p): return p * p * (3 - 2 * p)

def owl_state(t):
    """Konum, poz ve açı."""
    k = max(i for i, s in enumerate(timeline) if s['start'] <= t) if t >= 0 else 0
    s = timeline[k]; lt = t - s['start']
    spot = SPOTS[s['sc'].get('spot', 'R')]
    talking = False
    for w in s['words']:
        a = s['start'] + s['lead'] + w['t']
        if a - 0.02 <= t <= a + w['d'] + 0.04:
            talking = int((t - a) / 0.085) % 2 == 0; break
    fly_d = 1.9 if k == 0 else 1.0
    if lt < fly_d:
        p = ease(lt / fly_d)
        if k == 0:
            x0, y0 = W + 300, -260
        else:
            x0, y0 = SPOTS[timeline[k - 1]['sc'].get('spot', 'R')]
        x1, y1 = spot
        x = x0 + (x1 - x0) * p
        y = y0 + (y1 - y0) * p - (0 if k == 0 else 260 * math.sin(math.pi * p))
        flap = 'flyup' if int(lt / 0.11) % 2 == 0 else 'flydown'
        if talking: flap += '_talk'
        ang = (8 if x1 > x0 else -8) * math.sin(math.pi * p) if k else 10 * (1 - p)
        if x0 == x1 and k: flap = 'flyup' if int(lt / 0.11) % 2 == 0 else 'flydown'
        return x, y, flap, ang
    x, y = spot
    y += 7 * math.sin(2 * math.pi * t / 2.3)
    if lt - fly_d < 0.25:  # iniş: küçük zıplama
        y += 18 * math.sin(math.pi * (lt - fly_d) / 0.25)
    name = 'talk' if talking else 'stand'
    if not talking and (t % 3.7) < 0.13: name = 'blink'
    if s['sc'].get('shock') and abs(lt - s['sc']['shock']) < 1.2 and not talking: name = 'shock'
    return x, y, name, 0

# ---- captions
chunks = []
for s in timeline:
    ws = s['words']; i = 0
    while i < len(ws):
        grp = [ws[i]]; i += 1
        while i < len(ws) and len(grp) < 4 and not grp[-1]['w'].endswith(('.', ',', '?', ':', '!')):
            grp.append(ws[i]); i += 1
        st = s['start'] + s['lead']
        chunks.append({'a': st + grp[0]['t'], 'b': st + grp[-1]['t'] + grp[-1]['d'] + 0.15, 'ws': [(st + w['t'], w['w']) for w in grp]})

def draw_text_outline(d, xy, text, font, fill, stroke=6):
    d.text(xy, text, font=font, fill=fill, stroke_width=stroke, stroke_fill=(0, 0, 0))

def frame(t):
    act = [s for s in shots if s['start'] - 0.5 <= t < s['start'] + s['len']]
    cur = act[-1]
    img = kb(cur, t)
    if len(act) > 1 and t < cur['start']:
        pass
    prev = [s for s in shots if s['start'] + s['len'] > t - 0.0 and s is not cur and s['start'] < cur['start']]
    fade = (t - cur['start']) / 0.5
    if 0 <= fade < 1 and prev:
        img = Image.blend(kb(prev[-1], t), img, ease(fade))
    img.paste(shade, (0, 0), vign)
    img.paste(shade, (0, 0), bottom)
    d = ImageDraw.Draw(img)
    # bölüm adı
    k = max(i for i, s in enumerate(timeline) if s['start'] <= t)
    s = timeline[k]; lt = t - s['start']
    if k > 0 and 0.3 < lt < 3.8:
        a = min(1, (lt - 0.3) / 0.3, (3.8 - lt) / 0.3)
        col = tuple(int(c * a) for c in ACC)
        d.text((70, 60), s['title'].title(), font=F_CHAP, fill=col, stroke_width=4, stroke_fill=(0, 0, 0))
    # ana başlık
    if k == 0 and 0.4 < t < 5.0:
        a = min(1, (t - 0.4) / 0.4, (5.0 - t) / 0.4)
        txt = 'THE CITY THAT SANK'
        tw = d.textlength(txt, font=F_TITLE)
        d.text(((W - tw) / 2, 120), txt, font=F_TITLE, fill=tuple(int(c * a) for c in (255, 244, 226)), stroke_width=8, stroke_fill=(0, 0, 0))
    # foto kaynağı
    d.text((24, H - 34), cur['credit'], font=F_CRED, fill=(225, 225, 225), stroke_width=2, stroke_fill=(0, 0, 0))
    # baykuş
    x, y, name, ang = owl_state(t)
    sp = sprite(name, ang)
    img.paste(sp, (int(x - SZ / 2), int(y - SZ / 2)), sp)
    # altyazı
    for c in chunks:
        if c['a'] <= t <= c['b']:
            words = [w for _, w in c['ws']]
            line = ' '.join(words)
            tw = d.textlength(line, font=F_CAP)
            cx = (W - tw) / 2; yy = H - 190
            for (wt, w) in c['ws']:
                col = ACC if wt <= t else (255, 255, 255)
                draw_text_outline(d, (cx, yy), w, F_CAP, col)
                cx += d.textlength(w + ' ', font=F_CAP)
            break
    return img

n = int(TOTAL * FPS)
ff = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                       '-i', str(wav), '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p',
                       '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
for f in range(n):
    ff.stdin.write(frame(f / FPS).tobytes())
    if f % 300 == 0: print(f'{f}/{n}', flush=True)
ff.stdin.close(); ff.wait()
print('done', out, f'{TOTAL:.1f}s')
