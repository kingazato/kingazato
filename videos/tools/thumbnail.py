# YouTube thumbnail (1280x720): darkened photo, two big text lines, a red pill line and Nyx.
# Usage: python3 thumbnail.py bg.jpg sprite.png "LINE ONE" "LINE TWO" "PILL TEXT" out.jpg [focus_x 0..1]
import sys
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter

bg, sprite, l1, l2, pill, out = sys.argv[1:7]
fx = float(sys.argv[7]) if len(sys.argv) > 7 else 0.5
W, H = 1280, 720
F = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'

im = Image.open(bg).convert('RGB')
s = max(W / im.width, H / im.height)
im = im.resize((int(im.width * s) + 1, int(im.height * s) + 1), Image.LANCZOS)
x0 = int(min(max(fx * im.width - W / 2, 0), im.width - W))
im = im.crop((x0, (im.height - H) // 2, x0 + W, (im.height - H) // 2 + H))
im = ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(0.72)).enhance(1.15)
shade = Image.linear_gradient('L').rotate(90).resize((W, H))  # dark on the left for the text
im = Image.composite(Image.new('RGB', (W, H), (5, 6, 14)), im, shade.point(lambda v: int(v * 0.75)))

d = ImageDraw.Draw(im)
def fit(text, size, maxw):
    while ImageFont.truetype(F, size).getlength(text) > maxw: size -= 4
    return ImageFont.truetype(F, size)
f1 = fit(l1, 132, 760); f2 = fit(l2, 132, 760)
d.text((52, 70), l1, font=f1, fill='white', stroke_width=8, stroke_fill='black')
d.text((52, 215), l2, font=f2, fill=(255, 201, 60), stroke_width=8, stroke_fill='black')
fp = fit(pill, 64, 680)
tw = fp.getlength(pill)
d.rounded_rectangle((50, 362, 50 + tw + 52, 440), 18, fill=(226, 54, 54))
d.text((76, 368), pill, font=fp, fill='white')

ow = Image.open(sprite).convert('RGBA')
ow = ow.resize((560, int(560 * ow.height / ow.width)), Image.LANCZOS)
glow = ow.split()[3].filter(ImageFilter.GaussianBlur(18)).point(lambda v: int(v * 0.7))
im.paste((0, 0, 0), (W - 560 + 20, H - ow.height + 30), glow)
im.paste(ow, (W - 560 + 10, H - ow.height + 30), ow)
im.save(out, quality=92)
