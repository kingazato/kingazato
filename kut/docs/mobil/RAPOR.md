# Mobil optimizasyon ve yeni müzik

Bu rapordaki sayılar bilgisayarda, ekran kartı olmadan alındı. Çizilen iş miktarını gösterir; telefonda saniyedeki kare sayısı **ölçülmedi**.
Gerçek sayı için: Ayarlar > Görüntü > **Telefonu Ölç** (40 saniye), sonra **Sonucu Kopyala**.

## Neler değişti
- **Uzaktaki modeller sadeleşir** (`src/core/Lod.js`, `simplify.js`, `simplify.worker.js`): bir model ekranda küçüldükçe daha az üçgenle çizilir. Hazırlık ayrı bir işlemci kolunda, arka planda yapılır.
- **Gölgeler hafif model kullanır**: gölgede görünmeyen küçük ayrıntılar çizilmez.
- **Çok uzaktaki minik parçalar çizilmez** (ekranda bir iki piksel kalanlar).
- **Ağaç ve kaya kümeleri üç bölgeye ayrıldı** (`src/world/grove.js`): arkanda kalan bölge çizilmez.
- **Duran nesnelerin konumu yeniden hesaplanmaz** (`src/core/matrices.js`).
- **Yer yüksekliği hesabı** iki kat hızlandı, sonuç aynı (`src/world/Terrain.js`).
- **Her karede oluşan çöp bellek** azaldı; kısa takılmaların bir nedeni buydu.
- **Tekrar eden köşeler birleştirildi** (`src/world/weld.js`): modellerin ekran kartında tuttuğu yer 43 MB'tan 34,6 MB'a indi.
- **Ultra grafik ayarı** eklendi. Yalnız elle seçilir.
- **Telefonu Ölç** ve isteğe bağlı kare sayacı (`src/systems/Bench.js`): dört grafik ayarını telefonunda sırayla ölçer, uyanı önerir. Hiçbir yere veri göndermez.
- **Müzik**: üç yeni sözsüz parça (`src/core/Score.js`, `src/assets/muzik`). Ayrıntı aşağıda.

## Önce / sonra: karede çizilen üçgen (bin, gölge dahil)
| Yer | Düşük, önce | Düşük, sonra | Yüksek, önce | Yüksek, sonra |
|---|---|---|---|---|
| Oba | 581 | 420 (−%28) | 967 | 812 (−%16) |
| Bozkır | 641 | 338 (−%47) | 871 | 693 (−%20) |
| Orman | 589 | 301 (−%49) | 917 | 653 (−%29) |
| Göl | 404 | 236 (−%42) | 763 | 641 (−%16) |
| Kuzey | 714 | 407 (−%43) | 1023 | 751 (−%27) |

| Ölçüm (Düşük) | Önce | Sonra |
|---|---|---|
| Kare başına çöp bellek, dövüşte | 917 KB | 644 KB |
| Kare başına işlemci süresi, dövüşte (bu bilgisayarda) | 20,0 ms | 17,1 ms |
| Ekran kartı belleği, toplam | 121 MB | 112,6 MB |
| Açılış süresi (bu bilgisayarda) | 5,2-5,8 sn | 4,6-5,0 sn |

Çizim çağrısı sayısı neredeyse aynı kaldı (Düşük'te Kuzey 248'den 225'e indi, Oba'da 156'dan 175'e çıktı).
Görüntü farkı: aynı karede açık/kapalı karşılaştırıldı. Belirgin değişen piksel en çok %0,5; gözle fark görülmüyor.

## Müzik
| Parça | Nerede çalar | Döngü |
|---|---|---|
| bozkir | Gezerken, obada, gece (gece daha kısık ve boğuk) | 42,4 sn |
| savas | Dövüşte ve boss karşısında | 36,0 sn |
| yeralti | Erlik'in yedi katında | 44,6 sn |

- ACE-Step 1.5 ile bu oyun için üretildi (MIT lisansı; geliştiricisi ticari kullanıma izin veriyor). Kayıt: `docs/LISANSLAR.md`.
- Ek yerinde kesinti yok: parçanın sonu ile başı, ham kayıtta zaten arka arkaya çalınan yerdir (dalga biçimi birebir aynı).
- Üç dosya toplam 1,25 MB. Savaş ve yeraltı parçaları 90 saniye çalmayınca bellekten silinir.
- Sınır: müzik **kulakla denetlenmedi**, yalnız ölçümle denetlendi. Savaş parçası ölçümde halk müziğinden çok rock havasına yakın çıktı.

## Yapılan testler
- Oyunun tamamı ilk bölümden üçüncü bölümün sonuna kadar hatasız bitti; ilk görev ve dövüş testi temiz.
- Gerçek dokunuşla bütün menüler ve savaş düğmeleri; altı kahramanda derece kuralları; üç kahramanda 2500 rastgele hareketlik uzun oyun: hata yok.
- Hareket hesabı dövüşte, ölümde, binekte ve yeraltının yedi katında eskisiyle birebir aynı.
- 25 tur düşman öldürüp bölge değiştirince bellek büyümedi.
- Müzik: geçişler, ses düğmesi, telefon ekranı kapanınca susma, geri dönünce sürme; web sürümü ve tek dosyalı HTML'de ayrı ayrı temiz.
- Tek dosyalı HTML Düşük, Orta ve Yüksek ayarda açılıp yürüdü.

## Yapılmayan
- Gerçek telefonda kare hızı, ısınma ve pil ölçülmedi. 30 ya da 60 kare sözü verilmiyor.
- KTX2 doku sıkıştırma: yapılmadı. Dokular ekran kartında Düşük'te 78 MB, Yüksek'te 178 MB tutuyor; sıradaki en büyük kazanç burada.
- Arkada kalanı çizmeme (occlusion culling): yapılmadı. Oyun alanı açık bozkır olduğu için kazancı az beklenir.
- Ekran kartı belleği dolup grafik kapanırsa sayfa eskisi gibi kendini yeniden yükler; o anki dövüş sürmez.

## Değerlendirme
Orta ve üst telefonlar için **iyi**. Gerçek telefon ölçümü gelmeden "çok iyi" denemez.
