# Adım 33 test raporu

Testler bulut bilgisayarında, Chromium'da ve **ekran kartı olmadan** yapıldı. Gerçek Android telefonda deneme yapılmadı.

## Geçen testler (hepsi son kodla)
| Test | Sonuç |
|---|---|
| Derleme (web ve tek dosya) | Hatasız |
| Baştan oynama (yeni oyun, görev, dövüş, ölüp dirilme) | Hatasız |
| Dokunmatik kontrol (750×342 ekran) | Joystick, saldırı, konuşma, görev penceresi çalıştı |
| Görev zinciri q1–q9 ve bosslar | Bütün görevler tamamlandı |
| Oyun sırasında yeni gölgelendirici derlemesi | 0 |
| Adım 32 kaydını yeni sürümde açma | Seviye, altın ve sınıf korundu |
| Sınıf seçim ekranı (telefon boyu) | Hatasız |
| Tek dosyalık HTML | Açıldı, hata 0 |
| Ekran döndürme / sıfır boyuttan açılma | Çalıştı |
| Günün 4 saati + fırtına, Yüksek kalite | Hatasız, görüntüler gözle karşılaştırıldı |
| Yeraltı katları 1, 5, 7 | Hatasız |
| Telefon profili, arayüz açık, Yüksek kalite | Hatasız |

## Geçen testler (son küçük düzeltmelerden önceki kodla)
Bundan sonra yalnız renk/ışık değerleri, oba yapraklarının ışığı ve gövde dokusunun sıklığı değişti.

| Test | Sonuç |
|---|---|
| Düşük ve Orta kalite: oba, göl, mezarlık | Hatasız |
| Mağara: giriş, iç, salon, çıkış yönü | Hatasız |
| Yiğit ve Barbar yakın plan | Hatasız |
| Kare takılması (açılıştan sonra) | En uzun kare 91 ms |

## Denenmeyenler
- Gerçek Android telefon, telefon ısınması ve pil.
- **FPS ölçülmedi.** Ekran kartı olmayan ortamda verilecek sayı yanıltıcı olur.

## Ölçümler: aynı yer, Adım 32 → Adım 33
Çizim çağrısı / üçgen, Yüksek kalite, bilgisayar profili:

| Yer | Adım 32 | Adım 33 |
|---|---|---|
| Oba, öğle | 936 / 2,14 milyon | 529 / 1,20 milyon |
| Göl, öğle | 732 / 1,93 milyon | 410 / 1,09 milyon |
| Kül Kapısı | 543 / 1,33 milyon | 315 / 0,75 milyon |
| Demir Kale, akşam | 820 / 1,73 milyon | 466 / 1,01 milyon |

Bir karenin yazılımsal çizim süresi, ms (yalnız oranı anlamlıdır, telefondaki hız değildir; son renk düzeltmelerinden önceki kodla ölçüldü):

| Profil | Oba | Göl | Kül Kapısı |
|---|---|---|---|
| Telefon, Orta | 968 → 1055 | 1090 → 1095 | 887 → 883 |
| Telefon, Yüksek | 1129 → 1154 | 1254 → 1271 | 981 → 979 |
| Bilgisayar, Yüksek | 1312 → 1057 | 1207 → 1014 | 1002 → 820 |

Yani telefonda yeni efektlerin yükü aynı kareye en çok %9 ekliyor (Orta kalite, oba), çoğu yerde %2'nin altında.
Bilgisayarda %16–19 hafifledi. Telefondaki gerçek etki ancak telefonda denenerek anlaşılır.

## Görünüş değerlendirmesi
| Konu | Adım 32 | Adım 33 |
|---|---|---|
| Gün saatleri ve hava | orta | çok iyi |
| Gece aydınlatması | orta | iyi |
| Göl ve su | orta | iyi |
| Bölge renkleri | orta | çok iyi |
| Metal, taş, kabuk | iyi | iyi |
| Mağara geçidi | çok iyi | çok iyi |
| Yeraltı katları | iyi | iyi |

Karakter, boss, düşman ve binek modelleri bu adımda değişmedi; önceki puanları geçerli.

## Bilinen eksikler
- Telefon arayüzünde "Nara" düğmesi mini haritanın, "Hücum" düğmesi bölge adının üstüne biniyor (dar ekranda). Eskiden beri var; arayüz adımında düzeltilecek.
- Göl yansıması kahramanı ve yapıları göstermiyor.
- Yapraklar yakından hâlâ çizgi filme yakın.
