# Adım 32 test raporu

Testler bulut bilgisayarında, Chromium'da ve **ekran kartı olmadan** yapıldı. Gerçek Android telefonda deneme yapılmadı.

## Geçen testler (hepsi son kodla)
| Test | Sonuç |
|---|---|
| Derleme (web ve tek dosya) | Hatasız |
| Baştan oynama (yeni oyun, görev, dövüş, ölüp dirilme) | Hatasız |
| Dokunmatik kontrol (750×342 ekran) | Joystick, saldırı, konuşma, görev penceresi çalıştı |
| Görev zinciri q1–q9 ve bosslar (mağaradan yürüyerek) | Bütün görevler tamamlandı |
| Oyun sırasında gölgelendirici derlemesi | Hatasız |
| Mağara: kapalıyken geçilemiyor, açılınca iki yönde yürünüyor | Çalıştı, manzara sahnesi oynadı |
| Eski sürümün kaydını yeni sürümde açma | Seviye, altın ve sınıf korundu; mağara ağızlarının yanındaki konumlarda oyuncu sıkışmadı |
| Sınıf seçim ekranı (telefon boyu): Şaman, Suikastçı, Barbar, Ayça | Hatasız |
| Tek dosyalık HTML | Açıldı, hata 0 |

## Geçen testler (son küçük düzeltmelerden önceki kodla)
Bundan sonra yalnız dokuların, kaya ayrıntısının ve yapıların kurulma biçimi değişti.

| Test | Sonuç |
|---|---|
| Şaman, Suikastçı, Barbar, Ayça: duruş, koşu, üçer yetenek, üç görünüş kademesi | Hatasız |
| Suikastçı, Barbar, Şaman, Demir: binek üstünde oturuş | Hatasız |
| Yeraltı katları 2, 3, 4, 5, 6, 7 | Hatasız |

Test betiği değişti: eski "Bölüm II" testi oyuncuyu ışınlayarak geçidi deniyordu. Artık geçit gerçek bir mağara olduğu için test de içinden yürüyor.

## Denenmeyenler
- Gerçek Android telefon, telefon ısınması ve pil.
- **FPS ölçülmedi.** Ekran kartı olmayan ortamda verilecek sayı yanıltıcı olur.
- "Ultra" profili oyunda henüz yok (mobil optimizasyon adımında).

## Ölçümler: aynı yer, Adım 31 → Adım 32 (çizim çağrısı / üçgen)
| Yer | Düşük kalite | Yüksek kalite |
|---|---|---|
| Bozkır | 113 / 219 bin → 112 / 249 bin | 711 / 1,51 → 774 / 1,84 milyon |
| Orman | 178 / 289 bin → 171 / 359 bin | 770 / 1,72 → 832 / 2,18 milyon |
| Şelale | 62 / 121 bin → 68 / 184 bin | 302 / 0,73 → 356 / 1,05 milyon |
| Kül Kapısı | 73 / 91 bin → 84 / 168 bin | 429 / 0,61 → 530 / 1,25 milyon |
| Tepegöz'ün in ağzı | 49 / 107 bin → 71 / 204 bin | 292 / 0,74 → 373 / 1,13 milyon |
| Sis Mezarlığı | ölçülmedi | 384 / 0,52 → 454 / 1,10 milyon |
| Zümrüt Avlu | ölçülmedi | 334 / 0,58 → 406 / 1,05 milyon |
| Şaman + 2 okçu + 2 nöbetçi | 323 / 677 bin → 281 / 765 bin | ölçülmedi |

- **Bu adım sahneleri ağırlaştırdı.** Yüksek kalitede en ağır yer (orman) 2,18 milyon üçgen. Düşük kalitede gezilen yerler 360 bin üçgenin altında.
- Hafifleyen: yeni üç kahramanın kendisi 18–23 yerine 3–8 çizim çağrısı, 44–70 bin yerine 21–27 bin üçgen.
- Düşük kalitede kare başına işlemci süresi bu bilgisayarda yaklaşık 0,1 ms arttı.
- Açılış bu bilgisayarda yaklaşık %10–15 uzadı (3,1 → 3,5 saniye).
- Oyun başladıktan sonraki en uzun kare: 81 → 118 ms.
- Tek dosyalık oyun: 20,6 → 21,9 MB.

## Görünüş puanları (kendi değerlendirmem)
| Çevre | Önce | Şimdi | Not |
|---|---|---|---|
| Mağara geçidi | kötü (ışınlanma kapısıydı) | çok iyi | Göl yansıması basit |
| Tepegöz'ün ini | kötü | iyi | |
| Kül Kapısı | kötü | çok iyi | |
| Sis Mezarlığı | kötü | iyi | |
| Zümrüt Avlu | kötü | iyi | |
| Yeraltı katları | orta | iyi | Katlar birbirine benziyor |
| Şelale | orta | iyi | Su şeritli duruyor |
| Orman | orta | iyi | Yapraklar yakından çizgi film gibi |
| Bozkır | iyi | iyi | Ot ve kaya zenginleşti, uzaktan benzer |
| Oba, Demir Kale, Ak Göl, Gök Tapınağı | iyi | değişmedi | |

| Karakter | Önce | Şimdi | Not |
|---|---|---|---|
| Suikastçı | orta | çok iyi | |
| Barbar | orta | çok iyi | Yandan kürk çizgili |
| Şaman | orta (yakından) | çok iyi | Yandan kürk düz |
| Ayça | iyi (yandan lekeli) | çok iyi | |
| Demir | çok iyi | değişmedi | |
| Yiğit | iyi/çok iyi | değişmedi | En ağır kahraman |
| Bosslar ve düşmanlar | iyi – çok iyi | değişmedi | Adım 30–31 |
| Binekler | puanlanmadı | puanlanmadı | Kendi adımında |

"Kötü" kalan yok. "Üst düzey" puanı alan da yok.
