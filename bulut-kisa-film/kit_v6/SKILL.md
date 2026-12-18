---
name: garrett-signal-short
description: Rebuild, remix or extend the approved 34 s Ricks-Clips-style 3D/2D animated short "The yellow light" (Garrett Morgan, Cleveland 1923) — Three.js r128 shot files, kit, palette, camera/direction rules, render + caption + assembly pipeline. Use for this short, for new history shorts in the same 1920s street world, or to teach the Claude + Gemini workflow.
---

# The yellow light — Garrett Morgan short (approved final, v8)

A 34-second vertical (1080×1920, 30 fps) cartoon short: flat 2D characters with ink outlines in a sunlit 3D 1920s street, word-by-word captions, narrator voice, light music. Built from a Claude kit, shots extended with free Gemini (AI Studio) and finished/fixed by Claude.

## What is in this folder
| Path | What |
|---|---|
| `shots/01…06_*.html` | The 6 final shots. Each is a full self-contained page (three.js r128 from cdnjs). Open in a browser to play; `window.__draw(t,q)` returns a JPEG of second `t` (deterministic). |
| `kit/kit_base_v6.html` | The base kit (street, buildings, sky, sun, characters, Model T, horse carriage, helpers). Every shot = this kit with its SHOT section replaced. |
| `kit/KIT_NOTES.md` | How the kit works: helpers (`actor`, `atF`, `modelT`, `carriage`, `sunify`, `armPose`, `buildPerson`…), sun rule, camera framing helper. |
| `docs/STORY_AND_SHOTS.md` | Voice script, facts, shot list with timings and camera moves. |
| `docs/LESSONS.md` | **Read before changing anything**: the 13 picture/logic rules learned over 8 versions + how to work with free Gemini. |
| `docs/palette.txt`, `refs/palette.png` | The colour palette (hex). |
| `refs/frame_*.jpg`, `refs/contact_sheet_*.jpg` | Reference frames of the approved video (the look to match). |
| `audio/word_timings.json`, `audio/captions_final.ass` | Word timings of the voice + the final caption file. |
| `tools/` | `merge.py` (swap a SHOT section into the kit), `preview_frames.js` (stills), `render_frames.js` (full frames, 2× resolution, time-scale), `align_voice.py` (word timings), `make_captions.py` (captions), `assemble.sh` (whole pipeline), `ArchivoBlack.ttf` (caption font, SIL Open Font License). |

Not included: the voice MP3 (the creator's own ElevenLabs voice) and the music (YouTube Audio Library "Dismantled Toys" – The Grey Room & Density & Time, attribution not required). Bring your own.

## The look (keep it)
- Flat 2D characters drawn on canvas textures, ink outline `#1c1511`, line width `VW=.024`; big round heads, closed-eye smiles, no pupils by design.
- ONE sun for everything (`SUN` low from the left, 36°): characters are lit by `sunify()` (warm lit side, cool shadow side, warm rim).
- Warm late-afternoon city, depth-of-field blur on the background, haze fog.
- Captions: Archivo Black 86 px, white, black outline, current word yellow `#FFE500`, 1–3 words, lower third.

## Shot anatomy (how to edit or add a shot)
1. A shot file = kit + a SHOT section (from `// ================= SHOT:` to just before `// ---------- clouds`).
2. Inside: `SHOT_LEN`, cast (`actor(...)`, vehicles), camera keyframes, and `function shotAt(t)` that sets everything for second `t`. No real-time animation: time is `window.__t` / `__draw(t)`.
3. Camera helper: `atF(xFraction, distance)` places a thing at a screen x-fraction and distance from `CAM0` looking along bearing `B0` — change `B0`/`CAM0` and the whole cast moves with the camera.
4. Edit → `python3 tools/merge.py my_shot.js out.html` → `node tools/preview_frames.js local_out.html pv 0.5,1.5,3` → look at the stills → fix → render.

## Rebuild the video
```
npm i playwright three@0.128.0   # Chrome/Chromium needed (export CHROME=/path/to/chrome if not found)
pip install pocketsphinx pillow   # + ffmpeg with libass
python3 tools/align_voice.py voice.mp3 script.txt audio/word_timings.json   # only if the voice changes
python3 tools/make_captions.py audio/word_timings.json audio/captions_final.ass 7.0-9.2,24.85-28.2
bash tools/assemble.sh voice.mp3 music.mp3 final.mp4
```
Timeline: S1 0–4.87 · S2 4.87–12.43 · S3 12.43–22.57 · S4 22.57–24.90 · S5 24.90–28.27 · S6 28.27–34.03. If the voice changes, re-time each shot to its sentence (render with a time scale instead of duplicating frames).

## Before you hand over a version (checklist)
- [ ] Every shot has a different place/angle; the camera never freezes > 1 s; nothing important is static for long.
- [ ] Each sentence is SHOWN (near miss, trapped wagon, the third arm, middle clears, cheque, yellow).
- [ ] No vehicle/person overlaps another from the camera's view; people stand in front of cars, not inside.
- [ ] Horses only in profile, low camera, no rearing.
- [ ] Contact sheet every 0.5 s: no face, hat, sign or caption leaves the frame.
- [ ] Ends on the yellow light. Rendered at 2×, −14 LUFS.

## Privacy
When filming the making-of: blur the creator's name, emails, account names, folder names with his name, API keys and the top bar in every frame.
