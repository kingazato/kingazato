# V60 sınama raporu

Sınamalar ekran kartsız bir bilgisayarda, bir tarayıcı içinde yapıldı. Gerçek telefonda, elle oynanmadı.

## Bölüm VII
| Deneme | Sonuç |
|---|---|
| Sekiz görev baştan sona (q54–q61), gerçek joystick ve vuruşla, altı sınıfın her biriyle | Altısı da bitirdi |
| Üç son (payını ver, bağla, yere indir) ve kazanı kırma ya da saklama | Hepsi açıldı |
| V59.1'de alınmış dört kayıt V60'ta açılıyor, yeni bölüm kendiliğinden başlamıyor | Dördü de geçti |
| Yelbeğen dövüşünün süresi (benzetilmiş oyuncu, 24. seviye) | Yaklaşık 2 dakika |
| Çizim yükü, Orta ayar | Beş sesli oba 250–420 çizim, gök sahneleri 63–126. Eski sahnelerin sınırları içinde |
| Sahnelere art arda girip çıkınca bellek birikmesi | Yok |
| Yavaş dönen kamerada titreme (yedi sahne) | Yok |

### Sınamada çıkan ve düzeltilen
- **Göğün Altıncı Katı gerçek oyunda çöküyordu.** Kodda bir satır, önündeki açıklamanın içinde kalıp etkisizleşmişti. Sınama aracımın aynı adlı bir yardımcısı bunu gizlediği için önceki koşular "geçti" diyordu; teslim görüntülerine bakarken köşedeki bozuk işaretten anlaşıldı. Düzeltildi. Aynı şey yinelenmesin diye iki yeni denetim eklendi: bütün kaynakta tanımsız değişken taraması (0 hata) ve Bölüm VII'nin 19 adımını hiçbir sınama yardımcısı olmadan, oyuncunun gördüğü döngüyle açan sınama (eski derlemede hatayı yakaladı, yenisinde 19'u da geçti).
- **Göğün Altıncı Katı bitmeyebiliyordu.** Gölgeler durmadan yenilendiği için güçsüz bir oyuncu taşın dibini boşaltamıyordu; Ayça ile 9 dakikada bitmedi. Artık her taşın gölgesi sayılı, tükenince taş boşalıyor. Yeniden denendi, 30–73 saniyede bitiyor.

## Görünüş
Sahneler çizilip taze gözle eleştirildi, 16 kusur bulundu. Hepsi elden geçti ve sahneler yeniden çizilip bakıldı. Başlıcaları: Yelbeğen'in kapalı ve açık karnı artık ayrı görünüyor, Göl'deki Ay suda yuvarlak ve kırık duruyor, Yelbeğen'in Gölgesi kendi gövdesini aldı, asılı demirler demire benziyor, kök ve düşen parçalar yeniden yapıldı, bütün tutulmada ufuk bakıra dönüyor.

## Genel liste
Eskiden kalan bütün sınamalar ve yenileri koştu: 217 sınamalık ana liste, ardından 32 sınamalık ağır liste (eski kayıtlar, tek dosyalar, sesler, uzun koşu). **İlk koşuda ana listede 8, ağır listede 12 sınama kaldı; hepsi yeniden koşuda geçti. Nedenleri aşağıda.**

Bu listeler, yukarıdaki çökme düzeltilmeden hemen önceki derlemede koştu. Düzeltme yalnız Altıncı Kat sahnesindeki tek satırdır. Teslim edilen son derlemede Bölüm VII altı sınıfla baştan sona, dört eski kayıt, tek dosyalar, sesler ve uygulama yeniden sınandı: hepsi geçti (iki eski kayıt sınaması doluyken açılamadı; tek başına koşunca dört kayıt da geçti).

| İlk koşuda kalan | Neden |
|---|---|
| 4 sınama (gök dövüşü, hikâye, Bölüm VII Şaman ve Ayça) | Dört oyun aynı anda açılırken süresinde açılamadı. Daha az yükte geçti |
| 1 sınama (başarım sayısı) | Zor başarım 18 sanıyordu; bu bölümle biri eklendi (Ay'ı Geri Getiren). Tanrılık için gereken 30 kolay başarım **değişmedi** |
| 1 sınama (sesler) | V59'dan kalma eski beklenti: "obalılar sessizdir". V59.1'de seslendiler. Yeni sürümü geçti |
| 2 sınama (Tahtın Gölgesi, bir görev sınavı) | Rastgele akışa bağlı; ikinci koşuda geçti |
| 9 eski kayıt sınaması (V57 ve V57.1 kayıtları) | "Devam"a basınca bir dakikada açılamadı. Sınama bilgisayarı doluydu: aynı yükte V59.1 de 69 saniyede açıldı; yük azalınca V60 4–10, V59.1 9 saniyede açıldı. Üç yerine iki oyun birden koşunca dokuzu da geçti |
| 3 sınama (hikâye deneme dosyası) | Seçenek sayısını dört sanıyorlardı, Bölüm VII ile beş oldu |

## Uygulama
| Deneme | Sonuç |
|---|---|
| Sürüm 64 (V60), imza önceki sürümle aynı | Doğrulandı; eskisinin üstüne kurulabilir |
| Uygulama içindeki oyunla yeni oyun, oynanış, kayıt kodu, geri tuşu; taklit edilen ortamda | Üçü de geçti, dışarıya istek yok |
| Android 8, 9, 10, 11 ve 14 kabuk sınamaları (benzetim) | Her birinde 11 sınama, hepsi geçti. Son derlemede 8 ve 14 yinelendi |

## Denenmeyenler
- Gerçek telefonda açılmadı; hız ve ısınma ölçülmedi.
- Yeni bölüm elle oynanmadı; zorluğun tadını yalnız sen söyleyebilirsin.
- iPhone, Firefox ve Safari.

## Hâlâ zayıf olanlar
- Bölüm VII'nin sözleri henüz seslendirilmedi, mırıltıyla konuşuyorlar. Ay Ata, Gün Ana ve Yelbeğen'in de sesi yok.
- Kahramanın kendi sözleri de mırıltı.
- Taht salonunun yan duvarları sade.
- Işığın Yolu'nda ve gece sahnelerinde telefonun parlaklığı kısıksa ortam karanlık kalabilir.
- Yüksek ayar ormanda hâlâ ağır. Telefon ısınırsa Orta ayarda kal.
- Dosya yaklaşık 1 MB büyüdü.
