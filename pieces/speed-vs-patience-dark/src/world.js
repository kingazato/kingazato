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
function gate(x,y,t,on=1){const h=250,w=150,p=(.8+.2*Math.sin(t*2.4))*on;const G=g.createRadialGradient(x,y-130,20,x,y-130,420);G.addColorStop(0,`rgba(255,214,120,${.6*p})`);G.addColorStop(1,'rgba(255,190,90,0)');g.fillStyle=G;g.fillRect(x-420,y-550,840,840);
  g.beginPath();g.moveTo(x-w/2,y);g.lineTo(x-w/2,y-h+w/2);g.arc(x,y-h+w/2,w/2,Math.PI,0);g.lineTo(x+w/2,y);g.closePath();g.lineWidth=30;g.strokeStyle='#0b0d18';g.stroke();g.lineWidth=20;g.strokeStyle='#7c7090';g.stroke();const D=g.createLinearGradient(0,y-h,0,y);D.addColorStop(0,rgb(mc([26,28,44],[255,246,210],on)));D.addColorStop(1,rgb(mc([14,15,28],[255,198,92],on)));g.fillStyle=D;g.fill()}
let T0=0;
function cliffs(t){
  rock([[-1600,300],[-330,330],[-350,520],[-330,UY+90],[-360,900],[-340,LY],[-1600,LY]],t);facets(-900,-340,360,1200,'lb',t);        // back wall
  rock([[-1600,UY],[0,UY],[-14,UY+52],[-90,UY+92],[-260,UY+110],[-1600,UY+130]],t);facets(-600,-60,UY+20,UY+70,'lu',t);rim(-900,0,UY,t);
  rock([[-1600,LY],[0,LY],[-16,LY+120],[-50,LY+300],[-30,LY+520],[-80,2700],[-1600,2700]],t);facets(-500,-60,LY+40,LY+700,'ll',t);rim(-900,0,LY,t);
  rock([[1780,240],[1840,330],[3400,300],[3400,LY],[1770,LY],[1790,900],[1760,UY]],t);facets(1800,2300,320,1200,'rb',t);
  gate(1690,LY,t);gate(1690,UY,t,t<33.45?1:t<33.6?.2:t<33.72?.8:0);
  rock([[1500,UY],[3400,UY],[3400,UY+130],[1640,UY+110],[1520,UY+60]],t);facets(1540,1900,UY+20,UY+70,'ru',t);rim(1500,2500,UY,t);
  rock([[1500,LY],[3400,LY],[3400,2700],[1590,2700],[1530,LY+500],[1560,LY+280],[1514,LY+110]],t);facets(1570,2100,LY+40,LY+700,'rl',t);rim(1500,2500,LY,t)}
function stones(t){for(let i=0;i<10;i++){const at=ST[i],up=sm(t,at-(i>5?.6:1),at-.12);if(up<=0)continue;const x=i*SG,px=x+SG-44,py=mix(LY+900,LY+66,up);
    for(let k=0;k<11;k++){block(g,px-(k%2)*3,py+k*74,74+(k%2)*6,70,i*20+k)}                                            // pillar stones
    if(t<at)continue;const sq=bump(t,at,.16)*7;
    // corbel arch between pillars
    const c=mc([80,88,118],[160,122,118],WARM);g.beginPath();g.moveTo(x,LY+60);g.lineTo(x+SG,LY+60);g.lineTo(x+SG,LY+150);g.quadraticCurveTo(x+SG-52,LY+78,x+SG/2,LY+76);g.quadraticCurveTo(x+16,LY+78,x-6,LY+140);g.closePath();g.fillStyle=rgb(c);g.fill();g.lineWidth=5;g.strokeStyle='#0b0d18';g.stroke();
    block(g,x+4,LY+sq,SG-8,60,i+77)}}
function planks(t){for(let i=0;i<14;i++){const at=PT[i];if(t<at-.12)continue;const x=i*PL,b=PB(i);let y=deckU(x+50,t),a=(rnd('pa',i)-.5)*.17,ox=0;const n=cl((t-at+.12)/.12);y-=(1-n)*60;a+=(1-n)*.5;
    if(i===6&&t>6.05){const d=t-6.05;for(const s of[-1,1]){if(d>1.6)continue;g.save();g.translate(x+50+s*(26+d*40),y+d*160+d*d*520);g.rotate(s*(.5+d*3.2));wood(g,-26,0,50,20,i);g.restore()}
      if(t<8.23)continue;a=-.16;}
    if(t>b){const d=t-b;if(d>2.6)continue;ox=(rnd('vx',i)-.6)*90*d;y+=d*40+d*d*430;a+=(rnd('va',i)-.5)*6*d}
    else if(t>b-.18&&b<99)y+=rnd('q',i,Math.floor(t*30))*8;
    if(t>16.8&&i<2)a+=.1+i*.16,y+=i*16;
    g.save();g.translate(x+50+ox,y+11);g.rotate(a);wood(g,-54,-11,108,22,i);g.restore();
    if(i===6&&t>8.23&&t<b){g.save();g.translate(x+50,y+6);g.rotate(.34);wood(g,-50,-9,100,17,4);g.restore()}
    if(i%3===1&&t<b){g.strokeStyle='#5d3b1e';g.lineWidth=7;g.beginPath();g.moveTo(x+20,y+22);g.lineTo(x+110,y+64);g.lineTo(x+190,y+26);if(nP(t)>i+1&&t<PB(i+1))g.stroke()}}
  // last plank tumbling after the strike
  if(t>13&&t<15.5){const d=t-13;g.save();g.translate(1370+d*110,480-d*170+d*d*520);g.rotate(d*5);wood(g,-52,-11,104,22,5);g.restore()}}
function cart(t){const x=(t<13?Math.max(-250,patience(t).x-215+(t>1.6?25:0)):mix(500,1110,sm(t,24,28.6)));const y=LY;if(t>28.6&&t<28.9);g.save();g.translate(Math.min(x,1110),y);const r=x/26;
  for(let k=0;k<3;k++)block(g,-52+k*34-(k===2?40:0),-78-(k===2?32:0),46,36,k+40);
  limb(g,[[-62,-46],[62,-46]],14,'#8a5a30');limb(g,[[62,-46],[92,-74]],9,'#8a5a30');for(const w of[-34,34]){g.save();g.translate(w,-19);g.rotate(r);g.beginPath();g.arc(0,0,19,0,7);g.fillStyle='#6b4524';g.fill();g.lineWidth=6;g.strokeStyle='#0b0d18';g.stroke();g.beginPath();g.moveTo(-12,0);g.lineTo(12,0);g.moveTo(0,-12);g.lineTo(0,12);g.lineWidth=4;g.strokeStyle='#d09a62';g.stroke();g.restore()}g.restore()}
// the blue headband left in PATIENCE's hand, later tied to his wrist
function band(t,f,j){if(t<SLIP)return;const h=toWorld(f,j.ar[1]),k=sm(t,22,22.6),n=mix(1,.5,k);g.lineCap=g.lineJoin='round';for(const[c,w]of[['#0b0d18',17],['#22b8ff',9]]){g.strokeStyle=c;g.lineWidth=w*mix(1,.8,k);for(const s of[0,1]){g.beginPath();g.moveTo(...h);for(let i=1;i<=5;i++)g.lineTo(h[0]-i*15*n,h[1]+(i*5+s*i*4+Math.sin(t*8-i+s)*5)*n);g.stroke()}}}
function dust(t){const puff=(x,y,at,col,n=8,s=1)=>{const d=(t-at)/.6;if(d<0||d>1)return;for(let i=0;i<n;i++){const a=rnd('da',at,i)*Math.PI,r=(30+70*rnd('dr',at,i))*d*s;g.fillStyle=`rgba(${col},${.5*(1-d)})`;g.beginPath();g.arc(x+Math.cos(a)*r*1.3,y-Math.sin(a)*r*.6,(7+11*rnd('ds',at,i))*s*(1-d*.4),0,7);g.fill()}};
  const spark=(x,y,at,col)=>{const d=(t-at)/.22;if(d<0||d>1)return;g.strokeStyle=`rgba(${col},${1-d})`;g.lineWidth=5;for(let i=0;i<7;i++){const a=-Math.PI*(i+.5)/7,r=16+50*d;g.beginPath();g.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);g.lineTo(x+Math.cos(a)*(r+18*(1-d)),y+Math.sin(a)*(r+18*(1-d)));g.stroke()}};
  PT.forEach((q,i)=>{puff(i*100+60,UY+20,q,'214,170,120',5,.7);spark(i*100+88,deckU(i*100+80,t)-4,q,'255,236,170')});ST.forEach((q,i)=>{puff(i*150+80,LY+6,q,'190,196,220',10,1.2);if(i<5)[.4,.75].forEach(k=>spark(i*150+36,LY-4,q+k,'255,214,150'))});
  puff(650,UY+30,6.05,'214,170,120',12,1.4);spark(797,LY-10,CATCH,'255,255,255');
  if(t>CATCH&&t<CATCH+.5){const d=(t-CATCH)/.5;g.strokeStyle=`rgba(255,190,110,${1-d})`;g.lineWidth=14*(1-d);g.beginPath();g.arc(797,LY,40+330*d,0,7);g.stroke()}
}
function bolt(x0,y0,x1,y1,k,a){g.beginPath();g.moveTo(x0,y0);for(let i=1;i<=9;i++)g.lineTo(mix(x0,x1,i/9)+(i<9?(rnd('bo',k,i)-.5)*130:0),mix(y0,y1,i/9));g.lineJoin='round';g.strokeStyle=`rgba(150,190,255,${a*.4})`;g.lineWidth=34;g.stroke();g.strokeStyle=`rgba(255,255,255,${a})`;g.lineWidth=9;g.stroke()}
function label(txt,x,y,c,a,col,sh=0){const s0=540+(x-c.x)*c.z,sx=s0+sh,sy=FOCUS+(y-c.y)*c.z;a*=cl((s0+50)/60)*cl((W+50-s0)/60);if(a<=0)return;g.save();g.globalAlpha=a;g.font='800 40px Inter,"DejaVu Sans",sans-serif';g.textAlign='center';try{g.letterSpacing='3px'}catch(e){}g.lineJoin='round';g.lineWidth=11;g.strokeStyle='rgba(8,10,22,.9)';const w=g.measureText(txt).width/2+16,X=cl(sx,w+20,W-w-20);g.strokeText(txt,X,sy);g.fillStyle=col;g.fillText(txt,X,sy);g.restore()}
function renderFrame(t){t=cl(t,0,DUR-1e-4);T0=t;WARM=dawn(t);const c=cam(t),s=storm(t),d=dawn(t),wind=.25+s*1.2;
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;sky(t,c);
  if(t>=13&&t<13.35||t>=14.25&&t<14.45||t>=15.05&&t<15.2){const w=t<13.5;g.save();g.translate(540-c.x*c.z,FOCUS-c.y*c.z);g.scale(c.z,c.z);w?bolt(1650,-500,1440,UY+20,Math.floor(t*15),1-bump(0,0,1)*0-(t-13)*2.5):bolt(t<14.6?450:1500,-500,t<14.6?250:1650,520,Math.floor(t*15),.7);g.restore()}
  g.save();g.translate(540,FOCUS);g.scale(c.z,c.z);g.translate(-c.x,-c.y);
  cliffs(t);stones(t);cart(t);planks(t);
  const pf=patience(t),sf=speed(t);const order=t>CATCH-.5&&t<30?[sf,pf]:[pf,sf];const J=new Map();
  for(const f of order)J.set(f,f.hide?joints(f):drawFig(g,f,t,wind));band(t,pf,J.get(pf));
  dust(t);
  // laugh
  if(t>4.3&&t<6)for(let i=0;i<4;i++){const q=(t-4.4-i*.38)/.9;if(q<0||q>1)continue;g.save();g.globalAlpha=Math.sin(q*Math.PI);g.font='800 46px Inter,sans-serif';g.lineWidth=10;g.strokeStyle='#0b0d18';g.fillStyle='#9fe0ff';g.translate(505-q*60-i%2*50,470-q*90);g.rotate((i%2?.2:-.2));g.strokeText('HA',0,0);g.fillText('HA',0,0);g.restore()}
  // abyss fog
  const F=g.createLinearGradient(0,LY+120,0,LY+720),fc=mc(mc([30,30,70],[26,31,46],s),[236,150,130],d);F.addColorStop(0,rgb(fc,0));F.addColorStop(1,rgb(fc,1));g.fillStyle=F;g.fillRect(-1700,LY+120,5200,2400);
  for(let i=0;i<12;i++){g.fillStyle=rgb(mc(fc,[255,255,255],.12),.16);g.beginPath();g.ellipse(((rnd('f',i)*2600+t*(18+i*3))%2600)-500,LY+430+rnd('g',i)*230,260,46,0,0,7);g.fill()}
  g.restore();
  // weather
  if(s>.05){g.lineCap='round';g.strokeStyle=`rgba(190,210,255,${.38*s})`;g.lineWidth=3;g.beginPath();for(let i=0;i<170;i++){const slow=t>FALL&&t<CATCH?.35:1,y=((rnd('ry',i)*2100+t*2300*(.7+.6*rnd('rv',i)))%2100)-90,x=((rnd('rx',i)*1500-y*.32+3000)%1500)-100;g.moveTo(x,y);g.lineTo(x-20*slow-6,y+62*slow+12)}g.stroke()}
  const V=g.createRadialGradient(540,900,560,540,960,1250);V.addColorStop(0,'rgba(5,6,18,0)');V.addColorStop(1,`rgba(5,6,18,${mix(.72,.28,d)})`);g.fillStyle=V;g.fillRect(0,0,W,H);
  if(t>FALL+.3&&t<CATCH){g.fillStyle=`rgba(4,6,16,${.3*sm(t,FALL+.3,FALL+1)})`;g.fillRect(0,0,W,H)}
  const fl=flash(t)*.8+bump(t,CATCH,.22)*.75;if(fl>0){g.fillStyle=`rgba(235,242,255,${Math.min(.92,fl)})`;g.fillRect(0,0,W,H)}
  g.save();g.globalAlpha=.4;g.font='600 32px Inter,"DejaVu Sans",sans-serif';g.textAlign='center';g.fillStyle='#dfe6ff';g.fillText('@TheOrangeScarfAnimated',540,1560);g.restore();
  // labels
  const hd=f=>{const q=toWorld(f,J.get(f).head);return q},la=t>FALL+.1&&t<23?0:t>30.4?1-sm(t,30.4,30.9):t>=23?sm(t,23,23.4):1;
  const hs=hd(sf),hp=hd(pf);const lift=(t>12.4&&t<13)?86:0,sit=t>20.2&&t<23.4;const dx=(hs[0]-hp[0])*c.z,dy=Math.abs(hs[1]-hp[1])*c.z,push=t>99?Math.max(0,212-dx)/2*cl((90-dy)/40):0;label('SPEED',t>SLIP?-9999:hs[0],hs[1]-58/Math.min(1,c.z)-lift,c,la,'#8fdcff',push*.8);label('PATIENCE',hp[0],hp[1]-58/Math.min(1,c.z),c,la,'#ffb066',-push*1.2);
  // the question on top, with the day counter; both step back for the fall and the ending
  const DAYS=[[0,1],[3.4,7],[8.7,14],[13,30],[23.5,30],[24.6,34],[28.25,100],[99,100]];let di=0;while(t>=DAYS[di+1][0])di++;const day=Math.floor(mix(DAYS[di][1],DAYS[di+1][1],cl((t-DAYS[di][0])/(DAYS[di+1][0]-DAYS[di][0])))+1e-6);
  const qa=t<20?1-sm(t,15.2,15.6):sm(t,23,23.5)*(1-sm(t,32.3,32.7));
  if(qa>0){const line=(parts,y,size,sw)=>{g.save();g.globalAlpha=qa;g.font='800 '+size+'px Inter,"DejaVu Sans",sans-serif';g.letterSpacing='2px';g.textAlign='left';g.lineJoin='round';g.lineWidth=sw;g.strokeStyle='#080a18';let x=540-parts.reduce((a,q)=>a+g.measureText(q[0]).width,0)/2;const X=x;for(const q of parts){g.strokeText(q[0],x,y);x+=g.measureText(q[0]).width}x=X;for(const q of parts){g.fillStyle=q[1];g.fillText(q[0],x,y);x+=g.measureText(q[0]).width}g.restore()};
    line([['WHO CROSSES ','#ffffff'],['FIRST?','#ff9a3d']],292,80,20);line([['DAY '+day,'#c9d4ff']],366,54,14)}
  const endT=(txt,y,at,col)=>{const p=cl((t-at)/.35);if(p<=0)return;g.save();g.translate(540,y);const k=mix(.7,1,back(p));g.scale(k,k);g.globalAlpha=cl(p*2);g.font='800 78px Inter,"DejaVu Sans",sans-serif';g.textAlign='center';g.letterSpacing='2px';g.lineJoin='round';g.lineWidth=20;g.strokeStyle='#1a1430';g.strokeText(txt,0,0);g.fillStyle=col;g.fillText(txt,0,0);g.restore()};
  endT('SPEED STARTS OVER.',330,33,'#a9dcff');endT('PATIENCE ARRIVES.',445,34,'#ff9a3d');endT('WHICH ONE ARE YOU?',1430,35.4,'#ffffff');
}
window.TIMELINE={frames:DUR*30,fps:30,width:W,height:H};window.renderFrame=renderFrame;
