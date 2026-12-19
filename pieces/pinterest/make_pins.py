#!/usr/bin/env python3
"""Kuzgun Defteri Pinterest pins: 1000x1500, one design for all, three boards. Writes <board>/<nn>-<slug>.png and ../PINTEREST.md."""
import os, re
from PIL import Image, ImageDraw, ImageFilter, ImageFont
os.chdir(os.path.dirname(os.path.abspath(__file__)))
P = '..'
F = '/usr/share/fonts/opentype/inter/'
font = lambda w, s: ImageFont.truetype(F + f'InterDisplay-{w}.otf', s)
BOARDS = {
  'kis':      ('KIŞ EFSANELERİ',      '#16304d', '#bfe3ff', '#0e2238'),
  'istanbul': ('İSTANBUL EFSANELERİ', '#4a1422', '#ffd23a', '#320c16'),
  'anadolu':  ('ANADOLU EFSANELERİ',  '#5a3416', '#ffb347', '#3e220c'),
}
def pin_from_yayin(p):
    y = open(f'{P}/{p}/YAYIN.md').read(); s = y[y.index('## Pinterest pin'):]
    g = lambda k: re.search(rf'- {k}: (.*)', s).group(1).strip()
    return g('Başlık'), g('Açıklama'), g('Alternatif metin')
# board, piece folder, cover path, overlay title, (pin title, description, cover alt) or None to read from YAYIN.md
V = [
 ('kis', 'karakoncolos', 'karakoncolos/renders/kapak-dikey.png', 'Sen kapıyı açar mıydın?', (
   'Karakoncolos: Zemheri Gecesi Kapıyı Çalan Yaratık | Kış Efsanesi',
   'Zemheri gecelerinde Anadolu köylerinde kimse dışarı çıkmazdı; çünkü Karakoncolos kapıları çalar, annenin, kardeşinin sesiyle seslenirdi. Cevap vermeyen sabahı görürdü, derler. Kısa, çizgi animasyon bir kış efsanesi. #karakoncolos #zemheri #kışefsaneleri #KuzgundDefteri',
   'Karlı bir gecede pencereden bakan, kırmızı bereli, bıyıklı, korkmuş bir adam; cama kara tüylü, kırmızı gözlü, sivri dişli bir yaratığın pençesi dayanmış, pervazda küçük bir kuzgun')),
 ('kis', 'krampus', 'krampus/kapak-youtube.jpg', "Noel Baba'nın karanlık yoldaşı", (
   "Krampus: Noel Baba'nın Karanlık Yoldaşı | Kış Efsanesi",
   "5 Aralık gecesi Alplerde Noel Baba yalnız gelmezdi: yanında boynuzlu, zincirli Krampus olurdu. Noel Baba'nın aslında Demre'de yaşamış Aziz Nikolaos olduğunu biliyor muydun? Çizgi animasyon bir kış efsanesi. #krampus #noelbaba #kışefsaneleri #KuzgundDefteri",
   'Kızıl dolunay önünde uzun boynuzlu, turuncu gözlü, dilini çıkarmış kara bir yaratık; sol altta asalı, beyaz sakallı Noel Baba ve küçük bir kuzgun')),
 ('kis', 'drakkar', 'brand/kapak-dikey.png', 'Fırtınada kaybolan vikingler', (
   'Kaybolan Drakkar: Fırtınada Bir Viking Destanı | Kuzey Efsanesi',
   'Bir viking gemisi şafakta yola çıkar; fırtına, deniz yılanı ve sis… Kaybolan vikinglere yolu bir kuzgun gösterir. Kısa, çizgi animasyon bir kuzey destanı. #viking #drakkar #kışefsaneleri #KuzgundDefteri',
   'Fırtınalı gece denizinde kırmızı beyaz çizgili yelkenli bir viking gemisi ve kalkanlı savaşçılar; geminin arkasında yükselen yeşil bir deniz yılanı, direğin yanında uçan bir kuzgun')),
 ('kis', 'kuzgun', 'kuzgun/renders/kapak-dikey.png', 'Kuzgun nereden geldi?', (
   "Kuzgun Nereden Geldi? | Kuzgun Defteri'nin Hikâyesi",
   'Gece, boş bir sayfa… Bir kalem bir kuzgun çizer ve kuzgun canlanır; deniz, dağlar ve kuzey ışıkları boyunca uçar. Kuzgun Defteri maskotunun kısa, çizgi animasyon hikâyesi. #kuzgun #kuzeyışıkları #kışefsaneleri #KuzgundDefteri',
   'Çizgili defter sayfasında lacivert bir mürekkep lekesinden fırlayan siyah bir kuzgun ve etrafa sıçrayan mürekkep damlaları')),
 ('istanbul', 'kizkulesi', 'kizkulesi/renders/kapak-dikey.png', 'Kız neden kuleye kapatıldı?', (
   'Kız Kulesi Efsanesi: Prenses Neden Kuleye Kapatıldı? | İstanbul',
   "Bir falcı krala, kızının 18 yaşında bir yılan sokmasıyla öleceğini söyledi. Kral da kızını denizin ortasındaki bir kuleye kapattı… İstanbul'daki Kız Kulesi'nin en bilinen efsanesi, kısa çizgi animasyon. #kızkulesi #istanbul #istanbulefsaneleri #KuzgundDefteri",
   'Kemerli bir pencerede, başında küçük taç olan, kahverengi uzun saçlı, korkmuş bir prenses; önünde ağzını açmış yeşil bir yılan, pervazda küçük bir kuzgun')),
 ('istanbul', 'medusa', 'medusa/renders/kapak-dikey.png', 'Medusa neden ters duruyor?', (
   "Yerebatan Sarnıcı'ndaki Medusa Neden Ters? | İstanbul Efsanesi",
   "Efsaneye göre Medusa'nın gözlerine bakan taşa dönerdi. İstanbul'daki Yerebatan Sarnıcı'nda bir sütunun altındaki Medusa başı ise ters duruyor. Neden? Kısa, çizgi animasyon bir İstanbul efsanesi. #medusa #yerebatansarnıcı #istanbulefsaneleri #KuzgundDefteri",
   'Koyu yeşil arka planda, saçları yılanlardan oluşan, altın taçlı, sarı gözlü, yeşil tenli bir Medusa yüzü')),
 ('istanbul', 'halfdan', 'halfdan/renders/kapak.jpg', "Ayasofya'daki viking imzası", (
   "Ayasofya'ya Adını Kazıyan Viking: Halfdan | İstanbul Efsanesi",
   "9. yüzyılda Bizans imparatorunu koruyan Varang muhafızlarından Halfdan, Ayasofya'nın üst galerisindeki mermer korkuluğa rünlerle adını kazıdı. Yazı 1964'te fark edildi ve bugün hâlâ orada. Kısa, çizgi animasyon bir İstanbul hikâyesi. #ayasofya #viking #istanbulefsaneleri #KuzgundDefteri",
   'Mermer korkuluğa bıçakla rün harfleri kazıyan miğferli, kızıl sakallı bir viking muhafızı; arkada kollarını kaldırmış şaşkın bir adam, korkulukta bir kuzgun; kapakta "AYASOFYA\'YA ADINI KAZIDI" ve "1100 YILLIK VİKİNG İMZASI" yazıları')),
 ('anadolu', 'sahmeran', 'sahmeran/renders/kapak-dikey.png', "Şahmeran'ı kim ele verdi?", (
   "Şahmeran'ı Kim Ele Verdi? | Anadolu Efsanesi",
   'Yılanların kraliçesi Şahmeran, kuyuya düşen bir gence sırlarını gösterdi ve tek bir şey istedi: kimseye söyleme. Ama hamamda gencin kolunda pullar belirdi… Kısa, çizgi animasyon bir Anadolu efsanesi. #şahmeran #mardin #anadoluefsaneleri #KuzgundDefteri',
   'Altın taçlı, siyah uzun saçlı bir kadın yüzü ve altında ağzını açmış yeşil benekli bir yılan gövdesi; solda küçük bir kuzgun')),
 ('anadolu', 'alkarisi', 'alkarisi/renders/kapak-dikey.png', 'Gece bu odaya kim girdi?', None),
 ('anadolu', 'kapadokya', 'kapadokya/renders/kapak-dikey.png', 'Peri bacalarında kim yaşardı?', None),
 ('anadolu', 'vangolu', 'vangolu/renders/kapak-dikey.png', "Van Gölü'nde ne yaşıyor?", None),
 ('anadolu', 'midas', 'midas/renders/kapak-dikey.png', "Midas'ın kulakları neden uzun?", (
   "Kral Midas'ın Eşek Kulakları | Gordion Efsanesi",
   'Kral Midas, Apollon ile Pan\'ın müzik yarışmasında "Pan daha iyi!" dedi ve kulakları eşek kulağına döndü. Sırrı bilen berber bir çukura fısıldadı, oradan çıkan sazlıklar sırrı bütün şehre söyledi. Kısa, çizgi animasyon bir Anadolu efsanesi. #midas #gordion #anadoluefsaneleri #KuzgundDefteri',
   'Mor kaftanlı, sakallı, şaşkın bir kralın başında uzun gri eşek kulakları; yanında küçük bir kuzgun')),
 ('anadolu', 'canavarlar', 'canavarlar/kapak-youtube.jpg', "Anadolu'nun en korkunç 5 canavarı", (
   "Anadolu'nun En Korkunç 5 Canavarı | Türk Mitolojisi",
   'Zümrüdüanka, Şahmeran, Tepegöz, Karakoncolos ve Albastı: Anadolu efsanelerinin beş canavarı, hikâyeleri ve korku puanlarıyla tek videoda. Sence en korkuncu hangisi? #anadoluefsaneleri #türkmitolojisi #canavarlar #KuzgundDefteri',
   'Gece gökyüzü ve dolunay önünde yan yana beş yaratık: kanatlarını açmış yeşil bir kuş, taçlı yılan kadın, tek gözlü dev, boynuzlu kara tüylü yaratık ve sarı saçlı solgun kadın; sol altta bir kuzgun')),
 ('anadolu', 'tepegoz', 'tepegoz/renders/kapak.jpg', "Tepegöz'ün gözüne şişi kim soktu?", (
   "Tepegöz'ün Tek Gözüne Şişi Kim Soktu? | Dede Korkut Efsanesi",
   "Dede Korkut'un en korkunç devi Tepegöz'e ok işlemez, kılıç kesmezdi; her gün iki adam, beş yüz koyun isterdi. Ta ki bir yiğit mağarasına girip tek gözüne kızgın şişi sokana kadar. Kısa, çizgi animasyon bir Türk efsanesi. #tepegöz #dedekorkut #anadoluefsaneleri #KuzgundDefteri",
   'Tek dev gözlü, sivri dişli bir devin yüzü yakından; önde siluet halinde bir yiğit kızgın bir şişi göze uzatıyor, sağ altta bir kuzgun')),
 ('anadolu', 'bogac', 'bogac/renders/kapak.jpg', 'Kendi babası onu okla vurdu', (
   'Boğaç Han: Kendi Babası Onu Okla Vurdu | Dede Korkut Efsanesi',
   "Dirse Han'ın oğlu azgın bir boğayı tek yumrukla yere serdi ve adını kazandı: Boğaç. Ama kırk kıskanç yiğit babasının kulağına zehir fısıldadı ve Dirse Han oğlunu okla vurdu. Dede Korkut Kitabı'ndan kısa, çizgi animasyon bir Türk efsanesi. #boğaçhan #dedekorkut #anadoluefsaneleri #KuzgundDefteri",
   'Taçlı bir hanın yay gerip ok attığı, okun yeşil kaftanlı bir gence doğru gittiği sahne; önde ellerini kaldırmış başörtülü, korkmuş bir kadın, sağda bir kuzgun')),
 ('anadolu', 'ferhat', 'ferhat/renders/kapak.jpg', 'Sevdiği için dağı deldi', (
   'Ferhat ile Şirin: Sevdiği İçin Dağı Deldi | Amasya Efsanesi',
   'Nakkaş Ferhat, Şirin\'e kavuşmak için Amasya\'da dağı delip suyu şehre getirmeye çalıştı. Su şehre varmak üzereyken bir kocakarı "Şirin öldü!" diye bağırdı… Kısa, çizgi animasyon bir Anadolu efsanesi. #ferhatileşirin #amasya #anadoluefsaneleri #KuzgundDefteri',
   'Kazmasını kaldırıp kayadan su kanalı açan bir genç ve kayanın öbür yanında kollarını kaldırmış, ağlayan siyah giysili bir kadın; kapakta "SEVDİĞİ İÇİN DAĞI DELDİ" ve "BİR YALAN ONU ÖLDÜRDÜ" yazıları')),
 ('anadolu', 'koroglu', 'koroglu/renders/kapak.jpg', 'Bir tay için gözlerini oydurdu', None),
 ('anadolu', 'dumrul', 'dumrul/renders/kapak.png', "Azrail'e meydan okudu", None),
 ('anadolu', 'yediuyurlar', 'yediuyurlar/renders/kapak.png', '309 yıl uyudular', None),
 ('anadolu', 'battal', 'battal/renders/kapak.png', 'Onu seven öldürdü', None),
 ('anadolu', 'nuh', 'nuh/renders/kapak.png', 'Dağda dev gemi izi', None),
 ('anadolu', 'ergenekon', 'ergenekon/renders/kapak.png', 'Bir dağı erittiler', None),
 ('anadolu', 'yecuc', 'yecuc/renders/kapak.png', 'Duvarı her gece kazıyorlar', None),
 ('anadolu', 'truva', 'truva/renders/kapak.png', 'İçi asker doluydu', None),
 ('anadolu', 'kafdagi', 'kafdagi/renders/kapak.png', 'Dünyanın ucundaki dağ', None),
 ('kis', 'kocakari', 'kocakari/renders/kapak.png', 'Taşa dönen kocakarı', None),
 ('anadolu', 'gulyabani', 'gulyabani/renders/kapak.png', 'Gece adını seslenen dev', None),
 ('anadolu', 'karabasan', 'karabasan/renders/kapak.png', 'Uykuda göğsüne oturan', None),
 ('anadolu', 'alkarisi-kuzgun', 'alkarisi-kuzgun/renders/kapak.png', 'Kırk gün yalnız bırakma', None),
 ('anadolu', 'obur', 'obur/renders/kapak.png', 'Mezarından kalkan ölü', None),
 ('anadolu', 'vangolu-gercek', 'vangolu-gercek/renders/kapak.png', 'Van Gölü canavarı gerçek mi?', None),
 ('anadolu', 'hayalet', 'hayalet/renders/kapak.png', 'Hayalet var mı?', None),
 ('anadolu', 'erlikhan', 'erlikhan/renders/kapak.png', 'Yer altının hanı Erlik', None),
 ('anadolu', 'vankedisi', 'vankedisi/renders/kapak.png', 'Tufandan sağ çıkan kedi', None),
 ('anadolu', 'drakula', 'drakula/renders/kapak.png', 'Rehin bir çocuktu', None),
 ('anadolu', 'drakula-uzun', 'drakula-uzun/renders/kapak.png', 'Drakula\'nın gerçek hikâyesi', None),
 ('anadolu', 'atolye', 'atolye/renders/kapak.png', 'Videolarımız bu odada doğuyor', None),
]
AV = Image.open(f'{P}/brand/avatar.png').convert('RGBA').resize((96, 96), Image.LANCZOS)
mask = Image.new('L', (96, 96), 0); ImageDraw.Draw(mask).ellipse((0, 0, 95, 95), fill=255)
def wrap(d, text, f, maxw):
    words, lines, cur = text.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) <= maxw: cur = t
        else: lines.append(cur); cur = w
    lines.append(cur); return lines
def make(board, cover, title, out):
    name, bg, acc, dark = BOARDS[board]
    im = Image.new('RGB', (1000, 1500), bg); d = ImageDraw.Draw(im)
    for y in range(0, 1500, 6): d.line([(0, y), (1000, y)], fill=dark if (y // 6) % 9 == 0 else bg)
    # board pill
    f = font('Black', 44); w = d.textlength(name, font=f) + 70
    d.rounded_rectangle([500 - w / 2, 38, 500 + w / 2, 118], 40, fill=acc, outline='#111111', width=4)
    d.text((500, 79), name, font=f, fill='#111111', anchor='mm')
    # cover box: blurred fill + whole cover
    bx0, by0, bx1, by1 = 40, 150, 960, 1110; bw, bh = bx1 - bx0, by1 - by0
    c = Image.open(f'{P}/{cover}').convert('RGB')
    fill = c.resize((max(bw, int(c.width * bh / c.height)), max(bh, int(c.height * bw / c.width))), Image.LANCZOS)
    fill = fill.crop(((fill.width - bw) // 2, (fill.height - bh) // 2, (fill.width - bw) // 2 + bw, (fill.height - bh) // 2 + bh)).filter(ImageFilter.GaussianBlur(28))
    fill = Image.blend(fill, Image.new('RGB', fill.size, '#000000'), 0.35)
    sc = min(bw / c.width, bh / c.height); cc = c.resize((int(c.width * sc), int(c.height * sc)), Image.LANCZOS)
    fill.paste(cc, ((bw - cc.width) // 2, (bh - cc.height) // 2))
    m = Image.new('L', (bw, bh), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, bw - 1, bh - 1], 30, fill=255)
    im.paste(fill, (bx0, by0), m); d.rounded_rectangle([bx0, by0, bx1, by1], 30, outline='#111111', width=6)
    # title
    for size in (82, 76, 70, 64, 58):
        f = font('Black', size); L = wrap(d, title, f, 900)
        if len(L) <= 2: break
    y = 1140 + (2 - len(L)) * size * 0.56
    for i, l in enumerate(L):
        d.text((500, y + i * size * 1.12 + size / 2), l, font=f, fill='#ffffff', anchor='mm', stroke_width=8, stroke_fill='#111111')
    # footer
    im.paste(AV, (60, 1375), mask); d.ellipse([60, 1375, 156, 1471], outline=acc, width=4)
    d.text((178, 1400), 'Kuzgun Defteri', font=font('Black', 44), fill='#ffffff', anchor='lm')
    d.text((178, 1448), '@KuzgundDefteri · YouTube Shorts', font=font('Bold', 30), fill=acc, anchor='lm')
    im.save(out, optimize=True)
md = ['# Kuzgun Defteri — Pinterest panoları', '',
      'Pin görselleri: `pieces/pinterest/<pano>/` (1000×1500, 2:3). Yeniden üretmek için: `python3 pieces/pinterest/make_pins.py`', '']
n = {k: 0 for k in BOARDS}
for board in BOARDS:
    md += ['## ' + {'kis': 'Kış Efsaneleri', 'istanbul': 'İstanbul Efsaneleri', 'anadolu': 'Anadolu Efsaneleri'}[board], '']
    os.makedirs(board, exist_ok=True)
    for b, p, cover, title, txt in V:
        if b != board: continue
        n[b] += 1; out = f'{board}/{n[b]:02d}-{p}.png'; make(b, cover, title, out)
        t, desc, alt = txt or pin_from_yayin(p)
        alt = re.sub(r'\.?\s*Üstte .*$', '', alt).rstrip('. ')
        alt = f'Kuzgun Defteri pin görseli: {alt[0].lower() + alt[1:]}. Görselin üstünde "{BOARDS[b][0]}" etiketi, altında büyük harflerle "{title}" başlığı ve Kuzgun Defteri yazısı var.'
        md += [f'### {n[b]}. {t}', f'- Görsel: `pieces/pinterest/{out}`', f'- Başlık: {t}', f'- Açıklama: {desc}', f'- Alternatif metin: {alt}', '']
open(f'{P}/PINTEREST.md', 'w').write('\n'.join(md))
print(n)
