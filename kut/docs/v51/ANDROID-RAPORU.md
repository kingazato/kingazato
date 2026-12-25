# V51 Android uygulaması: ne yapıldı, ne denendi

Dosya: `Kut-Bozkir-Efsanesi-V51.1.apk` (21 MB) · paket `com.kut.bozkirefsanesi` · sürüm kodu 52 · Android 8 ve üstü · hedef API 36

## Uygulamanın web sürümünden farkı
- İnternetsiz açılır, tam ekran ve yatay çalışır. Oyun dosyaları web sürümüyle birebir aynıdır (yalnız açılış sayfasının başına köprü eklenir).
- Kayıt iki yerde tutulur: WebView deposu ve uygulamanın kendi deposu. Biri silinirse açılışta ötekinden geri gelir.
- Kayıt kodu pencerelerinde "Kopyaladığım Kodu Yapıştır" düğmesi.
- Geri tuşu açık pencereyi kapatır, oyundaysa duraklatır, ana ekranda iki basışta çıkar.
- Destan kartı ve fotoğraf telefonun kendi Paylaş penceresiyle paylaşılır, galeride "Kut" klasörüne iner.
- Fare ya da kalem bağlı telefonda da dokunmatik düğmeler görünür.
- Oynarken ekran kararmaz, menüde ve arka planda telefon olağan davranır.
- Telefon belleği boşaltmak için oyunu kapatırsa uygulama çökmez, oyun son kayıttan yeniden açılır.

## Denenenler
| Ne | Nasıl | Sonuç |
|---|---|---|
| İmza, hizalama, sürüm bilgisi | apksigner, zipalign, aapt2 | Geçti |
| APK içindeki oyun dosyaları web sürümüyle aynı mı | Karşılaştırma | Aynı |
| Köprünün oyun tarafı: yeni oyun, geri tuşu (9 durum), kayıt aynası, depo silinmişken geri gelme, kod kopyala ve yapıştır, paylaş, indir, arka plana geçince kayıt, dışarıya istek | APK'dan çıkan dosyalarla Chromium | 32 denetim geçti |
| Kabuğun telefon tarafı: açılış, durma, kapanma, eski WebView uyarısı, dosya verme, kayıt aynası, pano, paylaşma, galeriye kaydetme, WebView çökünce yeniden açma, geri tuşu, ekranı açık tutma | Android 8, 9, 10, 11 ve 14 sınıflarıyla (Robolectric), 10'ar denetim | 50/50 geçti |
| Kurulum, eskisinin üstüne güncelleme (51 → 52) | Android 14 sanal telefon | Geçti, uygulamanın kayıt deposu durdu |
| Oyunun açılışı: yatay, tam ekran, dokunmatik düzen, 3 boyutlu ana ekran | Android 14 sanal telefon, düşük ve yüksek grafik | Açıldı |
| "Yeni Oyun"a dokunma, karakter seçim ekranı | Android 14 sanal telefon, yüksek grafik | Açıldı |
| WebView deposu silinince kaydın aynadan dönmesi | Android 14 sanal telefon | Döndü (ayarlar ve başarımlar) |
| WebView süreci çökünce kendiliğinden yeniden açma | Android 14 sanal telefon | Uygulama kapanmadı, sayfa yeniden açıldı |

Sanal telefon ekran kartsız ve işlemci taklidiyle çalıştı: ana ekranın gelmesi 9 dakika sürdü. Bu yüzden orada hız ölçülmedi. "Bozkıra Çık"a dokunulduktan sonra sanal telefon programının kendisi kapandı (taklit ekran kartı hatası: "bad color buffer handle"), bu yüzden oyunun içi Android'de görülmedi.
Sanal telefonun WebView'ı bu taklitte kendi başına da çöküyordu (Google'ın boş sayfalı deneme uygulaması dahil). Deneme için o sanal telefondaki WebView'ın bir iç denetimi kapatıldı. Uygulamada bununla ilgili bir değişiklik yok.

## Denenmeyenler
- **Gerçek telefon.** Hız, ısınma, pil, ses, titreşim ve dokunma hissi bilinmiyor.
- Android içinde dövüş ve görev oynanışı. Aynı oyun dosyaları tarayıcıda denendi (`TEST-REPORT-V51.md`).
- Play Store için AAB paketi, mağaza sayfası, gizlilik metni.
