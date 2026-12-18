# Kut: Bozkır Efsanesi — Oyun Tasarım Belgesi

## Özet
- **Tür:** Tek oyunculu, gerçek zamanlı aksiyon RPG (3. şahıs kamera)
- **Platform:** Tarayıcı (Three.js, WebGL). Kurulum gerekmez.
- **Tema:** Türk ve Orta Asya mitolojisi. Tengri, Umay Ana, Erlik Han, Tepegöz, Albastı, Abası.
- **Görsel stil:** Low-poly, düz gölgeli (flat shading), sıcak bozkır renkleri. Tüm modeller koddan üretilir.

## Hikâye
Erlik Han yeraltının kapılarını araladı ve karanlığını bozkıra saldı. Oyuncu, Tengri'nin
kutunu (ilahi gücünü) taşıyan son **Alp**'tir. Obanın kamı **Kam Bögü** ona yol gösterir.

| Bölüm | Konu | Durum |
|---|---|---|
| 1 — Bozkırın Uyanışı | Abasılar, Albastılar, Tepegöz | ✅ Oynanabilir |
| 2 — Demirci Ata'nın Ocağı | Silah/zırh yapımı, Ergenekon dağları | Planlandı |
| 3 — Yedi Kat Yeraltı | Erlik Han'ın zindanları, Kara Kuş | Planlandı |
| 4 — Gök Tengri | Umay Ana, Ak Ana, Erlik Han ile son savaş | Planlandı |

## Bölüm 1'de olanlar (mevcut)
- **Dünya:** ~450 m çapında açık harita. Oba (5 otağ, tuğ, dilek ağacı, atlar), Kara Tepeler,
  Ak Göl, Balbal Ovası (balballar ve kurgan), tepelerde obalar (taş yığınları), Tepegöz İni.
- **Savaş:** 3'lü kılıç kombosu, ağır vuruş, dokunulmaz kaçış, yumuşak hedef kilidi,
  kritik vuruş, geri itme, vuruş duraksaması (hit-stop), kamera sarsıntısı.
- **Yetenek:** Tengri Şimşeği (alan hasarı, 40 kut, 8 sn bekleme).
- **Kaynaklar:** Can, dayanıklılık (koşu/saldırı/kaçış), kut (yetenekler).
- **İyileşme:** Kımız tulumu (3 kullanım, obadaki ateşte dolar), ateş başında hızlı iyileşme.
- **Düşmanlar:** Abası (yakın dövüş), Albastı (hızlı, ani saldırı), Tepegöz (boss, her 3. saldırıda
  kızıl halkalı yer sarsıntısı). Saldırılar önceden belli olur (kol kaldırma), kaçışla atlatılır.
- **İlerleme:** Tecrübe puanı (TP), seviye (can/güç/kut artar), 3 görevlik zincir.
- **Arayüz:** Mini harita (görev yönü oku), görev takibi, diyalog, hasar sayıları, boss barı.
- **Kayıt:** Tarayıcıda otomatik kayıt (15 sn'de bir ve önemli olaylarda).

## Yol haritası (büyük RPG'ye doğru)
1. **Envanter ve ekipman** — kılıç/zırh/börk yuvaları, düşmanlardan ganimet, nadirlik renkleri.
2. **Yetenek ağacı** — 3 yol: *Bozkurt* (hız/kombo), *Tengri* (şimşek/kut), *Umay* (iyileşme/kalkan).
3. **Daha fazla yetenek** — Kurt Ruhu atılışı, Ok yağmuru (yay), Umay'ın Kalkanı.
4. **At binme** — açık dünyada hızlı yolculuk, atlı ok atma.
5. **Gece-gündüz döngüsü ve hava** — gece daha güçlü Abasılar, kum fırtınası.
6. **NPC'ler ve köyler** — tüccar, demirci, ozan (kopuz müziği), yan görevler.
7. **Yeni bölgeler** — Ergenekon demir dağları, Altay ormanları, yeraltının 7 katı.
8. **Yeni düşman/bosslar** — Kara Kuş, Yelbegen (çok başlı dev), Erlik Han.
9. **Müzik ve ses** — kopuz/davul temalı müzik, bölge ambiyansları.
10. **Gerçek 3D modeller** — kemik animasyonlu glTF modellere geçiş (Blender veya CC0 paketler).
11. **Mobil kontroller** — dokunmatik joystick ve düğmeler.

## Teknik mimari
```
src/
  main.js              giriş noktası
  core/Game.js         oyun döngüsü, kamera, akış (başlık/oyun/duraklat/ölüm)
  core/Input.js        klavye, fare, fare kilidi
  core/Sfx.js          Web Audio ile üretilen sesler
  core/Particles.js    parçacıklar ve şimşek efekti
  world/Terrain.js     yükseklik fonksiyonu, yer adları, zemin rengi
  world/World.js       gökyüzü, ışık, su, oba, ağaçlar, kayalar, otlar, çarpışmalar
  world/models.js      tüm low-poly modeller (karakterler, otağ, tuğ, balbal...)
  entities/Player.js   Alp: hareket, savaş, yetenek, seviye
  entities/Enemy.js    düşman türleri ve yapay zekâ (durum makinesi)
  entities/NPC.js      konuşulabilir karakterler
  systems/Quests.js    görev verisi ve akışı
  systems/Save.js      localStorage kayıt
  ui/HUD.js            tüm arayüz (DOM katmanı)
```
Yeni bir düşman eklemek: `models.js`'te modelini yaz, `Enemy.js` içindeki `ENEMY_TYPES`'a
istatistiklerini ekle, `Game.spawnEnemies()` içinde yerleştir. Yeni görev: `Quests.js`'teki
`QUESTS` dizisine bir kayıt ekle.
