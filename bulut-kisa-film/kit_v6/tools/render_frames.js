// usage: node render_frames.js shot.html outDir lengthSeconds firstFrame lastFrame [timeScale]
// renders deterministic frames via window.__draw(t,q) at 1080x1920 (540x960 viewport, deviceScaleFactor 2), 30 fps.
// timeScale < 1 plays the animation slower without frame duplication (e.g. 0.646 stretches a 5 s shot to 7.74 s).
// needs: npm i playwright three@0.128.0 ; Chrome/Chromium with SwiftShader (headless, no GPU needed)
const {chromium}=require('playwright');const fs=require('fs');
const [,,html,out,len,a,b,sc]=process.argv;const S=parseFloat(sc||1);
(async()=>{const br=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const p=await br.newPage({viewport:{width:540,height:960},deviceScaleFactor:2});await p.goto('file://'+html);await p.waitForTimeout(3000);await p.evaluate(()=>window.__manual=1);
fs.mkdirSync(out,{recursive:true});const N=Math.round(parseFloat(len)*30);
for(let i=+a;i<Math.min(+b,N);i++){const d=await p.evaluate(t=>window.__draw(t,.92),i/30*S);fs.writeFileSync(`${out}/f${String(i).padStart(4,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'));}
await br.close()})();
