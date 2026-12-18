#!/usr/bin/env python3
"""Swap the SHOT section of the kit with a new one.
usage: python3 merge.py new_shot_section.js out.html [kit.html]
SHOT section = from the line containing '// ================= SHOT:' up to (not including) the line starting '// ---------- clouds'.
Also writes local_<out>.html that loads three.js r128 from node_modules (for offline rendering)."""
import sys,os
kit=sys.argv[3] if len(sys.argv)>3 else os.path.join(os.path.dirname(__file__),'..','kit','kit_base_v6.html')
src=open(kit).read().split('\n')
s=next(i for i,l in enumerate(src) if '// ================= SHOT:' in l)
e=next(i for i,l in enumerate(src) if l.startswith('// ---------- clouds'))
new=open(sys.argv[1]).read().rstrip('\n').split('\n')
out='\n'.join(src[:s]+new+src[e:])
open(sys.argv[2],'w').write(out)
CDN='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
loc=os.path.abspath('node_modules/three/build/three.min.js')
d,b=os.path.split(sys.argv[2])
open(os.path.join(d,'local_'+b),'w').write(out.replace(CDN,loc).replace('const pr=Math.min(window.devicePixelRatio||1,1.5);','const pr=Math.min(window.devicePixelRatio||1,2);'))
print('wrote',sys.argv[2],'and local_'+b)
