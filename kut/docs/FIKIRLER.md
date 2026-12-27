# İleride yapılacaklar (oyun sahibinin istekleri)

Buradakiler henüz yapılmadı; oyun sahibi "yap" deyince başlanır.

## Koruyucu ruhlar ve kayıt noktaları (24 Aralık 2026)
- Belli bölgeler düşmanlardan temizlenince orası kayıt noktası olur.
- Türk mitolojisindeki tanrılar, temizlenen bölgelerin koruyucu ruhu olur.
- Hangi bölgeye hangi tanrının geleceği henüz kararlaştırılmadı.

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
- **Toprağın Sahipleri:** temizlenen bölgeye koruyucu ruh gelir, orası kayıt noktası olur (yukarıdaki istekle aynı).
- **Kahramanın Geçmişi:** altı kahramanın her birine kendi kısa hikâyesi.
- **Demir Dağ (Ergenekon):** yeni bir bölge ve bölüm.
