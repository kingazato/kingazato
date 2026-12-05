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
| `youtube-upload` | Videoyu resmi YouTube API'siyle **gizli** olarak yükler (başlık, açıklama, etiket, kapak). Yayınlamaz; yayın Studio'dan yapılır. Araç: `tools/youtube-upload/` |

## Render

```
node .claude/skills/animate/tools/build.mjs pieces/<video>
node .claude/skills/animate/tools/export.mjs pieces/<video> --share
```

Yazılar Comic Neue fontuyla çizilir; font yoksa tarayıcı başka bir fonta düşer ve video farklı görünür.
Linux'ta: `apt-get install -y fonts-comic-neue` (bulut ortamının kurulum script'i bunu yapar).

## YouTube'a yükleme (`yt-upload`)

Her videonun klasöründe bir `upload.json` durur (örnek: `pieces/medusa/upload.json`).

```
yt-upload status                                        # giriş yapılmış mı, hangi kanal?
yt-upload upload --meta pieces/medusa/upload.json       # deneme: plan ve kota, hiçbir şey göndermez
yt-upload upload --meta pieces/medusa/upload.json --execute   # gizli olarak yükler
```

Tek seferlik kurulum (sahibinin yapması gerekir):
1. Google Cloud'da bir proje aç, **YouTube Data API v3**'ü etkinleştir.
2. OAuth izin ekranı: uygulama adı ve e-posta gir, kullanıcı türü **External**, durum **In production**
   ("Testing" modunda giriş 7 günde bir düşer).
3. **Desktop app** türünde bir OAuth istemcisi oluştur, JSON dosyasını indir.
4. Bu JSON dosyasını Claude'a ver; `~/.youtube-upload/client_secret.json` olarak kurulur (repoya girmez).
5. `yt-upload auth` ile kanal hesabıyla giriş yap.

Bulut oturumları her seferinde sıfırdan açıldığı için giriş (token) oturumlar arasında saklanmaz;
yeni bir oturumda yüklemeden önce 4. ve 5. adımlar tekrarlanır.
