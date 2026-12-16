#!/usr/bin/env python3
"""Mix the edge-tts voice lines (voice/lN.mp3 at offsets from voice/mix.json) under the rendered share.mp4 → renders/share-sesli.mp4."""
import json, subprocess, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open('piece.json'))['format']['duration']
mix = json.load(open('voice/mix.json'))
ins, parts = ['-i', 'renders/share.mp4'], []
for k, (n, off, ts, te) in enumerate(mix, start=1):
    ins += ['-i', f'voice/l{n}.mp3']
    trim = f'atrim=start={ts}' + (f':end={te}' if te else '') + ',asetpts=PTS-STARTPTS,'
    parts.append(f'[{k}:a]{trim}adelay={int(off * 1000)}:all=1[v{k}]')
n = len(mix)
fc = ';'.join(parts) + ';' + ''.join(f'[v{k}]' for k in range(1, n + 1)) + f'amix=inputs={n}:normalize=0,apad,atrim=0:{D}[vm];'
fc += '[vm]highpass=f=80,acompressor=threshold=-22dB:ratio=3:attack=5:release=120,equalizer=f=160:t=q:w=1:g=2,aecho=0.8:0.5:45|80:0.12|0.07,loudnorm=I=-16:TP=-2,asplit=2[vo][sc0];[sc0]apad[sc];'
fc += f'[0:a]apad,atrim=0:{D}[ma];[ma][sc]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=300[mu];'
fc += "[vo][mu]amix=inputs=2:weights='1 1.15':normalize=0,loudnorm=I=-14:TP=-2,aresample=192000,alimiter=limit=0.7,aresample=48000,volume=-1.5dB[a]"
subprocess.run(['ffmpeg', '-nostdin', '-y', '-loglevel', 'error', *ins, '-filter_complex', fc, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', str(D), 'renders/share-sesli.mp4'], check=True)
print('ok renders/share-sesli.mp4')
