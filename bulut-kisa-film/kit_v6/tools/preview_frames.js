// usage: node preview_frames.js shot.html outPrefix 0.5,1.5,3.0   -> outPrefix_<t>.jpg stills (fast look before a full render)
// usage: node prev.js loc.html prefix t1,t2,...
const {chromium}=require('playwright');const fs=require('fs');
const [,,html,pre,ts]=process.argv;
(async()=>{const br=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const p=await br.newPage({viewport:{width:540,height:960}});const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+html);await p.waitForTimeout(3000);await p.evaluate(()=>window.__manual=1);
for(const t of ts.split(',').map(Number)){const d=await p.evaluate(t=>window.__draw?window.__draw(t,.9):null,t);if(d)fs.writeFileSync(`${pre}_${t}.jpg`,Buffer.from(d.split(',')[1],'base64'));}
if(errs.length)console.log('ERR',errs.join(' | '));await br.close()})();
