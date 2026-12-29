# Fablequay Studio

3D video üretim sistemi. Tüm görüntüler Three.js geometrisi, tüm sayılar `sim/simulate.mjs` modelinden gelir.

| Klasör | Görev |
|---|---|
| `sim/` | Kaynak modeli (kurgu). Her varsayım adlandırılmış bir sabit. |
| `episodes/<konu>/*.json` | Senaryo: sahne, gün, cümle, hız, duraklama |
| `src/engine/` | Işık, mevsim, hava, su, ateş, duman, karakter iskeleti, altyazı ve sayaçlar |
| `src/episodes/` | Sahne yönetmenliği: kamera ve oyunculuk, yalnızca zamanın fonksiyonu |
| `audio/` | Seslendirme, efekt sentezi, miksaj, dinleme testi |
| `render/` | Kare kare MP4 üretimi. Yarıda kalırsa kaldığı yerden sürer. |

## Üretim

```bash
npm install && pip install -r audio/requirements.txt
# <model>: kokoro.onnx + voices.bin (github.com/thewh1teagle/kokoro-onnx, model-files-v1.1) ve whisper/ (Systran/faster-whisper-base.en)
npm test
python audio/tts.py episodes/cavemen/demo.json <model>
python audio/mix.py demo && python audio/check.py <model> demo
npm run build && npm run render:demo
node render/stills.mjs demo out/kapak- 1 0.5 lastmeal     # kapak: faceoff | lastmeal | crowd100
```

Render ekran kartsız 4 çekirdekte yaklaşık saniyede 1 kare (1080p) üretir.

## Yeni bölüm

1. `sim/` içinde varsayımları kur, çalıştır, sonucu gör. Senaryoyu sonuca göre yaz.
2. `src/episodes/claims.mjs` içine söylenen her sayıyı ekle. Test, modelle uyuşmayan sayıda kalır.
3. Sahne fonksiyonlarını yaz. Aynı kamera hareketini iki sahnede kullanma.

## Lisanslar

| Bileşen | Lisans |
|---|---|
| three.js, esbuild | MIT |
| Kokoro-82M ses modeli | Apache-2.0 |
| Lilita One, Rubik | SIL OFL 1.1 |
| Müzik (`audio/music/`) | ACE-Step 1.5 ile üretildi (MIT model). Yapay zekâ üretimidir. |
| Ses efektleri, 3D modeller | Bu projede kodla üretildi |
