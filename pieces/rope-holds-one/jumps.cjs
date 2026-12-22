// flags body jumps between consecutive frames
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/index.html?export=1');
console.log((await p.evaluate(()=>{const out=[];for(const[n,F]of[['E',ego],['F',fear],['P',patience]]){let a=null;for(let i=0;i<DUR*30;i++){const f=F(i/30),h=headOf(f,joints(f));if(a&&!f.hide){const d=Math.hypot(h[0]-a[0],h[1]-a[1]);if(d>38)out.push(n+(i/30).toFixed(2)+':'+d.toFixed(0))}a=h}}return out})).join(' '));await b.close()})()
