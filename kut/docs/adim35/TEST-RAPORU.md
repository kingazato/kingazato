# Adım 35 test raporu

Testler bulut bilgisayarında, Chromium'da ve **ekran kartı olmadan** yapıldı. Gerçek Android telefonda deneme yapılmadı.

## Geçen testler (son kodla)
| Test | Sonuç |
|---|---|
| Derleme (web ve tek dosya) | Hatasız |
| Hareketlerin birbirini kesmesi (hemen in-bin, inerken saldır/kaç, içerken vurul, 7 ayrı durumda ölüm ve dirilme) | 6 kahraman × 36 denetim, hepsi tamam |
| Savaş kuralları, 6 kahraman | 127 denetimin hepsi tamam |
| Vururken, bloktayken, yuvarlanırken ölme | Duruş kapanıyor |
| Rastgele oynama, 6 kahraman | Takılan hareket yok, konsol temiz |
| Baştan oynama (görev, dövüş, boss, dirilme) | Hatasız |
| Dokunmatik kontrol | Hatasız |
| Oyun sırasında yeni gölgelendirici derlemesi | 0 |
| Görev zinciri ve bosslar (bölüm 2) | Bütün görevler tamamlandı, hata yok |
| Tek dosyalık HTML, üç kalitede | Açıldı, yürüdü, hata 0 |
| 17 düşman ve bossun darbeye tepkisi | Hepsi sarsılıyor ve düzeliyor |

Binekte duruş (Yiğit, Ayça), son küçük yürüyüş düzeltmesinden önceki kodla denendi; düzgündü.
Altı kahraman ve beş düşmanın hareketleri film şeridi olarak kare kare gözle de incelendi.

## Ayak kayması: önce → şimdi
Yere basan ayağın, gidiş hızına göre ne kadar kaydığı (düşük iyi):

| | Yürüyüş | Hızlı yürüyüş | Koşu | Depar |
|---|---|---|---|---|
| Yiğit | %67 → 2 | %66 → 2 | %26 → 9 | %50 → 19 |
| Barbar | %62 → 5 | %62 → 3 | %27 → 5 | %51 → 15 |
| Suikastçı | %63 → 11 | %62 → 3 | %36 → 4 | %56 → 7 |
| Şaman | %78 → 3 | %79 → 3 | %30 → 2 | %54 → 18 |
| Ayça | %62 → 5 | %60 → 2 | %24 → 1 | %49 → 1 |
| Demir | %62 → 4 | %61 → 3 | %26 → 5 | %50 → 14 |
| Abası | %65 → 16 | – | %38 → 3 | – |
| Gulyabani | %87 → 14 | – | %25 → 11 | – |
| Demir Nöbetçi | %67 → 15 | – | %23 → 8 | – |
| Tepegöz | %109 → 20 | – | %42 → 13 | – |
| Erlik | %84 → 14 | – | %32 → 13 | – |

Kalan yüzdenin bir bölümü ölçümün kendisinden: yerden yeni kalkan ayak da "basıyor" sayılıyor.

## Ani sıçrama ve titreme
- Düşman darbe alınca elin bir karede sıçraması: Abası 31 → 11 cm, Tepegöz 23 → 8 cm, Nöbetçi 19 → 7 cm.
- Yiğit koşarken baş ve kalça kareler arasında en çok 1,4 cm oynuyor; titreme yok.
- Bacak ve kollarda kare başına değişim **eskisinden büyük** (koşuda 3 → 8 cm). Bu titreme değil: eskiden ayaklar neredeyse hiç kalkmıyordu, şimdi gerçekten adım atılıyor.
- En hızlı tek karelik hareket silah çekerken Demir'in ve Barbar'ın dirseğinde: 22–36 cm. Çekiş 0,46 saniyede bittiği için hızlı.

## Yük
- Çizim çağrısı ve üçgen sayısı birebir aynı.
- Yoğun dövüşte kare başına oyun mantığı süresi: ortanca 2,1–2,2 → 2,4–2,6 ms (test bilgisayarında). Bir kahramanın canlandırması yaklaşık 0,09 ms arttı. 24 metreden uzaktaki düşmanlarda yeni yürüyüş kapalı (büyük bosslarda daha uzak).

## Denenmeyenler
- Gerçek Android telefon, ısınma ve pil. **FPS ölçülmedi.**
- Uzuvların gövdeye girmesi sayıyla ölçülmedi, yalnız gözle bakıldı.

## Değerlendirme
| Konu | Önce | Şimdi |
|---|---|---|
| Durma | orta | iyi |
| Yürüme | kötü | iyi |
| Koşma ve depar | orta | çok iyi |
| Zıplama (yalnız saldırı ve binekte) | orta | orta |
| Kaçınma | iyi | iyi |
| Saldırı | iyi | iyi |
| Hasar alma | orta | iyi |
| Ölüm | kötü | çok iyi |
| Silah çekme | yok | iyi |
| Büyü kullanma | iyi | iyi |
| Binme ve inme | kötü | iyi |

Hiçbiri "üst düzey" değil: hareketler kodla üretiliyor, hareket yakalama (mocap) değil.

## Bilinen eksikler
- Dik yokuşta büyük adımda dizler biraz fazla bükülebilir.
- Sırttaki kalkan ve silah, sert dönüşlerde pelerine hafifçe değebilir.
- Model ve hareketlerin bir kısmının lisans belgesi hâlâ yok (LISANSLAR.md).
