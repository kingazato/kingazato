# Fablequay Worlds – Sahne 03 / Day 90 / The Empty Crate

`Day90.mp4`: 1920×1080, 30 fps, 300 kare, 10,00 sn. Yazı, logo, müzik ve konuşma yok.

| Dosya | Ne işe yarar |
|---|---|
| `src/scene.py` | Hareketler, kameralar ve `renderAt(seconds)`: tek zaman değeri her zaman aynı kareyi kurar |
| `src/chars.py`, `src/cast.py` | Karakter üretimi, IK, giysi, saç; oyuncu ayarları |
| `src/env.py`, `src/props.py` | Vadi, nehir, orman; sandık, kepçe, kese, tuzak, barınaklar, ateş |
| `src/stage.py` | Işık, gökyüzü, kamera, renk |
| `src/ambience.py` | Sentezlenmiş ortam sesi |
| `src/render.py` | Kareleri üretir, yarıda kalırsa kaldığı yerden sürer |

## Yeniden üretme
```
pip install bpy==5.3.1 numpy scipy scikit-image opencv-python-headless pillow
cd src
python3 render.py kareler                 # tamamı
python3 render.py kareler 0 1 4 82 150    # yalnızca 82. ve 150. kare
SCALE=1 python3 render.py kareler         # yerel 1080p, daha yavaş
python3 ambience.py ses.wav
ffmpeg -framerate 30 -i kareler/f%04d.png -i ses.wav -c:v libx264 -crf 15 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -t 10 -movflags +faststart Day90.mp4
```
Teslim edilen klip 1600×900 render edilip 1920×1080'e büyütüldü.

## Kaynak ve lisans
- Bütün modeller, dokular, animasyon ve sesler bu klasördeki kodla üretildi. Dışarıdan model, doku, ses veya font alınmadı.
- Referans kareler yalnızca görsel rehberdi; videonun içinde kullanılmadı ve bu depoya konmadı.
- Araçlar: Blender/bpy (GPL; ürettiği görüntüler kullanıcıya aittir), NumPy, SciPy, scikit-image (BSD), Pillow (MIT-CMU), OpenCV (Apache 2.0), FFmpeg/x264 (LGPL/GPL).
