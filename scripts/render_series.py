#!/usr/bin/env python3
r"""Seri render hatti: JSON spec -> bitmis dikey video (tam + reels30 kesiti).

Kullanim:
    .venv/bin/python scripts/render_series.py build/spec_v2.json

Spec:
{
  "slug": "v2",
  "out": "videos/v2-yesil.mp4",
  "reels_out": "videos/v2-yesil-reels30.mp4",   # opsiyonel
  "reels_beats": [1,3,4,5,7],                    # 1-tabanli; bos ise tum beat'ler
  "beats": [
    {"audio": "build/audio/v2_b1.wav",
     "scene": "assets/scenes/v2-01-golet-harita.png",
     "text": "2 RENK \u2022 1 B\u0130LMECE",  # opsiyonel banner
     "color": [255,215,0],                        # opsiyonel
     "pos": "top",                                 # top|bottom
     "pause": 1.4}                                 # cocuk beklemesi (sn)
  ]
}
Beklenen ses: PCM 16-bit wav (generate_speech cikisi). Banner yazilarinda
Turkiye karakterleri JSON'daki \u-escape'lerden gelir (garanti dogru glif).
"""
import json, os, subprocess, sys, wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FF = os.popen(f"{sys.executable} -c \"import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())\"").read().strip()
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
W, H, FPS = 1080, 1920, 30


def read_wav(p):
    with wave.open(str(p)) as w:
        sr, ch = w.getframerate(), w.getnchannels()
        data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    if ch == 2:
        data = data.reshape(-1, 2).mean(axis=1)
    return sr, data


def cover(img):
    iw, ih = img.size
    s = max(W / iw, H / ih)
    img = img.resize((int(iw * s + .5), int(ih * s + .5)), Image.LANCZOS)
    x, y = (img.width - W) // 2, (img.height - H) // 2
    return img.crop((x, y, x + W, y + H))


def make_frame(scene, text, color, pos, out):
    img = cover(Image.open(ROOT / scene).convert("RGB")).copy()
    if text:
        d = ImageDraw.Draw(img, "RGBA")
        size = 92 if len(text) < 14 else 64
        f = ImageFont.truetype(FONT, size)
        tb = d.textbbox((0, 0), text, font=f)
        tw, th = tb[2] - tb[0], tb[3] - tb[1]
        x = (W - tw) // 2 - tb[0]
        y = int(H * 0.085) if pos == "top" else int(H * 0.80)
        pad = 26
        d.rounded_rectangle([x - pad, y - pad, x + tw + pad * 2, y + th + pad * 2], radius=34, fill=(255, 255, 255, 190))
        d.text((x, y), text, font=f, fill=tuple(color) + (255,), stroke_width=3, stroke_fill=(255, 255, 255, 255))
    img.save(out)


def encode_segment(frame_png, dur, out):
    nfr = max(int(round(dur * FPS)), 2)
    subprocess.run([
        FF, "-y", "-loop", "1", "-framerate", str(FPS), "-i", str(frame_png),
        "-frames:v", str(nfr),
        "-vf", f"scale=1296:2304,zoompan=z='min(1+0.10*on/{nfr},1.10)':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)/2':d=1:s={W}x{H}:fps={FPS}",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", str(out),
    ], capture_output=True, check=True)


def build_audio(clips, pauses, sr, out_wav, tail=0.3):
    starts, t = [], 0.0
    for d, p in zip(clips, pauses):
        starts.append(t)
        t += len(d) / sr + p
    total = t + tail
    n = int(total * sr)
    mix = np.zeros((n, 2), dtype=np.float32)
    for st, d in zip(starts, clips):
        i0 = int(st * sr)
        i1 = min(i0 + len(d), n)
        mix[i0:i1, 0] += d[:i1 - i0]
        mix[i0:i1, 1] += d[:i1 - i0]
    # kisa pentatonik fon musigi (C-dur), seslendirme altinda
    music = np.zeros(n, dtype=np.float32)
    scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25]
    beat = 0.5
    for k in range(int(total / beat)):
        f = scale[k % len(scale)] if k % 4 != 3 else scale[(k * 7) % len(scale)]
        s0, s1 = int(k * beat * sr), min(int((k + 0.9) * beat * sr), n)
        lt = (np.arange(s1 - s0)) / sr
        music[s0:s1] += ((np.sin(2 * np.pi * f * lt) + 0.35 * np.sin(2 * np.pi * f * 2 * lt) * np.exp(-lt * 6)) * np.exp(-lt * 3.2) * 0.09).astype(np.float32)
    fade = int(sr * 1.2)
    music[:fade] *= np.linspace(0, 1, fade)
    music[-fade:] *= np.linspace(1, 0, fade)
    mix[:, 0] += music
    mix[:, 1] += music * 0.85
    peak = np.abs(mix).max()
    if peak > 0.97:
        mix *= 0.97 / peak
    with wave.open(str(out_wav), "w") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((mix * 32767).astype(np.int16).tobytes())
    return total


def mux(seg_mp4s, audio_wav, out):
    wd = Path(seg_mp4s[0]).parent  # segmentlerin oldugu dizinde calis
    lst = wd / (out.stem + ".concat.txt")
    lst.write_text("".join(f"file '{Path(s).name}'\n" for s in seg_mp4s))
    vid = wd / (out.stem + ".video.mp4")
    subprocess.run([FF, "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(vid)], cwd=str(wd), capture_output=True, check=True)
    out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([FF, "-y", "-i", str(vid), "-i", str(audio_wav), "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", str(out)], capture_output=True, check=True)
    for tmp in (lst, vid):
        tmp.unlink(missing_ok=True)
    print("yazildi:", out)


def render_track(beats, work, sr):
    """beats: [(clip, pause, frame, scene)] -> (seg_mp4 listesi, audio.wav, total)"""
    clips = [b[0] for b in beats]
    pauses = [b[1] for b in beats]
    total = build_audio(clips, pauses, sr, work / "audio.wav")
    segs = []
    durs = [len(c) / sr + p for c, p in zip(clips, pauses)]
    for i, ((clip, pause, frame, scene), dur) in enumerate(zip(beats, durs)):
        o = work / f"seg_{i}.mp4"
        encode_segment(frame, dur, o)
        segs.append(o)
    return segs, total


def main():
    spec = json.load(open(sys.argv[1]))
    work = ROOT / "build" / spec["slug"]
    work.mkdir(parents=True, exist_ok=True)

    beats = []
    sr = None
    for i, b in enumerate(spec["beats"]):
        s, clip = read_wav(ROOT / b["audio"])
        sr = sr or s
        assert s == sr, "tum sesler ayni sample rate olmali"
        frame = work / f"frame_{i}.png"
        make_frame(b["scene"], b.get("text"), b.get("color", [255, 215, 0]), b.get("pos", "top"), frame)
        beats.append((clip, b.get("pause", 0.4), frame, b["scene"]))

    out = ROOT / spec["out"]
    out.parent.mkdir(parents=True, exist_ok=True)
    segs, total = render_track(beats, work, sr)
    mux(segs, work / "audio.wav", out)
    print(f"tam video: {total:.1f} sn, {len(beats)} beat")

    if spec.get("reels_out"):
        idx = [i - 1 for i in spec.get("reels_beats") or range(1, len(beats) + 1)]
        rwork = work / "reels"
        rwork.mkdir(exist_ok=True)
        rbeats = [(beats[i][0], 0.35, beats[i][2], beats[i][3]) for i in idx]
        rsegs, rtot = render_track(rbeats, rwork, sr)
        rout = ROOT / spec["reels_out"]
        mux(rsegs, rwork / "audio.wav", rout)
        print(f"reels: {rtot:.1f} sn")


if __name__ == "__main__":
    main()
