import wave, numpy as np, json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(".")
AUDIO = ROOT/"build/audio"
OUT = ROOT/"build/out"
OUT.mkdir(parents=True, exist_ok=True)

def read_wav(p):
    with wave.open(str(p)) as w:
        assert w.getnchannels()==1 and w.getsampwidth()==2, (w.getnchannels(), w.getsampwidth())
        sr = w.getframerate()
        data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32)/32768.0
    return sr, data

beats = [
    # id, wav, scene, trailing silence, big text, text color, pos
    ("b1","01-hook-harita", 1.4, "3 RENK • 1 HAZİNE", (255,215,0), "top"),
    ("b2","01-hook-harita", 0.4, None, None, None),
    ("b3","02-kirmizi-elma",0.5, "KIRMIZI", (230,40,40), "bottom"),
    ("b4","03-mavi-top",    0.5, "MAVİ", (30,110,240), "bottom"),
    ("b5","04-sari-hazine", 2.0, "SARI ...", (250,200,20),"top"),
    ("b6","04-sari-hazine", 0.4, "SARI GÜNEŞ! BULDUK!", (255,180,0),"top"),
    ("b7","04-sari-hazine", 1.4, "SIRADAKİ RENGİ SEN SEÇ!", (120,200,80),"top"),
]

W,H = 1080,1920
SCENES = {n: Image.open(ROOT/f"assets/scenes/{n}.png").convert("RGB") for n in set(b[1] for b in beats)}
FONT_BIG = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

def cover(img):
    iw,ih = img.size
    s = max(W/iw, H/ih)
    img = img.resize((int(iw*s+0.5), int(ih*s+0.5)), Image.LANCZOS)
    x = (img.width-W)//2; y = (img.height-H)//2
    return img.crop((x,y,x+W,y+H))

def make_frame(beat):
    bid, scene, sil, text, color, pos = beat
    img = cover(SCENES[scene]).copy()
    if text:
        d = ImageDraw.Draw(img, "RGBA")
        size = 92 if len(text) < 14 else 64
        f = ImageFont.truetype(FONT_BIG, size)
        tb = d.textbbox((0,0), text, font=f)
        tw, th = tb[2]-tb[0], tb[3]-tb[1]
        x = (W-tw)//2 - tb[0]
        y = int(H*0.085) if pos=="top" else int(H*0.80)
        # yarı saydam bant
        pad = 26
        d.rounded_rectangle([x-pad, y-pad, x+tw+pad*2, y+th+pad*2], radius=34, fill=(255,255,255,190))
        d.text((x,y), text, font=f, fill=color+(255,), stroke_width=3, stroke_fill=(255,255,255,255))
    img.save(OUT/f"{bid}.png")

for b in beats: make_frame(b)

# ---- audio timeline ----
sr0, clips = None, []
for b in beats:
    sr, data = read_wav(AUDIO/f"{b[0]}.wav")
    sr0 = sr if sr0 else sr
    assert sr==sr0
    clips.append(data)

timeline = []  # (start_sec, data)
t = 0.0
for data, b in zip(clips, beats):
    timeline.append((t, data))
    t += len(data)/sr0 + b[2]
total = t + 0.3
n = int(total*sr0)
mix = np.zeros((n,2), dtype=np.float32)
for st, data in timeline:
    i0 = int(st*sr0); i1 = min(i0+len(data), n)
    mix[i0:i1,0] += data[:i1-i0]; mix[i0:i1,1] += data[:i1-i0]

# ---- hafif, neşeli fon müziği: pentatonik çınlama (numpy) ----
rng = np.random.default_rng(7)
tt = np.arange(n)/sr0
music = np.zeros(n, dtype=np.float32)
scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25]  # C major pentatonic
beat = 0.5
for k in range(int(total/beat)):
    f = scale[k % len(scale)] if k % 4 != 3 else scale[(k*7)%len(scale)]
    s0, s1 = int(k*beat*sr0), min(int((k+0.9)*beat*sr0), n)
    lt = (np.arange(s1-s0))/sr0
    env = np.exp(-lt*3.2)
    tone = (np.sin(2*np.pi*f*lt) + 0.35*np.sin(2*np.pi*f*2*lt)*np.exp(-lt*6)) * env * 0.09
    music[s0:s1] += tone.astype(np.float32)
# fade in/out, mix
fade = int(sr0*1.2)
music[:fade] *= np.linspace(0,1,fade); music[-fade:] *= np.linspace(1,0,fade)
mix[:,0] += music; mix[:,1] += music*0.85
peak = np.abs(mix).max()
if peak > 0.97: mix *= 0.97/peak
pcm = (mix*32767).astype(np.int16)
with wave.open(str(OUT/"full_audio.wav"),"w") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr0)
    w.writeframes(pcm.tobytes())

json.dump({"total": total, "beats":[{"id":b[0],"start":round(sum(len(c)/sr0+s for c,s in zip(clips[:i], [x[2] for x in beats[:i]])),3),"dur":round(len(clips[i])/sr0+b[2],3)} for i,b in enumerate(beats)]}, open(OUT/"timeline.json","w"), indent=1)
print(f"sr={sr0} total={total:.2f}s")
for entry,(b,data) in zip(json.load(open(OUT/'timeline.json'))["beats"], zip(beats,clips)):
    print(b[0], "start", entry["start"], "dur", entry["dur"])
