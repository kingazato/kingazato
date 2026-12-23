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
// ---------- the ground in section ----------
const LAY=[[0,[92,58,44]],[260,[74,47,42]],[640,[58,42,48]],[1100,[46,40,56]],[1560,[36,36,56]],[AQ-60,[26,34,58]]];
const wob=(x,k)=>Math.sin(x*.006+k*2.1)*16+Math.sin(x*.017+k)*7;
function earth(t){LAY.forEach(([y,c],i)=>{g.beginPath();g.moveTo(-2600,3600);for(let x=-2600;x<=3000;x+=80)g.lineTo(x,i?y+wob(x,i):y);g.lineTo(3000,3600);g.closePath();g.fillStyle=rgb(c);g.fill();if(i){g.lineWidth=5;g.strokeStyle='rgba(8,8,18,.45)';g.stroke()}});
  for(let i=0;i<150;i++){const x=-1700+rnd('px',i)*2700,y=60+rnd('py',i)*1950,s=8+rnd('ps',i)*26;g.fillStyle=i%2?'rgba(255,225,200,.07)':'rgba(0,0,0,.2)';g.beginPath();g.ellipse(x,y,s,s*.62,rnd('pr',i)*3,0,7);g.fill()}
  // the water everyone is standing over
  const W0=g.createLinearGradient(0,AQ,0,AQ+520);W0.addColorStop(0,'#2fb4ff');W0.addColorStop(1,'#0a3f8c');g.fillStyle=W0;g.beginPath();g.moveTo(-2600,3600);for(let x=-2600;x<=3000;x+=50)g.lineTo(x,AQ+Math.sin(x*.02+t*2)*7);g.lineTo(3000,3600);g.fill();g.lineWidth=9;g.strokeStyle='#b8ecff';g.stroke();
  // dry surface
  g.strokeStyle='#d18a5a';g.lineWidth=8;g.beginPath();g.moveTo(-2600,3);g.lineTo(3000,3);g.stroke();g.strokeStyle='rgba(20,10,10,.6)';g.lineWidth=5;for(let i=0;i<46;i++){const x=-1700+i*58+rnd('ck',i)*30;g.beginPath();g.moveTo(x,6);g.lineTo(x+(rnd('cl',i)-.5)*30,22+rnd('cm',i)*26);g.stroke()}}
function pit(x,w,d,t){if(d<4)return;g.beginPath();g.moveTo(x-w/2,-4);for(let y=0;y<d;y+=60)g.lineTo(x-w/2+(rnd('pl',x,y)-.5)*14,y);g.lineTo(x-w/2+8,d);g.lineTo(x+w/2-8,d);for(let y=Math.floor(d/60)*60;y>=0;y-=60)g.lineTo(x+w/2+(rnd('pq',x,y)-.5)*14,y);g.lineTo(x+w/2,-4);g.closePath();const G=g.createLinearGradient(0,0,0,Math.max(d,300));G.addColorStop(0,'#2c1d24');G.addColorStop(1,'#120e1a');g.fillStyle=G;g.fill();g.lineWidth=7;g.strokeStyle='#0b0d18';g.stroke()}
function heap(x,s){if(s<=0)return;g.beginPath();g.moveTo(x-46*s,4);g.quadraticCurveTo(x-20*s,-44*s,x,-46*s);g.quadraticCurveTo(x+24*s,-40*s,x+46*s,4);g.closePath();g.lineWidth=7;g.strokeStyle='#0b0d18';g.stroke();g.fillStyle='#7c4c38';g.fill()}
function boulder(x,y,r,k,a){g.save();g.translate(x,y);g.rotate(a);g.beginPath();for(let i=0;i<7;i++){const q=i/7*Math.PI*2,R=r*(.8+.35*rnd('bk',k,i));g.lineTo(Math.cos(q)*R,Math.sin(q)*R)}g.closePath();g.lineJoin='round';g.lineWidth=8;g.strokeStyle='#0b0d18';g.stroke();const v=.85+.35*rnd('bv',k);g.fillStyle=rgb([104*v,86*v,96*v]);g.fill();g.fillStyle='rgba(255,235,215,.16)';g.beginPath();g.ellipse(-r*.2,-r*.35,r*.45,r*.2,-.3,0,7);g.fill();g.restore()}
function rubble(u){if(u<FALL||u>CLAW+1.4)return;for(let i=0;i<30;i++){const row=Math.floor(i/3),x1=SX-56+(i%3)*56+(rnd('rx',i)-.5)*18,y1=1280-118-row*50,s=FALL+i*.032,p=cl((u-s)/.36);if(u<s)continue;let x=x1,y=mix(y1-1000,y1,p*p),r=31+rnd('rr',i)*10,a=rnd('ra',i)*6+(1-p)*4;
    if(u>19.3&&u<CLAW){x+=Math.sin(u*70+i)*3*sm(u,19.3,20);y+=Math.cos(u*63+i)*3*sm(u,19.3,20)}
    if(u>CLAW){const d=u-CLAW,vx=(rnd('vx',i)-.5)*260;x+=cl(vx*d,-50,50);y+=-(620+rnd('vy',i)*620)*d+1500*d*d;a+=d*6*(i%2?1:-1);r*=1-cl((d-.35)/.7);if(r<=1)continue}boulder(x,y,r,i,a)}}
function puff(x,y,at0,u,n,s,T,col='150,120,110'){const d=(u-at0)/T;if(d<0||d>1)return;for(let i=0;i<n;i++){const a=rnd('ba',at0,i)*Math.PI*2,r=(30+110*rnd('br',at0,i))*Math.sqrt(d)*s;g.fillStyle=`rgba(${col},${.42*(1-d)})`;g.beginPath();g.arc(x+Math.cos(a)*r,y+Math.sin(a)*r*.7-40*d*s,(14+26*rnd('bs',at0,i))*s*(.5+d),0,7);g.fill()}}
function spray(x,y,at0,u,dir=-1,col='#a9785c'){const d=(u-at0)/.55;if(d<0||d>1)return;for(let i=0;i<9;i++){const vx=dir*(40+rnd('sv',at0,i)*190),vy=-(160+rnd('sw',at0,i)*300),q=d*.55;g.fillStyle=col;g.globalAlpha=1-d;g.beginPath();g.arc(x+vx*q,y+vy*q+900*q*q,4+rnd('sz',at0,i)*7,0,7);g.fill();g.globalAlpha=1}}
function geyser(t){if(t<GEY)return;const y=crest(t),w=62+Math.sin(t*9)*4;g.beginPath();g.moveTo(SX-w,2080);for(let q=2080;q>y;q-=70)g.lineTo(SX-w+Math.sin(q*.02+t*22)*9,q);g.quadraticCurveTo(SX-w-26,y-6,SX,y-14);g.quadraticCurveTo(SX+w+26,y-6,SX+w,y+40);for(let q=y+70;q<2080;q+=70)g.lineTo(SX+w+Math.sin(q*.021+t*20+2)*9,q);g.closePath();const G=g.createLinearGradient(SX-w,0,SX+w,0);G.addColorStop(0,'#1e8fe8');G.addColorStop(.45,'#9fe4ff');G.addColorStop(1,'#1a7fd6');g.fillStyle=G;g.lineWidth=9;g.strokeStyle='#0b0d18';g.stroke();g.fill();
  g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=7;for(let i=0;i<22;i++){const x=SX-46+rnd('gx',i)*92,q=2050-((rnd('gy',i)*2400+t*2600)%2400);if(q<y+30)continue;g.beginPath();g.moveTo(x,q);g.lineTo(x,q+70);g.stroke()}
  if(t>26.45)for(let i=0;i<70;i++){const T=.9+rnd('dt',i)*.5,q=((t-26.45)/T+rnd('dp',i));if(q<1&&rnd('dp',i)>0&&t<26.45+.05)continue;const p=q%1,vx=(rnd('dv',i)-.5)*620,vy=-(180+rnd('dw',i)*380),e=p*T;g.fillStyle=i%3?'rgba(120,212,255,.9)':'rgba(230,250,255,.95)';g.beginPath();g.arc(SX+(vx>0?w:-w)+vx*e,Math.min(y+10+vy*e+820*e*e,0),4+rnd('dr',i)*8,0,7);g.fill()}
  const f=sm(t,26.7,30.5);if(f>0){g.fillStyle='#2fa8f5';g.strokeStyle='#c4f0ff';g.lineWidth=5;g.beginPath();g.moveTo(SX-w-820*f,4);g.quadraticCurveTo(SX,-24,SX+w+500*f,4);g.lineTo(SX-w-820*f,4);g.fill();g.stroke()}}
const headOf=(f,j)=>[f.x+j.head[0]*f.dir,f.y+j.head[1]];
const SAY=[['NOTHING HERE.','D',3.7,4.9,'#d6f0b8'],['STILL THERE? GIVE UP!','D',9,10.8,'#d6f0b8'],['TOLD YOU.','D',17.9,19.1,'#d6f0b8'],['NO WATER HERE.','D',23.2,24.3,'#d6f0b8']];
function renderFrame(t){t=cl(t,0,DUR-1e-4);T0=t;WARM=0;const c=cam(t),u=wt(t);
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;sky(t,{x:c.x,y:880+(c.y)*.35});{const G=g.createLinearGradient(0,0,0,H);G.addColorStop(0,'rgba(70,10,16,.35)');G.addColorStop(.6,'rgba(190,60,24,.42)');g.fillStyle=G;g.fillRect(0,0,W,H)}
  g.save();g.translate(540,FOCUS);g.scale(c.z,c.z);g.translate(-c.x,-c.y);
  earth(t);HOLES.forEach((q,i)=>{const d=hole(i,u);pit(HX(i),104,d,t)});pit(SX,176,depth(u),t);
  heap(SX+178,Math.min(2.3,.3+depth(u)/900));
  const pa=patience(u),db=doubt(u);
  // lamp light around PATIENCE
  if(pa.y>150){const a=(u>FALL+.6&&u<CLAW?.12:.34)*sm(pa.y,150,400),L=g.createRadialGradient(SX,pa.y-130,20,SX,pa.y-130,330);L.addColorStop(0,`rgba(255,176,90,${a})`);L.addColorStop(1,'rgba(255,150,70,0)');g.fillStyle=L;g.fillRect(SX-340,pa.y-470,680,680)}
  if(u>=HIT&&u<GEY){const a=sm(u,HIT,GEY);g.lineCap='round';for(const[w,col]of[[22,`rgba(60,180,255,${.5*a})`],[7,'#d6f6ff']]){g.lineWidth=w;g.strokeStyle=col;for(let k=0;k<5;k++){const L=cl(a*1.5-k*.1);if(L<=0)continue;g.beginPath();g.moveTo(SX-20,2000);let x=SX-20,y=2000;for(let i=1;i<=4;i++){x+=(k-2)*17*L+(rnd('hx',k,i)-.5)*18;y+=17*L;g.lineTo(x,y)}g.stroke()}}const L=g.createRadialGradient(SX,2010,10,SX,2010,300);L.addColorStop(0,`rgba(90,200,255,${.6*a})`);L.addColorStop(1,'rgba(90,200,255,0)');g.fillStyle=L;g.fillRect(SX-300,1710,600,600)}
  geyser(u);
  const J={P:drawFig(g,pa,t,.5),D:drawFig(g,db,t,.5)},FG={P:pa,D:db};rubble(u);
  // dirt and dust
  for(let k=Math.ceil((u-.6)*2)/2;k<=u;k+=.5){if(k>=2&&k<SNAPS)spray(SX-50,depth(k),k,u,1);if(HOLES.some(q=>k+.25>=q[0]&&k+.25<q[1])){const i=HOLES.findIndex(q=>k+.25>=q[0]&&k+.25<q[1]);spray(HX(i)+40,hole(i,k+.25),k+.25,u,-1)}}
  for(let k=Math.ceil((u-.6)*4)/4;k<=u;k+=.25)if(k>=20.5&&k<HIT)spray(SX-40,depth(k),k,u,k*4%2?1:-1);
  if(u>14.4&&u<FALL+.2)for(let i=0;i<9;i++){const p=(u*1.6+rnd('cr',i))%1;g.fillStyle='#8a7180';g.beginPath();g.arc(SX-70+rnd('cq',i)*140,760+p*520,4+rnd('cs',i)*6,0,7);g.fill()}
  puff(SX,1230,FALL+.35,u,18,1.1,1.6);puff(SX,-20,16.5,u,16,1.3,2.2);puff(SX,1160,CLAW,u,18,1.2,1);puff(SX,-10,26.45,u,16,1.5,.8,'200,235,255');
  if(u>=SNAPS&&u<SNAPS+1.1){const d=u-SNAPS;for(const s of[-1,1]){g.save();g.translate(SX+s*(20+50*Math.min(d,.5)),1190+20-160+(-260*d+700*d*d)*1.0);g.rotate(s*d*7);limb(g,[[-34,0],[34,0]],8,'#a5713f');if(s>0){g.beginPath();g.moveTo(30,-16);g.lineTo(64,-13);g.lineTo(80,0);g.lineTo(64,13);g.lineTo(30,16);g.closePath();g.fillStyle='#9aa6bb';g.strokeStyle='#0b0d18';g.lineWidth=8;g.stroke();g.fill()}g.restore()}}
  g.restore();
  // blowing dust
  for(let i=0;i<46;i++){const x=1200-((rnd('wx',i)*1400+t*(160+rnd('wv',i)*340))%1400),y=rnd('wy',i)*1920;g.fillStyle=`rgba(255,190,140,${.1+.16*rnd('wa',i)})`;g.fillRect(x,y+Math.sin(t*2+i)*14,3+rnd('ww',i)*8,3)}
  const V=g.createRadialGradient(540,960,520,540,960,1230);V.addColorStop(0,'rgba(8,4,12,0)');V.addColorStop(1,'rgba(8,4,12,.78)');g.fillStyle=V;g.fillRect(0,0,W,H);
  const dk=u>FALL+.9&&u<CLAW&&(t<CUT||t<17||t>19.2)?.35*sm(u,FALL+.9,FALL+1.3):0;if(dk>0){g.fillStyle=`rgba(4,3,10,${dk})`;g.fillRect(0,0,W,H)}
  const fl=Math.max(bump(t,CUT,.22)*.9,bump(t,CLAW,.25)*.75,bump(t,GEY,.3)*.85,bump(t,HIT,.15)*.4);if(fl>0){g.fillStyle=`rgba(240,245,255,${fl})`;g.fillRect(0,0,W,H)}
  const red=bump(u,FALL,.6)+bump(u,SNAPS,.35);if(red>0){g.fillStyle=`rgba(255,50,30,${.2*Math.min(1,red)})`;g.fillRect(0,0,W,H)}
  g.save();g.globalAlpha=.4;g.font='600 32px Inter,"DejaVu Sans",sans-serif';g.textAlign='center';g.fillStyle='#fff0e4';g.fillText('@TheOrangeScarfAnimated',540,1560);g.restore();
  const NM={D:['DOUBT','#b9e08a'],P:['PATIENCE','#ffb066']};
  for(const k of'DP'){const f=FG[k],h=headOf(f,J[k]),sayN=t>=CUT&&SAY.find(q=>q[1]===k&&t>=q[2]&&t<q[3]);if(!(k==='P'&&u>FALL+.4&&u<CLAW))label(NM[k][0],h[0],h[1]-(k==='D'?74:56),c,1,NM[k][1]);
    if(sayN){const p=cl((t-sayN[2])/.15)*cl((sayN[3]-t)/.15),sx=540+(h[0]-c.x)*c.z,sy=FOCUS+(h[1]-c.y)*c.z;g.save();g.globalAlpha=p;g.font='800 50px Inter,"DejaVu Sans",sans-serif';g.textAlign='center';const w=g.measureText(sayN[0]).width/2+26,X=cl(sx,w+30,W-w-30),Y=sy-74*c.z-72;g.fillStyle='rgba(12,8,16,.9)';g.strokeStyle=sayN[4];g.lineWidth=4;g.beginPath();g.roundRect(X-w,Y-52,w*2,76,20);g.fill();g.stroke();g.fillStyle=sayN[4];g.fillText(sayN[0],X,Y+3);g.restore()}}
  const qa=1-sm(t,GEY,GEY+.2);
  if(qa>0){const G=g.createLinearGradient(0,150,0,470);G.addColorStop(0,`rgba(12,6,14,${.88*qa})`);G.addColorStop(.7,`rgba(12,6,14,${.75*qa})`);G.addColorStop(1,'rgba(12,6,14,0)');g.fillStyle=G;g.fillRect(0,0,W,470);
    const line=(parts,y,size,sw,sc=1)=>{g.save();g.globalAlpha=qa;g.translate(540,y);g.scale(sc,sc);g.font='800 '+size+'px Inter,"DejaVu Sans",sans-serif';g.letterSpacing='2px';g.textAlign='left';g.lineJoin='round';g.lineWidth=sw;g.strokeStyle='#080a18';const X=-parts.reduce((a,q)=>a+g.measureText(q[0]).width,0)/2;let x=X;for(const q of parts){g.strokeText(q[0],x,0);x+=g.measureText(q[0]).width}x=X;for(const q of parts){g.fillStyle=q[1];g.fillText(q[0],x,0);x+=g.measureText(q[0]).width}g.restore()};
    line([['WHO ','#ffffff'],['FINDS WATER?','#4cc3ff']],288,88,20);line([['DAY ','#ffd9bd'],[''+day(u),u>14.4&&u<20?'#ff4a3a':'#ffffff']],372,64,15,1+.3*bump(t,CUT,.4)+.3*bump(t,HIT,.5))}
  const endT=(txt,y,at0,col)=>{const p=cl((t-at0)/.35);if(p<=0)return;g.save();g.translate(540,y);const k=mix(.7,1,back(p));g.scale(k,k);g.globalAlpha=cl(p*2);g.font='800 77px Inter,"DejaVu Sans",sans-serif';g.textAlign='center';g.letterSpacing='2px';g.lineJoin='round';g.lineWidth=20;g.strokeStyle='#0a0c1c';g.strokeText(txt,0,0);g.fillStyle=col;g.fillText(txt,0,0);g.restore()};
  endT('DOUBT DUG 9 HOLES.',320,27.5,'#b9e08a');endT('PATIENCE DUG ONE.',430,28.5,'#ff9a3d');endT('WHICH ONE ARE YOU?',1430,29.5,'#ffffff')}
window.TIMELINE={frames:DUR*30,fps:30,width:W,height:H};window.renderFrame=renderFrame;
