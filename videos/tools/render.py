# Nyx videosu: gerçek fotoğraflar + harita açılışı + uçan, konuşan, kostüm değiştiren maskot + altyazı.
# Kullanım: python3 tools/render.py scenes.json build/audio/tts.json sprites_root out.mp4 [--preview SEC] [--from SEC] [--vertical]
# --vertical: 1080x1920 Shorts (büyük altyazı ortada, baykuş altta).
# sprites_root içinde kostüm başına klasör olmalı (plain/, egypt/ ...).
import json, math, subprocess, sys, pathlib
from PIL import Image, ImageDraw, ImageFont, ImageFilter

args = sys.argv[1:]
VERT = '--vertical' in args
if VERT: args.remove('--vertical')
W, H, FPS = (1080, 1920, 30) if VERT else (1920, 1080, 30)
opt = {}
for key in ('--preview', '--from'):
    if key in args:
        i = args.index(key); opt[key] = float(args[i + 1]); del args[i:i + 2]
scenes_p, tts_p, spr_root, out = args
root = pathlib.Path(scenes_p).parent
scenes = json.loads(pathlib.Path(scenes_p).read_text())
tts = json.loads(pathlib.Path(tts_p).read_text())
audio_dir = pathlib.Path(tts_p).parent
assert len(scenes) == len(tts), (len(scenes), len(tts))

FB = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
F_CAP = ImageFont.truetype(FB, 84 if VERT else 62)
F_TITLE = ImageFont.truetype(FB, 132 if VERT else 104)
F_CHAP = ImageFont.truetype(FB, 40)
F_CRED = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20)
ACC = (255, 196, 64)

def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)]))
def ease(p): return p * p * (3 - 2 * p)

# ---- zaman çizelgesi
timeline, t0 = [], 0.0
for i, (sc, a) in enumerate(zip(scenes, tts)):
    lead = sc.get('lead', 1.1)
    d = dur(audio_dir / a['audio'])
    length = lead + d + sc.get('tail', 0.6)
    s = {'start': t0, 'lead': lead, 'len': length, 'sc': sc, 'words': a['words'], 'audio': a['audio'], 'title': a['title']}
    if 'change' in a: s['change'] = t0 + lead + a['change']
    timeline.append(s); t0 += length
TOTAL = t0 if '--preview' not in opt else min(t0, opt['--preview'])
T_FROM = opt.get('--from', 0.0)

def scene_at(t):
    return max(i for i, s in enumerate(timeline) if s['start'] <= max(t, 0))

# ---- ses
inputs, filt = [], []
for k, s in enumerate(timeline):
    inputs += ['-i', str(audio_dir / s['audio'])]
    ms = int((s['start'] + s['lead']) * 1000)
    filt.append(f'[{k}:a]adelay={ms}|{ms}[a{k}]')
filt.append(''.join(f'[a{k}]' for k in range(len(timeline))) + f'amix=inputs={len(timeline)}:normalize=0,apad,atrim={T_FROM:.2f}:{TOTAL:.2f},asetpts=N/SR/TB[out]')
wav = root / 'build' / 'voice.wav'
subprocess.run(['ffmpeg', '-y', '-v', 'error', *inputs, '-filter_complex', ';'.join(filt), '-map', '[out]', '-ar', '48000', str(wav)], check=True)

# ---- görseller
SW, SH = int(W * 1.14), int(H * 1.14)
def load_bg(path, focus=0.5):
    im = Image.open(root / path).convert('RGB')
    r = im.width / im.height
    if r < 1.0 and not VERT:  # dikey görsel: bulanık dolgu + ortada tam görüntü
        fill = im.resize((SW, int(SW / r))).crop((0, 0, SW, SH))
        fill = fill.filter(ImageFilter.GaussianBlur(40))
        fill = Image.blend(fill, Image.new('RGB', fill.size, (10, 10, 20)), 0.45)
        h = SH; w = int(h * r)
        fill.paste(im.resize((w, h), Image.LANCZOS), ((SW - w) // 2, 0))
        return fill
    if r > SW / SH: h = SH; w = int(h * r)
    else: w = SW; h = int(w / r)
    im = im.resize((w, h), Image.LANCZOS)
    x0 = int(min(max(focus * w - SW / 2, 0), w - SW))  # focus: 0..1, görüntünün hangi kısmı ortada
    return im.crop((x0, (h - SH) // 2, x0 + SW, (h - SH) // 2 + SH))

def ok_img(p):
    try:
        Image.open(p).load(); return True
    except Exception:
        print('eksik görsel atlandı:', p); return False

shots = []
for k, s in enumerate(timeline):
    imgs = [im for im in s['sc']['images'] if ok_img(root / im['file'])] or [next(im for j in range(k - 1, -1, -1) for im in reversed(timeline[j]['sc']['images']) if (root / im['file']).exists())]
    seg = s['len'] / len(imgs)
    for j, im in enumerate(imgs):
        shots.append({'img': Image.open(root / im['file']).convert('RGB') if im.get('native') else load_bg(im['file'], im.get('fx', 0.5)), 'credit': im['credit'], 'start': s['start'] + j * seg, 'len': seg,
                      'dir': len(shots) % 4, 'zk': im.get('zoom'), 'pin': im.get('pin'), 'scene': k})

def crop_of(shot, t):
    img = shot['img']; p = min(max((t - shot['start']) / shot['len'], 0), 1)
    if shot['zk']:  # anahtar karelerle yakınlaşma: [p, zoom, cx, cy]
        ks = shot['zk']
        for a, b in zip(ks, ks[1:]):
            if a[0] <= p <= b[0]:
                q = ease((p - a[0]) / max(b[0] - a[0], 1e-6)); break
        else:
            a = b = ks[-1]; q = 0
        z = a[1] + (b[1] - a[1]) * q; cx = a[2] + (b[2] - a[2]) * q; cy = a[3] + (b[3] - a[3]) * q
        cw, ch = img.width / z, img.height / z
        x = min(max(cx * img.width - cw / 2, 0), img.width - cw); y = min(max(cy * img.height - ch / 2, 0), img.height - ch)
        return x, y, cw, ch
    p = p * p * (3 - 2 * p) * 0.6 + p * 0.4
    z0, z1 = (1.0, 1.12) if shot['dir'] % 2 == 0 else (1.12, 1.0)
    z = z0 + (z1 - z0) * p
    cw, ch = img.width / z, img.height / z
    dx = [0.3, 0.7, 0.6, 0.4][shot['dir']]; dy = [0.4, 0.6, 0.3, 0.5][shot['dir']]
    fx = dx + (0.5 - dx) * p; fy = dy + (0.5 - dy) * p
    return (img.width - cw) * fx, (img.height - ch) * fy, cw, ch

def kb(shot, t):
    x, y, cw, ch = crop_of(shot, t)
    return shot['img'].transform((W, H), Image.EXTENT, (x, y, x + cw, y + ch), Image.BILINEAR)

def pin_screen(shot, t):
    x, y, cw, ch = crop_of(shot, t)
    px, py = shot['pin']['fx'] * shot['img'].width, shot['pin']['fy'] * shot['img'].height
    return (px - x) / cw * W, (py - y) / ch * H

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

# ---- baykuş
SZ = 460 if VERT else 400
POSES = ['stand', 'talk', 'blink', 'flyup', 'flydown', 'flyup_talk', 'flydown_talk', 'shock']
spr = {}
for c in {s['sc'].get('costume', 'egypt') for s in timeline} | {s['sc'].get('costume_before') for s in timeline if s['sc'].get('costume_before')}:
    for n in POSES:
        spr[(c, n)] = Image.open(pathlib.Path(spr_root) / c / f'{n}.png').convert('RGBA').resize((SZ, SZ), Image.LANCZOS)
cache = {}
def sprite(c, name, ang, sc):
    key = (c, name, round(ang), round(sc, 2))
    if key not in cache:
        im = spr[(c, name)]
        if round(sc, 2) != 1: im = im.resize((max(2, int(SZ * sc)),) * 2, Image.LANCZOS)
        if round(ang): im = im.rotate(round(ang), resample=Image.BICUBIC, expand=False)
        cache[key] = im
    if len(cache) > 3000: cache.clear()
    return cache[key]

SPOTS = {'R': (790, 1420), 'L': (290, 1420)} if VERT else {'R': (1600, 720), 'L': (330, 720)}

def costume_at(s, t):
    c = s['sc'].get('costume', 'egypt')
    if 'change' in s and t < s['change']: return s['sc'].get('costume_before', 'plain')
    return c

def owl_state(t):
    """(x, y, kostüm, poz, açı, ölçek)"""
    k = scene_at(t); s = timeline[k]; lt = t - s['start']; sc = s['sc']
    spot = SPOTS[sc.get('spot', 'R')]
    cos = costume_at(s, t)
    talking = False
    for w in s['words']:
        a = s['start'] + s['lead'] + w['t']
        if a - 0.02 <= t <= a + w['d'] + 0.04:
            talking = int((t - a) / 0.085) % 2 == 0; break
    flap = 'flyup' if int(lt / 0.11) % 2 == 0 else 'flydown'
    if talking: flap += '_talk'
    # çıkış: haritadaki iğneye dalış
    if sc.get('exit') == 'dive' and lt > s['len'] - 1.4:
        p = ease((lt - (s['len'] - 1.4)) / 1.4)
        shot = [x for x in shots if x['scene'] == k and x['pin']][-1]
        tx, ty = pin_screen(shot, t)
        x = spot[0] + (tx - spot[0]) * p; y = spot[1] + (ty - spot[1]) * p - 120 * math.sin(math.pi * p)
        return x, y, cos, flap, -25 * p, 1 - 0.88 * p
    enter = sc.get('enter', 'hop')
    fly_d = 1.9 if enter == 'top' else (0 if enter == 'none' else 1.0)
    if lt < fly_d:
        p = ease(lt / fly_d)
        if enter == 'top': x0, y0 = W + 300, -300
        else: x0, y0 = SPOTS[timeline[k - 1]['sc'].get('spot', 'R')] if k else (W + 300, -300)
        x1, y1 = spot
        x = x0 + (x1 - x0) * p
        y = y0 + (y1 - y0) * p - (0 if enter == 'top' else 260 * math.sin(math.pi * p))
        ang = 10 * (1 - p) if enter == 'top' else (8 if x1 > x0 else -8) * math.sin(math.pi * p)
        sc_ = 0.35 + 0.65 * p if enter == 'top' and sc.get('grow') else 1
        return x, y, cos, flap, ang, sc_
    x, y = spot
    y += 7 * math.sin(2 * math.pi * t / 2.3)
    if 0 <= lt - fly_d < 0.25 and fly_d: y += 18 * math.sin(math.pi * (lt - fly_d) / 0.25)
    name = 'talk' if talking else 'stand'
    if not talking and (t % 3.7) < 0.13: name = 'blink'
    if sc.get('shock') and abs(lt - sc['shock']) < 1.2 and not talking: name = 'shock'
    scale = 1
    if 'change' in s and 0 <= t - s['change'] < 0.35:  # kostüm "pop"
        scale = 1.25 - 0.25 * ease((t - s['change']) / 0.35)
    return x, y, cos, name, 0, scale

def poof(d, x, y, p):
    """Kostüm değişim bulutu."""
    for i in range(18):
        a = i / 18 * 2 * math.pi + 0.3 * math.sin(i)
        r = 60 + 230 * ease(p) * (0.8 + 0.3 * ((i * 7) % 5) / 5)
        rad = 34 * (1 - p) + 4
        col = (255, 255, 255) if i % 3 else ACC
        al = int(235 * (1 - p))
        cx, cy = x + r * math.cos(a), y + r * math.sin(a) * 0.8
        d.ellipse((cx - rad, cy - rad, cx + rad, cy + rad), fill=col + (al,))
    if p < 0.4:
        q = p / 0.4
        d.ellipse((x - 180 * q - 40, y - 180 * q - 40, x + 180 * q + 40, y + 180 * q + 40), outline=(255, 255, 255, int(220 * (1 - q))), width=10)
        d.ellipse((x - 150, y - 170, x + 150, y + 170), fill=(255, 250, 235, int(200 * (1 - q))))

def draw_pin(d, x, y, p, t):
    yy = y - 260 * (1 - ease(min(p / 0.35, 1)))
    ring = (t * 1.2) % 1
    if p > 0.35:
        r = 18 + 70 * ring
        d.ellipse((x - r, y - r * 0.55, x + r, y + r * 0.55), outline=(255, 111, 97, int(230 * (1 - ring))), width=5)
    d.ellipse((x - 26, yy - 86, x + 26, yy - 34), fill=(230, 57, 70), outline=(60, 10, 10), width=4)
    d.polygon([(x - 20, yy - 50), (x + 20, yy - 50), (x, yy)], fill=(230, 57, 70), outline=(60, 10, 10))
    d.ellipse((x - 9, yy - 69, x + 9, yy - 51), fill=(255, 240, 220))

# ---- altyazı
chunks = []
for s in timeline:
    ws = s['words']; i = 0
    while i < len(ws):
        grp = [ws[i]]; i += 1
        while i < len(ws) and len(grp) < (3 if VERT else 4) and ws[i]['t'] - (grp[-1]['t'] + grp[-1]['d']) < 0.3:
            grp.append(ws[i]); i += 1
        st = s['start'] + s['lead']
        chunks.append({'a': st + grp[0]['t'], 'b': st + grp[-1]['t'] + grp[-1]['d'] + 0.15, 'ws': [(st + w['t'], w['w']) for w in grp]})

def outline_text(d, xy, text, font, fill, stroke=6):
    d.text(xy, text, font=font, fill=fill, stroke_width=stroke, stroke_fill=(0, 0, 0))

def frame(t):
    cands = [s for s in shots if s['start'] <= t]
    cur = cands[-1] if cands else shots[0]
    img = kb(cur, t)
    i = shots.index(cur)
    fade = (t - cur['start']) / 0.5
    if 0 <= fade < 1 and i > 0:
        img = Image.blend(kb(shots[i - 1], t), img, ease(fade))
    img.paste(shade, (0, 0), vign)
    img.paste(shade, (0, 0), bottom)
    d = ImageDraw.Draw(img, 'RGBA')
    k = scene_at(t); s = timeline[k]; lt = t - s['start']; sc = s['sc']
    if cur['pin'] and lt >= cur['pin']['at'] - s['start'] + s['start'] and t - cur['start'] >= 0:
        pt = lt - cur['pin']['at']
        if pt >= 0:
            px, py = pin_screen(cur, t); draw_pin(d, px, py, pt, t)
    if not sc.get('nolabel') and not VERT and 0.3 < lt < 3.8:
        a = min(1, (lt - 0.3) / 0.3, (3.8 - lt) / 0.3)
        outline_text(d, (70, 60), s['title'].title(), F_CHAP, tuple(int(c * a) for c in ACC), 4)
    if sc.get('title_card') and 0.3 < lt < 4.8:
        a = min(1, (lt - 0.3) / 0.4, (4.8 - lt) / 0.4)
        lines = sc['title_card'].split('|')
        for j, txt in enumerate(lines):
            f = F_TITLE
            while d.textlength(txt, font=f) > W - 80: f = ImageFont.truetype(FB, f.size - 6)
            tw = d.textlength(txt, font=f)
            col = ACC if VERT and j == len(lines) - 1 and len(lines) > 1 else (255, 244, 226)
            outline_text(d, ((W - tw) / 2, (270 if VERT else 120) + j * (f.size + 18)), txt, f, tuple(int(c * a) for c in col), 8)
    d.text((24, H - 34), cur['credit'], font=F_CRED, fill=(225, 225, 225), stroke_width=2, stroke_fill=(0, 0, 0))
    x, y, cos, name, ang, scl = owl_state(t)
    sp = sprite(cos, name, ang, scl)
    img.paste(sp, (int(x - sp.width / 2), int(y - sp.height / 2)), sp)
    if 'change' in s and -0.15 <= t - s['change'] < 0.8:
        poof(ImageDraw.Draw(img, 'RGBA'), x, y, max(0, (t - s['change'] + 0.15) / 0.95))
    for c in chunks:
        if c['a'] <= t <= c['b']:
            line = ' '.join(w for _, w in c['ws'])
            fc = F_CAP
            while d.textlength(line, font=fc) > W - 60: fc = ImageFont.truetype(FB, fc.size - 4)
            cx = (W - d.textlength(line, font=fc)) / 2; yy = 1060 if VERT else H - 190
            for (wt, w) in c['ws']:
                outline_text(d, (cx, yy), w, fc, ACC if wt <= t else (255, 255, 255), 8 if VERT else 6)
                cx += d.textlength(w + ' ', font=fc)
            break
    return img

f0, n = int(T_FROM * FPS), int(TOTAL * FPS)
ff = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                       '-i', str(wav), '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p',
                       '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
for f in range(f0, n):
    ff.stdin.write(frame(f / FPS).tobytes())
    if f % 600 == 0: print(f'{f}/{n}', flush=True)
ff.stdin.close(); ff.wait()
print('done', out, f'{TOTAL - T_FROM:.1f}s')
