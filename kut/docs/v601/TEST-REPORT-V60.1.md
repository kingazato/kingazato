# V60.1 sınama raporu

Sınamalar ekran kartsız bir bilgisayarda, bir tarayıcı içinde yapıldı. Gerçek telefonda, elle oynanmadı.

## Yenilikler
| Deneme | Sonuç |
|---|---|
| Hikâyedeki 25 kişinin 727 sözü: dosyası var, çözülüyor, doğru kişiye bağlı, ağız hareketi geliyor | Geçti |
| Tanrıların 511 sözü aynı denetimden | Geçti |
| 178 yeni sözün yazıya dökülüp asıl metinle karşılaştırılması | Harf hatası ortalama %5'in altında. Kulakla dinlenmedi |
| Bütün hikâye (67 görev, her adımı) sınama yardımcısı olmadan, oyunun kendi döngüsüyle, altı sınıfla | Geçti |
| Taht salonunun yeni oturakları ve sancakları: çizim yükü | 4 çizim, 10 bin üçgen eklendi. Eski sınırın içinde |
| Taht salonuna art arda girip çıkınca bellek birikmesi | Yok |
| Yavaş dönen kamerada titreme (salon ve gece sahnesi) | Yok |
| Gece sahnelerinde ekranın ortasının parlaklığı, V60'a göre | Kök 29 → 40, Kara Kazan 23 → 45, Yelbeğen'in Gölgesi 42 → 52 (255 üzerinden) |
| V60'ta ve V60.1'de alınmış kayıtlar açılıyor | Geçti |

### Sınamada çıkan ve düzeltilen
- Ay Ata'nın sözlerini bağlayan bir satır eksikti; tanımsız değişken taraması oyuna ulaşmadan buldu.
- Vadideki birkaç söz ses paketine girmemişti, bir pakette de boş satır vardı. İkisi de düzeltildi, paketler yeniden denetlendi.

## Genel liste
Eskiden kalan bütün sınamalar ve yenileri koştu: 229 sınamalık ana liste, ardından 28 sınamalık ağır liste (eski kayıtlar, tek dosyalar, sesler, uzun koşu). **İlk koşuda ana listede 12, ağır listede 3 sınama kaldı; hepsi yeniden koşuda geçti.**

| İlk koşuda kalan | Neden |
|---|---|
| 9 sınama (hikâye, Bölüm VII, eski kayıtlar) | Dört oyun aynı anda açılırken süresinde açılamadı. İki oyunla geçti |
| 2 sınama (V57 kayıtları) | Aynı neden. Tek başına koşunca geçti |
| 2 sınama (düşman kaçışı, uzun koşu) | Sınamanın beklediği adreste sunucu açık değildi. Doğru adresle geçti |
| 1 sınama (seyrek çizim süresi) | Doluyken sınırı az aştı. Yeniden koşuda geçti |
| 1 sınama (Tahtın Gölgesi) | Rastgele akışa bağlı. İkinci koşuda geçti |

## Uygulama
| Deneme | Sonuç |
|---|---|
| Sürüm 65 (V60.1), imza önceki sürümle aynı | Doğrulandı; eskisinin üstüne kurulabilir |
| Uygulama içindeki oyunla yeni oyun, oynanış, kayıt kodu, geri tuşu; taklit edilen ortamda | Üçü de geçti, dışarıya istek yok |
| Android 8, 9, 10, 11 ve 14 kabuk sınamaları (benzetim) | Her birinde 11 sınama, hepsi geçti |

## Denenmeyenler
- Gerçek telefonda açılmadı; hız ve ısınma ölçülmedi.
- Sesler kulakla dinlenmedi; tonu ve vurguyu yalnız sen söyleyebilirsin.
- iPhone, Firefox ve Safari.

## Hâlâ zayıf olanlar
- Kahramanın kendi sözleri mırıltı. Altı sınıf için ayrı ayrı seslendirmek gerekiyor.
- Yüksek ayar ormanda hâlâ ağır. Telefon ısınırsa Orta ayarda kal.
- Yeni seslerle dosya yaklaşık 4 MB büyüdü (uygulama 46 MB, tek dosya 61 MB).
