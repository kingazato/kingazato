# Offline Turkish narration with Coqui glow-tts + hifigan (MIT, trained on Mozilla Common Voice CC0).
# One clip per sentence, joined with designed pauses -> exact sentence starts; words inside a sentence are timed by syllables.
import re, json, sys, subprocess, numpy as np, soundfile as sf
from TTS.utils.synthesizer import Synthesizer
M = sys.argv[1]
syn = Synthesizer(tts_checkpoint=f'{M}/tts_models--tr--common-voice--glow-tts/model_file.pth', tts_config_path=f'{M}/tts_models--tr--common-voice--glow-tts/config.json',
                  vocoder_checkpoint=f'{M}/vocoder_models--tr--common-voice--hifigan/model_file.pth', vocoder_config=f'{M}/vocoder_models--tr--common-voice--hifigan/config.json')
SR = syn.output_sample_rate
def low(s): return s.replace('I', 'ı').replace('İ', 'i').lower().replace('â', 'a').replace('î', 'i').replace('û', 'u')
raw = open('script.txt').read()
toks = re.sub(r'\[\w+\]\s*', '', raw).split()
# sentences: split after . ! ? and after … (a held beat); keep display tokens
sents, cur = [], []
for t in toks:
    cur.append(t)
    if re.search(r'([.!?…])["”]?$', t): sents.append(cur); cur = []
if cur: sents.append(cur)
V = set('aeıioöuüâîû')
audio, words, t = [np.zeros(int(0.15 * SR))], [], 0.15
for s in sents:
    text = low(' '.join(s)).replace('…', ',').replace('"', '').replace('“', '').replace('”', '')
    wav = np.array(syn.tts(text), dtype=np.float32)
    # trim leading/trailing silence
    a = np.abs(wav); th = 0.02 * a.max(); nz = np.where(a > th)[0]; wav = wav[max(0, nz[0] - int(0.02 * SR)): nz[-1] + int(0.05 * SR)]
    dur = len(wav) / SR
    syl = [max(1, sum(ch in V for ch in low(w))) + 0.6 for w in s]; tot = sum(syl); x = t
    for w, k in zip(s, syl):
        d = dur * k / tot; words.append({'w': w, 's': round(x, 3), 'e': round(x + d * 0.92, 3)}); x += d
    audio.append(wav); t += dur
    gap = 0.55 if s[-1].endswith('…') else 0.35
    audio.append(np.zeros(int(gap * SR))); t += gap
audio.append(np.zeros(int(0.4 * SR)))
y = np.concatenate(audio); sf.write('voice_coqui_raw.wav', y, SR)
json.dump(words, open('words.json', 'w'), ensure_ascii=False)
print('sentences', len(sents), 'dur', round(len(y) / SR, 2))
