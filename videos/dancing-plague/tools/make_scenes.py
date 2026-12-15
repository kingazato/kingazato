import json,glob,os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
def F(k):
    m=[f for f in glob.glob('photos/*') if k in f]; assert m,k; return m[0]
C={
 'wood':('Strasbourg-woodcut','Strasbourg, woodcut from the Nuremberg Chronicle (Hartmann Schedel), 1493. Public domain'),
 'plan':('PlanM','Plan of Strasbourg by Matthaeus Merian, 1643. Public domain'),
 'sj':('Saint-John-s-Dancers','Saint John\'s Dancers in Molenbeek, Pieter Brueghel the Younger, 1592. Public domain'),
 'bag':('Bagpipers-play','Detail from Saint John\'s Dancers in Molenbeek, Pieter Brueghel the Younger. Public domain'),
 'met':('MET-DP825761','Pilgrims at Molenbeek, Hendrick Hondius after Pieter Bruegel the Elder, 1642. Metropolitan Museum of Art, CC0'),
 'rijks':('Epileptici-en-hun','Pilgrimage to Molenbeek, Hendrick Hondius after Pieter Bruegel the Elder, 1642. Rijksmuseum, CC0'),
 'pipers':('Twee-doedelzakspelers','Two bagpipers, Hendrick Hondius after Pieter Bruegel the Elder, 1642. Rijksmuseum, CC0'),
 'goth':('Gothenburg','The Dancing Mania, Hondius after Bruegel. Gothenburg Museum of Art. Public domain'),
 'peasant':('Peasant-Dance','The Peasant Dance, Pieter Bruegel the Elder, about 1567. Public domain'),
 'wedding':('Wedding-Dance','The Wedding Dance, Pieter Bruegel the Elder, 1566. Detroit Institute of Arts. Public domain'),
 'saverne':('Saverne','View of Saverne, 1644 (Merian). Public domain'),
 'lesdem':('Lesdemoniaques','Dancing mania drawings after Bruegel, Les Demoniaques dans l\'art, 1887. Public domain'),
}
def I(k,**kw):
    d={'file':F(C[k][0]),'credit':C[k][1]};d.update(kw);return d
Z=lambda a,b,cx=.5,cy=.5:[[0,a,.5,.5],[1,b,cx,cy]]
c='france'
S=[
 {'costume':'plain','spot':'R','enter':'top','exit':'dive','nolabel':True,'lead':2.0,'tail':1.8,
  'images':[{'file':'photos/nyx-map.png','credit':"Nyx's Map of Forgotten Legends (original map from public-domain GLOBE land data)",'native':True,
   'zoom':[[0,1.0,0.5,0.45],[0.55,1.12,0.5,0.4],[0.8,2.4,0.5001,0.2244],[1.0,3.6,0.5001,0.2244]],
   'pin':{'fx':0.5001,'fy':0.2244,'at':16.1}}]},
 {'costume':c,'costume_before':'plain','spot':'R','enter':'top','nolabel':True,'lead':1.0,'images':[I('wood',zoom=Z(1.0,1.2,.55,.45))]},
 {'costume':c,'spot':'L','title_card':'THE DANCING PLAGUE','nolabel':True,'images':[I('sj',zoom=Z(1.0,1.2)),I('wedding')]},
 {'costume':c,'spot':'R','images':[I('plan',zoom=Z(1.0,1.3)),I('wood',fx=.6,zoom=Z(1.3,1.6,.58,.4))]},
 {'costume':c,'spot':'L','images':[I('bag',zoom=Z(1.0,1.25)),I('met',zoom=Z(1.0,1.4,.5,.7))]},
 {'costume':c,'spot':'R','images':[I('wedding',zoom=Z(1.0,1.35,.45,.55)),I('peasant')]},
 {'costume':c,'spot':'L','images':[I('pipers',zoom=Z(1.0,1.3,.45,.55)),I('peasant',zoom=Z(1.2,1.5,.35,.55))]},
 {'costume':c,'spot':'R','shock':13.3,'tail':1.4,'images':[I('rijks',zoom=Z(1.0,1.5,.5,.68)),I('lesdem')]},
 {'costume':c,'spot':'L','images':[I('saverne',zoom=Z(1.0,1.3,.45,.45)),I('sj')]},
 {'costume':c,'spot':'R','images':[I('goth',zoom=Z(1.0,1.4,.5,.65)),I('peasant',fx=.7)]},
 {'costume':c,'spot':'L','images':[I('lesdem',zoom=Z(1.0,1.2)),I('met',zoom=Z(1.2,1.5,.5,.65))]},
 {'costume':c,'spot':'R','images':[I('rijks',zoom=Z(1.0,1.2)),I('bag')]},
 {'costume':c,'spot':'R','tail':2.0,'images':[I('wood',zoom=Z(1.0,1.15)),I('wedding',zoom=Z(1.0,1.2))]},
]
json.dump(S,open('scenes.json','w'),indent=1)
