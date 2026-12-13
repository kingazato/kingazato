import json,glob,os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
def F(key):
    m=[f for f in glob.glob('photos/*') if key in f and not f.endswith('.part')]
    return m[0] if m else 'photos/MISSING-'+key
C={
 'lith':('Krakatoa-eruption-lithograph','The May 1883 eruption of Krakatoa, lithograph from The Eruption of Krakatoa (Royal Society, 1888). Public domain'),
 'hglow':('twilight-and-afterglow','Krakatoa twilight and afterglow, 1883 (Houghton Library). Public domain'),
 'herupt':('Krakatoa-1883-eruption','The eruption of Krakatoa, 1883 (Houghton Library). Public domain'),
 'tsu':('Krakatoa-Tsunami-1883','Travel times of the 1883 Krakatoa tsunami. NOAA, public domain'),
 'psm':('PSM-V25-D379','Krakatoa before and after the eruption, Popular Science Monthly, 1884. Public domain'),
 'avant':('Avant-','Krakatoa before the explosion of 1883. Public domain'),
 'apres':('Apres-','Krakatoa after the explosion of 1883. Public domain'),
 'nade':('Na-de-uitbarsting','After the eruption (Nationaal Archief). CC0'),
 'scream':('Munch','Edvard Munch, The Scream, 1893. National Gallery of Norway. Public domain'),
 'plate':('Plate-VII','Krakatoa plate, Royal Society report. Public domain'),
 'anak':('Anak-Krakatau-continuous','Anak Krakatau erupting. Public domain'),
 'sunda':('Sunda-Strait-Tsunami','Areas hit by the 2018 Sunda Strait tsunami (BNPB). Public domain'),
 'landsat':('Landsat-8','Anak Krakatau seen by Landsat 8. NASA Earth Observatory, public domain'),
}
def I(k,**kw):
    d={'file':F(C[k][0]),'credit':C[k][1]};d.update(kw);return d
S=[
 {'costume':'plain','spot':'R','enter':'top','exit':'dive','nolabel':True,'lead':2.0,'tail':1.8,
  'images':[{'file':'photos/nyx-map.png','credit':"Nyx's Map of Forgotten Legends (original map from public-domain GLOBE land data)",'native':True,
   'zoom':[[0,1.0,0.5,0.45],[0.55,1.12,0.55,0.5],[0.8,2.4,0.7005,0.615],[1.0,3.6,0.7005,0.615]],
   'pin':{'fx':0.7005,'fy':0.615,'at':16.0}}]},
 {'costume':'indonesia','costume_before':'plain','spot':'R','enter':'top','nolabel':True,'lead':1.0,'images':[I('landsat')]},
 {'costume':'indonesia','spot':'L','title_card':'THE LOUDEST SOUND EVER','nolabel':True,'images':[I('lith',fx=.5),I('herupt')]},
 {'costume':'indonesia','spot':'R','images':[I('avant'),I('psm',fx=.25)]},
 {'costume':'indonesia','spot':'L','images':[I('lith',fx=.5,zoom=[[0,1.0,.5,.5],[1,1.35,.5,.4]]),I('plate')]},
 {'costume':'indonesia','spot':'R','shock':12.6,'tail':1.5,'images':[I('herupt',zoom=[[0,1.0,.5,.5],[1,1.4,.5,.45]])]},
 {'costume':'indonesia','spot':'L','shock':16.8,'tail':1.6,'images':[I('apres'),I('psm',fx=.75)]},
 {'costume':'indonesia','spot':'R','images':[I('plate'),I('landsat')]},
 {'costume':'indonesia','spot':'L','images':[I('tsu'),I('nade')]},
 {'costume':'indonesia','spot':'R','images':[I('hglow')]},
 {'costume':'indonesia','spot':'R','images':[I('scream',fx=.5),I('hglow')]},
 {'costume':'indonesia','spot':'L','images':[I('lith'),I('psm',fx=.75)]},
 {'costume':'indonesia','spot':'R','tail':2.0,'images':[I('anak'),I('sunda'),I('landsat')]},
]
json.dump(S,open('scenes.json','w'),indent=1)
print([i['file'] for s in S for i in s['images'] if 'MISSING' in i['file']])
