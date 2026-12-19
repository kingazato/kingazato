r"""Adim 7 (yerel): ses efektleri + music bed, WITHOUT ElevenLabs.

episode.json'daki "sound_local" bolumunu okur, numpy ile sentezler:
    public/<slug>/sfx.wav      tum eventler
    public/<slug>/music.wav    ambient + bed
    out/<slug>/audio_preview.wav  voice + sfx + music karisimi (hemen dinlemek icin)

Cue dilleri: saniye ("s:1.5" veya 1.5), kare ("f:46"), kelime ("gri#2" = 2. 'gri').
align "onset" (default) / "peak"; "lead": efekt kelimeye kadar hazirlanir; "until": orada fade ile kesilir.
Kullanim: ../.venv/bin/python tools/sfx_local.py renk-olmasaydi
"""
import json, sys, wave
from pathlib import Path

import numpy as np

SR = 44100
rng = np.random.default_rng(11)
STUDIO = Path.cwd()
slug = sys.argv[1]
ep = json.loads((STUDIO / "src" / "episodes" / slug / "episode.json").read_text(encoding="utf-8"))
S = ep.get("sound_local")
if not S:
    raise SystemExit('episode.json\'da "sound_local" yok')
words = json.loads((STUDIO / "src" / "episodes" / slug / "words.json").read_text(encoding="utf-8"))
with wave.open(str(STUDIO / "public" / slug / "voice.wav")) as w:
    vlen = w.getnframes()
TOTAL = vlen / SR + 0.3


def resolve(cue):
    if isinstance(cue, (int, float)):
        return float(cue)
    cue = str(cue)
    if cue.startswith("s:"):
        return float(cue[2:])
    if cue.startswith("f:"):
        return int(cue[2:]) / ep.get("fps", 30)
    w_, _, k = cue.partition("#")
    k = int(k) if k else 1
    hits = [x for x in words if x["w"].lower() == w_.lower()]
    if len(hits) < k:
        raise SystemExit(f"kelime cue bulunamadi: {cue}")
    return hits[k - 1]["s"]


def render(kind, dur):
    n = max(int(dur * SR), 64)
    t = np.arange(n) / SR
    if kind == "click":
        x = np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 90) * 0.7
        x[: 40] += np.sign(rng.normal(size=40)) * 0.5
    elif kind == "pop":
        f = 700 * np.exp(-t * 6) + 180
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14)
    elif kind == "whoosh":
        env = np.sin(np.pi * t / dur) ** 1.5
        x = rng.normal(size=n) * env
        b = int(SR * 0.015)  # yumusat
        x = np.convolve(x, np.ones(b) / b, "same")
        x /= np.abs(x).max() or 1
    elif kind == "boom":
        x = np.sin(2 * np.pi * (60 * np.exp(-t * 2) + 28) * t) * np.exp(-t * 3.5)
        x += rng.normal(size=n) * np.exp(-t * 30) * 0.35
    elif kind == "sparkle":
        x = np.zeros(n)
        for _ in range(int(dur * 9)):
            st = rng.integers(0, max(n - SR // 25, 1))
            lt = np.arange(SR // 28) / SR
            x[st : st + len(lt)] += np.sin(2 * np.pi * rng.uniform(2200, 5200) * lt) * np.exp(-lt * 60) * 0.5
    elif kind == "riser":
        x = rng.normal(size=n) * np.clip(t / dur, 0, 1) ** 2
        b = max(int(SR * (0.03 - 0.025 * t / dur).mean()), 8)
        x = np.convolve(x, np.ones(b) / b, "same") * (t / dur + 0.1)
        x /= np.abs(x).max() or 1
        x *= np.clip(t / dur, 0, 1)
    elif kind == "roomhum":
        x = np.convolve(rng.normal(size=n), np.ones(900) / 30, "same")
        x = np.tanh(x * 0.5) * 0.25
    elif kind == "worrypad":
        x = np.zeros(n)
        for f0 in (110.0, 130.81, 164.81, 155.56):
            x += np.sin(2 * np.pi * f0 * t + np.sin(2 * np.pi * 0.7 * t) * 2) * 0.25
        x *= np.minimum(t / 1.5, 1) * np.minimum((dur - t) / 1.0, 1).clip(0, 1)
    else:
        raise SystemExit(f"bilinmeyen efekt: {kind}")
    return x.astype(np.float32)


sfx = np.zeros(int(TOTAL * SR), dtype=np.float32)
for ev in S.get("events", []):
    st = resolve(ev["at"])
    lead = ev.get("lead", 0.0 if ev.get("align") != "peak" else 0.5)
    dur = ev.get("dur", {"whoosh": 0.55, "boom": 1.1, "riser": None, "sparkle": 0.5}.get(ev["kind"], 0.18))
    end = resolve(ev["until"]) + 0.08 if "until" in ev else None
    if dur is None:
        dur = max((end or st + 0.6) - st + lead, 0.2)
    x = render(ev["kind"], dur)
    i0 = int((st - lead) * SR)
    if end is not None:
        i1 = min(len(x), int(end * SR) - i0)
        x = x[: max(i1, SR // 50)]
        fade = min(len(x), int(0.06 * SR))
        x[-fade:] *= np.linspace(1, 0, fade)
    g = 10 ** (ev.get("gain_db", -16) / 20)
    x = x * g
    a0 = max(i0, 0)
    if a0 >= len(sfx):
        continue
    sfx[a0 : a0 + len(x)] += x[: len(sfx) - a0]
music = np.zeros_like(sfx)
for key, cfg in (("ambient", S.get("ambient")), ("music", S.get("music"))):
    if not cfg:
        continue
    st = resolve(cfg.get("from", 0)) if isinstance(cfg, dict) else 0
    x = render(cfg["kind"], TOTAL - st)
    g = 10 ** (cfg.get("gain_db", -24) / 20)
    i0 = int(st * SR)
    music[i0 : i0 + len(x)] += x[: len(music) - i0] * g
peak = np.abs(sfx).max()
if peak > 0.97:
    sfx /= peak / 0.97
peak = np.abs(music).max()
if peak > 0.97:
    music /= peak / 0.97

pub = STUDIO / "public" / slug
for name, stem in (("sfx", sfx), ("music", music)):
    with wave.open(str(pub / f"{name}.wav"), "w") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(stem, -1, 1) * 32767).astype(np.int16).tobytes())

with wave.open(str(STUDIO / "public" / slug / "voice.wav")) as w:
    v = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
mix = np.zeros_like(sfx)
mix[: len(v)] += v
mix += sfx + music
mix *= 0.97 / max(np.abs(mix).max(), 1e-6)
outd = STUDIO / "out" / slug
outd.mkdir(parents=True, exist_ok=True)
with wave.open(str(outd / "audio_preview.wav"), "w") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print(f"sfx.wav + music.wav ({TOTAL:.1f} sn, {len(S.get('events', []))} event) ve preview yazildi: 0 kredi")
