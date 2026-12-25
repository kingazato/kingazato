# V50 sınama raporu

**Önemli:** Buradaki bütün sınamalar **benzetimdir**: bulut bilgisayarında, telefon boyutunda ve dokunmatik kipte açılan Chromium ile yapıldı; ekran kartı yoktu.
**Gerçek telefonda hiçbir sınama yapılmadı.** Saniyedeki kare sayısı, ısınma, pil ve gerçek parmak gecikmesi bu yüzden ölçülmedi; 30 ve 60 kare hedefine ulaşıldığı iddia edilmiyor.

Sınamaların hepsi teslim edilen son derlemede, baştan sona çalıştırıldı (44 ayrı betik).
İlk tam koşuda bir gerçek hata çıktı: Boss Anıları'nda **Hücum** yeteneği boss'u çemberin dışına sürüklüyor, peşinden giden oyuncu "meydandan uzaklaştı" sayılıp savaş iptal oluyordu. V49'da da vardı. Düzeltildi ve bütün betikler yeni derlemede baştan koşuldu.

## Zorunlu 18 sınama

| # | Sınama | Benzetim | Gerçek telefon | Ne denendi |
|---|---|---|---|---|
| 1 | Yeni oyun başlatma | Geçti | Yapılmadı | Seviye 1 ve 12 kahraman varken yeni oyun; eski kahraman arşive girdi, arşiv doluyken oyuncuya soruldu |
| 2 | V49 kaydını yükleme | Geçti | Yapılmadı | V49'un kendisiyle üretilen gerçek kayıtlar V50'de açıldı; seviye, eşya, görev, binek ve ayarlar aynı |
| 3 | Kayıt ve yedek bozulması | Geçti | Yapılmadı | Ana kayıt, yedek ve ikisi birden bozuldu; tek tek bölümler bozuldu; sağlam bölümler korundu |
| 4 | Depolamanın dolması | Geçti | Yapılmadı | Kota hatası üretildi; uyarı çıktı, yer açılınca kayıt kendiliğinden yazıldı |
| 5 | Eski kahramanı geri yükleme | Geçti | Yapılmadı | Geri yükleme şimdiki kahramanı silmedi, yer değiştirdi |
| 6 | Arka plana geçme | Geçti | Yapılmadı | Gizlenince kayıt yazıldı, çizim ve hesap 0'a indi, dönünce oyun sıçramadan sürdü |
| 7 | WebGL bağlam kaybı ve kurtarma | Geçti | Yapılmadı | Bağlam koparılıp geri verildi; sayfa yenilenmeden aynı yerden sürdü |
| 8 | Joystick ve saldırı takılması | Geçti | Yapılmadı | Parmak kayması, bildirim, pencere açılması, ölüm, sekme değişimi |
| 9 | Çoklu dokunmatik | Geçti | Yapılmadı | Joystick + saldırı + üçüncü parmakla kaçış ve yetenek |
| 10 | Boss savaşları | Geçti | Yapılmadı | Beş boss, altı kahramanın hepsiyle gerçek vuruşlarla yenildi; üç evre de görüldü, yardımcı kalmadı, savaş yarıda kesilmedi. Sınamada kahramanın canı dolu tutuldu |
| 11 | Bölümler arası geçiş | Geçti | Yapılmadı | Mağara yürünerek geçildi; 3-9. görevler ve 10-12. görevler sırayla tamamlandı |
| 12 | Yüksek dalgalı Er Meydanı | Geçti | Yapılmadı | 24 dalga; bütün düşmanlar girdi, aynı anda en çok 5 (Düşük), sahne büyümedi |
| 13 | Yedi katta kayıt ve devam | Geçti | Yapılmadı | Kat başında, kat ortasında ve kut seçiminde kapatıp açma; ödül iki kez verilmedi; ölüm ve zaferden sonra yarım iniş kalmadı |
| 14 | Envanter, ekipman, binek | Geçti | Yapılmadı | Kuşan, çıkar, sat; binek çağır, sür, in; kayda aynen geçti |
| 15 | Uzun süreli bellek | Geçti | Yapılmadı | Hızlandırılmış 9 oyun dakikası: dövüş, meydan, yeraltı, boss, bölge değişimi. Saatlerce süren gerçek oynanış denenmedi |
| 16 | Görev tamamlama ve ödüller | Geçti | Yapılmadı | Ana görevler, dört yeni yan görev, kuzgunla teslim; aynı ödül ikinci kez alınamadı |
| 17 | JavaScript sözdizimi ve çalışma hataları | Geçti | Yapılmadı | Derleme temiz; altı kahramanla rastgele oynanışta hata, bozuk sayı ya da takılı hareket yok |
| 18 | Android WebView uyumluluğu | Geçti (koşullar taklit edildi) | Yapılmadı | Tek HTML dosyası; titreşim, tam ekran, ekran kilidi, Worker yok; depolama açık ve kapalı. Gerçek bir WebView uygulamasında denenmedi |

## Yirmi bulgu

Doğrulama sütunu: verilen bulgu V49 kaynağında gerçekten var mıydı?

| # | Bulgu | Doğru muydu | Değişen dosyalar | Çözüm | Sonuç | Kalan risk |
|---|---|---|---|---|---|---|
| 1 | Kayıt sonucu denetlenmiyor | Evet | Save.js, Game.js, Sheet.js | Yazılan kayıt geri okunur; başarısızsa uyarı ve yeniden deneme | Geçti | Tarayıcı kaydı sonradan kendi silerse oyun bunu engelleyemez. "Kaydı Taşı" ile kopya alınmalı |
| 2 | Yeni oyun eski kahramanı güvensiz siliyor | Evet (seviye 1 arşive hiç girmiyordu) | Save.js, Game.js, Sheet.js | Önce arşiv, doğrulama, sonra yeni oyun | Geçti | Arşiv sınırlı; dolunca oyuncuya sorulur |
| 3 | Eski kahramanı geri yükleme güvensiz | Evet | Save.js, Sheet.js | Yer değiştirme: şimdiki kahraman arşive girer | Geçti | Yok denecek kadar az |
| 4 | WebGL kopunca oyun ölüyor | Kısmen (V49 sayfayı yeniliyordu, son 15 saniye gidebiliyordu) | Rescue.js, Renderer.js, envlight.js | Yerinde toparlama, olmazsa kurtarma ekranı | Geçti | Bazı telefonlarda sürücü bağlamı hiç geri vermez; o zaman yenileme düğmesi çıkar |
| 5 | Kayıt yapısı denetlenmiyor | Evet | schema.js, Save.js | Her alan sınırlarıyla denetlenir, onarılır | Geçti | Gelecekteki yeni alanlar da şemaya eklenmeli |
| 6 | Otomatik kayıt eksik | Kısmen (sekme kapanması, 15 saniye, seviye, görev ve Tepegöz vardı) | Game.js, Player.js, BossFight.js | Arka plan, bütün bosslar ve değerli eşya eklendi | Geçti | Uygulama anında öldürülürse son birkaç saniye gidebilir |
| 7 | Tekrarlayan hatada kurtarma yok | Evet | Rescue.js, Game.js | Hata sayacı, kayıt koruma, kurtarma ekranı | Geçti | Bilinmeyen hatanın nedeni yine de elle bulunmalı |
| 8 | Düşük karede oyun yavaşlıyor | Evet (20 karenin altında) | Game.js | Sabit alt adımlar | Geçti: 60/30/15/10/5 karede 3 saniyede 15,0 m | Tek seferlik uzun donmada oyun bilerek ileri atlamaz |
| 9 | Dinamik kalite sınırlı | Kısmen (çözünürlük ve gölge sıklığı vardı) | Renderer.js, Lod.js, Particles.js, Game.js | Beş kademe; çözünürlük en son | Geçti | Eşikler gerçek telefonda ayar isteyebilir |
| 10 | Duraklatınca çalışma sürüyor | Kısmen (15 kareye iniyordu) | Game.js | Çizim ve hesap durur | Geçti | Yok denecek kadar az |
| 11 | Joystick takılıyor | Evet | Touch.js, Input.js | Bırakma olayları her yoldan dinlenir | Geçti | Üreticiye özel kenar hareketleri denenmedi |
| 12 | Saldırı düğmesi takılıyor | Evet | Touch.js | Aynı; parmak kimliğiyle izleme | Geçti | Aynı |
| 13 | Titreşim ve hafıza hatası | Evet | pref.js ve çağıran dosyalar | Güvenli okuma ve yazma | Geçti | Yok |
| 14 | Er Meydanı'nda sınırsız düşman | Evet | Arena.js, pool.js, Loot.js | Kaliteye göre 5-8 etkin düşman, gruplar, yeniden kullanım | Geçti | Dalgalar biraz daha uzun sürer |
| 15 | Yeraltı inişi kaydedilmiyor | Evet | Descent.js, Game.js, schema.js | Kat başı ve kut seçimi kontrol noktası | Geçti | Kat ortasında kapanınca o katın kazancı geri alınır (bilerek) |
| 16 | Ölüm cezası sert ve belirsiz | Evet (%15/%30/%100 idi) | difficulty.js, Player.js, HUD.js | %0/%5/%10/%20, ekranda yazar | Geçti | Yeni Efsane zorluğunun dengesi gerçek oyuncuyla denenmedi |
| 17 | Gereksiz geri dönüşler | Evet | Quests.js, SideQuests.js, HUD.js, Atlas.js | Dört ana, dört yan görevde kuzgunla teslim | Geçti | Dövüş sürerken kuzgun bekler |
| 18 | Yeniden doğma uzun ve görünür | Kısmen (35 m kuralı vardı; kamera denetimi yoktu, 40 saniyeydi) | Enemy.js, Game.js, chapter.js, Sagas.js, Finale.js | İstenen tür ~9 saniyede, en az 20 m uzakta, kamera dışında | Geçti: 32 doğuşta en yakını 20,7 m, görünen 0 | Çok dar yerde uygun nokta yoksa bekleme uzar |
| 19 | Dalgalar kontrolsüz büyüyor | Evet | waves.js, Arena.js | Can 10. dalgadan sonra yarı hızda, hasar en çok 1,8 kat; yedi özel dalga | Geçti | Denge gerçek oyuncuyla denenmedi |
| 20 | Görevler tekdüze | Kısmen (iz sürme, eşlik, koruma ve yarış vardı) | Trials.js, SideQuests.js, monuments.js, person.js | Dört yeni yan görev | Geçti | Bulmacanın zorluğu gerçek oyuncuyla denenmedi |

## Bu çalışmada ayrıca bulunup düzeltilenler
- Yerdeki ganimet birikiyordu ve her biri ayrı malzeme açıyordu (13. dalgada 143 parça). Ortak malzeme ve toplama eklendi.
- Ölen düşmanların iskelet dokuları ekran kartında kalıyordu.
- Bulmacada yanlış taşta durmaya devam edince ceza ikinci kez işliyordu.
- Boss Anıları'nda Hücum boss'u çemberin dışına sürükleyip savaşı iptal ettiriyordu (V49'da da vardı; ölçülen en uzak 28,6 m, şimdi 15,1 m).
- 568x320 gibi çok küçük ekranda ayarlarda bir yazı taşıyordu. Dokuz ekran boyu denetlendi (568x320 - 1280x800).

## Telefonda senin bakmanı istediklerim
1. Ayarlar > Görüntü > **Telefonu Ölç** (40 saniye) ve **Sonucu Kopyala**: gerçek kare hızı yalnız böyle öğrenilir.
2. Yarım saat oynayıp ısınmaya bakmak.
3. Oyundayken başka uygulamaya geçip dönmek; joystick basılıyken bildirim çubuğunu indirmek.
4. Yeraltında 2. katta oyunu kapatıp yeniden açmak.
