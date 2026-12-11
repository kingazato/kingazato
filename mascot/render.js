// PNG/SVG paketini üretir: node mascot/render.js
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{const dir=__dirname,out=path.join(dir,'export');fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1024,height:1024}});
await p.goto('file://'+path.join(dir,'index.html'));
const ids=await p.evaluate(()=>NYX.map(w=>w.id));const shot=await b.newPage({viewport:{width:1024,height:1024}});
for(const id of ids)for(const e of ['neutral','shock','sly','happy'])for(const bg of ['scene','none']){
  const svg=await p.evaluate(([i,e,bg])=>mascotSVG(i,e,bg,{size:1024}),[id,e,bg]);
  const name=`${id}-${e}-${bg==='none'?'transparent':'scene'}`;
  fs.writeFileSync(path.join(out,name+'.svg'),svg);
  await shot.setContent(`<body style="margin:0;background:transparent">${svg}</body>`);
  await shot.screenshot({path:path.join(out,name+'.png'),omitBackground:true});
}
await b.close();console.log('ok',ids.length*8);})();
