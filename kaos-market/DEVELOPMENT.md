# Kaos Market — Geliştirme Durumu

Bu dosya büyük geliştirme planının (16 madde) hangi kısımlarının bittiğini ve neyin kaldığını tutar.
Her aşama ayrı bir sürüm olarak yapılır; her sürümden sonra otomatik testler çalıştırılır.

## Tamamlanan (v4.6 — Aşama 1 + 2: teknik ve kayıt güvenliği)
- **Kayıt yedeği:** Her dakikada bir önceki sağlam kayıt `kaosMarket_v1_bak` olarak saklanır.
- **Bozuk kayıt kurtarma:** Ana kayıt okunamazsa yedekten otomatik yüklenir ("Kayıt kurtarıldı" mesajı).
- **Sayı koruması:** Jeton/elmas/seviye bozuk (NaN, eksi) olursa düzeltilir. Kayıta sürüm numarası (`sv`) eklendi.
- **Otomatik kayıt:** Oyun sırasında 30 sn'de bir + uygulama kapanırken/arka plana alınırken (`pagehide`, `visibilitychange`).
- **Dışa/İçe aktarma:** Ayarlar → 💾 Kayıt yedeği. Kod kopyalanır, başka telefonda yapıştırılıp yüklenir. Yükleme öncesi eski kayıt yedeklenir.
- **Sıfırlama güvenliği:** Sıfırlamadan önce yedek alınır.
- **Saat hilesi koruması:** Görülen en ileri zaman (`maxT`) saklanır. Saat 10 dakikadan fazla geri alınırsa günlük ödül, ücretsiz çark ve çevrimdışı kazanç durur. İleri alma zaten 4/8 saat sınırıyla kısıtlı.
- **Şans çarkı:** Ödül artık çevirme anında hesaba yazılıyor; animasyon sadece gösteriş. Uygulama kapansa da ödül kaybolmaz, iki kez alınamaz. Reklam hakkında çift tıklama koruması.
- **Günlük ödül:** Çift alma koruması.
- **WebGL bağlam kaybı:** Kayıt alınır, bağlam geri gelince oyun güvenle yeniden yüklenir.
- **Bulut kayıt altyapısı:** `window.KaosCloud.push(json)` tanımlanırsa her kayıt oraya da gönderilir (zorunlu değil, ücretli servis yok).
- **Test komutları:** `window.__km` yalnızca adres `#test` ile bitince açılır; normal oyuncu erişemez.

## Daha önce tamamlananlar (v1–v4.5)
Market, 3D karakterler, çalışanlar, kaos olayları (keçi, panda, su, süt, hırsız, rakip, ağırlık…), 4+ mini oyun,
memnuniyet seviyeleri, dekorasyon, kuryeler, müdavim müşteriler, görevler/başarımlar, şans çarkı, günlük ödül,
karakter stüdyosu (şapka/gözlük), 🏠 Evim (36 mobilya), 🗺️ İşletmeler + 🏋️ Kaos Gym, market/salon müdürleri, TR/EN dil, ses/müzik/titreşim, grafik ayarı.

## Kalan aşamalar (sırayla)
3. **Performans:** FPS ölçümü ile düşük/orta/yüksek kalite; instancing ve ekran dışı nesne optimizasyonu genişletilecek.
4. **Görsel kalite:** market dış cephe, otopark, araçlar, kaldırım; ışık ve renk paleti.
5. **Karakterler:** yaş grupları, kıyafet çeşitleri, duygu tepkileri (mutlu/sinirli/şaşkın).
6. **Arayüz:** yükleme ekranı, logo, başarım ekranı, şehir haritası ekranı.
7. **Kaos:** elektrik kesintisi → buzdolabı arızası zinciri, kasa arızası, fenomen müşteri, fırtına, izdiham, geç kalan personel.
8. **Ekonomi:** son kullanma tarihi, arz-talep fiyatı, maaş ve yorgunluk, itibar ve yorumlar, haftalık görevler, koleksiyonlar.
9. **Yeni işletmeler:** 🏨 Otel (sıradaki), kafe, benzin istasyonu, elektronik mağazası, restoran.
10. **Ticari yayın:** AdMob ödüllü reklam köprüsü, Play Billing (reklam kaldırma, kozmetik).
11. **Son testler.**

## Yapılamayan / dışarıdan bilgi gereken
- **AdMob ve Google Play Billing:** AdMob uygulama kimliği, reklam birimi kimlikleri ve Play Console hesabı gerekiyor (hesap 1 Ocak'ta açılacak). Oyun içinde `window.KaosAds.show(onReward)` köprüsü hazır; reklam yoksa düğmeler hiç görünmez, oyun normal çalışır.
- **Gerçek telefonda FPS ölçümü:** Test ortamı bulut; FPS değerleri sadece Ayarlar → Test bilgisi satırında oyuncunun kendi telefonunda görünür.
