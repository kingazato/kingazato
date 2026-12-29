# İleride yapılacaklar (oyun sahibinin istekleri)

Buradakiler henüz yapılmadı; oyun sahibi "yap" deyince başlanır.

## Koruyucu ruhlar ve kayıt noktaları (24 Aralık 2026) · V55'te yapıldı
Bölgeye hangi tanrının bakacağını oyuncu seçiyor. Ayrıntı: `docs/v55/CHANGELOG-V55.md`.
- Belli bölgeler düşmanlardan temizlenince orası kayıt noktası olur.
- Türk mitolojisindeki tanrılar, temizlenen bölgelerin koruyucu ruhu olur.

## Tanrıya evrilme (25 Aralık 2026)
**İstek:** Karakter en üst seviyeye gelince, bütün başarımları açınca ve her şeyi en iyi yapınca evrim geçirip ilgili tanrıya dönüşsün.

**V54'te kolaylaştırıldı (27 Aralık 2026, istek: "30 başarım olsun ve yapılması basit olanlar olsun"):** 12, 18 ve 25. seviye; 30 kolay başarım; 3 ve 9 Boss Anıları kademesi. Ayrıntı: `docs/v54/CHANGELOG-V54.md`.

**V51'deki durum:** Seviye üst sınırı 999 (fiilen ulaşılmaz), derece V 18. seviyede açılıyor, 45 başarım var ve başarımlar bütün kahramanlarda ortak.

**Öneri (onaylandı ve V51'de yapıldı):**
- Eşleşme: Altı kahramanın üçer görünüşü kuruldu (ortak kurulum ve Kızagan `src/entities/godForm.js`, öbür beşi `godKits.js`, araçlar `godTools.js`); görüntüler `docs/ekran/v51-evrim-*.jpg`. Şimdilik yalnız deneme adresiyle açılır (`?test=1&cls=<kahraman>&tanri=1|2|3`); oyuncunun oyununda görünmez.

| Kahraman | Tanrı | Görünüşün dayanağı |
|---|---|---|
| Yiğit | Kızagan | Altay dualarında göğün dokuzuncu katındaki savaş tanrısı; rengi kızıl, bineği kızıl deve, asası gökkuşağı |
| Barbar | Alaz Han | Ateş ve ocakların hanı (Vikipedi, kaynakları zayıf) |
| Suikastçı | Karaş Han | Erlik'in dokuz oğlundan biri; Vikipedi'nin Erlik maddesinde karanlık tanrısı diye geçer (yalnız kısa liste). Kuzgun kanadı ve kara güneş bizim yorumumuz |
| Şaman | Ülgen | Göğün on altıncı katında, ayın ve güneşin üstündeki altın tahtta oturur; yıldızları ve yıldırımı yönetir |
| Ayça | Ayzıt | Güzellik ve doğum tanrıçası. Gümüş tüy, kuğu ve ay yalnız halk anlatısı derleyen sitelerde geçiyor |
| Demir | Demir Han | Erlik'in oğullarından Temir Han; Vikipedi'nin Erlik maddesinde demir ve madencilik tanrısı diye geçer (yalnız kısa liste). Gök demiri görünüşü, gökten düşen taştan ilk demir kılıcı yapan Temir anlatısından (yalnız genel vikilerde) |

### Evrimde binekler (25 Aralık 2026)
**İstek:** Binekler de tanrılarla bir olsun, mitolojik hayvanlara bakılsın.

İlk iki adımda bugünkü binek renk, ışık ve zırh kazanır; üçüncü adımda mitolojik hayvana döner. Kurulum `src/world/godMounts.js`, ayrıntılar `godMountKits.js`, hayvanların yontma araçları `tools/yontu/`. Görüntüler `docs/ekran/v51-evrim-binek-*.jpg`. Kahramanlardaki gibi yalnız deneme adresiyle açılır.

| Tanrı | Bugün → 3. adım | Dayanağı | Bizim yorumumuz |
|---|---|---|---|
| Kızagan | Boz At → Kızıl Buğra | Kızagan'ın bineği kızıl devedir (Altay duaları; önceki araştırmadan) | Çift hörgüç, kor uçlu tüyler |
| Alaz Han | Boz Ayı → Evren | Evren ve Büke, Türkçede ejderhanın adları ([DergiPark 784315](https://dergipark.org.tr/en/download/article-file/784315), [Büke](https://en.wikipedia.org/wiki/B%C3%BCke)) | Alaz Han'la bağı, kanat ve ateş |
| Karaş Han | Tengrik → Kara Barak | Barak: çok tüylü köpek; kamlar uzun tüylü köpekle göğe çıkar, akbaba yumurtasından doğar ([DergiPark 3265482](https://dergipark.org.tr/tr/download/article-file/3265482), [KÜRE](https://kureansiklopedi.com/tr/detay/turk-mitolojisinde-it-barak-6b2c2)) | Kara renk, kanat, Karaş Han'la bağı |
| Ülgen | Ak Geyik → Gök Maralı | Üç maral ile Avcı takımyıldızının kuşağı ([Kalmuk halk bilimi yazısı](https://doaj.org/article/92656f62154d4f108b263545dcb56404)); geyik kutsal ata ve yol gösterici ([KÜRE](https://kureansiklopedi.com/tr/detay/turk-mitolojisi-9ac82)) | Ülgen'le bağı |
| Ayzıt | Ay Tulparı → Gümüş Yeleli Kısrak | Ayzıt gümüş yeleli kısrak olup iner, yelesini ve kuyruğunu kanat gibi kullanır ([Kastamonu Üniversitesi ders sayfası](https://acikders.kastamonu.edu.tr/mod/resource/view.php?id=567), tek kaynak) | Ay takısı |
| Demir Han | Gök Diken → Gök Öküz | Dünyayı boynuzunda taşıyan öküz; kımıldayınca deprem olur ([DergiPark 173056](https://dergipark.org.tr/en/download/article-file/173056), [KÜRE](https://kureansiklopedi.com/tr/detay/turk-mitolojisinde-deprem-58f2e)) | Demir gövde, Demir Han'la bağı |

**Bineklerde denenen:** altı kahramanda binme, koşma, sıçrama, şahlanma, vuruş, inme, ıslıkla çağırma, kademe değişimi (düşük kalitede dört kademe, orta kalitede bugünkü ve 3. adım); arka arkaya 16 değişimde bellek birikmedi. Yüksek kalitede fotoğraflarla bakıldı. **Denenmeyen:** telefonda hız, ultra kalite, tam test sırası.

**Oyuna bağlandı (V51, onay: "Evet"):** koşullar ve kayıt, Evrim sayfası, son sınav, dönüşüm sahnesi, altı yeni büyük hamle, eski görünüşe dönme, bineklerin birlikte evrilmesi. Ayrıntı: `docs/v51/CHANGELOG-V51.md`. Kod: `src/systems/Evolution.js` (koşullar, sınav, sayfa), `EvoScene.js` (sahne), `godSurge.js` (hamleler), `src/entities/godFoes.js` (altı tanrının dövüşü), `src/data/evolution.js`. **Yapılmadı:** telefonda hız ölçümü.

## Binekler aşamasında düzeltilecek (25 Aralık 2026'da bulundu)
- **Dizgin görünmüyor:** `src/entities/reins.js` yalnız `cm.trimMesh` varken çalışıyor. Bu ağ eski kahraman modellerindeki "KutDetail" parçasıydı; altı kahraman yeni modellere geçince (V51'den önce) kayboldu ve dizgin kodu sessizce devre dışı kaldı. Bütün binekleri etkiler. Düzeltirken kol ve parmak duruşu yeni iskeletlere göre yeniden ayarlanmalı.

## Sonraki hikâyeler (27 Aralık 2026)
Bölüm V (Obadaki Hain, Kuzgunun Sırrı, Boş Taht) ve altı ara görev V54'te yapıldı. Sıraya bırakılanlar:
- **Toprağın Sahipleri:** V55'te yapıldı.
- **Kahramanın Geçmişi:** altı kahramanın her birine kendi kısa hikâyesi.
- **Demir Dağ (Ergenekon):** yeni bir bölge ve bölüm.

## 24 saatlik destan ve tanrı dostluğu (27 Aralık 2026)
**İstek:** "Oyunun hikâyesi en az 24 saat almalı, Türk mitolojisini anlatsın; tanrı olduktan sonra tanrılarla konuşma, anlaşma, düşman ya da dost olma gibi özellikler için fikir listesi yaz, belirlediklerimizi sırayla oyuna ekleyelim."

**Kural (27 Aralık 2026, istek: "1,5 saat sürmesi sıkar, oyuncular aksiyonu da bir arada ister, görevler Türk mitolojisini de anlatsın"):**
- Hiçbir parça uzun sürmez. Bir görev en çok 5-8 dakikadır ve kendi başına biter.
- Dövüş ilk dakikada başlar, uzun yürüyüş ve uzun konuşma yoktur.
- Söylence dövüşün içindedir: kuralı söylenceden gelir, iye dövüş sürerken kısa kısa anlatır.
- 24 saat, böyle kısa parçaların toplamı olarak uzun vadeli hedeftir.

**Durum:** D1, T9 ve T12 V55'te; T1, T2, T3 ve T7 V57'de, D3 V58'de yapıldı (ayrıntı: `docs/v57/CHANGELOG-V57.md`, `docs/v58/CHANGELOG-V58.md`). Kalanlar henüz oyunda yok.

### Bugünkü süre (hesap)
- Bölüm V ve altı ara görev (30 görev): sınama programının yürüyüşü ve adımları 24 dakika (ölçüm), konuşmaların okunması yaklaşık 24 dakika (21.800 harf, saniyede 15 harf varsayımı). Dövüşler ölçülmedi, 30-35 dakika sayıldı (tahmin).
- Eski 21 görev ve Yedi Kat: 1,5 saat sayıldı (tahmin).
- Toplam yaklaşık 3 saat. Bir görev ortalama 3 dakika sürüyor; bu boyla 24 saat 480 görev eder. Süreyi görevi uzatarak değil, kısa ve hareketli parça ekleyerek büyüteceğiz.

### Destanlar (süreler hedeftir, oynanarak ölçülecek)
| No | Destan | Hedef saat | Dayanağı |
|---|---|---|---|
| D1 | Toprağın Sahipleri: bölgelerin iyeleri, temizlenen yer kayıt noktası | 2,5 | Yer-su ve iye inancı |
| D2 | Kahramanın Geçmişi: altı kahramana ayrı hikâye | 1,5 (kahraman başına) | Özgün |
| D3 | Demir Dağ (V58'de yapıldı) | 3 | Ergenekon |
| D4 | Kutlu Kaya | 2 | Uygur Göç Destanı |
| D5 | Ay'ı Yutan | 2 | Yelbegen, Ay Ata, Gün Ana |
| D6 | Yerin Altındaki Yer | 2,5 | Er Töştük |
| D7 | Su Ülkesi | 2,5 | Ural Batır ve Akbuzat (Başkurt) |
| D8 | Canın Bedeli | 1 | Deli Dumrul (Dede Korkut); can alıcı olarak Azrail değil, Altay inancındaki bir ruh kullanılacak, adı yazılmadan önce doğrulanacak |
| D9 | Gök Kurultayı (tanrılık) | 3 | Göğün katları; olay özgün |
| D10 | Kalgançı Çak (tanrılık, büyük son) | 3 | Altay kıyamet anlatısı: Karaş ile Kerey yeryüzüne çıkar, Mangdaşire ile May-Tere gökten iner |

Bugünkü 3 saatle toplam hedef 26 saat.

### Tanrı özellikleri
T1 tanrı konuşmaları · T2 gönül (kanlı, düşman, yabancı, dost, kandaş) · T3 ant içme (savaş, barış, armağan andı; bozmanın bedeli) · T4 rakip tanrılar · T5 düşman tanrının akını ve düellosu · T6 dost tanrıyı dövüşe çağırma · T7 saçı (armağan) · T8 insanların duaları · T9 bölgeye koruyucu ruh atama · T10 Gök Kurultayı'nda oy · T11 ihanet ve barışma · T12 Destan Defteri (her varlığın kaynağı ve bizim yorumumuz ayrı yazılır)

Açılma: Uyanış'ta sesler duyulur, Yarı Tanrı'da ant içilir, Tanrı'da kandaş olunur; kurultay ve savaşlar sonraki sürümlerde açılacak. (V57: tanrıyla yüz yüze gelmek, göğünü ilk kez kazanınca olur.) Kahramanın dönüştüğü tanrı karşısına çıkmaz, öbür beşi çıkar.

### Kaynak durumu
Dayanaklar arama sonuçlarındaki özetlerden alındı; makalelerin tam metni bu ortamda açılamadı. Her destan yazılmadan önce kaynağı ayrıca doğrulanacak.

### Önerilen sıra
V55: T12 + D1 (T9 ile), bitti · V56: sert dövüşler, yeni Şahmeran ve baştan yapılan doğa (oyuncu isteğiyle araya girdi), bitti · V57: T1, T2, T3, T7 ve altı kısa gök dövüşü (Gök Sofrası), bitti · V57.1: yeni önder modelleri, tanrı sesleri, yol işareti, hız ve ısı ölçümü, bitti · V58: D3 (Demir Dağ ve hikâyenin VI. bölümü), bitti · V58.1: Demir Ağa'nın modeli, vadi halkına ses, konuşma ve yakın dövüş kamerası, bitti · V59: T4, T5, T6, T11 (rakip tanrılar, akın, düello, çağrı, ihanet ve barışma), bitti · V60: D5 · V61: D6 · V62: D4 · V63: D7 · V64: D2, D8 · V65: T8, T10, D9 · V66: D10
