# kingazato

Kuzgun Defteri YouTube kanalının (Türkçe, animasyonlu kısa hikâyeler) üretim reposu.

## Klasörler

- `pieces/`: her video bir klasör (`src/` kaynak, `renders/` video ve kapak, `YAYIN.md` başlık/açıklama/etiketler, `LOG.md` notlar)
- `pieces/brand/`: kanal kiti (avatar, banner, kapaklar, `KANAL.md` içerik planı)
- `.claude/youtube/voice.md`: kanalın anlatım üslubu (yt-* skill'leri bunu okur)

## Proje skill'leri (`.claude/skills/`)

| Skill | Ne için |
|---|---|
| `animate` | Videoları kodla çizip render eder. `pieces/*` bunun `kit/` ve `tools/` klasörleriyle derlenir, silinmemeli. |
| `yt-audit` | Kanal değerlendirmesi |
| `yt-package` | Başlık + kapak kontrolü (`title.py`) |
| `yt-script` | Senaryo ve açılış (hook) puanlama (`hookscore.py`) |
| `yt-seo` | Açıklama ve etiketler |
| `yt-plan` | Yükleme takvimi |
| `yt-retention` | İzleyici tutma analizi |
| `yt-viral` | Nişte öne çıkan videolar |
| `yt-shorts`, `yt-edit`, `yt-chapters`, `yt-comment` | Kesit, kurgu, bölüm, yorum yanıtları |

## Render

```
node .claude/skills/animate/tools/build.mjs pieces/<video>
node .claude/skills/animate/tools/export.mjs pieces/<video> --share
```

Yazılar Comic Neue fontuyla çizilir; font yoksa tarayıcı başka bir fonta düşer ve video farklı görünür.
Linux'ta: `apt-get install -y fonts-comic-neue` (bulut ortamının kurulum script'i bunu yapar).
