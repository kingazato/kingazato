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
function bolt(x0,y0,x1,y1,k,a){g.beginPath();g.moveTo(x0,y0);for(let i=1;i<=9;i++)g.lineTo(mix(x0,x1,i/9)+(i<9?(rnd('bo',k,i)-.5)*130:0),mix(y0,y1,i/9));g.lineJoin='round';g.strokeStyle=`rgba(150,190,255,${a*.4})`;g.lineWidth=34;g.stroke();g.strokeStyle=`rgba(255,255,255,${a})`;g.lineWidth=9;g.stroke()}
function label(txt,x,y,c,a,col,sh=0){const s0=540+(x-c.x)*c.z,sx=s0+sh,sy=FOCUS+(y-c.y)*c.z;a*=cl((s0+50)/60)*cl((W+50-s0)/60)*cl((1700-sy)/60);if(a<=0)return;g.save();g.globalAlpha=a;g.font='800 40px Inter,"DejaVu Sans",sans-serif';g.textAlign='center';try{g.letterSpacing='3px'}catch(e){}g.lineJoin='round';g.lineWidth=11;g.strokeStyle='rgba(8,10,22,.9)';const w=g.measureText(txt).width/2+16,X=cl(sx,w+20,W-w-20);g.strokeText(txt,X,sy);g.fillStyle=col;g.fillText(txt,X,sy);g.restore()}
// ---------- the cliff, the beam and the rope ----------
const EDGE=[];for(let i=0;i<=60;i++)EDGE.push([WX+(rnd('e',i)-.5)*34,i*45]);
function cliff(t){rock([...EDGE.map(p=>[p[0],p[1]]),[2200,2700],[2200,0]],t);facets(WX+40,1000,60,2300,'cf',t);facets(WX+30,700,300,1500,'cg',t);
  const c=rockC(t);for(let i=0;i<8;i++){const y=LEDGE-215-i*147,x=WX;g.beginPath();g.moveTo(x+18,y-16);g.lineTo(x-24,y-8);g.lineTo(x-30,y+8);g.lineTo(x+20,y+22);g.closePath();g.lineWidth=6;g.strokeStyle='#0b0d18';g.stroke();g.fillStyle=rgb(c.map(v=>v*1.45));g.fill()}   // holds
  g.beginPath();g.moveTo(WX+30,LEDGE);g.lineTo(270,LEDGE);g.lineTo(290,LEDGE+34);g.lineTo(360,LEDGE+58);g.lineTo(WX+30,LEDGE+110);g.closePath();g.lineWidth=7;g.strokeStyle='#0b0d18';g.stroke();g.fillStyle=rgb(c.map(v=>v*1.25));g.fill();rim(272,WX+10,LEDGE,t);rim(WX,2000,0,t);
  // beam with brace
  limb(g,[[WX+90,-6],[WX+90,-120]],26,'#6b4524');limb(g,[[WX+90,-52],[120,-52]],14,'#5d3b1e');wood(g,-50,-86,WX+190,34,2);limb(g,[[WX+80,-8],[WX-60,-60]],14,'#7a4f2a')}
function cord(a,b,w=11){const d=Math.hypot(b[0]-a[0],b[1]-a[1]),A=Math.atan2(b[1]-a[1],b[0]-a[0]);if(d<2)return;g.save();g.translate(...a);g.rotate(A);g.lineCap='round';g.strokeStyle='#0b0d18';g.lineWidth=w+8;g.beginPath();g.moveTo(0,0);g.lineTo(d,0);g.stroke();g.strokeStyle='#c79a5b';g.lineWidth=w;g.stroke();g.strokeStyle='rgba(80,48,18,.75)';g.lineWidth=3;g.beginPath();for(let x=4;x<d-6;x+=13){g.moveTo(x,-w/2);g.lineTo(x+8,w/2)}g.stroke();g.restore()}
const F0=44,F1=118;
function rope(t){const n=strands(t),A=at(0,t);g.lineCap='round';limb(g,[[-13,-70],[13,-70],[13,-48],[-13,-48],[-13,-70]],9,'#c79a5b');
  cord(A,at(F0,t));                                                                    // knot side
  const end=t<CUT?985:330;
  if(n>0){const a=at(F0,t),b=at(F1,t);cord(b,at(end,t));
    for(let i=0;i<6;i++){const o=(i-2.5)*5.2,al=i<n;g.lineWidth=al?5.5:4;
      if(al)for(const[c,w]of[['#0b0d18',9],[n<3?'#ffb35e':'#d9ad6c',5]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(a[0]+o*.6,a[1]);g.quadraticCurveTo((a[0]+b[0])/2+o*(1.6-.18*n),(a[1]+b[1])/2,b[0]+o*.6,b[1]);g.stroke()}
      else{const q=STR[5-i],d=cl((t-q)/.25),cu=14+10*rnd('cu',i),s=i%2?1:-1;g.strokeStyle='#b98a4c';g.lineWidth=4;g.beginPath();g.moveTo(a[0]+o*.6,a[1]);g.quadraticCurveTo(a[0]+o+s*cu*d,a[1]+18,a[0]+o+s*cu*1.5*d,a[1]+mix(36,6,d));g.moveTo(b[0]+o*.6,b[1]);g.quadraticCurveTo(b[0]+o-s*cu*d,b[1]-18,b[0]+o-s*cu*1.5*d,b[1]-mix(36,4,d));g.stroke()}}}
  else for(let i=0;i<6;i++){const o=(i-2.5)*5;g.strokeStyle='#b98a4c';g.lineWidth=4;g.beginPath();g.moveTo(A[0]+o*.5,A[1]+F0);g.quadraticCurveTo(o*1.5,A[1]+F0+16,o*2.6+Math.sin(t*2+i)*2,A[1]+F0+28);g.stroke()}
  if(t>=CUT&&t<CUT+2){const d=t-CUT,y=at(335,CUT)[1]+d*90+d*d*640;cord([d*22+Math.sin(d*9)*24,y],[d*22,y+230]);cord([d*22,y+230],[d*22+Math.sin(d*7)*40,y+640])}
  if(t>=SNAP&&t<SNAP+2){const d=t-SNAP,y=at(F1,SNAP)[1]+d*150+d*d*980;cord([d*46+Math.sin(d*11)*40,y-60],[d*46,y+30]);cord([d*46,y+30],[d*46-Math.sin(d*8)*60,y+220])}}
function fx(t){const burst=(x,y,at0,col,n=9,s=1,T=.5)=>{const d=(t-at0)/T;if(d<0||d>1)return;for(let i=0;i<n;i++){const a=rnd('ba',at0,i)*Math.PI*2,r=(24+70*rnd('br',at0,i))*d*s;g.fillStyle=`rgba(${col},${.8*(1-d)})`;g.beginPath();g.arc(x+Math.cos(a)*r,y+Math.sin(a)*r+60*d*d,(3+5*rnd('bs',at0,i))*s*(1-d*.5),0,7);g.fill()}};
  STR.forEach(q=>{const p=at(80,t);burst(p[0],p[1],q,'255,214,140',14,.8)});KICKS.forEach(q=>{const p=at(556,t);burst(p[0],p[1],q,'255,255,255',8,.8,.25)});
  if(t>20&&t<CUT+.4){const p=at(335,t);for(let i=0;i<5;i++)burst(p[0],p[1],20+i*.26,'255,214,140',6,.6,.3);burst(p[0],p[1],CUT,'255,240,200',18,1.3)}
  if(t>13.2&&t<GRAB+.3)for(let q=13.25;q<GRAB;q+=.09){const p=(q-13.25)/(GRAB-13.25);burst(WX-6,mix(1135,1565,p*(.5+.5*p))-220,+q.toFixed(2),'190,196,220',4,1,.45)}
  burst(330,LEDGE,GRAB,'255,255,255',16,1.6);if(t>GRAB&&t<GRAB+.5){const d=(t-GRAB)/.5;g.strokeStyle=`rgba(255,170,80,${1-d})`;g.lineWidth=14*(1-d);g.beginPath();g.arc(330,LEDGE,40+320*d,0,7);g.stroke()}
  if(t>=29&&t<33.2)for(let i=0;i<8;i++)burst(WX-10,LEDGE-(i+1)*147-140,+(29.33+i*.5).toFixed(2),'190,196,220',6,.8,.4)}
const headOf=(f,j)=>{const x=j.head[0]*f.dir,y=j.head[1]+120,r=f.rot||0;return[f.x+x*Math.cos(r)-y*Math.sin(r),f.y-120+x*Math.sin(r)+y*Math.cos(r)]};
const SAY=[['LET GO!','E',2.35,4.7,'#ffb0a0'],["I CAN'T...",'F',5.35,6.9,'#cdbcff'],['STOP!','E',9.6,10.6,'#ffb0a0'],['WEAK!','E',15.7,17,'#ffb0a0'],["LET GO. I'LL CATCH YOU.",'P',17.5,18.7,'#ffc48a'],["I CAN'T...",'F',18.45,19.4,'#cdbcff'],['ONLY ONE.','E',19.9,21.2,'#ffb0a0'],['I WIN!','E',23.5,24.5,'#ffb0a0']];
function renderFrame(t){t=cl(t,0,DUR-1e-4);T0=t;WARM=0;const c=cam(t),s=storm(t),wind=.8;
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;sky(t,{x:c.x,y:880+(c.y-500)*.8});
  const BO=[14.6,27,29];BO.forEach((q,i)=>{if(t>=q&&t<q+.28){g.save();bolt([180,860,240][i],-60,[320,760,120][i],1000,Math.floor(t*15)+i,1-(t-q)*3);g.restore()}});
  g.save();g.translate(540,FOCUS);g.scale(c.z,c.z);g.translate(-c.x,-c.y);
  cliff(t);const fe=fear(t),eg=ego(t),pa=patience(t);
  const fall=t>=CUT&&t<CUT+2?1:0;rope(t);
  const J={F:fe.hide?joints(fe):drawFig(g,fe,t,wind),E:eg.hide?joints(eg):drawFig(g,eg,t,wind),P:drawFig(g,pa,t,wind)},FG={E:eg,F:fe,P:pa};fx(t);
  if(t>15&&t<17)for(let i=0;i<4;i++){const q=(t-15.1-i*.4)/.9,h=headOf(eg,J.E);if(q<0||q>1)continue;g.save();g.globalAlpha=Math.sin(q*Math.PI);g.font='800 50px Inter,sans-serif';g.lineWidth=11;g.lineJoin='round';g.strokeStyle='#0b0d18';g.fillStyle='#ffb0a0';g.translate(h[0]-150-q*50-i%2*40,h[1]+40-q*80);g.rotate(i%2?.2:-.2);g.strokeText('HA',0,0);g.fillText('HA',0,0);g.restore()}
  const F=g.createLinearGradient(0,1480,0,2050),fc=mc([30,30,70],[26,31,46],s);F.addColorStop(0,rgb(fc,0));F.addColorStop(1,rgb(fc,1));g.fillStyle=F;g.fillRect(-1700,1480,5200,2400);
  for(let i=0;i<12;i++){g.fillStyle=rgb(mc(fc,[255,255,255],.12),.16);g.beginPath();g.ellipse(((rnd('f',i)*2600+t*(18+i*3))%2600)-900,1780+rnd('g',i)*230,260,46,0,0,7);g.fill()}
  g.restore();
  const slow=(t>JUMP&&t<13.25)||(t>CUT&&t<22.6)||(t>SNAP&&t<28)?.35:1;g.lineCap='round';g.strokeStyle=`rgba(190,210,255,${.34*s})`;g.lineWidth=3;g.beginPath();for(let i=0;i<170;i++){const y=((rnd('ry',i)*2100+t*2300*(.7+.6*rnd('rv',i)))%2100)-90,x=((rnd('rx',i)*1500-y*.32+3000)%1500)-100;g.moveTo(x,y);g.lineTo(x-20*slow-6,y+62*slow+12)}g.stroke();
  const V=g.createRadialGradient(540,960,560,540,960,1250);V.addColorStop(0,'rgba(5,6,18,0)');V.addColorStop(1,'rgba(5,6,18,.72)');g.fillStyle=V;g.fillRect(0,0,W,H);
  const fl=Math.max(bump(t,GRAB,.25)*.8,bump(t,SNAP,.25)*.6,bump(t,29,.3)*.5,bump(t,CUT,.12)*.4);if(fl>0){g.fillStyle=`rgba(235,242,255,${fl})`;g.fillRect(0,0,W,H)}
  const red=bump(t,3,.3)+bump(t,6.5,.3)+bump(t,11,.4)+bump(t,24.9,.4);if(red>0){g.fillStyle=`rgba(255,60,40,${.16*Math.min(1,red)})`;g.fillRect(0,0,W,H)}
  g.save();g.globalAlpha=.4;g.font='600 32px Inter,"DejaVu Sans",sans-serif';g.textAlign='center';g.fillStyle='#dfe6ff';g.fillText('@TheOrangeScarfAnimated',540,1560);g.restore();
  // names, then lines
  const close=(t>10.74&&t<11.48)||(t>24.64&&t<25.28);const NM={E:['EGO','#ff8f78'],F:['FEAR','#c3aeff'],P:['PATIENCE','#ffb066']};
  if(!close)for(const k of'EFP'){const f=FG[k],h=headOf(f,J[k]);let a=k==='E'?(t<SNAP?1:0):k==='F'?(t<CUT?1:0):(t>JUMP&&t<16.8?0:t>33.6?1-sm(t,33.6,34):1);
    const sayN=SAY.find(q=>q[1]===k&&t>=q[2]&&t<q[3]);if(sayN){const p=cl((t-sayN[2])/.15)*cl((sayN[3]-t)/.15),sx=540+(h[0]-c.x)*c.z,sy=FOCUS+(h[1]-c.y)*c.z,wd=sayN[0].length*15+50;g.save();g.globalAlpha=p;g.font='800 46px Inter,"DejaVu Sans",sans-serif';g.textAlign='center';g.lineJoin='round';const w=g.measureText(sayN[0]).width/2+26,X=cl(k==='P'?sx-w*.2:sx+w+60*c.z,w+30,W-w-30),Y=k==='P'?sy-120*c.z:sy-10;g.fillStyle='rgba(8,10,24,.88)';g.strokeStyle=sayN[4];g.lineWidth=4;g.beginPath();g.roundRect(X-w,Y-50,w*2,72,20);g.fill();g.stroke();g.fillStyle=sayN[4];g.fillText(sayN[0],X,Y+2);g.restore()}
    const side=f.dir>0?0:0;label(NM[k][0],h[0]-(k==='P'&&t>16.8?0:0),h[1]-(k==='E'?78:k==='P'&&t>16.8?52:0),c,a*(k==='P'&&sayN?0:1),NM[k][1],k==='E'||(k==='P'&&t>16.8)?0:-(k==='P'?150:110)*Math.max(1,c.z*.8))}
  const n=strands(t),qa=(t>JUMP&&t<15.2?1-sm(t,JUMP,JUMP+.2)+sm(t,14.9,15.2):t>CUT&&t<23.5?1-sm(t,CUT,CUT+.2)+sm(t,23.2,23.5):t>SNAP?1-sm(t,SNAP,SNAP+.2):1);
  if(qa>0){const G=g.createLinearGradient(0,150,0,470);G.addColorStop(0,`rgba(7,9,22,${.88*qa})`);G.addColorStop(.7,`rgba(7,9,22,${.8*qa})`);G.addColorStop(1,'rgba(7,9,22,0)');g.fillStyle=G;g.fillRect(0,0,W,470);const line=(parts,y,size,sw,sc=1)=>{g.save();g.globalAlpha=qa;g.translate(540,y);g.scale(sc,sc);g.font='800 '+size+'px Inter,"DejaVu Sans",sans-serif';g.letterSpacing='2px';g.textAlign='left';g.lineJoin='round';g.lineWidth=sw;g.strokeStyle='#080a18';const X=-parts.reduce((a,q)=>a+g.measureText(q[0]).width,0)/2;let x=X;for(const q of parts){g.strokeText(q[0],x,0);x+=g.measureText(q[0]).width}x=X;for(const q of parts){g.fillStyle=q[1];g.fillText(q[0],x,0);x+=g.measureText(q[0]).width}g.restore()};
    line([['WHO ','#ffffff'],['LETS GO?','#ff9a3d']],288,88,20);line([['ROPE STRANDS: ','#c9d4ff'],[''+n,n<3?'#ff4a3a':'#ffffff']],366,54,14,1+.35*Math.max(0,...STR.map(q=>bump(t,q,.35))))}
  const endT=(txt,y,at0,col)=>{const p=cl((t-at0)/.35);if(p<=0)return;g.save();g.translate(540,y);const k=mix(.7,1,back(p));g.scale(k,k);g.globalAlpha=cl(p*2);g.font='800 77px Inter,"DejaVu Sans",sans-serif';g.textAlign='center';g.letterSpacing='2px';g.lineJoin='round';g.lineWidth=20;g.strokeStyle='#0a0c1c';g.strokeText(txt,0,0);g.fillStyle=col;g.fillText(txt,0,0);g.restore()};
  endT('EGO HELD ON.',330,34.5,'#ff8f78');endT('PATIENCE LET GO.',445,35.5,'#ff9a3d');endT('WHICH ONE ARE YOU?',1430,37,'#ffffff')}
window.TIMELINE={frames:DUR*30,fps:30,width:W,height:H};window.renderFrame=renderFrame;
