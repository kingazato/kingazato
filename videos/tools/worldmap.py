# Nyx'in "kayıp efsaneler haritası": kamu malı kara/deniz maskesinden (GLOBE) özgün çizim.
# Kullanım: python3 worldmap.py out.png PIN_LAT,PIN_LON [VISITED_LAT,LON ...]
# Çıktı: pine göre kırpılmış 16:9 harita (5312x2988); pinin fx/fy konumunu yazdırır.
# Ziyaret edilen bölümler altın noktayla işaretlenir.
import sys, numpy as np
from global_land_mask import globe
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 7680, 2988          # lon -180..180, lat 80..-60
LAT0, LAT1 = 80, -60
lon = np.linspace(-180, 180, W)
lat = np.linspace(LAT0, LAT1, H)
LO, LA = np.meshgrid(lon, lat)
land = globe.is_land(LA, LO)

def xy(la, lo):
    return (lo + 180) / 360 * W, (LAT0 - la) / (LAT0 - LAT1) * H

# deniz: derin lacivert-yeşil, kıyıya doğru açılan
sea = np.zeros((H, W, 3), np.float32)
g = np.linspace(0, 1, H)[:, None]
sea[..., 0] = 14 + 10 * g; sea[..., 1] = 38 + 14 * g; sea[..., 2] = 58 + 18 * g
mask = Image.fromarray((land * 255).astype(np.uint8))
glow = np.asarray(mask.filter(ImageFilter.GaussianBlur(56)), np.float32)[..., None] / 255
sea += glow * np.array([30, 60, 70], np.float32)
# kara: eski parşömen tonu + hafif doku
rng = np.random.default_rng(7)
noise = np.asarray(Image.fromarray((rng.random((H // 6, W // 6)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), np.float32)[..., None] / 255
landc = np.array([222, 190, 128], np.float32) * (0.95 + 0.07 * noise)
img = np.where(land[..., None], landc, sea).clip(0, 255).astype(np.uint8)
im = Image.fromarray(img)
# kıyı çizgisi
edge = mask.filter(ImageFilter.FIND_EDGES).filter(ImageFilter.MaxFilter(5))
im.paste((120, 88, 48), (0, 0), edge)
d = ImageDraw.Draw(im, 'RGBA')
for lo_ in range(-180, 181, 30):
    x, _ = xy(0, lo_); d.line((x, 0, x, H), fill=(255, 255, 255, 22), width=3)
for la_ in range(-60, 81, 20):
    _, y = xy(la_, 0); d.line((0, y, W, y), fill=(255, 255, 255, 22), width=3)
# gelecek bölümler: soluk noktalar
future = [(57.3, -4.5), (35.4, 138.7), (37.2, 38.9), (-13.2, -72.5), (60.4, 5.3), (19.7, -98.8), (45.5, 25.4), (51.5, -0.1), (61.8, 59.4), (37.9, 23.7)]
future = [f for f in future if f != tuple(map(float, sys.argv[2].split(',')))] if len(sys.argv) > 2 else future
for la_, lo_ in future:
    x, y = xy(la_, lo_)
    d.ellipse((x - 16, y - 16, x + 16, y + 16), fill=(255, 111, 97, 150), outline=(60, 30, 20, 200), width=5)
pin = tuple(map(float, sys.argv[2].split(','))) if len(sys.argv) > 2 else (31.0, 30.2)
visited = [tuple(map(float, a.split(','))) for a in sys.argv[3:]]
for la_, lo_ in visited:
    x, y = xy(la_, lo_)
    d.ellipse((x - 20, y - 20, x + 20, y + 20), fill=(242, 199, 92, 255), outline=(90, 60, 15, 255), width=6)
CW = 5312
px, py = xy(*pin)
x0 = int(min(max(px - CW / 2, 0), W - CW))
im.crop((x0, 0, x0 + CW, H)).save(sys.argv[1])
print(f'pin fx {(px - x0) / CW:.4f} fy {py / H:.4f}')
