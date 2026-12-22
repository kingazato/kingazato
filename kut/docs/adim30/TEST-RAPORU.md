# Adım 30 test raporu

Testler bulut bilgisayarında, Chromium'da ve **ekran kartı olmadan** yapıldı. Gerçek Android telefonda deneme yapılmadı.

## Geçen testler
| Test | Sonuç |
|---|---|
| Derleme (web ve tek dosya) | Hatasız |
| Baştan oynama (yeni oyun, görev, dövüş, ölüp dirilme) | Hatasız |
| Dokunmatik kontrol (750×342 ekran) | Joystick karakteri 2,59 m yürüttü; saldırı, konuşma, görev penceresi çalıştı |
| Görev zinciri q1–q9 ve bosslar | Bütün görevler tamamlandı |
| Oyun sırasında gölgelendirici derlemesi | Gezinti testinde 0 yeni derleme |
| 8 yeni modelin saldırıları, darbe alması, ölümü | Hatasız, eksik hareket yok |
| Boss aşamaları: Erlik orta ve yüksek; Gulyabani düşük; Şahmeran düşük, orta ve yüksek; Başbuğ düşük | Aşama değişti, ışık arttı, hata yok |
| Boss giriş sahneleri (Erlik, Başbuğ, Gulyabani, Şahmeran) | Kamera ve hareket doğru |
| Tek dosyalık HTML | Açıldı, hata 0 |

**Test düzeltmesi:** Joystick testi en az Adım 24'ten beri, açılış sahnesi sürerken denediği için 0 metre ölçüyor ve yine de "geçti" diyordu. Joystick bozuk değildi, test yanlıştı. Artık hareket olmazsa test kalıyor.

## Ölçümler: aynı sahne, Adım 29 → Adım 30
| Sahne | Kalite | Çizim çağrısı | Üçgen | Doku sayısı |
|---|---|---|---|---|
| Erlik + 2 Abası + 2 Albastı | Düşük | 376 → 302 | 734 bin → 746 bin | 159 → 90 |
| Gulyabani + 2 Köz + 2 Kırıcı | Düşük | 274 → 215 | 637 bin → 472 bin | 232 → 107 |
| Şahmeran + 2 Köz | Düşük | 378 → 324 | 820 bin → 733 bin | 262 → 117 |
| Erlik + 2 Abası + 2 Albastı | Yüksek | 1033 → 885 | 2,08 → 2,10 milyon | 139 → 109 |
| Gulyabani + 2 Köz + 2 Kırıcı | Yüksek | 1153 → 928 | 2,54 → 2,11 milyon | 212 → 126 |
| Şahmeran + 2 Köz | Yüksek | 1029 → 919 | 2,22 → 2,05 milyon | 242 → 136 |

Sayılar gölge geçişlerini de içerir. Doku sayısı oturum boyunca birikerek artar. Kare süresi ölçümleri ekran kartsız ortamda tutarsız çıktı, bu yüzden **FPS değeri verilmiyor**. Kaç FPS alındığı ancak telefonda ölçülebilir.
Tek dosyalık oyun 16,9 MB.

## Görünüş puanları (kendi değerlendirmem)
| Yaratık | Önce | Şimdi | Not |
|---|---|---|---|
| Erlik Han | orta | çok iyi | Yandan yüzü yumuşak |
| Şahmeran | iyi | çok iyi | Bel ve pullar doğal; kol altı pelerini kaba |
| Kül Başbuğu | kötü | çok iyi | Yan yüzü kaba |
| Gulyabani | iyi | iyi | Uzun ve ürkütücü; eskisi daha süslüydü |
| Köz Nöbetçisi | kötü | iyi | |
| Kül Kırıcı | kötü | iyi | Elleri yandan kaba |
| Abası | orta | iyi | |
| Albastı | orta | iyi | Eteğin yanı bulanık |
| Mezar Gölgesi | çok iyi | değişmedi | |
| Tepegöz, Zümrüt Engerek, Demir Nöbetçi, Kara Kam | iyi | değişmedi | Tepegöz en ağır model: 48 bin üçgen, 14 çizim |

"Üst düzey" puanı alan model yok. Kahramanlar, binekler ve çevre bu adımda puanlanmadı; kendi adımlarında ele alınacak.
