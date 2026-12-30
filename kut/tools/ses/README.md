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

## Hikâye kişileri (V59.1)
Bölüm I-V ve yan işler: `node --import ./kanca.mjs liste_hikaye.mjs <iş>/satirlar.json`, `python kaynak_hikaye.py <iş>` (Toyun, Kerey, Kazan, Basat, Ayşe Ana için örnek sesler), sonrası aynı.
552 söz üretildi, 440'ı yeni; hepsi `dinle.py` ile yazıya çevrilip karşılaştırıldı (ortalama harf hatası %2'nin altında), tutmayan iki söz başka tohumla yeniden üretildi.
1,5 MB'ı aşan paket (Kam Bögü) `isle.py` içinde ~1 MB'lık parçalara bölünür: `kam.kses` yalnız başlık, sözler `kam-1.kses` ... `kam-5.kses`. `KIM=kam,temur` yalnız o kişileri paketler.

## Bölüm VII ve az konuşanlar (V60.1)
`kaynak_moon.py` (Ay Ata, Gün Ana, Yelbeğen) ve `kaynak_yan.py` (Şahmeran, Temir Han, Karaş/Kömür Han, Badış/Uçar Han, Şıngay Han, Elçi, Obalı, Genç, Ata Alp, Erlik Han, İye) örnek sesleri
yazılı tariflerden kurar. `liste_hikaye.mjs <iş>/satirlar.json <iş>/sessiz.json` ikinci dosyaya sesi olmayan konuşanları yazar: V60.1'de yalnız kahramanın kendi sözleri kaldı.
