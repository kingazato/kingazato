# Android'e Kurma ve Yayınlama

## Test APK (hemen)
GitHub → Actions → "kaos-market-android" → son başarılı çalışma → `kaos-market-apk-test` zip'ini indir → içindeki APK'yı telefona kur.

## Google Play (hesap açılınca)
1. Play Console'da yeni uygulama oluştur: ad "Kaos Market", ücretsiz, oyun.
2. Aynı çalışmadaki `kaos-market-aab-play` zip'inden `.aab` dosyasını al, "Dahili test" kanalına yükle.
3. Mağaza yazıları ve görseller: `kaos-market-magaza/` klasörü (simge 512, tanıtım 1024×500, ekran görüntüleri, açıklamalar).
4. Gizlilik politikası: `gizlilik-politikasi.html` (herkese açık bir linkte olmalı).
5. İçerik derecelendirme anketi + "Veri güvenliği" formu: oyun kişisel veri toplamaz, reklam eklenince AdMob beyan edilir.
6. İmza anahtarı (keystore) gizli tutulur; repoya eklenmez.
