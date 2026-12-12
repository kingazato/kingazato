# Downloads Wikimedia Commons files listed as "File name.jpg|original_width" lines.
# Usage: python3 commons_dl.py list.txt outdir
# Tries the original file first (thumbnails are often rate-limited), then a 1920px thumbnail.
# Large images are scaled down to 2400px wide when saved.
# A file is kept only if PIL can open it; failures are retried with backoff.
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

for line in lst.read_text().splitlines():
    if not line.strip() or line.startswith('#'):
        continue
    name, w = line.rsplit('|', 1)
    dst = out / local(name)
    if dst.exists():
        print('have', dst.name); continue
    tmp = out / '.part'
    for k in range(6):
        subprocess.run(['curl', '-s', '-L', '-A', UA, '-o', str(tmp), url(name, int(w), thumb_ok=k % 2 == 1)])
        try:
            im = Image.open(tmp); im.load()
            if im.width > 2400: im = im.resize((2400, round(im.height * 2400 / im.width)), Image.LANCZOS)
            im.convert('RGB').save(dst, quality=93) if dst.suffix == '.jpg' else im.save(dst)
            print('ok', dst.name); break
        except Exception:
            time.sleep(20 * (k + 1))
    else:
        print('FAIL', name)
    tmp.unlink(missing_ok=True)
    time.sleep(6)
