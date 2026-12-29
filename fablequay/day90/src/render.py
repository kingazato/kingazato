"""python3 render.py OUT_DIR [shard shards] [spp] -> graded 1920x1080 PNG frames, resumable"""
import sys, os, time, numpy as np
from PIL import Image
import scene, stage
out = sys.argv[1]; sh, n = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (0, 1); spp = int(sys.argv[4]) if len(sys.argv) > 4 else 6; only = [int(x) for x in sys.argv[5:]]
os.makedirs(out, exist_ok=True); scene.build(); stage.res(1, spp)
frames = only or [f for f in range(300) if f*n//300 == sh]
for f in frames:
    p = f'{out}/f{f:04d}.png'
    if os.path.exists(p) and not only: continue
    t = time.time(); raw = f'{out}/raw{sh}.png'; scene.renderAt(f/scene.FPS, raw)
    import cv2; a = cv2.imread(raw, -1)[..., 2::-1].astype(np.float32)/65535; Image.fromarray((stage.grade(a)*255 + .5).astype(np.uint8)).save(p + '.tmp', 'PNG'); os.replace(p + '.tmp', p); print(f, round(time.time() - t, 1), flush=True)
