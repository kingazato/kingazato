# SERİ 1 — Minik Fil & Civciv: Renk Avcılığı (6 video, üretim hattı)

**Model:** Spunkram'ın "1 saatte toplu senaryo + AI ses + AI görsel + render + takvim"
otomasyonunun, çocuk eğitimine uyarlanmış hali. Farklar (dürüstçe):
ses klonlama yerine seçili anlatıcı sesi, Premiere MCP yerine `scripts/render_series.py`,
YouTube'a otomatik yükleme yok (kanalet erişimi yok) — yüklemeyi sen yapıyorsun.

## Hat nasıl çalışıyor (video başına ~10 dk iş)
1. Senaryo beat'leri hazır (aşağıda) — ses metni birebir render'a girer.
2. `generate_speech` → `build/audio/v{N}_b{n}.wav` (7 beat)
3. Sahne görselleri → `assets/scenes/` (karakter referansıyla, 1 sahne eksikse üret)
4. `scripts/specs/spec_v{N}.json` kopyala-duzenle → `.venv/bin/python scripts/render_series.py scripts/specs/spec_v{N}.json`
   → `videos/v{N}.mp4` + `videos/v{N}-reels30.mp4` tek seferde çıkar.

## Video 1 ✅ YAYINDA — Kırmızı/Mavi/Sarı hazine avı
`videos/minik-fil-civciv-hazine.mp4` (47 sn) + reels30 kesiti.

## Video 2 — "Yeşil" (gölet + kurbağa)  [BU TURDA RENDER EDİLİYOR]
Hook: "2 renk daha, 1 bilmece, 1 gölet. Hazır mısın?"
| Beat | Ses | Sahne | Banner |
|---|---|---|---|
| 1 | 2 renk daha, 1 bilmece, 1 gölet. Hazır mısın? | v2-01 gölet haritası | 2 RENK • 1 BİLMECE |
| 2 | Minik Fil ve Civciv bu sefer yeşili arıyor. Bak, gölet burada! | v2-01 | — |
| 3 | Bak! Yeşil ne var? Yeşil kurbağa! Zıp zıp! Yeşil, yeşil kurbağa! | v2-02 kurbağa | YEŞİL |
| 4 | Şimdi yaprağa bak! Yeşil yaprak! Rüzgâr geldi: şşş! Yaprak düştü: pat! | v2-03 yaprak | YEŞİL YAPRAK |
| 5 | Bilmece! Yeşil, zıplar, vak vak der! Kim o? (2 sn durakla) | v2-02 | KİM O? |
| 6 | Kurbağa! Bulduk! Gölette parti var! Zıp, zıp, zıp! | v2-04 parti | VAK VAK! |
| 7 | Aferin sana! Sıradaki renk ne olsun? Yorumda söyle! | v2-04 | YORUMDA SÖYLE! |

Başlık: `Minik Fil ve Civciv Yeşili Arıyor 🐘🐸 | Renkleri Öğreniyoruz`
Etiket seti: renkleri öğreniyorum çocuk, yeşil renk, kurbağa çocuk, bilmeceler çocuklar için, okul öncesi etkinlik

## Video 3 — "Mor" (üzüm salkımı + bahçe)
Hook: "1 salkım, 1 bilmece, 1 sürpriz. Hazır mısın?"
Beat'ler: mor üzüm bul → "Taneler küçük, mor, salkım salkım! Nedir?" → "Üzüm!" → sayma 1-5 üzüm tanesi → aferin + sıradaki renk.
Sahneler: v3-01 bahçe haritası, v3-02 üzüm, v3-03 sayım, v3-04 sepet partisi.

## Video 4 — "Turuncu" (havuç + tavşan dost)
Hook: "1 havuç, 1 bilmece, 1 dost. Hazır mısın?"
Beat'ler: turuncu havuç → "Uzun, turuncu, yer altında büyür. Nedir?" → "Havuç!" → tavşana havuç ver → say: 1 havuç, 2 havuç, 3 havuç → aferin.
Sahneler: v4-01 bahçe, v4-02 havuç, v4-03 tavşan, v4-04 sepet.

## Video 5 — "Pembe" (flamingo + bulut)
Hook: "2 renk daha, 1 bilmece, 1 flamingo. Hazır mısın?"
Beat'ler: pembe flamingo → pembe bulut (gün batımı) → "Uzun bacaklı, pembe, sunda durur. Kim o?" → "Flamingo!" → aferin.
Sahneler: v5-01 göl kenarı, v5-02 flamingo, v5-03 gün batımı, v5-04 dans.

## Video 6 — "Sayı Avı 1-5" (sezon finali, renkleri de tekrar)
Hook: "5 sayı, 5 renk, 1 hazine. Hazır mısın?"
Beat'ler: 1 kırmızı elma → 2 mavi top → 3 yeşil kurbağa → 4 mor üzüm → 5 turuncu havuç → "5'i de buldun! Sezonun hediyesi: yıldız!"
Sahneler: mevcut sahne dosyaları yeniden kullanılır (0-elma, 1-top...) + final yıldız karesi.

## Yayın takvimi (YouTube Shorts + Instagram Reels aynı dosya)
| Hafta | Pzt | Çar | Cum |
|---|---|---|---|
| 1 | V1 (atıldı) | V2 reels30 | V2 carousel: "evde gölet oyunu" |
| 2 | V3 | V3 reels30 | V4 |
| 3 | V4 reels30 | V5 | V5 reels30 |
| 4 | V6 (final) | V6 reels30 | "Seyirci seçti" özel bölüm |

Kural: her Cum videosu 07:15 TRT'de; hafta içi paylaşımlar 19:45. İlk 30 dk
yorum cevabı Instagram'da, YouTube'da ilk 24-48 saat sessizlik normal (yeni kanal).

## Bu oturumda üretilenler / üretilmeyenler
- ✅ Hat betiği, V2 tam render (47 sn + reels30), 6 video senaryosu + SEO, takvim
-  V3-V6: senaryoları hazır; her biri bir oturumda üretilir (10 ses/oturum limiti)
- ⬜ Boyama PDF'i lead magnet (biyodaki söz) — ayrı iş
- ❌ Otomatik yükleme — kanala erişim yok, Studio'dan "Zamanla" ile kurula bilir
