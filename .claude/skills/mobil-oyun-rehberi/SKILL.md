---
name: mobil-oyun-rehberi
description: Telefonda oynanan basit/dikey (9:16) ve 3D tarayıcı oyunlarını (HTML, three.js, Canvas) tasarlarken, cilalarken (oyun hissi, ses, dokunmatik kontrol), dengelerken ve yayın öncesi kontrol ederken kullanılan rehber. Kaos Market, Yanlış Evrim gibi oyunlarda yeni özellik, minigame, ödüllü reklam/jeton, ses ya da "oyun daha keyifli olsun" isteklerinde yükle.
---

# Mobil Oyun Rehberi (OpenGame el kitaplarından uyarlandı)

Kaynak: github.com/nexu-io/opengame (`skills` dalı, commit f4beff7), `openmotion-game` skill'inin el kitapları. Lisans: Apache-2.0 (LICENSE-APACHE); bazı bölümler Higgsfield el kitabından MIT ile alınmış (LICENSE-HIGGSFIELD, PROVENANCE.md).
Asıl OpenGame skill'i yerel bir "OpenGame Studio" programına ve `openmotion_*` / `opendesign_*` MCP araçlarına bağlı; bunlar bu ortamda **yok**. Bu yüzden sadece bilgi/el kitabı kısmı alındı; Python 3D üretim betikleri ve ücretli medya üretimi alınmadı.

Kullanıcı kod bilmiyor ve Türkçe konuşuyor: sade Türkçe cevap ver, işi kendin yap.

## Bizim düzenimiz (OpenGame araçlarının karşılığı)

| El kitabında geçen | Burada ne yap |
|---|---|
| `openmotion_game_create` / `write_files` | Oyun klasöründe dosyaları düzenle (ör. `kaos-market/src/main.js` → esbuild ile `game.js`) |
| `openmotion_game_validate` / `playtest` / `personaAudit` | Yerel `python3 -m http.server` + Playwright ile dikey (390×844) ve yatay ekranda oynat, ekran görüntüsü al, konsol hatalarını kontrol et (`web-game-playtest` skill'i) |
| `window.__omGame` test kancası | Bizdeki `#test` hash'i ile açılan `window.__km` benzeri kanca |
| `capture_cover`, `present_artifact`, `publish` | claude-artifacts ile artifact'ı güncelle (kullanıcıya "güncelledim" de) |
| `openmotion_media_use` (ücretli görsel/ses üretimi) | Kullanma. CC0 paketler (Kenney), prosedürel çizim ve Web Audio ile sentez ses |
| `OpenDesignGameSDK.ads` / storage | Kendi küçük yardımcımız: `requestRewardedBonus(sebep)` → şimdilik sahte geri sayım; kayıt için `localStorage` (try/catch) |
| `runtimeKits` (one-hand-input, safe-audio) | Aynı mantığı oyunun içine elle yaz |

Araç adlarını ve "Studio"ya özel adımları atla; içteki **tasarım kurallarını** uygula.

## Hangi dosyayı ne zaman oku (sadece gerekeni)

| Durum | Dosya |
|---|---|
| Dikey, tek elle, gündelik telefon oyunu; ilk 30 sn döngüsü, jeton/ilerleme, ödüllü reklam düğmesi | references/game-portrait-minigame.md |
| "Oyun hissi": vuruş durması, sarsıntı, parçacık, ses katmanı, okunabilirlik | references/game-feel-craft.md |
| Müzik + efekt sesleri (Web Audio) | references/game-audio.md |
| Dokunmatik/klavye kontrol, kamera, karakter hareketi | references/game-3c-modules.md |
| Tür mekaniği, ekonomi/zorluk dengesi, kalite tabanı | references/game-genres.md |
| Yeni oyun fikri için kısa tasarım özeti | references/game-brief.md |
| Görsel tarz bütünlüğü, renk, arayüz düzeni | references/game-stylization.md, references/game-design-system.md |
| Doku, 2D sprite animasyonu, prosedürel animasyon | references/game-textures.md, references/game-2d-animation.md, references/game-procedural-animation.md |
| three.js 3D karakter/animasyon | references/game-3d-animation.md |
| Reklam/ödül akışının kuralları (ödülü sadece `rewarded === true` iken ver, kilit + tur kimliği) | references/game-sdk.md (yalnızca bölüm 1–3 fikirleri; npm paketini kurma) |
| Yayın öncesi kontrol listesi, durdurma kuralları | references/review-rubric.md, references/game-gates.md |

Bir istekte en fazla 1–2 dosya oku; hepsini birden okuma.

## Kısa kurallar (en sık işe yarayanlar)

- İlk 1–2 saniyede oynanabilir olsun; tek büyük "Başla" düğmesi, uzun yazı yok.
- İlk 15 saniyede küçük bir ödül/kombo anı ver (efekt + yükselen ses).
- Dokunma hedefleri ≥ 48 px, ana kontroller ekranın alt yarısında; sağ üst köşeyi boş bırak.
- 390×844'te yatay kaydırma ve taşan HUD olmasın.
- Ses ilk dokunuştan önce çalmasın; uygulama arka plana geçince dur.
- Ödüllü reklam düğmesi isteğe bağlı olsun, oyunu asla kilitlemesin; internet yoksa çökmesin.
- Çalışan mekaniği bozma: sonraki isteklerde değişiklikleri "mutlaka düzelt / küçük cila / sadece öner" diye ayır.
- Başka bir oyunun adını, karakterini, sanatını kopyalama; mekanikten ilham alıp özgün yap.
