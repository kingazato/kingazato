# Downloads Wikimedia Commons files listed as "File name.jpg|original_width" lines.
# Usage: python3 commons_dl.py list.txt outdir
# Tries the original file first (thumbnails are often rate-limited), then a 1920px thumbnail.
# Large images are scaled down to 2400px wide when saved.
# A file is kept only if PIL can open it; failed files are retried in later passes.
# Usage: python3 commons_dl.py list.txt outdir [passes]
import sys, hashlib, subprocess, time, pathlib, re, urllib.parse
from PIL import Image

UA = 'NyxVideoResearch/1.0 (personal educational project)'
lst, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)

def url(name, width, thumb_ok=True):
    q = name.replace(' ', '_')
    h = hashlib.md5(q.encode()).hexdigest()
    e = urllib.parse.quote(q)
    if width > 1920 and thumb_ok:
        thumb = f'1920px-{e}' + ('.png' if q.lower().endswith(('.svg', '.tif', '.tiff')) else '')
        return f'https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{e}/{thumb}'
    return f'https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/{e}'

def local(name):
    stem, ext = name.rsplit('.', 1)
    ext = 'png' if ext.lower() in ('png', 'svg', 'tif', 'tiff') else 'jpg'
    return re.sub(r'[^A-Za-z0-9А-Яа-я]+', '-', stem).strip('-') + '.' + ext

todo = []
for line in lst.read_text().splitlines():
    if line.strip() and not line.startswith('#'):
        todo.append(line.rsplit('|', 1))

def fetch(name, w, dst):
    tmp = out / '.part'
    for k in range(2):  # original, then thumbnail
        subprocess.run(['curl', '-s', '-L', '-A', UA, '-o', str(tmp), url(name, int(w), thumb_ok=k == 1)])
        try:
            im = Image.open(tmp); im.load()
            if im.width > 2400: im = im.resize((2400, round(im.height * 2400 / im.width)), Image.LANCZOS)
            im.convert('RGB').save(dst, quality=93) if dst.suffix == '.jpg' else im.save(dst)
            return True
        except Exception:
            time.sleep(4)
        finally:
            tmp.unlink(missing_ok=True)
    return False

passes = int(sys.argv[3]) if len(sys.argv) > 3 else 8
for n in range(passes):  # skip files that fail and come back to them in the next pass
    left = []
    for name, w in todo:
        dst = out / local(name)
        if dst.exists() or fetch(name, w, dst):
            print('ok', dst.name, flush=True)
        else:
            left.append((name, w))
        time.sleep(5)
    todo = left
    if not todo: break
    print(f'pass {n + 1}: {len(todo)} left, waiting', flush=True)
    time.sleep(90)
for name, _ in todo:
    print('FAIL', name, flush=True)
