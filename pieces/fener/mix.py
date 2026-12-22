#!/usr/bin/env python3
"""Mix the voice lines (voice/lN.mp3 at offsets from voice/mix.json) under the rendered share.mp4 → renders/share-sesli.mp4.
Two passes: (1) voice stem to renders/voice-stem.wav, (2) duck the music with that stem and mix.
(A single filter graph with asplit → sidechain + amix dropped voice after long pauses near the end, e.g. "Tahmin et, abone ol".)"""
import json, subprocess, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open('piece.json'))['format']['duration']
mix = json.load(open('voice/mix.json'))
ins, parts = [], []
for k, (n, off, ts, te) in enumerate(mix):
    ins += ['-i', f'voice/t{n}.mp3']
    trim = f'atrim=start={ts}' + (f':end={te}' if te else '') + ',asetpts=PTS-STARTPTS,'
    parts.append(f'[{k}:a]{trim}aresample=48000,adelay={int(off * 1000)}:all=1,apad,atrim=0:{D}[v{k}]')
n = len(mix)
fc = ';'.join(parts) + ';' + ''.join(f'[v{k}]' for k in range(n)) + f'amix=inputs={n}:normalize=0:duration=longest,apad,atrim=0:{D}'
fc += ',highpass=f=80,acompressor=threshold=-22dB:ratio=3:attack=5:release=120,equalizer=f=160:t=q:w=1:g=2,aecho=0.8:0.5:45|80:0.12|0.07,loudnorm=I=-16:TP=-2,apad,atrim=0:{}[vo]'.format(D)
STEM = 'renders/voice-stem.wav'
subprocess.run(['ffmpeg', '-nostdin', '-y', '-loglevel', 'error', *ins, '-filter_complex', fc, '-map', '[vo]', '-ar', '48000', '-ac', '1', STEM], check=True)
# the raven line is the owner's (muffled) phone recording: give it more room
fc2 = f"[0:a]apad,atrim=0:{D},aresample=48000,volume='1-0.6*min(1,max(0,(t-23.0)/0.2))*min(1,max(0,(28.0-t)/0.2))':eval=frame[ma];"
fc2 += '[1:a]asplit=2[vo][sc];[ma][sc]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=300[mu];'
fc2 += "[vo][mu]amix=inputs=2:weights='1 1.15':normalize=0:duration=longest,loudnorm=I=-14:TP=-2,aresample=192000,alimiter=limit=0.7,aresample=48000,volume=-1.5dB[a]"
subprocess.run(['ffmpeg', '-nostdin', '-y', '-loglevel', 'error', '-i', 'renders/share.mp4', '-i', STEM, '-filter_complex', fc2, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', str(D), 'renders/share-sesli.mp4'], check=True)
os.remove(STEM)
print('ok renders/share-sesli.mp4')
