"""Uygulama simgesi. python3 yap.py <siyah.png> <beyaz.png> <res klasörü> <magaza.png>
Aynı oyun görüntüsünün siyah ve beyaz zeminde çekilmiş iki hâlinden saydam kahraman çıkarır, koyu kızıl güneş zeminine koyar."""
import sys, math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
B, W = [np.asarray(Image.open(f).convert('RGB')).astype(float) for f in sys.argv[1:3]]
res, magaza = sys.argv[3:5]
fark = (W[4, 4] - B[4, 4]); a = np.clip(1 - ((W - B) / fark).mean(2), 0, 1); a = np.clip((a - .06) / .88, 0, 1)
renk = np.where(a[..., None] > .02, np.clip((B - B[4, 4] * (1 - a[..., None])) / np.maximum(a[..., None], .02), 0, 255), 0)
kisi = Image.fromarray(np.dstack([renk, a * 255]).astype('uint8'), 'RGBA')
N = kisi.width; S = 1296  # 108 birimlik tuval, görünen kısım ortadaki 72
k = N / 1024; x0, y0, en = 18 * k, -128 * k, 964 * k
on = Image.new('RGBA', (int(en), int(en))); on.paste(kisi, (int(-x0), int(-y0))); on = on.resize((S, S), Image.LANCZOS)
# altı yumuşakça karart: yüz öne çıksın
al = np.asarray(on).astype(float); y = np.linspace(0, 1, S)[:, None]; al[..., :3] *= (1 - .55 * np.clip((y - .62) / .22, 0, 1))[..., None]; al[..., :3] = np.clip(al[..., :3] * 1.1, 0, 255)
on = Image.fromarray(al.astype('uint8'), 'RGBA')
# zemin
Y, X = np.mgrid[0:S, 0:S]; r = np.hypot(X - S / 2, Y - S * .43) / S; t = np.clip(r / .5, 0, 1)[..., None]
z = (1 - t) * np.array([176, 40, 22]) + t * np.array([24, 7, 10]); arka = Image.fromarray(z.astype('uint8')).convert('RGBA')
c = Image.new('RGBA', (S * 2, S * 2)); d = ImageDraw.Draw(c); cx, cy = S, S * .86; alt = (240, 190, 92, 255)
for i in range(24):
    q = i / 24 * math.tau; u = (.40 if i % 2 == 0 else .355) * S * 2 * .82; ic = .262 * S * 2; w = .030
    d.polygon([(cx + math.cos(q - w) * ic, cy + math.sin(q - w) * ic), (cx + math.cos(q) * u, cy + math.sin(q) * u), (cx + math.cos(q + w) * ic, cy + math.sin(q + w) * ic)], fill=alt)
R = .25 * S * 2; d.ellipse([cx - R, cy - R, cx + R, cy + R], outline=alt, width=20)
c = c.resize((S, S), Image.LANCZOS); isik = c.filter(ImageFilter.GaussianBlur(20))
arka = Image.alpha_composite(Image.alpha_composite(arka, isik), c)
golge = Image.new('RGBA', (S, S), (10, 2, 4, 0)); golge.putalpha(on.getchannel('A').filter(ImageFilter.GaussianBlur(16)).point(lambda v: int(v * .75)))
on2 = Image.alpha_composite(golge, on)
for ad, p in dict(mdpi=108, hdpi=162, xhdpi=216, xxhdpi=324, xxxhdpi=432).items():
    k = os.path.join(res, 'mipmap-' + ad); os.makedirs(k, exist_ok=True)
    arka.convert('RGB').resize((p, p), Image.LANCZOS).save(os.path.join(k, 'ic_arka.webp'), quality=92)
    on2.resize((p, p), Image.LANCZOS).save(os.path.join(k, 'ic_on.webp'), quality=92)
tam = Image.alpha_composite(arka, on2).crop((S // 6, S // 6, S * 5 // 6, S * 5 // 6)).resize((512, 512), Image.LANCZOS).convert('RGB'); tam.save(magaza)
