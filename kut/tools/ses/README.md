# Tanrı sesleri
1. `kaynak.py 1`: her tanrı için yazılı tariften örnek ses kurar (gerçek kişi yok). Seçilenler `ref/<tanrı>.wav`, metinleri `ref/kaynak.json`.
2. `satirlar.json`: `src/data/godLines.js` içindeki `spoken()` listesi ve anahtarları.
3. `uret.py <tohum> [anahtar,...]`: sözleri sırayla üretir (`ham/`).
4. `dinle.py`: sözleri yazıya çevirip metinle karşılaştırır; tutmayanlar başka tohumla yeniden üretilir.
5. `isle.py <çalışma> ../../src/assets/ses 20`: perde, yankı, düzey; Opus paketleri (`.kses`).

`SES` ortam değişkeni çalışma klasörüdür (`m/` model ağırlıkları, `w/` Whisper, `pk/` paketler). Modeller depoya girmez.
