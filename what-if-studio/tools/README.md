# Yerel ses hatti (ElevenLabs'siz)

`voice-00` (Arena anlatıcısı) + numpy ile skill'in 2. ve 7. adımlarını birebir besler:

```bash
# 1) beat başına sesleri agent üretir -> out/<slug>/vo_lines/lineN.wav (24k mono)
# 2) birleştir + kelime zamanları:
../.venv/bin/python tools/voice_local.py <slug>
# 3) efekt + müzik + önizleme karışımı:
../.venv/bin/python tools/sfx_local.py <slug>
```

- `voice_local.py` → `public/<slug>/voice.wav`, `src/episodes/<slug>/words.json`
  (kelime süreleri karakter-orantılı tahmin — plan.py kelime cue'ları çalışır,
  ElevenLabs hizasına kıyasla ±~50ms)
- `sfx_local.py` → `sfx.wav`, `music.wav`, `out/<slug>/audio_preview.wav`
  efektler: click, pop, whoosh, boom, sparkle, riser + roomhum/worrypad
- cache: `out/<slug>/voice_meta.json` imzası — metin değişmezse yeniden sentez yok
- maliyet: 0 kredi. `master.py` video hazır olduğunda preview'ı -14 LUFS'a taşır.

Onur Naci videosundaki "kendi sesimle seslendirdi" adımı: `episode.json`
içindeki satırları CapCut telefonda okut-kaydet yerine, sesleri insan kaydıyla
`vo_lines/`'a koy — hat aynı çalışır.
