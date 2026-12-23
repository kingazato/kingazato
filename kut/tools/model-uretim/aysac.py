"""aysac.py: Ayça'nın başının yanında ve arkasında, saçın üstünde kalmış ten renkli lekeleri saç rengine çevirir (yalnız renk dokusu)."""
import numpy as np, cv2, dokulib as d
M=d.harita('ayca'); im=d.oku('yuz/ayca-color-v37.png'); P,N,m=M['P'],M['N'],M['m']; x,y,z=P[...,0],P[...,1],P[...,2]; h=M['h']
l=im@np.array([.3,.59,.11],'f4'); on=N[...,2]/1.0; zf=z.max()
bas=m&(y>.865)&((on<.25)|(z<.0)) ; yan=bas&(abs(x-.006)<.12)
r=(im[...,0]-im[...,2])/np.maximum(l,.04); t=np.clip((r-.10)/.14,0,1)*np.clip((l-.068)/.035,0,1)*yan; t=cv2.GaussianBlur(cv2.dilate(t.astype('f4'),np.ones((9,9))),(0,0),5)[...,None]
sac=np.median(im[bas&(l<.12)],0); print('saç',sac,'leke piksel',int((t>.5).sum())); lb=cv2.GaussianBlur(l,(0,0),9); de=np.clip(l/np.maximum(lb,.02),.6,1.6)[...,None]; y2=sac*(1+(de-1)*.45)*1.0
o=im*(1-t)+y2*t; d.yaz('yuz/ayca-color3.png',o); cv2.imwrite('sacbak.png',(np.vstack([d.bak(M,im,700,(90,180,270,35)),d.bak(M,o,700,(90,180,270,35))]).clip(0,1)*255).astype('u1')[...,::-1])
