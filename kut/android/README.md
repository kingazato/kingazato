# Kut: Android uygulaması

Oyunun kendisi değişmedi. Bu klasör, `vite build` çıktısını (`dist/`) telefona kurulabilen tek bir APK'ya koyan ince bir kabuktur.
Oyun, uygulamanın içindeki dosyalardan telefonun kendi WebView'ında açılır; internetten bir şey indirilmez.

| Dosya | İşi |
|---|---|
| `java/…/MainActivity.java` | Tam ekran, yatay tutuş, yaşam döngüsü, geri tuşu, WebView çökerse yeniden açma, eski WebView uyarısı |
| `java/…/Dosyalar.java` | Oyun dosyalarını uygulamanın içinden verir, dışarıya giden her isteği keser |
| `java/…/Kopru.java` | Oyunun çağırdığı telefon işlevleri: kayıt aynası, pano, paylaşma, galeriye kaydetme, ekranı açık tutma |
| `java/…/PaylasProvider.java` | Paylaşılan resmi seçilen uygulamaya verir |
| `web/uygulama.js` | Köprünün oyun tarafı; derlerken `index.html`'in başına konur, web sürümünde yoktur |
| `res/`, `simge/` | Ad, renk, simge (oyunun kendi Kızagan görüntüsünden), mağaza simgesi 512×512 |
| `derle.sh` | Derleme ve imzalama |

- Paket adı `com.kut.bozkirefsanesi`: mağazaya konduktan sonra değiştirilemez.
- En düşük Android 8 (API 26), hedef API 36. Android System WebView 111 ve üstü gerekir; eskiyse uygulama güncelletir.
- **İmza anahtarı depoda yoktur ve konmamalıdır** (depo herkese açık). Aynı anahtarla imzalanmayan sürüm, kurulu uygulamanın üstüne kurulamaz.
- Kayıtlar `https://appassets.androidplatform.net` adresine bağlıdır. `Dosyalar.HOST` değişirse WebView deposu boş görünür (ayna yine de geri getirir).

## Derleme
```
cd kut && npx vite build
ARAC=<android-all-14.jar ve r8.jar klasörü> ANAHTAR=<kut.p12> SIFRE=<şifre dosyası> bash android/derle.sh cikti.apk <sürüm kodu> <sürüm adı>
```
Her yeni sürümde sürüm kodu büyümelidir. Play Store APK değil AAB ister; o adım henüz yapılmadı.
