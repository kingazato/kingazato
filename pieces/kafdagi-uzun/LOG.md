# Kaf Dağı uzun video — log

- 2026-12-14: Kullanıcı "Kaf dağı için hem short hem uzun video" istedi. 16:9, 223 s (3:43), 49 ses satırı (49. satır Emel: "Bir sonraki uzun video: Al Karısı").
- 55 sahne, 6 bölüm kartı (DÜNYANIN UCUNDAKİ DAĞ, DAĞIN ARDINDA, ZÜMRÜDÜANKA, OTUZ KUŞ, KAF DAĞI NEREDE?, BUGÜN).
- Kısa videodaki kf* çizimleri (kfMount, kfAnka, kfBird, kfFlock, kfLake, kfThrone, KF_SHAPE) yeniden kullanıldı; build listesine ../kafdagi/src/scenes.js eklendi.
- Altyazı parçaları: edge-tts kelimeleri noktalamasız döndüğü için parçalar özgün metnin kelimeleriyle eşlenip noktalamadan bölündü, en çok 6 kelime, dengeli.
- Elburz sahnesindeki yüzen tepe şekilleri kaldırıldı; korku sahnesindeki kuşlar büyütüldü.
- Takılma testi: all frames ok 5352.
- Kapak: pieces/kafdagi-uzun-kapak → renders/kapak-16x9.png, kapak-youtube.jpg (1280x720).
