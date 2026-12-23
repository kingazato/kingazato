# Kahramanların görünüşü (oyuncunun isteği: "karakterleri değiştirmeden görünüşlerini iyileştir")

**Değişmeyenler:** gövde ağı, iskelet, hareketler, yüzler, kıyafet tasarımı, renk düzeni, silah biçimleri, güçler, kayıt.

## Yapılanlar
| Konu | Önce | Şimdi |
|---|---|---|
| Kürk (Barbar, Şaman, Ayça, Demir) | düz, bulanık resim | dokuda tel tel kürk; Orta ve Yüksek kalitede gerçek hacim (6 / 11 ince kabuk), koşunca yatar |
| Yan dikiş | ön ve arka resim yanda sert çizgiyle birleşiyordu | renkler üç boyutta yedirildi, sürülme izleri azaltıldı |
| Kabartma ve parlaklık | neredeyse düz, her yer aynı | deri, kumaş, metal, ten, saç ve kürk ayrı ayrı |
| Gölgede renk | siyaha gömülüyordu | kahraman ortam ışığı; gece parlamaz |
| Pelerin | düz şerit | katlar, yuvarlanan üst kenar, dokuma, koçboynuzu işleme |
| Yiğit | resimli zırh düzdü | zırh pulları ve işlemeler kabarık |
| Silah metali | taş gibi benekli | temiz dövme metal (aynı malzemeyi kullanan düşman ve bosslarda da) |
| Barbar'ın sakalı | içinde ten renginde leke | temizlendi |

## Ölçüm (yazılımsal çizici, yalnız göreli; gerçek telefon değeri değildir)
Kare süresi, önceki sürüme göre: Düşük +%2…7, Orta +%3, Yüksek +%8. Pelerin hesabı kare başına 0,05 ms'den 0,16 ms'ye çıktı.
Beş modelin toplam boyu yaklaşık 0,6 MB arttı.

## Bilinen eksikler
- Düşük kalitede kürk hacmi çizilmez (yalnız yeni doku görünür).
- Demir'in kürkü omuz zırhının ve pelerinin değdiği yerde kısadır; içinden tel çıkmasın diye.
- Gerçek telefonda denenmedi.

## Lisans
Yeni dış varlık yok. Dokular oyunun kendi dokularından, kendi yazdığımız `tools/model-uretim/parlat.py` ile üretildi.
