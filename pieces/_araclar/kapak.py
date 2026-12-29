#!/usr/bin/env python3
"""python3 kapak.py <parça> — <parça>-kapak kurar (src/cover.js elle yazılır), derler ve renders/kapak.png çıkarır."""
import sys,re,json,os,subprocess
P=sys.argv[1]; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); K=f'{R}/{P}-kapak'
os.makedirs(K+'/src',exist_ok=True); os.makedirs(K+'/renders',exist_ok=True)
h=open(f'{R}/{P}/src/head.html').read(); h=re.sub(r'</title>',' kapak</title>',h,1); h=re.sub(r'const DURATION = [\d.]+;','const DURATION = 1.0;',h); h=re.sub(r"const OY_SHOTS = .*?;\n","const OY_SHOTS = [[0, 'kapak']];\n",h); h=h.replace('const SH = {','const SH = { noUI: 1,'); open(K+'/src/head.html','w').write(h)
j=json.load(open(f'{R}/{P}/piece.json')); j['name']=P+'-kapak'; j['format'].update(duration=1.0,frames=24); j['build']=[b if not b.startswith('src/') or b=='src/head.html' else f'../{P}/{b}' for b in j['build'] if 'score.js' not in b and 'ses-ortak' not in b]; i=[k for k,b in enumerate(j['build']) if b.endswith('scenes.js')][-1]; j['build'].insert(i+1,'src/cover.js'); json.dump(j,open(K+'/piece.json','w'),ensure_ascii=False,indent=2)
print(subprocess.run(['bash',f'{R}/_araclar/kare.sh',P+'-kapak','0.5',K+'/renders/kapak.png','1'],capture_output=True,text=True).stdout)
