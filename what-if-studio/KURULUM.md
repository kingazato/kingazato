# What If Studio — kurulum durumu (30 Kas 2026)

Skill: `~/.claude/skills/what-if-animation` (kelano86/what-if-animation, FreshStack)
Studio kopyası: bu klasör — `npm install` ✓, typecheck ✓, `npx remotion bundle` ✓

## Çalışan
- Senaryo formülü, plan, shot list betikleri (Python) — `.venv/bin/python` yeterli
  (numpy/Pillow venv'de kurulu)
- ffmpeg + ffprobe PATH'te: `~/.local/bin` + `/usr/local/bin` symlink'leri kuruldu
- Remotion bundle önbellekte

## Bu sandbox'ta bloklu (kod hatası değil, ağ/OS kısıtı)
1. **Chrome headless shell**: Remotion `remotion.media`'dan indiriyor → sandbox allowlist'i
   engelliyor. Yerel `/tmp/chromium` (npm @sparticuz/chromium) çıkarıldı ama
   `libnspr4` yok ve apt yok → render/startboard görselleştirme burada çalışmaz.
2. **ElevenLabs**: `ELEVENLABS_API_KEY` tanımlı değil (voice.py/sfx.py için şart).

## Kendi makinende çalıştırma (README'deki gibi)
```bash
git clone https://github.com/kelano86/what-if-animation ~/.claude/skills/what-if-animation
cp -r ~/.claude/skills/what-if-animation/studio ./what-if-studio
cd what-if-studio && npm install
# .env dosyasına: ELEVENLABS_API_KEY=***  (sohbete/asla commit etme)
# sonra Claude Code'da: "Make a What If episode: ..."
```
Node 18+, sistem ffmpeg/ffprobe (apt install ffmpeg), Python 3.9+ numpy/Pillow gerekir.

## Sandbox'ta üretilebilir olan (tarayıcı/ses istemeyen kısım)
Formüllü senaryo + shot list + `timeline.json` + Remotion kodu (episodes/ klasörüne
yazılmış SVG sahne seti) — render'ı senin makinende veya GitHub Actions'da almak üzere
"tarif paketi" çıkarılabilir.
