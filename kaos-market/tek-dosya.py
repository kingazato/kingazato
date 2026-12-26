import base64,json,sys
d='/home/user/kingazato/kaos-market/'
h=open(d+'index.html').read();g=open(d+'game.js').read()
assert '</script' not in g.lower(), 'script tag in js'
b64=lambda p:'data:image/png;base64,'+base64.b64encode(open(d+p,'rb').read()).decode()
emb={'models/chars/Textures/colormap.png':b64('models/chars/Textures/colormap.png'),'models/market/Textures/colormap.png':b64('models/market/Textures/colormap.png')}
js={'models/pack.json':open(d+'models/pack.json').read(),'models/home.json':open(d+'models/home.json').read()}
shim='<script>window.__EMB='+json.dumps(emb)+';window.__JS='+json.dumps(js)+';(function(){const f=window.fetch;window.fetch=function(u,o){const k=String(u);for(const n in window.__JS)if(k.endsWith(n))return Promise.resolve(new Response(window.__JS[n],{headers:{"Content-Type":"application/json"}}));return f.apply(this,arguments)}})();</script>'
tag='<script type="module" src="game.js"></script>'
assert h.count(tag)==1
h=h.replace(tag,shim+'<script type="module">'+g+'</script>')
open(sys.argv[1],'w').write(h);print(len(h)/1e6,'MB')
