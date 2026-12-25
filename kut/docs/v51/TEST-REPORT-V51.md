# V51 sınama raporu

**Önemli:** Bütün sınamalar **benzetimdir**: bulut bilgisayarında, telefon boyutunda açılan Chromium ile yapıldı; ekran kartı yoktu.
**Gerçek telefonda hiçbir sınama yapılmadı.** Kare hızı, ısınma ve pil ölçülmedi.

## Tam kuyruk
Teslim edilen derlemede 65 betik çalıştırıldı: 44'ü V50'den kalan denetimler, 21'i yeni.
- İlk koşuda **64'ü geçti**. Eski 44 denetimin hepsi bu 64'ün içinde.
- Geçmeyen tek betik deneme dosyasının denetimiydi. Hata vermedi, 175 saniyelik süresi yetmedi (ekran kartı olmadığı için çizim çok yavaş).
- Süre sorunu giderilip yeniden koşulunca deneme dosyasında gerçek bir eksik çıktı: kahraman eşyasız başlıyordu. Düzeltildi. Sonra Barbar, Ayça ve Yiğit ile baştan sona geçti. Demir ile de geçti, ama o koşu eşya düzeltmesinden önceydi. Asıl oyunun derlemesi bu sırada değişmedi.

## Evrimde denenenler
| Ne denendi | Kimlerle | Sonuç |
|---|---|---|
| Koşul eksikken evrilememe, koşul tamamken bildirim ve düğme | Altı kahraman | Geçti |
| Üç dönüşüm sahnesi, sonunda oyunun eski düzenine dönmesi | Altı kahraman | Geçti |
| Tanrının giriş sahnesi, dövüş, zafer, dönüşüm, ardından yeni oyunda sıfırdan başlama | Altı kahraman | Geçti |
| Kaybetme, meydandan çıkma, duraklatma, sahneyi "Geç" ile atlama, sahnenin yarıda kesilmesi | Beş kahraman (Demir, Barbar, Şaman, Ayça, Yiğit) | Geçti |
| Kayıt: kapatıp açma | Dört kahraman (Şaman, Barbar, Suikastçı, Ayça) | Geçti |
| Kayıt: V50 biçimindeki eski eğitim kaydı, bozulmuş evrim değerleri | Onarım kodu | Geçti |
| Eski görünüşe dönme, güç ve hamlenin kalması, kahraman değiştirince evrimin karışmaması | Altı ve beş kahraman | Geçti |
| Bineğin görünüşle birlikte değişmesi, dört hâl | Altı kahraman | Geçti |
| Yeni büyük hamle: hasar, ışıkların temizlenmesi | Altı kahraman | Geçti |
| Kalite: düşük ve orta (altı kahraman), yüksek (Şaman), ultra (Yiğit) | | Geçti |

## Son sınavın zorluğu
Aynı kuşanmış kahramanla (40. seviye, destansı eşyalar), hiç kaçmayan ve blok yapmayan bir otomatik oyuncu ölçüldü:

| Rakip | Süre | Yenen hasar (kendi canının katı) |
|---|---|---|
| Erlik Han, Boss Anıları III (Yiğit) | 27 sn | 1,2 |
| Kızagan, son sınav (Yiğit) | 37 sn | 2,1 |
| Karaş Han, son sınav (Suikastçı) | 32 sn | 1,2 |
| Alaz Han, son sınav (Barbar) | 47 sn | 3,2 |
| Ülgen, son sınav (Şaman) | 34 sn | 2,7 |
| Ayzıt, son sınav (Ayça) | 27 sn | 1,2 |
| Demir Han, son sınav (Demir) | 43 sn | 1,9 |

Otomatik oyuncu hiç durmadan ve dayanıklılığı bitmeden vurur; gerçek oyuncuda dövüş daha uzun sürer. **Zorluğun gerçek oyuncuya nasıl geldiği bilinmiyor**, telefondan gelecek yorumla ayarlanacak.

## Denenmeyenler
- Gerçek Android telefonda hız, ısınma, pil ve dokunma hissi.
- Koşulları gerçekten oynayarak tamamlama: sınamada seviye, görev ve başarım değerleri elle verildi.
- iPhone ve bilgisayar tarayıcıları.
