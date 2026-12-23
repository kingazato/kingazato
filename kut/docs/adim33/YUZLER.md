# Kahramanların yüzleri (oyuncunun isteği: "karakterlerin sadece yüzlerini düzelt görünüşlerini")

**Değişmeyenler:** kahramanların kimliği, iskelet, hareketler, güçler, kayıt. Kıyafete dokunulmadı.

## Yapılanlar
- **Netlik:** Yüz, bütün gövdenin dokusunda çok az yer kaplıyordu. Her kahramana kendi yüz resminden 512x512 ayrı bir yüz katmanı eklendi. Bütün kalitelerde (Düşük dahil) çalışır.
- **Gözler:** çamurlu göz yerine aynı yerde, aynı renkte net göz (göz bebeği, parıltı, kapak, kirpik). Suikastçı'nın iki kızıl gözü artık eşit.
- **Göz kırpma:** altı kahramanda da var. Önceden yalnız Yiğit kırpıyordu.
- **Sakal, bıyık, kaş, saç:** tel tel.
- **Yiğit:** yüzün üstüne yapıştırılmış kaba göz, kaş, dudak ve kırıntı gibi sakal parçaları artık çizilmiyor; altındaki asıl yüz temizlendi. Aynalanmış ikinci yara izi kaldırıldı.
- **Ayça:** çene kenarındaki soluk leke giderildi.
- **Barbar:** alnındaki yama ve bıyık altındaki açık nokta gitti.
- **Işık:** yüzde sert gölge ve patlak parlaklık yumuşatıldı.
- **Alınlıklar:** Ayça, Barbar ve Demir'inki alnın 2-4 cm önünde havada duruyordu, Şaman'ınki ortalı değildi. Ölçülen baş çevresine oturtuldu.
- **Yakından İncele ekranı:** kahraman artık kameraya bakıyor, kamera yüze daha yakın.

## İkinci tur: yüzün 3D biçimi (oyuncu: "hiçbir şey değişmemiş gibi, yüzlerinde içine göçük gibi")
**Neden:** ilk turda yalnız yüzün üstündeki resim yenilenmişti. Doku kapatılıp bakılınca ağın kendisi düz ve içeri çöküktü: göz çukuru, elmacık, dudak neredeyse yoktu; Barbar ve Şaman'ın yüzü sakalın arasına gömülüydü.

**Yapılan:** altı kahramanın yüz bölgesi yeniden yontuldu: alın, kaş kemeri, göz çukuru ve göz küresi, burun sırtı, ucu ve kanatları, elmacık, dudak, çene; sakallılarda kabaran ve tel tel inen sakal. Göz, burun, ağız ve çene yerleri kahramanın kendi resminden alındı, yani aynı kişiler. Yeni yüzey saç, başlık ve sakala dikişsiz bağlanır. Vücut, kıyafet, iskelet ve hareketler aynı.

| Kahraman | Bir ağın üçgeni (önce -> sonra) | Dosya (KB) |
|---|---|---|
| Yiğit | 11.776 -> 14.197 (yüzün bulunduğu ağ) | 2529 -> 2617 |
| Barbar | 17.000 -> 23.505 | 1181 -> 1324 |
| Suikastçı | 17.000 -> 20.620 | 1064 -> 1130 |
| Şaman | 17.000 -> 23.753 | 1272 -> 1399 |
| Ayça | 17.000 -> 21.001 | 1020 -> 1087 |
| Demir | 17.000 -> 21.860 | 1216 -> 1297 |

**Yakından İncele:** kamera yüze yaklaşmıştı; üçüncü turda tuş oyuncunun isteğiyle kaldırıldı.

Araçlar: `tools/model-uretim/yont.py` (biçim), `yamala.py` ve `yama.mjs` (modele yerleştirme), `kil.py` (dokusuz görünüm).

## Ölçüm (ilk tur)
Yazılımsal çizici, Orta kalite, Ayça: önceki sürüm 648,9 ms, yeni 653,0 ms (+%0,6; ölçüm oynaması düzeyinde). Gerçek telefonda ölçülmedi. Altı yüz resmi toplam yaklaşık 0,23 MB; oyunda yalnız seçilen kahramanınki yüklenir.

## Lisans
Yeni dış varlık yok; katmanlar oyunun kendi yüz resimlerinden `tools/model-uretim/yuzboya.py` ile üretildi.

## Ölçüm ve testler (ikinci tur, son derleme)
- Kare süresi, yazılımsal çizici, Orta: Barbar 714,0 -> 683,5 ms, Şaman 695,1 -> 713,1 ms. Fark iki yöne de oynuyor; ölçülebilir yavaşlama görülmedi. Gerçek telefonda ölçülmedi.
- Oyun, mobil, savaş/çizim ve bütün hikâye (Bölüm I-II) testleri, tek dosyalık sürüm (Düşük, Orta, Yüksek), gece görünümü, göz kırpma, alınlıklar: hatasız.
- Altı kahramanla rastgele oynama testi, son küçük kamera değişikliğinden bir önceki derlemede hatasız geçti.

## Üçüncü tur: Ayça (oyuncunun ekran görüntüsü: "Sadece bunu düzelt ve yakından incele tuşunu kaldır")
**Neden kötü duruyordu:** gözler birbirinden fazla ayrıktı (aralık yaklaşık 1,35 göz eni), burun geniş ve ucu kütdü, çene köşeliydi, yüzün yanları geriye dönmüyordu, ten ve allık lekeliydi, gözler sert çizgiliydi, saç kenarında mavi bir ışık bandı vardı.

**Yapılan (yalnız Ayça):**
- Oran: gözler yaklaştırıldı, burun ve çene inceltildi, kaşlar biraz kaldırıldı (`aywarp.py`).
- Biçim: yüz kendi yan görünüş eğrisiyle, daha sık ağla yeniden yontuldu (`yont.py`, 17.000 -> 24.991 üçgen; önceki tur 21.001).
- Boya: pürüzsüz, iki yanı dengeli ten; doğal göz, tek tek kirpik; 768x768 katman (`ayboya.py`, 48 KB).
- Saç: başın yanındaki ten renkli leke silindi (`aysac.py`), kenardaki mavi ışık kısıldı.

**Yakından İncele** tuşu, kamerası ve ona ait kod kaldırıldı. Öbür beş kahramanın modeli ve yüz resmi değişmedi.

## Dördüncü tur: Ayça ("Simetrik gözükmüyor biraz daha şişkin olsun", seçilen yer: yüzü ve yanakları)
- **Simetri:** orta çizgi eğriydi (burun ve ağız birkaç piksel yana kaçıktı) ve iki yanın gölgesi, göz yüksekliği farklıydı. Orta çizgi düzeltildi, yüzün iki yarısı aynı kaynaktan üretildi; gözler aynı yükseklikte.
- **Dolgunluk:** elmacık ve yanak altı kabartıldı, yanak kenarı dışa açıldı, çukur gölgesi açıldı, elmacığa yumuşak ışık eklendi.
- Saç, vücut, kıyafet ve öbür kahramanlar değişmedi. Güneş tek yandan vurduğu için oyunda bir yanağın daha gölgeli görünmesi normaldir.

## Ayça'nın maskesi ("en iyisi kadınsı bir maske yap mor renkli kıyafetine uygun")
- Mor, gümüş işlemeli tam yüz maskesi: alında hilal ve taş, yanaklarda kıvrım dallar, gül rengi dudak, şakaklara kalkan uçlar. İki yanı birebir aynıdır (tek yarı çizilip aynalanır).
- Ayrı bir parçadır (`maske.glb`, 199 KB, 5.816 üçgen, tek çizim); yüzün ölçüsüne göre üretildi, baş kemiğine bağlıdır (`src/entities/mask.js`). Gözler gerçek gözlerdir, kırpma sürer.
- 2. ve 3. kademenin alınlığı ve tacı maskenin üst kenarına oturur; 3. kademede işlemeler altına döner.
- Kontrolde bulunan hata: baş eğilince çene, dudak ve burun ucu maskeden taşıyordu; maskenin altındaki yüz bütünüyle baş kemiğine bağlandı (`maskebag.mjs`), sekiz harekette yeniden bakıldı.
- "Maske bütün suratını kaplasın": maske alında saç çizgisine, yanlarda saça, altta çenenin altına kadar genişletildi; kenarda kalan ten (kulak önü, çene altı) aynı mor kumaşla örtülür (`face.js`, `kutOrtu`). Yalnız gözler açıkta.
- Eski yüz silinmedi: `data/classes.js` içinde Ayça satırındaki `mask: true` kaldırılırsa maskesiz görünür.
