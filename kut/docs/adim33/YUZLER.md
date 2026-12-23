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

**Yakından İncele:** kamera yüze yaklaştı; yüz ekranda eskisinden belirgin biçimde büyük.

Araçlar: `tools/model-uretim/yont.py` (biçim), `yamala.py` ve `yama.mjs` (modele yerleştirme), `kil.py` (dokusuz görünüm).

## Ölçüm (ilk tur)
Yazılımsal çizici, Orta kalite, Ayça: önceki sürüm 648,9 ms, yeni 653,0 ms (+%0,6; ölçüm oynaması düzeyinde). Gerçek telefonda ölçülmedi. Altı yüz resmi toplam yaklaşık 0,23 MB; oyunda yalnız seçilen kahramanınki yüklenir.

## Lisans
Yeni dış varlık yok; katmanlar oyunun kendi yüz resimlerinden `tools/model-uretim/yuzboya.py` ile üretildi.

## Ölçüm ve testler (ikinci tur, son derleme)
- Kare süresi, yazılımsal çizici, Orta: Barbar 714,0 -> 683,5 ms, Şaman 695,1 -> 713,1 ms. Fark iki yöne de oynuyor; ölçülebilir yavaşlama görülmedi. Gerçek telefonda ölçülmedi.
- Oyun, mobil, savaş/çizim ve bütün hikâye (Bölüm I-II) testleri, tek dosyalık sürüm (Düşük, Orta, Yüksek), gece görünümü, göz kırpma, alınlıklar: hatasız.
- Altı kahramanla rastgele oynama testi, son küçük kamera değişikliğinden bir önceki derlemede hatasız geçti.
