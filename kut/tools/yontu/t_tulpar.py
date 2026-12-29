# Ay Tulparı'nın kanadı: inci beyazı, gül ve altın uçlu tüyler (sağ yan)
from temel import *
Kn=Model(); kol=[(.12,1.50,.43),(.35,1.77,.38),(.70,1.94,.25),(1.08,1.97,.05)]; tuykanat(Kn,kol,(-.95,.16),.98,('#d9b3c6','#ecd2dc','#fbf1f0'),'#b98aa2','#f3c777',uis=.0,mat=(.50,.10,0,0),geri=.55,en=.060,n=15,esik=(.74,.90),kok=.20)
yaz([('Kanat',Kn.topla())],'tulpar.glb',dict(kanat=[.12,1.49,.42]))
