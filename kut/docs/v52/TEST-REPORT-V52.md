# V52 sınama raporu

Sınamalar ekran kartsız bir bilgisayarda, telefon ekranı boyutunda (892×412) yapıldı. Kendiliğinden seçim hatası gerçek dokunma olaylarıyla, ötekiler çoğunlukla oyunun kendi işlevleri çağrılarak denendi.

## Hatanın eski sürümde yeniden üretilmesi (V51)
| Deneme | V51 | V52 |
|---|---|---|
| Kazan Bey'in yanında "Konuş"a tek dokunuş | Günün Meydanı kendiliğinden başladı | Liste açık kaldı |
| Konuşmayı hızlı dokunarak geçme (6 deneme) | 4'ünde istenmeden seçim yapıldı | Hiçbirinde yapılmadı |
| Kayıp Kervan sürerken koşuyu tekrar etme | Hedef 1,5 saniyede 124 kez değişti, ışık kervanda kaldı | Hedef koşunun başlangıcı, sabit |
| Aynı durumda kervan pususu | 1 saniyede 120 kurt doğdu | Koşu sırasında kurt doğmadı; koşu bırakılınca pusu üç kurtla bir kez kuruldu |
| Basat'la art arda konuşma | Her konuşma yeni görev başlattı | Her görev için ayrı soru |

## Tekrar oynama
| Ne | Kaç kez üst üste | Sonuç |
|---|---|---|
| Ak Yel Koşusu, kapılara ışınlanarak | 4 | Geçti: ödül verildi, rekor korundu, sonra kervana dönüldü |
| Ak Yel Koşusu, gerçekten at sürerek baştan sona | 2 | Geçti (17,8 ve 19,6 sn) |
| Er Meydanı ve Günün Meydanı, sonuç penceresinde hızlı dokunma | 3 | Geçti |
| "Aynı Dalgalar, Yeniden" düğmesi | 1 | Geçti |
| Yeraltına iniş ve çıkış | 2 | Geçti |
| Boss Anıları: ilk oynayış, Yeniden, sonraki kademe, Kapat | 3 | Geçti |

## Öteki kontroller
- Yönelinen görev: ışık, panel ve defter dört görevde de doğru yeri gösterdi. Kayda yazılıp geri geldi. Eski kayıttaki yarım tekrar koşusu düzgün çevrildi.
- Yeni pencereler 892×412, 640×360, 568×320 ve dik 412×892 ekranlara sığdı.
- Oyunun genel listesi (bosslar, hikâye, uzun oyun, kayıt, yeraltı, evrim, sızıntı, tek dosya sürümü): 74 işin 72'si ilk koşuda geçti.
  - `dokun-b` gerçek bir yan etkiydi: dokunma koruması ayar pencerelerinde de ilk dokunuşu yutuyordu. Düzeltildi, geçti.
  - `p1-dokunma` bilgisayar yük altındayken bazı koşularda, her seferinde başka ve süreye bağlı bir adımda düştü. Eski ve yeni sürüm eşit yükte dörder kez koşuldu: ikisi de 4'te 1 düştü. Tek başına iki kez koşuldu, ikisinde de geçti. Sınamanın zamanlamasından kaynaklanıyor; yeni bir hata değil.
- Düzeltmeden sonra dokunma, kayıt, meydan, yeraltı, kuzgun, ekran ve tek dosya kontrolleri son hâlde yeniden koşuldu: 25 işin 24'ü geçti, kalan biri yukarıdaki `p1-dokunma`.
- Uygulama: imza V51.1 ile aynı, sürüm kodu 53, içindeki oyun dosyaları web sürümüyle aynı. Köprünün 32 denetimi ve kabuğun Android 8, 9, 10, 11 ve 14 sınıflarıyla (Robolectric) 50 denetimi geçti.

## Denenmeyenler
- V52 uygulaması gerçek telefonda ve sanal telefonda açılmadı. V51.1 senin telefonunda çalıştı; kabuk aynı, içindeki oyun dosyaları yeni.
- iPhone ve bilgisayar tarayıcıları.
- Yan görevlerin tamamı baştan sona elle oynanmadı; sınamada bazı adımlar ışınlanarak geçildi.
