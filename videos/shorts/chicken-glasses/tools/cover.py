from PIL import Image,ImageDraw,ImageFont
import os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
F='/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
W,H=1080,1920;OFF=560
bg=Image.open('cards/rooster.jpg').convert('RGB').crop((90,160,990,1040)).resize((1080,1056),Image.LANCZOS)
im=Image.new('RGB',(W,H),(243,234,216));im.paste(bg,(0,OFF))
P=Image.open('photos/Patent-detail-Eye-protector-for-chickens.png').convert('L')
g=P.crop((640,2080,1260,2330));g=g.resize((250,int(250*g.height/g.width)),Image.LANCZOS)
mask=g.point(lambda v:255 if v<140 else 0)
im.paste((20,20,20),(232,OFF+85),mask)
d=ImageDraw.Draw(im)
def text(y,s,size,fill):
  f=ImageFont.truetype(F,size)
  while f.getlength(s)>W-80: size-=4;f=ImageFont.truetype(F,size)
  d.text(((W-f.getlength(s))/2,y),s,font=f,fill=fill,stroke_width=14,stroke_fill=(20,20,20))
text(80,'GLASSES',190,(255,255,255));text(280,'FOR CHICKENS?!',150,(255,204,0))
f=ImageFont.truetype(F,56);s='REAL 1903 PATENT';tw=f.getlength(s)
d.rounded_rectangle(((W-tw)/2-34,465,(W+tw)/2+34,555),radius=45,fill=(214,48,49));d.text(((W-tw)/2,475),s,font=f,fill='white')
owl=Image.open('../sprites/teacher/talk.png').convert('RGBA');owl.thumbnail((620,620));im.paste(owl,(W-owl.width+40,H-owl.height-40),owl)
bx0,by0,bx1,by1=50,1330,610,1700
d.rounded_rectangle((bx0,by0,bx1,by1),radius=50,fill='white',outline=(20,20,20),width=8)
d.polygon([(560,1500),(700,1560),(585,1600)],fill='white',outline=(20,20,20));d.line([(560,1500),(600,1520)],fill='white',width=10)
y=by0+38
for s,sz,c in [('Psst...',54,(90,90,90)),('a real HUMAN',62,(20,20,20)),('does my voice!',62,(20,20,20)),('(Turkish accent)',40,(214,48,49))]:
  ff=ImageFont.truetype(F,sz);d.text((bx0+(bx1-bx0-ff.getlength(s))/2,y),s,font=ff,fill=c);y+=sz+24
im.save('cover.jpg',quality=92)
im.crop((0,500,760,1000)).save('/tmp/claude-0/s/141276362257/cover_full_head.png');im.resize((360,640)).save('/tmp/claude-0/s/141276362257/scratchpad/cover_s.png')
