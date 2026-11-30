r"""Adim 2 (yerel): seslendirme WITHOUT ElevenLabs.

Beat basina generate_speech ile uretilmis wav'leri birlestirir, skill'in bekledigi
ciktilari yazar:
    public/<slug>/voice.wav          birlesik ses (44.1k mono 16-bit, bas sessizligi kirpilir)
    src/episodes/<slug>/words.json   kelime zamanlari (sure-orantili yaklasim; ElevenLabs
                                     dogrulukta degil ama plan.py'nin kelime cue'lari calisir)
    out/<slug>/voice_meta.json       imza + karakter sayisi (cache: voice.py ile ayni mekanizma)

Kullanim (studio klasorunden):
    ../.venv/bin/python tools/voice_local.py renk-olmasaydi [--force]
episode.json'da "voice_local": {"lines_dir": ..., "beat_gap": 0.35, "question_tail": 0.6}
"""
import hashlib, json, re, sys, wave
from pathlib import Path

import numpy as np

SR = 44100
STUDIO = Path.cwd()
if not (STUDIO / "src" / "episodes").exists():
    raise SystemExit("studio klasorunden calistir (src/episodes iceren yer).")

slug = sys.argv[1]
force = "--force" in sys.argv
ep = json.loads((STUDIO / "src" / "episodes" / slug / "episode.json").read_text(encoding="utf-8"))
VL = ep.get("voice_local", {})
lines_dir = STUDIO / VL.get("lines_dir", f"out/{slug}/vo_lines")
beat_gap = VL.get("beat_gap", 0.35)
q_tail = VL.get("question_tail", 0.6)

text_sig = hashlib.sha1(json.dumps([b["text"] for b in ep["script"]], ensure_ascii=False).encode()).hexdigest()[:12]
meta_p = STUDIO / "out" / slug / "voice_meta.json"
if meta_p.exists() and not force:
    meta = json.loads(meta_p.read_text())
    if meta.get("sig") == text_sig and (STUDIO / "public" / slug / "voice.wav").exists():
        print("Ses degismedi: cache kullaniliyor (voice_local).")
        sys.exit(0)


def read_wav(p):
    with wave.open(str(p)) as w:
        assert w.getnframes() > 0
        sr0 = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
        if w.getnchannels() == 2:
            x = x.reshape(-1, 2).mean(axis=1)
    if sr0 != SR:  # lineer resample — 24k -> 44.1k, sure KORUNUR
        new_len = int(round(len(x) * SR / sr0))
        xi = np.linspace(0, len(x) - 1, new_len)
        x = np.interp(xi, np.arange(len(x)), x).astype(np.float32)
    # bas/son sessizligi kirp (-45 dB esik)
    thr = 10 ** (-45 / 20)
    nz = np.where(np.abs(x) > thr)[0]
    if len(nz) == 0:
        raise SystemExit(f"bos wav: {p}")
    a = max(0, nz[0] - int(0.02 * SR))
    b = min(len(x), nz[-1] + int(VL.get("line_tail", 0.25) * SR))
    return x[a:b]


words = []
chunks = []
t = 0.0
for i, beat in enumerate(ep["script"]):
    p = lines_dir / f"{beat['line']}.wav"
    if not p.exists():
        raise SystemExit(f"eksik satir sesi: {p}")
    x = read_wav(p)
    dur = len(x) / SR
    # kelime zamanlari: karakter sayisina orantili (kelime + onu izleyen noktalama)
    pairs = re.findall(r"([\wçğıöşüâİı]+)([.,;:?!]*)", beat["text"], flags=re.UNICODE)
    tot_chars = sum(len(w) for w, _ in pairs) or 1
    acc = 0.0
    for w, p2 in pairs:
        s = t + acc / tot_chars * dur
        acc += len(w)
        e = t + acc / tot_chars * dur
        words.append({"w": w, "s": round(s, 3), "e": round(e, 3), "p": p2})
    gap = q_tail if beat["text"].rstrip().endswith("?") else beat_gap
    chunks.append(x)
    if i < len(ep["script"]) - 1:
        chunks.append(np.zeros(int(gap * SR), dtype=np.float32))
        t += dur + gap
    else:
        t += dur

voice = np.concatenate(chunks)
pub = STUDIO / "public" / slug
pub.mkdir(parents=True, exist_ok=True)
with wave.open(str(pub / "voice.wav"), "w") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((np.clip(voice, -1, 1) * 32767).astype(np.int16).tobytes())
(STUDIO / "src" / "episodes" / slug / "words.json").write_text(json.dumps(words, ensure_ascii=False, indent=1))
(STUDIO / "out" / slug / "voice_meta.json").parent.mkdir(parents=True, exist_ok=True)
meta_p.write_text(json.dumps({"sig": text_sig, "engine": VL.get("engine"), "chars": sum(len(b["text"]) for b in ep["script"])}))
print(f"voice.wav: {len(voice)/SR:.2f} sn, {len(words)} kelime, engine={VL.get('engine')} (0 kredi)")
