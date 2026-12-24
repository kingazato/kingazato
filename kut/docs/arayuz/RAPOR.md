# Arayüz, nişanlar ve derece yükseltme

## Yeni görünüm (`src/ui/theme.css`, `src/ui/icons.js`)
- Koyu zemin, altın ve tunç çerçeve, koç boynuzu süsü. Bütün ekranlar aynı dili kullanır: başlık, karakter seçimi, çanta, eğitim, demirci, harita, defter, ayarlar, konuşma, ölüm, tören.
- İki yeni yazı tipi: başlıklar Almendra, metinler Alegreya Sans (ikisi de ücretsiz, OFL). Oyunun içinde gelir, internet istemez.
- Emoji yerine kodla çizilmiş simgeler: her telefonda aynı görünür.
- Yetenek ağacı: üç dal, kökten yukarı açılır; uzmanlık seçimi dalın ucunda.
- Boss can çubuğu, saldırı ve yetenek düğmeleri (bekleme süresi düğmenin çevresinde döner), hareket çubuğu ve ayar ekranı yeniden çizildi. Düğmelerin yeri ve sırası aynı.

## Her kahramana ayrı nişan
Yiğit kılıç ve kalkan, Barbar balta, Suikastçı çapraz çift hançer, Şaman kam davulu, Ayça hilal ve hançer, Demir dağ üstünde çekiç.
Nişan karakter seçiminde, Saldır düğmesinde ve Derece ekranında görünür. Ayça ile Demir'in yetenek simgeleri de kendilerine özel oldu.

## Derece yükseltme (`src/data/ranks.js`, `src/systems/Ranks.js`)
Eğitim > Derece. Beş basamak: 3, 6, 10, 14 ve 18. seviyede; 60, 180, 400, 800 ve 1500 akçe. Eğitim puanı harcamaz.
Nişanın çerçevesi tunçtan gümüşe, altına ve güneşe döner; aynı süs Saldır düğmesinin çevresine takılır. Yükselince kısa bir tören çıkar.
Yükselebileceğin zaman Eğitim düğmesinde kırmızı nokta yanar.

| Kahraman | Her derecede | II. derecede açılan özel güç (IV'te güçlenir) |
|---|---|---|
| Yiğit | Hasar +%2, Zırh +%1 | Kut Kalkanı: kusursuz blok ya da kaçıştan sonra 4 sn hasar +%20 / +%35 |
| Barbar | Hasar +%2,5, Can emme +%0,4 | Kan Çağrısı: can yarının altındayken hasar +%12 / +%22 |
| Suikastçı | Kritik +%1,5, Kritik hasarı +%5 | Çift Kesiş: her 3. / her 2. vuruşta öteki hançer de keser |
| Şaman | Hasar +%2, Kut +%4 | Gök Yankısı: yetenekten sonra 1 / 3 düşmana küçük yıldırım |
| Ayça | Hasar +%1,5, Saldırı hızı +%1,5 | Ay İzi: kaçarken 3 / 5 hançer savurur |
| Demir | Can +%3, Hasar +%1,5 | Dağ Yankısı: ağır vuruştan sonra yer bir kez daha sarsılır |

Eski kayıtlar açılır; derece sıfırdan başlar.

## Ölçüm (800x360 telefon ekranı, önce / sonra)
| Ekran | 12 pikselden küçük yazı | Küçük düğme |
|---|---|---|
| Oyun ekranı | 18 / 0 | 4 / 0 |
| Çanta | 49 / 0 | 14 / 0 |
| Eğitim | 25 / 0 | 13 / 0 |
| Ayarlar | 37 / 0 | 18 / 2 (yalnız ses çubukları ince, satırı kalın) |
| Karakter seçimi | 21 / 0 | 6 / 0 |

Üst üste binen düğme ve taşan yazı kalmadı (800x360, 700x326, 640x360, 412x800, 1280x720).

## Bu adımda bulunup düzeltilen
- Ayarlarda boş yere ya da başlığa dokunmak oyunu devam ettiriyordu; artık yalnız "Oyuna Dön" ettirir.
- Solak düzende hareket çubuğu ekranın ortasında duruyor, görev yazısı düğmelerin altında kalıyordu.
- Çok kısa ekranlarda yetenek düğmesi haritaya biniyordu.
- Yeni yazı tipleri ilk denemede sayfanın yüklenmesini uzatıyordu; en başa alındı, açılış eskisiyle aynı.

## Testler
Yapılan (telefon boyutunda ekran, bilgisayarda yazılımla çizim):
- Gerçek dokunuşla bütün menüler: 47 denetim temiz (sekmeler, yetenek geliştirme, uzmanlık, derece, beceri, binek, kuşanma, satış, demirci, ayarların her düğmesi, solak düzen, kayıt kodu, selam, savaş düğmeleri, ölüm ve yeniden doğuş).
- Derece: altı kahramanda da kurallar, bonuslar, özel güç, kayıt ve eski kaydın açılması temiz.
- 4000 rastgele hareketlik uzun oyun: altı kahramanda da hata ve bozuk değer yok.
- Oyunun tamamı: ilk bölümden üçüncü bölümün sonuna kadar hatasız bitti.
- Tek dosyalı HTML düşük, orta ve yüksek kalitede açılıp yürüdü.
- Açılış süresi eskisiyle aynı. Arayüzün işlemci yükü (kare başına): dururken 0,26 ms'den 0,02 ms'ye indi; can, dayanıklılık ve kut aynı anda değişirken 0,59 ms'den 0,77 ms'ye çıktı.

Yapılamayan: gerçek telefonda ısınma ve saniyedeki kare sayısı ölçülmedi.
