# V57.1 sınama raporu

Sınamalar ekran kartsız bir bilgisayarda, bir tarayıcı içinde yapıldı. Gerçek telefonda, elle oynanmadı.

## Tanrı sesleri
| Deneme | Sonuç |
|---|---|
| 355 sözün her biri konuşmayı yazıya çeviren bir programa dinletildi ve metniyle karşılaştırıldı | Harf hatası ortalama binde 4 |
| Kusurlu çıkan 21 söz yeniden üretildi ve yeniden dinletildi | Hepsi düzeldi ya da aynı kaldı; hiçbiri kötüleşmedi |
| Oyunda: selam, menü sorusu, sözü geçme, duraklatma, müziğin kısılıp dönmesi, sürgü sıfırda | Geçti (derlemede ve tek dosyada) |
| Her sözün sesi pakette var mı, hepsi açılıyor mu, ses patlıyor mu | 355'i de var ve açılıyor, patlama yok |

**Sesleri ben duyamam.** Doğru okunduklarını ölçtüm; kulağa hoş gelip gelmediklerini ve tanrıya yakışıp yakışmadıklarını yalnız sen söyleyebilirsin.

## Önderler ve yol işareti
| Deneme | Sonuç |
|---|---|
| Altı gök, altı kahraman; önderlerin yeni modelleriyle dövüşün başı, ortası, sonu | Altısı da kazanıldı, hata yok |
| Altı önder dövüşünde başların can çubuğuna binmediği (resimle) | Altısında da açık |
| Yol işareti: dövüşten önce yok, dövüşte adı ve uzaklığı var, çıkınca yok | Geçti |
| Dik ekranda işaret | Ekranda ve okunuyor (Ülgen göğünde bakıldı) |

## Hız ve ısı
| Deneme | Sonuç |
|---|---|
| Günlük: 20 saniyede bir ölçüm, eğri, kopyalama, silme, eski kayıtla açılma | Geçti |
| Isınma koruması: 42,5° ve 45°'de yavaşlama, soğuyunca geri dönme | Geçti (sahte sıcaklıkla) |
| Android 8, 9, 10, 11 ve 14 kabuk sınamaları (benzetim); pil sıcaklığını ve telefon uyarısını okuma da içinde | Her birinde 11 sınama geçti |

**Gerçek ısınmayı ve hızı buradan ölçemem.** Bu yüzden ölçümü telefonun kendisine yaptırdım: 15-20 dakika oynadıktan sonra Ayarlar › Görüntü › Hız ve Isı › Kopyala.

## Genel liste
Eskiden kalan bütün sınamalarla birlikte 190 sınama, teslim edilen derlemede koştu: **181'i ilk koşuda geçti.** Kalan 9'u tek tek incelendi ve yeniden koşuldu, hepsi geçti:

| Kalan | Neden |
|---|---|
| Eski kayıtların açılması (4 sınama) | Aynı anda üç oyun koşarken süre doldu; ikişerli koşunca geçti |
| Tanrıyla konuşma | Sınama, sesli sürüm için değişen bir cümleyi eski hâliyle arıyordu |
| Ant | Yalnız geliştirme sunucusunda koşabilen bir sınama; orada geçti |
| Çift dokunuşla kamera | Yoğunken kalıyor, yalnız koşunca iki kez üst üste geçti (V54'ten beri böyle) |
| Taş Bozkır dövüşü | Sınama oyuncusu bir kez öldü; iki kez daha koştu, ikisinde de kazandı |
| Baştan sona hikâye | Sınama sunucusu kapalıydı; açınca 8 dakikalık koşu geçti |

## Yakalanıp düzeltilenler
- Yeni yol işareti, oyunun başında yanlış bir hedef görüp ekranın köşesine "NaN m" yazıyordu.
- Tanrı selam verip susuyor, menüdeki kısa sorusu eski mırıltıyla çıkıyordu; o sözler de seslendirildi.

## Uygulama
| Deneme | Sonuç |
|---|---|
| Sürüm 59 (V57.1), imza önceki sürümle aynı | Doğrulandı; eskisinin üstüne kurulabilir |
| Uygulama içindeki oyunla yeni oyun, oynanış, kayıt kodu, geri tuşu; taklit edilen ortamda | Hepsi geçti |

## Denenmeyenler
- Dövüşler **elle oynanmadı**.
- Uygulama gerçek telefonda açılmadı.
- iPhone, Firefox ve Safari.

## Hâlâ zayıf olanlar
- Seslerin güzelliği denetlenmedi (yukarıda yazdığım gibi, duyamıyorum).
- Uygulama 23,6 MB'tan 32,2 MB'a, tek dosyalık oyun 31 MB'tan 42 MB'a çıktı: tanrı sesleri ve önderlerin yeni modelleri.
- Bozkırdaki kahramanların kendileri önderlerden daha düz duruyor.
