# Adım 31 test raporu

Testler bulut bilgisayarında, Chromium'da ve **ekran kartı olmadan** yapıldı. Gerçek Android telefonda deneme yapılmadı.

## Geçen testler
| Test | Sonuç |
|---|---|
| Derleme (web ve tek dosya) | Hatasız |
| Baştan oynama (yeni oyun, görev, dövüş, ölüp dirilme) | Hatasız |
| Dokunmatik kontrol (750×342 ekran) | Joystick, saldırı, konuşma, görev penceresi çalıştı |
| Görev zinciri q1–q9 ve bosslar | Bütün görevler tamamlandı |
| Oyun sırasında gölgelendirici derlemesi | Gezinti testinde 0 yeni derleme |
| Kara Okçu, Engerek (düşük), Demir Nöbetçi (yüksek): saldırılar ve ölüm | Hatasız, eksik hareket yok |
| Ayça düşük ve orta, Demir orta ve yüksek kalite: 1., 5., 9. seviye ve üçer yetenek | Hatasız |
| Ayça ve Demir: koşu, ani dönüş, vuruş, binek | Hatasız, kumaş bozulmadı |
| Sınıf seçim ekranı (telefon boyu) | Ayça ve Demir doğru göründü |
| Tek dosyalık HTML | Açıldı, hata 0 |

Dört büyük test (ilk dört oyun satırı) son koddan sonra çalıştırıldı. Ardından yalnız okçu ve nöbetçinin doku dosyası değişti; bu ikisinin dövüş testi son hâlle yinelendi, dört büyük test yinelenmedi.

## Denenmeyenler
- Eski bir kayıt dosyasını yükleme ayrıca denenmedi. Kayıt koduna dokunulmadı.
- "Ultra" profili oyunda henüz yok (mobil optimizasyon adımında).

## Ölçümler: aynı sahne, Adım 30 → Adım 31
| Sahne | Kalite | Çizim çağrısı | Üçgen | Doku sayısı |
|---|---|---|---|---|
| Ayça tek başına | Düşük | 179 → 177 | 349 bin → 360 bin | 65 → 65 |
| Ayça + 2 okçu + 2 nöbetçi | Düşük | 287 → 306 | 598 bin → 675 bin | 69 → 73 |
| Ayça + 3 Engerek | Düşük | 190 → 198 | 367 bin → 377 bin | 69 → 76 |
| Demir tek başına | Yüksek | 817 → 827 | 1,77 → 1,73 milyon | 83 → 73 |
| Demir + 2 okçu + 2 nöbetçi | Yüksek | 840 → 894 | 1,93 → 1,95 milyon | 87 → 84 |
| Demir + 3 Engerek | Yüksek | 880 → 930 | 1,98 → 1,92 milyon | 87 → 87 |

- Bu adım oyunu **hafifletmedi**: çizim çağrısı en çok %7, düşük kalitede üçgen en çok %13 arttı.
- Ayça ile kare başına işlemci süresi bu bilgisayarda yaklaşık 0,77 → 1,0 ms oldu. Artışın bir bölümü pelerin.
- Kare süresi ekran kartsız ortamda tutarsız olduğundan **FPS değeri verilmiyor**.
- Tek dosyalık oyun 16,9 → 20,6 MB.

## Görünüş puanları (kendi değerlendirmem)
| Karakter | Önce | Şimdi | Not |
|---|---|---|---|
| Ayça | orta | çok iyi | Yandan yüzü ve kürkü yumuşak |
| Demir | orta | çok iyi | Yandan etek dokusu bulanık |
| Demir Nöbetçi | iyi | çok iyi | Yanı sade |
| Zümrüt Engerek | orta/iyi | çok iyi | |
| Kara Okçu | orta | iyi | Yanı bulanık; yayı gerçekten geriyor |
| Şaman | çok iyi | değişmedi | |
| Yiğit | iyi/çok iyi | değişmedi | En ağır kahraman: 64 bin üçgen |
| Barbar, Suikastçı | iyi | değişmedi | |
| Kara Börü, Atlı, Kara Kam | iyi | değişmedi | |
| Mezar Gölgesi | çok iyi | değişmedi | |

"Kötü" ya da "orta" kalan karakter yok. "Üst düzey" puanı alan da yok. Binekler ve çevre kendi adımlarında puanlanacak.
