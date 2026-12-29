# Tanrı sesleri
1. `kaynak.py 1`: her tanrı için yazılı tariften örnek ses kurar (gerçek kişi yok). Seçilenler `ref/<tanrı>.wav`, metinleri `ref/kaynak.json`.
2. `satirlar.json`: `src/data/godLines.js` içindeki `spoken()` listesi ve anahtarları.
3. `uret.py <tohum> [anahtar,...]`: sözleri sırayla üretir (`ham/`).
4. `dinle.py`: sözleri yazıya çevirip metinle karşılaştırır; tutmayanlar başka tohumla yeniden üretilir.
5. `isle.py <çalışma> ../../src/assets/ses 20`: perde, yankı, düzey; Opus paketleri (`.kses`).

`SES` ortam değişkeni çalışma klasörüdür (`m/` model ağırlıkları, `w/` Whisper, `pk/` paketler). Modeller depoya girmez.

## Bölüm VI kişileri (V58.1)
Aynı yol, ayrı iş klasörü (`IS`): `node --import ./kanca.mjs liste_kisi.mjs <iş>/satirlar.json`, `python kaynak_kisi.py 1,2,3 <iş>` (kişi başına üç örnek; `dinle.py` ile
karşılaştırılıp biri `ref/<kişi>.wav` olur), `IS=<iş> python uret.py 7`, `python isle.py <iş> ../../src/assets/ses 20`. Söz değişince anahtarı da değişir: yalnız o söz yeniden üretilir.
Yazıda olup pakette olmayan sözde oyun eski mırıltıyı çalar.

V59'da listeye rakip tanrıların 156 sözü eklendi (akın, düello, çağrı, dava, barışma); tanrı paketlerinde toplam 511 söz var.
