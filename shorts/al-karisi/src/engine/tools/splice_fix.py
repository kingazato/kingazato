#!/usr/bin/env python3
"""Splice re-rendered frame ranges into a base render and drop tiled glitch frames.
usage: python3 splice_fix.py <base.mp4> <out.mp4> [seg_A-B.mp4 ...]
 - a segment file named seg_A-B.mp4 replaces frames A..B (inclusive) of the base
 - a frame is a glitch when it repeats itself vertically (the renderer's tiled-screenshot bug in this container);
   such a frame is replaced by the previous good output frame (first frame: the base frame)
 - audio is copied from the base"""
import sys, os, re, subprocess, numpy as np
base, out, segs = sys.argv[1], sys.argv[2], sys.argv[3:]
W, H = 1080, 1920; N = W * H * 3
def reader(p): return subprocess.Popen(['ffmpeg', '-v', 'error', '-i', p, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
def read(pr):
    b = pr.stdout.read(N); return None if len(b) < N else np.frombuffer(b, np.uint8).reshape(H, W, 3)
def tiled(f):
    g = f[::8, ::8].mean(2).astype(np.float32)   # 135x240 grey
    return min(np.abs(g[k:] - g[:-k]).mean() for k in range(15, 140)) < 4
ranges = []
for s in segs:
    a, b = map(int, re.search(r'seg_(\d+)-(\d+)', os.path.basename(s)).groups()); ranges.append((a, b, reader(s)))
B = reader(base)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-i', base,
                        '-map', '0:v', '-map', '1:a?', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-shortest', out], stdin=subprocess.PIPE)
i, prev, fixed, used = 0, None, 0, 0
while True:
    fb = read(B)
    if fb is None: break
    f = fb
    for a, b, pr in ranges:
        if a <= i <= b:
            fs = read(pr)
            if fs is not None: f = fs; used += 1
    if tiled(f):
        f = prev if prev is not None else fb; fixed += 1
    enc.stdin.write(np.ascontiguousarray(f).tobytes()); prev = f; i += 1
enc.stdin.close(); enc.wait()
print(f'frames {i}, from segments {used}, glitches replaced {fixed}')
