// ---------- world ----------
const W=1080,H=1920,FOCUS=1040;
const cv=document.getElementById('c'),g=cv.getContext('2d');
function sky(t,c){const s=storm(t),d=dawn(t);
  let top=mc([14,17,44],[10,12,22],s),mid=mc([38,42,92],[34,40,60],s),low=mc([74,66,130],[58,66,88],s);
  top=mc(top,[52,62,126],d);mid=mc(mid,[232,128,112],d);low=mc(low,[255,206,130],d);
  const G=g.createLinearGradient(0,0,0,H);G.addColorStop(0,rgb(top));G.addColorStop(.42,rgb(mid));G.addColorStop(.72,rgb(low));G.addColorStop(1,rgb(mc(low,[20,20,50],.5)));g.fillStyle=G;g.fillRect(0,0,W,H);
  for(let i=0;i<90;i++){const a=(1-s)*(1-d)*(.35+.65*Math.abs(Math.sin(t*1.3+i)));if(a<.02)break;g.fillStyle=`rgba(255,255,255,${a})`;const r=1+2*rnd('r',i);g.fillRect((rnd('sx',i)*1300-c.x*.03+1300)%1300-60,rnd('sy',i)*900,r,r)}
  if(d<1){const mx=820-c.x*.05,my=390;g.globalAlpha=(1-d)*(1-s*.85);const M=g.createRadialGradient(mx,my,40,mx,my,260);M.addColorStop(0,'rgba(205,220,255,.5)');M.addColorStop(1,'rgba(205,220,255,0)');g.fillStyle=M;g.fillRect(mx-260,my-260,520,520);g.fillStyle='#e9efff';g.beginPath();g.arc(mx,my,58,0,7);g.fill();g.fillStyle='rgba(170,185,225,.5)';for(const[a,b,r]of[[-18,-12,13],[16,10,17],[-6,26,8]]){g.beginPath();g.arc(mx+a,my+b,r,0,7);g.fill()}g.globalAlpha=1}
  if(d>0){const x=560,y=mix(1230,800,d);const M=g.createRadialGradient(x,y,30,x,y,760);M.addColorStop(0,`rgba(255,240,190,${.95*d})`);M.addColorStop(.12,`rgba(255,214,140,${.6*d})`);M.addColorStop(1,'rgba(255,170,110,0)');g.fillStyle=M;g.fillRect(0,0,W,H);g.fillStyle=`rgba(255,250,225,${d})`;g.beginPath();g.arc(x,y,92,0,7);g.fill()}
  // mountains
  for(let l=0;l<3;l++){const par=[.06,.13,.24][l],by=[1010,1120,1260][l]-(c.y-880)*par,col=mc(mc([[52,54,106],[36,38,80],[24,26,58]][l],[[48,54,74],[34,40,56],[22,26,40]][l],s),[[214,122,128],[150,84,116],[92,56,96]][l],d);
    g.fillStyle=rgb(col);g.beginPath();g.moveTo(0,H);for(let i=-1;i<=16;i++){const k=Math.floor(c.x*par/90)+i,x=k*90-c.x*par;g.lineTo(x,by-rnd('m',l,k)*[300,220,170][l]*(k%2?1:.45))}g.lineTo(W,H);g.fill()}
  // clouds
  for(let i=0;i<9;i++){const x=((rnd('cx',i)*1700+t*(10+70*s)*-1-c.x*.1)%1700+1700)%1700-300,y=120+rnd('cy',i)*520-(c.y-880)*.05,a=mix(.16,.85,s)*(1-.3*d);g.fillStyle=rgb(mc(mc([90,92,150],[36,40,54],s),[255,190,160],d),a);for(let k=0;k<5;k++){g.beginPath();g.ellipse(x+k*62,y+Math.sin(k*2+i)*18,90,34+20*s,0,0,7);g.fill()}}
}
const rockC=t=>mc(mc([44,46,82],[36,41,58],storm(t)),[112,72,92],dawn(t));
function rock(pts,t,key){const c=rockC(t);g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();const ys=pts.map(p=>p[1]),y0=Math.min(...ys),G=g.createLinearGradient(0,y0,0,y0+900);G.addColorStop(0,rgb(c.map(v=>v*1.15)));G.addColorStop(1,rgb(c.map(v=>v*.35)));g.fillStyle=G;g.fill();g.lineWidth=6;g.strokeStyle='#0b0d18';g.stroke()}
function facets(x0,x1,y0,y1,key,t){g.save();for(let i=0;i<16;i++){const x=mix(x0,x1,rnd(key,i,1)),y=mix(y0,y1,rnd(key,i,2)),s=20+rnd(key,i,3)*50;g.fillStyle=i%2?'rgba(255,255,255,.045)':'rgba(0,0,0,.16)';g.beginPath();g.moveTo(x,y);g.lineTo(x+s,y+s*.3);g.lineTo(x+s*.6,y+s*1.3);g.closePath();g.fill()}g.restore()}
const rim=(x0,x1,y,t)=>{g.strokeStyle=rgb(mc([150,164,220],[255,205,150],dawn(t)),.9);g.lineWidth=6;g.beginPath();g.moveTo(x0,y+2);g.lineTo(x1,y+2);g.stroke();g.lineWidth=4;for(let x=x0+12;x<x1;x+=34){const h=8+rnd('gr',x)*14,b=Math.sin(T0*3+x)*3*(1+3*storm(t));g.beginPath();g.moveTo(x,y);g.lineTo(x+b-storm(t)*8,y-h);g.stroke()}};
let T0=0;
function label(txt,x,y,c,a,col,sh=0){const s0=540+(x-c.x)*c.z,sx=s0+sh,sy=FOCUS+(y-c.y)*c.z;a*=cl((s0+50)/60)*cl((W+50-s0)/60)*cl((1700-sy)/60);if(a<=0)return;g.save();g.globalAlpha=a;g.font='800 40px Inter,"DejaVu Sans",sans-serif';g.textAlign='center';try{g.letterSpacing='3px'}catch(e){}g.lineJoin='round';g.lineWidth=11;g.strokeStyle='rgba(8,10,22,.9)';const w=g.measureText(txt).width/2+16,X=cl(sx,w+20,W-w-20);g.strokeText(txt,X,sy);g.fillStyle=col;g.fillText(txt,X,sy);g.restore()}
// ---------- the house ----------
const OPEN={A:[9.3,10],G:[13.1,13.8],P:[21.9,22.5],F:[99,100]},EAT={A:EATA,G:EATG,P:99,F:99};
function outside(t){const d=day(t),G=g.createLinearGradient(0,0,0,H);G.addColorStop(0,rgb(mc([16,20,48],[74,92,150],d)));G.addColorStop(.45,rgb(mc([34,42,86],[255,170,110],d)));G.addColorStop(.75,rgb(mc([22,26,56],[255,214,150],d)));G.addColorStop(1,rgb(mc([14,16,36],[60,52,70],d)));g.fillStyle=G;g.fillRect(0,0,W,H)}
function trees(t){const d=day(t);g.fillStyle=rgb(mc([13,16,38],[40,34,56],d));for(let i=0;i<16;i++){const x=-1000+i*130+rnd('tr',i)*60,h=300+rnd('th',i)*260;for(let k=0;k<4;k++){g.beginPath();g.moveTo(x-90+k*18,560-k*h*.2);g.lineTo(x,560-k*h*.2-h*.42);g.lineTo(x+90-k*18,560-k*h*.2);g.fill()}}g.fillRect(-2000,552,4000,1500)}
function box(g,j){const h=[(j.al[1][0]+j.ar[1][0])/2,(j.al[1][1]+j.ar[1][1])/2];matchbox(h[0],h[1]-6,1)}
function matchbox(x,y,full){g.lineJoin='round';if(full)for(let i=0;i<5;i++){limb(g,[[x-20+i*10,y-8],[x-20+i*10,y-30]],3,'#e8c890');g.fillStyle='#e0332e';g.beginPath();g.arc(x-20+i*10,y-33,6,0,7);g.fill()}g.beginPath();g.roundRect(x-32,y-14,64,34,5);g.lineWidth=8;g.strokeStyle='#0b0d18';g.stroke();g.fillStyle='#c8382f';g.fill();g.fillStyle='#ffd98a';g.fillRect(x-24,y-6,48,16)}
function fire(x,y,s,t,k=0){if(s<=0)return;const w=Math.sin(t*21+k)*3*s;for(const[r,c]of[[1,'#ff7a1e'],[.68,'#ffc23d'],[.36,'#fff6d2']]){g.beginPath();g.moveTo(x-13*r*s,y);g.quadraticCurveTo(x-17*r*s,y-22*r*s,x+w,y-(50+Math.sin(t*27+k)*5)*r*s);g.quadraticCurveTo(x+17*r*s,y-22*r*s,x+13*r*s,y);g.quadraticCurveTo(x,y+9*r*s,x-13*r*s,y);g.fillStyle=c;g.fill()}}
function room(k,t,u){const R=RM[k],L=-256,Q=256,top=-506,C={A:[104,58,52],G:[74,86,58],P:[96,72,54],F:[78,68,104]}[k];g.save();g.translate(R.x,R.y);g.beginPath();g.rect(L-14,top-12,Q-L+28,-top+26);g.clip();
  for(let i=0;i<9;i++){const x=L-14+i*60;g.fillStyle=rgb(C.map(v=>v*(.86+.24*rnd('wl',k,i))));g.fillRect(x,top-12,61,540);g.fillStyle='rgba(10,8,20,.45)';g.fillRect(x,top-12,4,540)}
  const F=g.createLinearGradient(0,-26,0,14);F.addColorStop(0,'#5b3d28');F.addColorStop(1,'#33211a');g.fillStyle=F;g.fillRect(L-14,-22,540,40);g.fillStyle='#0b0d18';g.fillRect(L-14,-26,540,6);
  // window
  const wx=-R.o*84,d=day(t);g.fillStyle='#0b0d18';g.fillRect(wx-62,-392,124,130);g.fillStyle=rgb(mc([26,36,78],[255,206,130],d));g.fillRect(wx-52,-382,104,110);if(d<.5){g.fillStyle='#dfe8ff';g.beginPath();g.arc(wx+20,-350,13,0,7);g.fill()}g.fillStyle='#4a3020';g.fillRect(wx-4,-382,8,110);g.fillRect(wx-52,-331,104,8);
  if(k==='F')WBOARDS.forEach((b,i)=>{if(u>=b[0]-.7){g.save();g.translate(wx,b[1]+16);g.rotate(b[2]);wood(g,-82,-15,164,32,i);g.restore()}});
  // door
  const dx=R.o*168,o=sm(u,...OPEN[k]),sh=k==='F'?Math.max(0,...BANG.slice(0,4).map(q=>bump(t,q,.3)))*Math.sin(t*90)*7:0;g.fillStyle='#0b0d18';g.fillRect(dx-76,-316,152,300);g.fillStyle='#020208';g.fillRect(dx-66,-306,132,286);
  if(o<1||1){const w=132*(1-o*.86);g.save();g.translate(dx+R.o*66+sh,0);g.scale(-R.o,1);g.fillStyle='#6d4526';g.beginPath();g.moveTo(0,-306);g.lineTo(w,-306-o*18);g.lineTo(w,-20+o*18);g.lineTo(0,-20);g.closePath();g.fill();g.lineWidth=6;g.strokeStyle='#0b0d18';g.stroke();g.fillStyle='rgba(20,10,4,.4)';for(const q of[.33,.66])g.fillRect(w*q,-300,4,276);g.fillStyle='#e8c25a';g.beginPath();g.arc(w*.86,-160,8*(1-o*.6),0,7);g.fill();g.restore()}
  if(k==='F')BOARDS.forEach((b,i)=>{if(u>=b[0]-.7){g.save();g.translate(dx+sh*.6,b[1]);g.rotate(b[2]);wood(g,-86,-18,172,36,i);g.restore()}});
  g.restore()}
function shell(t,u){const b='#3a2618',wall=(x,y,w,h)=>{g.fillStyle='#0b0d18';g.fillRect(x-4,y-4,w+8,h+8);g.fillStyle=b;g.fillRect(x,y,w,h);g.fillStyle='rgba(255,220,170,.12)';g.fillRect(x,y,w,5)};
  wall(-540,-540,1080,22);wall(-540,-3,1080,20);wall(-540,540,1080,24);wall(-548,-540,22,1100);wall(526,-540,22,1100);wall(-10,-540,20,556);
  if(u<PULL)wall(-10,16,20,530);else{wall(-10,16,20,196);wall(-10,474,20,70);g.fillStyle='#a5713f';g.strokeStyle='#0b0d18';g.lineWidth=5;for(let i=0;i<7;i++)for(const s of[0,1]){const y=s?474:212,x=-12+i*4;g.beginPath();g.moveTo(x,y);g.lineTo(x+2,y+(s?-1:1)*(10+rnd('sp',i,s)*26));g.lineTo(x+7,y);g.fill()}}
  wall(-575,-580,1150,44)}
function eyes(x,y,s,a,t,blink=0){if(a<=0||s<=0)return;g.save();g.globalAlpha=a;for(const k of[-1,1]){const G=g.createRadialGradient(x+k*22*s,y,2,x+k*22*s,y,46*s);G.addColorStop(0,'rgba(255,60,30,.7)');G.addColorStop(1,'rgba(255,40,20,0)');g.fillStyle=G;g.fillRect(x+k*22*s-46*s,y-46*s,92*s,92*s);const h=(1-blink)*11*s;g.fillStyle='#ffe9a8';g.beginPath();g.moveTo(x+k*8*s,y+h*.7);g.quadraticCurveTo(x+k*24*s,y-h*1.5,x+k*42*s,y-h*1.2);g.quadraticCurveTo(x+k*30*s,y+h*1.4,x+k*8*s,y+h*.7);g.fill();g.fillStyle='#c01410';g.beginPath();g.ellipse(x+k*25*s,y-h*.1,3.4*s,h*.8,0,0,7);g.fill()}g.restore()}
// the thing: smoke with eyes; no body is ever shown
function beast(k,u,t){const R=RM[k],dx=R.x+R.o*168;if(k==='F')return;const o=sm(u,...OPEN[k]);if(o<=0)return;const e=EAT[k];if(k!=='P'&&u>e+.05)return;const tgt=k==='P'?(u>PULL?[-60,R.y-190]:[R.x-40,R.y-210]):[R.x+(k==='A'?70:-100),R.y-190],go=k==='P'?sm(u,22.45,23.15):Math.pow(cl((u-e+.42)/.42),2.2),x=mix(dx,tgt[0],go),y=mix(R.y-205,tgt[1],go),s=mix(.85,k==='P'?1.7:2.6,go),gone=k==='P'?1-sm(u,23.7,24.3):1;
  g.save();g.beginPath();g.rect(R.x-268,R.y-520,536,532);g.clip();g.fillStyle=`rgba(2,2,8,${.93*gone})`;for(let i=0;i<34;i++){const q=rnd('be',i),a=rnd('bf',i)*6.28+t*(i%2?.8:-.7),r=(30+q*120)*(.35+go*1.25)*o;g.beginPath();g.arc(mix(dx,x,rnd('bg',i))+Math.cos(a)*r*.6,mix(R.y-150,y,rnd('bg',i))+Math.sin(a)*r,(34+rnd('bh',i)*46)*(.4+go*1.1)*o,0,7);g.fill()}
  // fingers of smoke reaching ahead
  if(go>.05)for(let i=0;i<5;i++){const a=(i-2)*.32+(R.o<0?0:Math.PI),l=(90+rnd('bk',i)*70)*go*s*.7;g.lineCap='round';g.strokeStyle=`rgba(2,2,8,${.95*gone})`;g.lineWidth=20*go;g.beginPath();g.moveTo(x,y+60);g.quadraticCurveTo(x+Math.cos(a)*l*.6,y+40+Math.sin(a)*l*.6-20,x+Math.cos(a)*l,y+50+Math.sin(a)*l);g.stroke()}g.restore();
  eyes(x,y,s,Math.min(1,o*1.6)*gone,t,bump(u,OPEN[k][1]+.15,.14)>0?.9:0)}
function dark(k,u,t,src){const R=RM[k],dead=u>EAT[k],d=day(t),L=k==='P'&&u>PULL?0:flame(k,u)[0];let base=dead?.93:k==='P'&&u>OUTP?.62:.56;if(k==='A'&&u>OUTA)base=dead?.93:.6;base=mix(base,dead?.34:.12,d);
  g.save();g.beginPath();g.rect(R.x-268,R.y-520,536,534);g.clip();if(L>.01){const r=(k==='A'?560:390)*(.55+.45*L),G=g.createRadialGradient(src[0],src[1],10,src[0],src[1],r);G.addColorStop(0,`rgba(5,5,18,${base*(1-L)})`);G.addColorStop(.35,`rgba(5,5,18,${mix(base,base*.2,L)})`);G.addColorStop(1,`rgba(5,5,18,${base+(1-d)*.12})`);g.fillStyle=G;g.fillRect(R.x-270,R.y-522,540,540);const O=g.createRadialGradient(src[0],src[1],4,src[0],src[1],r*.8);O.addColorStop(0,`rgba(255,170,70,${.42*L*(1-d)})`);O.addColorStop(1,'rgba(255,120,40,0)');g.globalCompositeOperation='lighter';g.fillStyle=O;g.fillRect(R.x-270,R.y-522,540,540);g.globalCompositeOperation='source-over'}else{g.fillStyle=`rgba(6,8,26,${base})`;g.fillRect(R.x-270,R.y-522,540,540)}
  if(d>0){const wx=R.x-R.o*84;g.globalCompositeOperation='lighter';g.fillStyle=`rgba(255,190,110,${.2*d*(k==='F'?.6:1)})`;g.beginPath();g.moveTo(wx-52,R.y-382);g.lineTo(wx+52,R.y-382);g.lineTo(wx+R.o*200+80,R.y);g.lineTo(wx+R.o*200-130,R.y);g.closePath();g.fill();g.globalCompositeOperation='source-over'}
  if(dead&&d<.3){const s=(u*.45+(k==='A'?0:.4))%1;eyes(R.x+(k==='A'?-60:70),R.y-230,.8,(s<.55?1:0)*(1-d*3)*.8,t,s>.27&&s<.3?.9:0)}g.restore()}
function icons(k,u){const R=RM[k],n=used(k,u);for(let i=0;i<5;i++){const x=R.x-(R.o<0?-120:-120)+i*24-10,y=R.y-446,on=i>=n;g.lineCap='round';g.strokeStyle='#0b0d18';g.lineWidth=11;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-30);g.stroke();g.strokeStyle=on?'#f0d4a0':'#4a4350';g.lineWidth=5;g.stroke();g.fillStyle='#0b0d18';g.beginPath();g.arc(x,y-34,9.5,0,7);g.fill();g.fillStyle=on?'#ff4a35':'#2a2630';g.beginPath();g.arc(x,y-34,6.5,0,7);g.fill()}}
function chips(x,y,at0,u,n,s,T,col){const d=(u-at0)/T;if(d<0||d>1)return;for(let i=0;i<n;i++){const vx=(rnd('cx1',at0,i)-.35)*760*s,vy=-(100+rnd('cy1',at0,i)*520)*s,e=d*T;g.save();g.globalAlpha=1-d*d;g.translate(x+vx*e,y+(rnd('cz',at0,i)-.5)*200*s+vy*e+1100*e*e);g.rotate(d*9*(i%2?1:-1)+i);g.fillStyle='#0b0d18';g.fillRect(-20*s,-8*s,40*s,16*s);g.fillStyle=col;g.fillRect(-16*s,-5*s,32*s,10*s);g.restore()}}
const headOf=(f,j)=>[f.x+j.head[0]*f.dir,f.y+j.head[1]];
const SAY=[['BURN IT ALL!','A',3.9,5.3,'#ff9a86'],['MINE.','G',4.7,5.9,'#d4ee9a'],['COWARD!','A',6.2,7.7,'#ff9a86'],["I'M SAVING THEM.",'G',11.5,13,'#d4ee9a'],['PLEASE HOLD...','F',15.8,17.4,'#cdbcff'],['LAST ONE.','P',19.2,20.4,'#ffc48a'],['GOT YOU.','F',23.6,24.7,'#cdbcff']];
function renderFrame(t){t=cl(t,0,DUR-1e-4);T0=t;WARM=0;const c=cam(t),u=wt(t),d=day(t);
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;outside(t);g.save();g.translate(540,FOCUS);g.scale(c.z,c.z);g.translate(-c.x,-c.y);trees(t);
  for(const k in RM)room(k,t,u);
  const FG={A:anger(u),G:greed(u),F:fear(u),P:patience(u)},J={};shell(t,u);
  // FEAR's match stands on a stool while the hands are busy
  const st=[RM.F.x-10,RM.F.y];{const X=RM.F.x+(u>17.8?120:-150);st[0]=X;limb(g,[[X-26,st[1]-22],[X-20,st[1]-74]],8,'#6b4524');limb(g,[[X+26,st[1]-22],[X+20,st[1]-74]],8,'#6b4524');wood(g,X-38,st[1]-86,76,14,1)}
  const src={A:[0,0],G:[0,0],P:[0,0],F:[st[0],st[1]-128]};
  for(const k of'AGFP'){const f=FG[k];if(f.hide){J[k]=joints(f);continue}J[k]=drawFig(g,f,t,k==='P'?.1:0);const h=[f.x+J[k].ar[1][0]*f.dir,f.y+J[k].ar[1][1]];if(k==='A'||k==='P')src[k]=[h[0]+4*f.dir,h[1]-44]}
  if(u>EATG){matchbox(RM.G.x-60,RM.G.y-28,0);for(let i=0;i<5;i++){const x=RM.G.x-10+i*30,y=RM.G.y-26+(i%2)*8;limb(g,[[x,y],[x+22,y-4+(i%3)*5]],4,'#e8c890');g.fillStyle='#e0332e';g.beginPath();g.arc(x+25,y-4+(i%3)*5,6,0,7);g.fill()}}
  if(u>EATA)for(let i=0;i<5;i++)limb(g,[[RM.A.x-20+i*28,RM.A.y-24],[RM.A.x+i*28,RM.A.y-29+(i%3)*4]],4,'#2a2630');
  for(const k in RM)dark(k,u,t,src[k]);
  for(const k of'AGP')beast(k,u,t);
  // flames sit above the darkness
  for(const k of'AP'){const f=FG[k];if(f.hide)continue;const[L,p]=flame(k,u),h=[f.x+J[k].ar[1][0]*f.dir,f.y+J[k].ar[1][1]];if(L>0){const n=k==='A'?5:1;for(let i=0;i<n;i++){const a=n>1?(i-2)*.24:.1*f.dir,l=n>1?44:mix(44,20,p),q=[h[0]+Math.sin(a)*l,h[1]-Math.cos(a)*l];limb(g,[h,q],4,'#f0d4a0');fire(q[0],q[1]+4,(n>1?1.5+.4*Math.sin(t*9+i):.95)*L,t,i)}}
    else if(k==='P'&&u>=OUTP&&u<OUTP+1.2){const q=u-OUTP;g.strokeStyle=`rgba(190,196,220,${.6*(1-q/1.2)})`;g.lineWidth=6;g.beginPath();for(let i=0;i<9;i++)g.lineTo(h[0]+Math.sin(i*.9+t*4)*i*1.6,h[1]-26-i*14-q*40);g.stroke()}}
  if(u<27.5){const[L,p]=flame('F',u);if(L>0){const l=mix(44,18,p),y=st[1]-86;limb(g,[[st[0],y],[st[0],y-l]],4,'#f0d4a0');fire(st[0],y-l+4,.95*L*(1-d),t,3)}}
  if(u>=OUTA&&u<OUTA+1){const h=headOf(FG.A,J.A),q=u-OUTA;for(let i=0;i<9;i++){g.fillStyle=`rgba(150,150,170,${.4*(1-q)})`;g.beginPath();g.arc(h[0]+40+(rnd('sm',i)-.5)*90,h[1]-20-q*110-rnd('sn1',i)*50,12+q*26,0,7);g.fill()}}
  // boards over the hole
  if(u>=23.75){const b=Math.max(0,...BANG.slice(4).map(q=>bump(t,q,.3)))*Math.sin(t*90)*6;for(const[at0,y,r]of[[23.75,270,.05],[23.95,345,-.06],[24.2,420,.04]])if(u>=at0){g.save();g.translate(14+b,y);g.rotate(Math.PI/2+r);wood(g,-88,-22,176,38,Math.round(y));g.restore()}}
  chips(6,345,PULL,u,26,1,.9,'#a5713f');NAIL.forEach(q=>{if(u>=q&&u<q+.3){const b=q>20?[20,300]:q<8.5?[RM.F.x+168,RM.F.y+BOARDS.find(z=>z[0]===q)[1]]:[RM.F.x-84,RM.F.y-330];chips(b[0],b[1],q,u,5,.4,.3,'#ffd98a')}});
  BANG.forEach(q=>chips(q<20?RM.F.x+168:14,q<20?RM.F.y-170:345,q,u,6,.4,.4,'#c9a06a'));
  for(const k in RM)icons(k,u);
  g.restore();
  const V=g.createRadialGradient(540,960,540,540,960,1230);V.addColorStop(0,'rgba(4,4,14,0)');V.addColorStop(1,`rgba(4,4,14,${mix(.75,.4,d)})`);g.fillStyle=V;g.fillRect(0,0,W,H);
  const bl=Math.max(...[EATA,EATG].map(q=>u>=q&&u<q+.32?1-Math.max(0,(u-q-.18)/.14):0),t>1.9&&t<CUT?1:0);if(bl>0){g.fillStyle=`rgba(2,2,8,${bl})`;g.fillRect(0,0,W,H)}
  const fl=Math.max(bump(t,CUT,.25)*.8,bump(t,PULL,.22)*.75,bump(t,4,.2)*.35,bump(t,DAWN+.2,.7)*.45);if(fl>0){g.fillStyle=`rgba(255,238,205,${fl})`;g.fillRect(0,0,W,H)}
  const red=Math.max(bump(t,EATA+.2,.6),bump(t,EATG+.2,.6));if(red>0){g.fillStyle=`rgba(255,20,10,${.28*red})`;g.fillRect(0,0,W,H)}
  g.save();g.globalAlpha=.42;g.font='600 32px Inter,"DejaVu Sans",sans-serif';g.textAlign='center';g.fillStyle='#ffffff';g.fillText('@TheOrangeScarfAnimated',540,1580);g.restore();
  const NM={A:['ANGER','#ff7f68'],G:['GREED','#bfe27a'],F:['FEAR','#c3aeff'],P:['PATIENCE','#ffb066']};
  for(const k of'AGFP'){const f=FG[k],h=headOf(f,J[k]),up=k==='G'?98:k==='A'?82:54+(k==='F'?50*sm(t,DAWN,DAWN+.5):0);
    if(f.hide){const x=RM[k].x,y=RM[k].y-120;if(u>EAT[k]+.35&&c.z<1.3){label(NM[k][0],x,y,c,.55,'#8a8798');const X=540+(x-c.x)*c.z,Y=FOCUS+(y-c.y)*c.z-14;g.strokeStyle='#e0332e';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(X-86,Y+6);g.lineTo(X+86,Y-6);g.stroke()}continue}
    label(NM[k][0],h[0],h[1]-up,c,k==='P'&&u>PULL-.1&&u<23.9?0:1,NM[k][1]);const sayN=t>=CUT&&SAY.find(q=>q[1]===k&&t>=q[2]&&t<q[3]);
    if(sayN){const p=cl((t-sayN[2])/.15)*cl((sayN[3]-t)/.15),sx=540+(h[0]-c.x)*c.z,sy=FOCUS+(h[1]-c.y)*c.z;g.save();g.globalAlpha=p;g.font='800 46px Inter,"DejaVu Sans",sans-serif';g.textAlign='center';const w=g.measureText(sayN[0]).width/2+24,X=cl(sx,w+24,W-w-24),Y=Math.max(520,sy-up*c.z-64);g.fillStyle='rgba(8,8,20,.94)';g.strokeStyle=sayN[4];g.lineWidth=4;g.beginPath();g.roundRect(X-w,Y-48,w*2,70,18);g.fill();g.stroke();g.fillStyle=sayN[4];g.fillText(sayN[0],X,Y+3);g.restore()}}
  const qa=1-sm(t,DAWN+.1,DAWN+.4);
  if(qa>0){const G=g.createLinearGradient(0,150,0,460);G.addColorStop(0,`rgba(5,5,16,${.95*qa})`);G.addColorStop(.8,`rgba(5,5,16,${.85*qa})`);G.addColorStop(1,'rgba(5,5,16,0)');g.fillStyle=G;g.fillRect(0,0,W,460);
    const line=(parts,y,size,sw,sc=1)=>{g.save();g.globalAlpha=qa;g.translate(540,y);g.scale(sc,sc);g.font='800 '+size+'px Inter,"DejaVu Sans",sans-serif';g.letterSpacing='0px';g.textAlign='left';g.lineJoin='round';g.lineWidth=sw;g.strokeStyle='#080a18';const X=-parts.reduce((a,q)=>a+g.measureText(q[0]).width,0)/2;let x=X;for(const q of parts){g.strokeText(q[0],x,0);x+=g.measureText(q[0]).width}x=X;for(const q of parts){g.fillStyle=q[1];g.fillText(q[0],x,0);x+=g.measureText(q[0]).width}g.restore()};
    line([['WHO ','#ffffff'],['SURVIVES THE NIGHT?','#ff5a45']],285,72,19);line([[clock(u),u>OUTP?'#ff5a45':'#ffe2a8']],368,62,15,1+.3*bump(t,CUT,.4))}
  const endT=(txt,y,at0,col,size=77)=>{const p=cl((t-at0)/.35);if(p<=0)return;g.save();g.translate(540,y);const k=mix(.7,1,back(p));g.scale(k,k);g.globalAlpha=cl(p*2);g.font='800 '+size+'px Inter,"DejaVu Sans",sans-serif';g.textAlign='center';g.letterSpacing='1px';g.lineJoin='round';g.lineWidth=20;g.strokeStyle='#0a0c1c';g.strokeText(txt,0,0);g.fillStyle=col;g.fillText(txt,0,0);g.restore()};
  endT('THEY LAUGHED AT FEAR.',300,26.3,'#ffffff',68);endT('FEAR SURVIVED.',405,27.5,'#c3aeff',84);endT('WHICH ONE ARE YOU?',1490,28.75,'#ffffff')}
window.TIMELINE={frames:DUR*30,fps:30,width:W,height:H};window.renderFrame=renderFrame;
