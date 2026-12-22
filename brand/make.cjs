// node make.cjs -> logo.png (800x800), banner.png (2560x1440); uses the video's own character code
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+__dirname+'/../pieces/speed-vs-patience/index.html?export=1');
const out=await p.evaluate(()=>{const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
 const grad=(g,w,h,st)=>{const G=g.createLinearGradient(0,0,0,h);st.forEach(([o,c])=>G.addColorStop(o,c));g.fillStyle=G;g.fillRect(0,0,w,h)};
 const sun=(g,x,y,r,R)=>{const G=g.createRadialGradient(x,y,r*.5,x,y,R);G.addColorStop(0,'rgba(255,236,180,.95)');G.addColorStop(.25,'rgba(255,205,130,.5)');G.addColorStop(1,'rgba(255,170,110,0)');g.fillStyle=G;g.fillRect(x-R,y-R,2*R,2*R);g.fillStyle='#fff6d8';g.beginPath();g.arc(x,y,r,0,7);g.fill()};
 // logo
 const[L,l]=mk(800,800);grad(l,800,800,[[0,'#05060f'],[.6,'#0c1030'],[1,'#1a1440']]);
 {const G=l.createRadialGradient(400,380,60,400,380,430);G.addColorStop(0,'rgba(255,130,30,.85)');G.addColorStop(1,'rgba(255,110,20,0)');l.fillStyle=G;l.fillRect(0,0,800,800)}
 l.save();l.translate(425,1172);l.scale(5.3,5.3);
 limb(l,[[-4,-96],[-4,-10]],30,'#fdf6ea');limb(l,[[-8,-98],[-28,-98],[-46,-91],[-60,-97],[-76,-89]],19,'#e06a12');limb(l,[[-8,-92],[-26,-84],[-42,-76],[-56,-79],[-70,-68]],17,'#ff8a2b');
 l.fillStyle='#0b0d18';l.beginPath();l.arc(0,-150,49,0,7);l.fill();const G=l.createRadialGradient(-14,-166,6,0,-150,48);G.addColorStop(0,'#fff');G.addColorStop(1,'#f3e8d6');l.fillStyle=G;l.beginPath();l.arc(0,-150,44,0,7);l.fill();
 l.fillStyle='#10131f';for(const x of[8,29]){l.beginPath();l.ellipse(x,-150,6,10.5,0,0,7);l.fill()}l.strokeStyle='#10131f';l.lineWidth=5.5;l.lineCap='round';l.beginPath();l.moveTo(0,-168);l.lineTo(13,-164);l.moveTo(24,-164);l.lineTo(37,-168);l.stroke();
 limb(l,[[-20,-103],[-6,-97],[12,-99],[22,-104]],20,'#ff8a2b');l.restore();
 // banner
 const[B,g]=mk(2560,1440);grad(g,2560,1440,[[0,'#04050d'],[.4,'#0b0f2c'],[.65,'#1a1a48'],[1,'#070814']]);for(let i=0;i<220;i++){g.fillStyle='rgba(255,255,255,'+(.25+.7*rnd('st',i))+')';const q=1.5+3*rnd('sr',i);g.fillRect(rnd('sx2',i)*2560,rnd('sy2',i)*820,q,q)}{const G=g.createRadialGradient(735,700,60,735,700,560);G.addColorStop(0,'rgba(255,150,50,.9)');G.addColorStop(.35,'rgba(255,100,25,.42)');G.addColorStop(1,'rgba(255,80,20,0)');g.fillStyle=G;g.fillRect(100,60,1400,1300)}
 [[1000,300,'#181a44'],[1060,210,'#10122f'],[1130,150,'#0a0b20']].forEach(([y,a,c],k)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,1440);for(let i=-1;i<=26;i++)g.lineTo(i*104,y-rnd('bm',k,i)*a*(i%2?1:.4));g.lineTo(2560,1440);g.fill()});
 for(let i=0;i<9;i++){g.fillStyle='rgba(90,100,170,.2)';g.beginPath();for(let k=0;k<5;k++){g.ellipse(rnd('bx',i)*2560+k*80,90+rnd('by',i)*330+Math.sin(k*2+i)*18,120,30,0,0,7);g.closePath()}g.fill()}
 WARM=0;const Y=890;for(let x=-10;x<2560;x+=190){for(let k=0;k<7;k++)block(g,x+135-(k%2)*3,Y+84+k*92,92+(k%2)*6,88,x+k);const c='#3a4166';g.beginPath();g.moveTo(x,Y+70);g.lineTo(x+190,Y+70);g.lineTo(x+190,Y+185);g.quadraticCurveTo(x+122,Y+98,x+95,Y+96);g.quadraticCurveTo(x+20,Y+98,x-8,Y+175);g.closePath();g.fillStyle=c;g.fill();g.lineWidth=6;g.strokeStyle='#0b0d18';g.stroke();block(g,x+4,Y,182,76,x+9)}
 {const F=g.createLinearGradient(0,1080,0,1440);F.addColorStop(0,'rgba(5,6,16,0)');F.addColorStop(1,'rgba(5,6,16,1)');g.fillStyle=F;g.fillRect(0,1080,2560,360)}
 g.save();g.translate(720,Y);g.scale(1.27,1.27);drawFig(g,{x:0,y:0,dir:1,look:LOOK.P,seed:1,rot:0,pose:P({hl:[38,34],hr:[50,34],lean:-.06,mood:'focus',fl:[-24,0],fr:[22,0]}),prop:stoneProp,propFront:true},1.2,.7);g.restore();
 g.textAlign='left';g.lineJoin='round';const tx=(s,x,y,f,c,w,ls)=>{g.font=f;g.letterSpacing=ls;g.lineWidth=w;g.strokeStyle='#04050d';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y);return g.measureText(s).width+x};
 const r=[tx('THE',935,640,'800 74px Inter','#fdf6ea',18,'6px'),tx('ORANGE SCARF',930,770,'800 124px Inter','#ff8a1f',26,'1px'),tx('Small steps. Stronger mind.',936,845,'700 50px Inter','#fdf6ea',14,'1px')];
 // preview: phone-safe crop of the banner + small round logos
 const[V,v]=mk(1546,760);v.fillStyle='#0f0f0f';v.fillRect(0,0,1546,760);v.drawImage(B,507,508,1546,423,0,0,1546,423);let x=60;for(const s of[260,120,48]){v.save();v.beginPath();v.arc(x+s/2,590,s/2,0,7);v.clip();v.drawImage(L,x,590-s/2,s,s);v.restore();x+=s+50}
 return{r,f:[L,B,V].map(c=>c.toDataURL('image/png'))}});
console.log('text right edges (limit 2053):',out.r);['logo.png','banner.png','/tmp/claude-0/s/932479305526/scratchpad/prev.png'].forEach((n,i)=>fs.writeFileSync(n[0]==='/'?n:__dirname+'/'+n,Buffer.from(out.f[i].split(',')[1],'base64')));await b.close()})()
