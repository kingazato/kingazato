import base64,json,sys
d='/home/user/kingazato/kaos-market/'
h=open(d+'index.html').read();g=open(d+'game.js').read();mj=open(sys.argv[1]).read()
for t in (g,mj):assert '</script' not in t.lower()
b64=lambda p:'data:image/png;base64,'+base64.b64encode(open(d+p,'rb').read()).decode()
emb={'models/chars/Textures/colormap.png':b64('models/chars/Textures/colormap.png'),'models/market/Textures/colormap.png':b64('models/market/Textures/colormap.png')}
shim='<script>window.__EMB='+json.dumps(emb)+';window.__MJ='+mj+';</script>'
tag='<script type="module" src="game.js"></script>'
assert h.count(tag)==1
h=h.replace(tag,shim+'<script type="module">'+g+'</script>')
assert 'data:' not in mj
open(sys.argv[2],'w').write(h);print(len(h)/1e6,'MB', h.count('data:'),'data uris')
