# bas.py <ad> <y0>: baş yakın önizleme
import sys,json,numpy as np; from PIL import Image; n,y0=sys.argv[1],float(sys.argv[2]); from goster import rend; from bake import load
c=json.load(open('cfg.json'))[n]; h=c['height']; M=load(n,c); V=np.asarray(M.vertices); k=V[:,1]>y0*h; F=M.faces[k[M.faces].all(1)]; V=V.copy(); V[:,1]-=y0*h
Image.fromarray(np.hstack([rend(V,F,np.asarray(M.vertex_normals),a,(1-y0)*h*1.04) for a in (0,-.6,-1.57,3.14)])).save(f'../shots/bas-{n}.png')
