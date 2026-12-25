# V51 Android uygulaması: ne yapıldı, ne denendi

Dosya: `Kut-Bozkir-Efsanesi-V51.apk` (21 MB) · paket `com.kut.bozkirefsanesi` · sürüm kodu 51 · Android 8 ve üstü · hedef API 36

## Uygulamanın web sürümünden farkı
- İnternetsiz açılır, tam ekran ve yatay çalışır. Oyun dosyaları web sürümüyle birebir aynıdır (yalnız açılış sayfasının başına köprü eklenir).
- Kayıt iki yerde tutulur: WebView deposu ve uygulamanın kendi deposu. Biri silinirse açılışta ötekinden geri gelir.
- Kayıt kodu pencerelerinde "Kopyaladığım Kodu Yapıştır" düğmesi.
- Geri tuşu açık pencereyi kapatır, oyundaysa duraklatır, ana ekranda iki basışta çıkar.
- Destan kartı ve fotoğraf telefonun kendi Paylaş penceresiyle paylaşılır, galeride "Kut" klasörüne iner.
- Oynarken ekran kararmaz, menüde ve arka planda telefon olağan davranır.
- Telefon belleği boşaltmak için oyunu kapatırsa uygulama çökmez, oyun son kayıttan yeniden açılır.

## Denenenler
| Ne | Nasıl | Sonuç |
|---|---|---|
| İmza, hizalama, sürüm bilgisi | apksigner, zipalign, aapt2 | Geçti |
| APK içindeki oyun dosyaları web sürümüyle aynı mı | Karşılaştırma | Aynı |
| Köprünün oyun tarafı: yeni oyun, geri tuşu (9 durum), kayıt aynası, depo silinmişken geri gelme, kod kopyala ve yapıştır, paylaş, indir, arka plana geçince kayıt, dışarıya istek | APK'dan çıkan dosyalarla Chromium | 32 denetim geçti |
| Kabuğun telefon tarafı: açılış, durma, kapanma, eski WebView uyarısı, dosya verme, kayıt aynası, pano, paylaşma, galeriye kaydetme, WebView çökünce yeniden açma, geri tuşu, ekranı açık tutma | Android 8, 9, 10, 11 ve 14 sınıflarıyla (Robolectric), 10'ar denetim | 50/50 geçti |
| Kurulum ve açılış | Android 14 sanal telefon | EMUSONUC |

## Denenmeyenler
- **Gerçek telefon.** Hız, ısınma, pil, titreşim ve dokunma hissi bilinmiyor.
- Play Store için AAB paketi, mağaza sayfası, gizlilik metni.
