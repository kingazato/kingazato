# Kahramanların yüzleri (oyuncunun isteği: "karakterlerin sadece yüzlerini düzelt görünüşlerini")

**Değişmeyenler:** kahramanların kimliği, yüz biçimi, model ağı, iskelet, hareketler, güçler, kayıt. Kıyafete dokunulmadı.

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

## Ölçüm
Yazılımsal çizici, Orta kalite, Ayça: önceki sürüm 648,9 ms, yeni 653,0 ms (+%0,6; ölçüm oynaması düzeyinde). Gerçek telefonda ölçülmedi. Altı yüz resmi toplam yaklaşık 0,23 MB; oyunda yalnız seçilen kahramanınki yüklenir.

## Lisans
Yeni dış varlık yok; katmanlar oyunun kendi yüz resimlerinden `tools/model-uretim/yuzboya.py` ile üretildi.
