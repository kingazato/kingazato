"""Listening test by machine: transcribe the finished mix and compare it with the script. python audio/check.py <model_dir> demo short"""
import sys, re, json, difflib, soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
m = WhisperModel(sys.argv[1] + '/whisper', compute_type='int8'); NUM = {'one hundred': '100', 'ninety-two': '92', 'ninety': '90', 'thirty': '30', 'sixty-five': '65', 'three sixty-three': '363', 'nineteen': '19', 'one thousand': '1000', 'fifty-four': '54', 'seventy-five': '75'}
def n(s):
    s = s.lower()
    for k, v in NUM.items(): s = s.replace(k, v)
    return re.sub(r'[^a-z0-9 ]', '', s.replace('1,000', '1000')).split()
for e in sys.argv[2:]:
    x, sr = sf.read(f'out/{e}/mix.wav'); h = ' '.join(s.text.strip() for s in m.transcribe(resample_poly(x.mean(1), 1, 3).astype('float32'), language='en', beam_size=5)[0]); ref = n(' '.join(w['w'] for s in json.load(open(f'out/{e}/timeline.json'))['shots'] for w in s['words'])); r = difflib.SequenceMatcher(None, ref, n(h), autojunk=False); ok = sum(b.size for b in r.get_matching_blocks()); print(f'{e}: {ok}/{len(ref)} words understood in the full mix\n  {h}')
