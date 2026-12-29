const FONT5 = {
  ' ': [0, 0, 0, 0, 0, 0, 0],
  A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [28, 18, 17, 17, 17, 18, 28],
  E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16], G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17],
  I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17], N: [17, 17, 25, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 17, 10, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31],
  0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31], 3: [31, 2, 4, 2, 1, 17, 14],
  4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8],
  8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12],
  '.': [0, 0, 0, 0, 0, 12, 12], ',': [0, 0, 0, 0, 12, 4, 8], '!': [4, 4, 4, 4, 4, 0, 4], '?': [14, 17, 1, 2, 4, 0, 4],
  ':': [0, 12, 12, 0, 12, 12, 0], '-': [0, 0, 0, 31, 0, 0, 0], '+': [0, 4, 4, 31, 4, 4, 0], '/': [1, 1, 2, 4, 8, 16, 16],
  "'": [4, 4, 8, 0, 0, 0, 0], '"': [10, 10, 0, 0, 0, 0, 0], '>': [8, 4, 2, 1, 2, 4, 8], '<': [2, 4, 8, 16, 8, 4, 2],
  '*': [0, 4, 21, 14, 21, 4, 0], '=': [0, 0, 31, 0, 31, 0, 0], '(': [2, 4, 8, 8, 8, 4, 2], ')': [8, 4, 2, 2, 2, 4, 8],
  '#': [10, 10, 31, 10, 31, 10, 10], '%': [24, 25, 2, 4, 8, 19, 3], _: [0, 0, 0, 0, 0, 0, 31], $: [4, 15, 20, 14, 5, 30, 4],
};
// ---------- PIXEL: a two-player game, 180x320, sixteen-odd colours ----------
const DUR=31,W=1080,H=1920,cv=document.getElementById('c'),big=cv.getContext('2d'),low=document.createElement('canvas');low.width=180;low.height=320;const g=low.getContext('2d',{willReadFrequently:true});let T0=0;
const LV1=2.2,DOWN=4.2,GIVE1=6.2,RUN=7.6,BLK=[8.9,10.4],BOSS=11.8,SMASH=13.6,LASTG=16.6,FALLEN=18,OVER=19,EXIT=20.6,PAY=22.6,BACKT=25.4,WIN=27.6;
const PAL=['#0e0a18','#1a1836','#2b2f5e','#2f5fa8','#5fb4e6','#a8f0f0','#f7f2e8','#9a9cb0','#565a74','#2e8a4a','#8ad04a','#f6d64a','#ff8a2b','#c9541a','#e03a3a','#7d1f36','#f07aa8','#5a2f7a','#7a4a2a','#d8c4a6'].map(hx);
const LUT=new Uint8Array(32768);for(let i=0;i<32768;i++){const r=(i>>10)*8.2,a=(i>>5&31)*8.2,b=(i&31)*8.2;let m=1e9;PAL.forEach((c,k)=>{const d=2*(c[0]-r)**2+4*(c[1]-a)**2+3*(c[2]-b)**2;if(d<m){m=d;LUT[i]=k}})}
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function snap(gray){const I=g.getImageData(0,0,180,320),d=I.data;for(let y=0,i=0;y<320;y++)for(let x=0;x<180;x++,i+=4){const o=(BAY[(y&3)*4+(x&3)]-7.5)*1.5;let r=d[i]+o,a=d[i+1]+o,b=d[i+2]+o;
    if(gray>0&&(y<28||y>126)&&BAY[(y&3)*4+(x&3)]/16<gray&&!(d[i]>170&&d[i+1]>60&&d[i+1]<150&&d[i+2]<70)){const v=(r*.3+a*.55+b*.15)*.8;r=v*.92;a=v*.95;b=v*1.12}
    const c=PAL[LUT[(cl(r,0,255)>>3)<<10|(cl(a,0,255)>>3)<<5|cl(b,0,255)>>3]];d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2]}g.putImageData(I,0,0)}
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const pt=(s,x,y,c,k=1,o='#0e0a18')=>{s=s.toUpperCase();const x0=Math.round(x-(s.length*6-1)*k/2);y=Math.round(y);const run=(dx,dy,col)=>{g.fillStyle=col;[...s].forEach((ch,i)=>{const G=FONT5[ch]||FONT5[' '];for(let r=0;r<7;r++)for(let b=0;b<5;b++)if(G[r]&(16>>b))g.fillRect(x0+(i*6+b)*k+dx,y+r*k+dy,k,k)})};if(o)for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1],[1,1],[-1,1],[1,-1],[-1,-1],[1,2],[0,2],[-1,2]])run(a,b,o);run(0,0,c)};
const HB=['0110110','1111111','1111111','0111110','0011100','0001000'];
const heart=(x,y,k,on=1,c='#e03a3a')=>{x=Math.round(x);y=Math.round(y);g.fillStyle='#0e0a18';HB.forEach((r,j)=>[...r].forEach((v,i)=>{if(+v)g.fillRect(x+i*k-1,y+j*k-1,k+2,k+2)}));HB.forEach((r,j)=>[...r].forEach((v,i)=>{if(+v){g.fillStyle=on?(j===1&&i===1?'#f7f2e8':c):'#2b2f5e';g.fillRect(x+i*k,y+j*k,k,k)}}))};
INK='#0e0a18';
LB=(p,w,c)=>{g.lineCap=g.lineJoin='round';line(p);g.lineWidth=w+7;g.strokeStyle=INK;g.stroke();line(p);g.lineWidth=w;g.strokeStyle=c;g.stroke()};
HD=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r+3.5,0,7);g.fillStyle=INK;g.fill();g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()};
// chunky faces: u is one screen pixel in figure units
face=function(m,T){const u=2.75,r=(x,y,w,h,c=INK)=>{g.fillStyle=c;g.fillRect(x*u,y*u,w*u,h*u)},bl=m!=='shut'&&T%2.7<.1;
  for(const x of[-2,5]){const s=x<0;if(m==='happy'){r(x,-2,3,1);r(x-1,-1,1,2);r(x+3,-1,1,2)}else if(m==='shut'||bl)r(x,0,3,1);else if(m==='pain'){if(s){r(x,-2,1,1);r(x+1,-1,1,1);r(x+2,0,1,1);r(x+1,1,1,1);r(x,2,1,1)}else{r(x+2,-2,1,1);r(x+1,-1,1,1);r(x,0,1,1);r(x+1,1,1,1);r(x+2,2,1,1)}}else{r(x,m==='shock'?-3:-2,3,m==='shock'?6:4);r(x+1,-2,1,1,'#f7f2e8');if(m==='focus'){r(x-(s?1:0),s?-5:-4,2,1);r(x+1,s?-4:-5,2,1)}if(m==='sad'){r(x-(s?1:0),s?-4:-5,2,1);r(x+1,s?-5:-4,2,1)}}}
  if(m==='happy'){r(0,4,6,1);r(1,5,4,2)}else if(m==='shock')r(1,4,3,4);else if(m==='pain'){r(-1,4,7,3);r(0,5,1,1,'#f7f2e8');r(2,5,1,1,'#f7f2e8');r(4,5,1,1,'#f7f2e8')}else if(m==='sad'){r(1,5,3,1);r(0,6,1,1);r(4,6,1,1)}else if(m==='focus')r(1,5,3,1)};
const P1={col:'#f7f2e8',far:'#9a9cb0',scarf:'#ff8a2b',scarf2:'#c9541a',s:.37},P2={col:'#5fb4e6',far:'#2f5fa8',s:.33,hat:()=>{g.fillStyle=INK;g.fillRect(-40,-34,80,17);g.fillStyle='#e03a3a';g.fillRect(-36,-31,72,11);LB([[-34,-24],[-58,-20]],7,'#e03a3a')}};
const GY=236;
function stage(t,x,th){const G=g.createLinearGradient(0,0,0,240),c=[['#0e0a18','#2b2f5e','#5a2f7a'],['#0e0a18','#3a1430','#8a2a2e'],['#1a1836','#2f5fa8','#f0a86a']][th];c.forEach((v,i)=>G.addColorStop(i/2,v));g.fillStyle=G;g.fillRect(0,0,180,320);
  for(let i=0;i<40;i++)if((t*3+i)%5>1)R((rnd('st',i)*180-x*.03+1800)%180,rnd('su',i)*130,1,1,'#f7f2e8');
  if(th!==1){g.fillStyle=th?'#f6d64a':'#f7f2e8';g.beginPath();g.arc(140-x*.01,78,th?20:15,0,7);g.fill()}
  for(let L=0;L<2;L++){const col=[['#1a1836','#0e0a18'],['#5a1a2e','#1c0c1c'],['#2f5fa8','#2b2f5e']][th][L],w=[46,34][L];for(let i=-1;i<7;i++){const n=Math.floor(x*[.15,.35][L]/w)+i,X=n*w-x*[.15,.35][L],h=50+rnd('tw',L,n)*[80,46][L];R(X,GY-h,w-6,h,col);for(let k=0;k<4;k++)R(X+k*11,GY-h-6,6,6,col);if(rnd('wi',L,n)>.4)R(X+12,GY-h+14,5,8,th===1?'#ff8a2b':'#f6d64a')}}
  const lx=Math.floor(x/16);for(let i=-1;i<13;i++){const X=(lx+i)*16-x;R(X,GY,16,84,['#2b2f5e','#7d1f36','#7a4a2a'][th]);R(X,GY,16,5,['#5a2f7a','#e03a3a','#8ad04a'][th]);R(X,GY,16,1,['#f07aa8','#f6d64a','#f6d64a'][th]);for(let r=0;r<6;r++){const o=(r%2)*8;R(X,GY+12+r*12,16,1,'#0e0a18');R(X+o,GY+13+r*12,1,11,'#0e0a18')}}
  if(th===1)for(let i=0;i<14;i++){const q=(t*.6+rnd('em',i))%1;R((rnd('ex',i)*180+Math.sin(t*3+i)*6-x*.2+900)%180,GY-q*200,2,2,q<.5?'#f6d64a':'#ff8a2b')}}
const fireb=(x,y,r,t)=>{for(let i=5;i>0;i--){g.fillStyle=['#f6d64a','#ff8a2b','#e03a3a'][i%3];g.beginPath();g.arc(x+i*r*.55,y+Math.sin(t*30+i)*2,r*(1-i*.13),0,7);g.fill()}g.fillStyle='#e03a3a';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle='#ff8a2b';g.beginPath();g.arc(x-1,y,r*.7,0,7);g.fill();g.fillStyle='#f6d64a';g.beginPath();g.arc(x-2,y,r*.4,0,7);g.fill()};
const spark=(x,y,e,c=['#f6d64a','#f7f2e8','#ff8a2b'])=>{if(e<0||e>.6)return;for(let i=0;i<16;i++){const a=i/16*6.28+rnd('sa',i),v=60+rnd('sv',i)*90;R(x+Math.cos(a)*v*e,y+Math.sin(a)*v*e+120*e*e,e<.3?3:2,e<.3?3:2,c[i%3])}};
const hud=(a,b,t,gone)=>{R(0,28,180,27,'#0e0a18');R(0,55,180,1,'#565a74');pt('P1',14,33,'#ff8a2b',1,null);pt('P2',14,44,'#5fb4e6',1,null);for(let i=0;i<5;i++)heart(26+i*10,33,1,i<a);for(let i=0;i<5;i++)heart(26+i*10,44,1,i<b)};
const box=(l1,l2,y=80,c='#f7f2e8')=>{R(8,y,164,l2?40:26,'#0e0a18');R(10,y+2,160,l2?36:22,c);R(12,y+4,156,l2?32:18,'#1a1836');pt(l1,90,y+9,c,1,null);if(l2)pt(l2,90,y+23,'#f6d64a',1,null)};
// the boss: a wall of teeth
function boss(x,y,t,hit,op){R(x-46,y-70,92,130,'#0e0a18');R(x-43,y-67,86,124,'#5a2f7a');for(let i=0;i<6;i++){R(x-43+i*15,y-82-(i%2)*8,9,18,'#0e0a18');R(x-41+i*15,y-79-(i%2)*8,5,16,'#7d1f36')}for(let i=0;i<26;i++)R(x-40+rnd('bx',i)*76,y-60+rnd('by',i)*110,4,3,'#2b2f5e');for(const s of[-1,1]){R(x+s*20-11,y-44,22,20,'#0e0a18');R(x+s*20-8,y-41+(s*0),16,14,'#f6d64a');R(x+s*20-3-3+Math.sin(t*2)*2,y-37,6,9,'#e03a3a');for(let k=0;k<11;k++)R(x+s*(9+k*2)-1,y-47-k*.9+4,3,5,'#0e0a18')}const m=10+op*22;R(x-34,y-8,68,m+8,'#0e0a18');R(x-31,y-5,62,m+2,'#7d1f36');for(let i=0;i<6;i++){R(x-30+i*10,y-5,8,7,'#f7f2e8');R(x-30+i*10,y+m-9,8,7,'#f7f2e8')}}
const door=(x,k)=>{R(x-24,GY-92,48,92,'#0e0a18');R(x-21,GY-89,42,89,'#565a74');R(x-16,GY-80,32,80,'#f6d64a');R(x-12,GY-74,24,74,'#f7f2e8');R(x-16,GY-80,32,80*k,'#2b2f5e');for(let i=0;i<4;i++)R(x-14+i*8,GY-80,2,80*k,'#9a9cb0');pt('EXIT',x,GY-104,'#8ad04a')};
const lieP=o=>P({hy:16,lean:1.42,hl:[50,8],hr:[64,14],fl:[-96,2],fr:[-84,8],mood:'shut',tilt:.1,...o}),kneel=o=>P({hy:52,lean:.32,hl:[40,40],hr:[66,16],fl:[-52,0],fr:[34,0],mood:'sad',tilt:.12,...o});
const flyHeart=(a,b,p,t)=>{const x=mix(a[0],b[0],p),y=mix(a[1],b[1],p)-Math.sin(p*Math.PI)*22;for(let i=0;i<4;i++)R(x+Math.sin(t*9+i*2)*13,y+Math.cos(t*7+i*2)*11,2,2,'#f6d64a');heart(x-10,y-9,3)};
function renderFrame(t){t=cl(t,0,DUR-1e-4);T0=t;const q=Math.floor(t*15)/15;big.setTransform(1,0,0,1,0,0);big.globalAlpha=1;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;let gray=0,sk=0;const hits=[2.9+1.1,...BLK,SMASH,FALLEN];sk=Math.max(...hits.map(h=>bump(t,h,.35)*5),bump(t,BACKT,.4)*5,t>BOSS&&t<BOSS+1?2:0);const n=Math.floor(t*30);
  g.save();g.translate(Math.round((rnd('x',n)-.5)*sk),Math.round((rnd('y',n)-.5)*sk));
  const p1=(x,o,y=GY)=>man(x,y,{...P1,T:q,wind:.6,...o}),p2=(x,o,y=GY)=>man(x,y,{...P2,T:q+1,...o});
  if(t<LV1||(t>=LASTG-1.8&&t<FALLEN)){ // the last heart
    const e=t<LV1?t+.1:t-(LASTG-1.8),cold=t<LV1,gv=cold?0:sm(t,LASTG-.1,LASTG+.55),Z=1.5;stage(q,980,1);g.save();g.translate(90,GY);g.scale(Z,Z);g.translate(-88,-GY);
    const b2=cold?0:sm(t,LASTG+.55,LASTG+1);p2(122,{dir:-1,pose:lerpPose(P({hy:34,lean:.2,hl:[30,36],hr:[40,40],fl:[40,0],fr:[60,0],mood:cold||gv<.1?'sad':'shock',tilt:.25}),P({hy:96,lean:.05,hl:[-14,60],hr:[40,0],mood:'shock'}),b2)});
    const of=sm(e,.2,.7),a=p1(58,{pose:kneel({hr:[mix(46,82,of),mix(30,-8,of)],mood:cold?(e>.9?'happy':'sad'):gv>.5?'happy':'sad'}),wind:.8});flyHeart([a.r[0]+4,a.r[1]-12],[116,GY-42],gv,q);g.restore();
    if(cold){pt('HIS LAST',90,72,'#f7f2e8',2);pt('HEART',90,92,'#e03a3a',3)}else{hud(gv>.9?0:1,gv>.9?1:0,q);if(t<LASTG+.2)box('GIVE YOUR LAST HEART?',Math.floor(t*4)%2?'> YES     NO':'  YES     NO',66)}}
  else if(t<RUN){ // level 1: one of them goes down, the others keep running
    const e=t-LV1,cx=t<DOWN?e*62:124+sm(t,DOWN,DOWN+.5)*14;stage(q,cx,0);const f=t<3.95,hx0=t<DOWN?72:mix(72,34,sm(t,DOWN+.1,DOWN+.6)),px2=t<4?112:mix(112,92,sm(t,4,4.4)),fx=mix(270,px2,cl((t-3.1)/.9));
    for(let i=0;i<4;i++){const X=-40-i*34+Math.max(0,t-DOWN-.25)*120;if(X>-30&&X<220)man(X,GY-2,{s:.32,T:q,col:['#9a9cb0','#8a8ca0','#9a9cb0','#8ca0a0'][i],far:'#565a74',pose:run(q*2.5+i*.3,{mood:'focus'})})}
    const up=sm(t,GIVE1+.7,GIVE1+1.05);if(f)p2(px2,{pose:run(q*2.4,{mood:'happy'})});else p2(px2,{dir:t>4.9?-1:1,rot:t<4.35?-sm(t,4,4.3)*.9:0,pose:t<4.9?lerpPose(P({hy:70,lean:-.5,mood:'pain'}),lieP({mood:'shut'}),sm(t,4.1,4.4)):lerpPose(P({hy:34,lean:.3,hl:[30,40],hr:[44,42],fl:[40,0],fr:[60,0],mood:'sad',tilt:.3}),P({hy:98,hl:[-40,-40],hr:[46,-50],mood:'happy'}),up)});
    const gv=sm(t,GIVE1,GIVE1+.65);p1(hx0,{pose:t<DOWN+.6?run(q*2.4,{mood:t>4?'shock':'focus'}):kneel({hr:[70,mix(30,-2,sm(t,5.2,5.7))],mood:up>.3?'happy':'sad'})});
    if(t>3.1&&f)fireb(fx,GY-52,7,q);spark(112,GY-52,t-4);if(t>5.5&&gv<1)flyHeart([hx0+28,GY-46],[px2,GY-36],gv,q);spark(px2,GY-40,t-GIVE1-.65,['#e03a3a','#f07aa8','#f7f2e8']);
    hud(gv>=1?4:5,t<4?1:gv>=1?1:0,q);if(t<3.3){pt('LEVEL 1',90,90,'#f6d64a',3);}else if(t>4.35&&t<GIVE1-.1)box('PLAYER 2: 0 HEARTS','NOBODY STOPS.',66,'#e03a3a');else if(t>GIVE1+.65)pt('+1 HEART',90,92,'#8ad04a',2)}
  else if(t<BOSS){ // he keeps stepping in front
    const e=t-RUN,cx=300+e*70;stage(q,cx,0);const i=BLK.findIndex(b=>t<b+.55),b=i<0?99:BLK[i],k=sm(t,b-.35,b-.08)*(1-sm(t,b+.25,b+.55)),up=k*(i===0?0:1);p2(66,{pose:t>b-.3&&t<b+.4?P({hy:74,lean:-.3,hl:[30,-30],hr:[40,-34],mood:'shock'}):run(q*2.4,{mood:'ok'})});
    const X=mix(36,96,k);p1(X,{dir:1,pose:k>.4?P({hy:92,lean:t>b?-.3:-.05,hl:[-40,-30],hr:[52,-24],fl:[-44,0],fr:[40,0],mood:t>b?'pain':'focus'}):run(q*2.4,{mood:'focus'})});
    if(t>b-1&&t<b)i===0?fireb(mix(260,112,(t-b+1)),GY-50,10,q):[0,1,2].forEach(j=>{const p=t-b+1,x=mix(250+j*14,110+j*6,p),y=mix(70-j*16,GY-60-j*14,p);LB([[x,y],[x+26,y-22]],2,'#9a9cb0');R(x-3,y-1,6,6,'#f7f2e8')});spark(110,GY-54,t-b);const h=4-BLK.filter(b=>t>b).length;hud(h,1,q);BLK.forEach(b=>{if(t>b&&t<b+.7)pt('-1',102,GY-120-(t-b)*26,'#e03a3a',2)});if(t<b+.1&&t>RUN+.2)pt('STAY BEHIND ME',90,88,'#f7f2e8',2)}
  else if(t<LASTG-1.8){ // the boss takes everything else
    const e=t-BOSS;stage(q,760+Math.min(e,.8)*40,1);const op=sm(t,SMASH-.7,SMASH-.2)*(1-sm(t,SMASH+.1,SMASH+.4)),by=mix(-90,150,back(cl(e/.7)));boss(136,by+66-66+20,q,0,op);const h=t>SMASH;
    p2(38,{pose:h?lerpPose(P({hy:70,lean:-.5,mood:'pain'}),lieP(),sm(t,SMASH+.1,SMASH+.5)):P({hy:88,lean:-.12,hl:[30,-20],hr:[40,-10],mood:'shock',tilt:.05})});p1(h?mix(74,60,sm(t,SMASH,SMASH+.3)):70,{pose:h?P({hy:48,lean:.5,hl:[36,50],hr:[46,48],fl:[-56,0],fr:[20,0],mood:'pain'}):P({hy:90,lean:.12,hl:[-44,10],hr:[56,-22],fl:[-40,0],fr:[36,0],mood:'focus'})});
    if(op>.3&&!h||t>SMASH-.25&&t<SMASH+.1){const w=cl((t-SMASH+.4)/.4);R(20,by+20,96*1,18*w+2,'#e03a3a');R(20,by+24,96,10*w+1,'#f6d64a')}spark(60,GY-50,t-SMASH);hud(h?1:2,h?0:1,q);if(e<1.5){if(Math.floor(t*6)%2)pt('WARNING',90,64,'#e03a3a',3)}else if(h)pt('-1   -1',60,GY-126-(t-SMASH)*16,'#e03a3a',2)}
  else if(t<EXIT){ // he goes grey, everything but the scarf
    const e=t-FALLEN;gray=sm(t,FALLEN+.2,FALLEN+1);stage(q,980,1);door(150,sm(t,FALLEN+.3,OVER+.4)*.8);const r=mix(96,146,sm(t,FALLEN+.1,OVER));if(t<OVER+.1)p2(r,{pose:run(q*2.5,{mood:'shock'}),dir:1});p1(58,{pose:lerpPose(kneel({mood:'shut'}),lieP(),sm(t,FALLEN+.1,FALLEN+.5)),wind:.9});hud(0,1,q);if(t>OVER){pt('PLAYER 1',90,76,'#f7f2e8',2);pt('GAME OVER',90,98,'#e03a3a',3)}}
  else if(t<PAY-.1){ // the prize on the other side
    const e=t-EXIT;stage(q,60,2);for(let i=0;i<9;i++)for(let j=0;j<=4-Math.abs(i-4);j++){R(108+i*7,GY-6-j*5,7,5,'#c9541a');R(109+i*7,GY-6-j*5,5,3,'#f6d64a')}LB([[92,GY],[92,GY-120]],3,'#f7f2e8');R(94,GY-118,32+Math.sin(t*8)*2,20,'#8ad04a');
    p2(mix(20,62,sm(e,0,.6)),{dir:e>1.05?-1:1,pose:e<.6?run(q*2.4,{mood:'ok'}):e<1.05?P({mood:'ok',hl:[-14,60],hr:[30,40]}):P({mood:'sad',hl:[-14,66],hr:[20,66],tilt:.2})});hud(0,1,q);if(e<1.2){pt('YOU WIN!',90,70,'#f6d64a',3);pt('9999 COINS',90,98,'#f7f2e8',2)}else pt('ALONE?',90,76,'#f7f2e8',3)}
  else if(t<BACKT){ // he spends the whole prize on one more try
    const e=t-PAY,c=Math.max(1,9-Math.floor((e+.1)/(BACKT-PAY+.1)*9)),paid=Math.min(9999,Math.floor(cl(e/2.5)*9999));stage(q,980,1);gray=1;p1(116,{pose:lieP(),wind:.9});const sl=[60,150];R(12,128,38,GY-128,'#0e0a18');R(14,130,34,GY-130,'#7d1f36');R(18,136,26,26,'#1a1836');pt(''+c,31,142,'#f6d64a',2,null);R(24,172,14,20,'#0e0a18');R(30,175,2,14,'#f6d64a');
    p2(72,{dir:-1,pose:P({hy:94,lean:.24,hl:[60,mix(-10,-40,Math.abs(Math.sin(t*13)))],hr:[66,mix(-46,-8,Math.abs(Math.sin(t*13)))],mood:'focus'})});for(let i=0;i<9;i++){const k=(t*2.6+i/9)%1;const X=mix(120-rnd('co',i)*30,31,k),Y=mix(GY-10,182,k)-Math.sin(k*3.14)*80;R(X-2,Y-3,5,6,'#c9541a');R(X-1,Y-2,3,4,'#f6d64a')}
    hud(0,1,q);pt('CONTINUE?',90,64,'#f7f2e8',2);pt(''+c,90,84,'#e03a3a',5);pt('COINS '+String(9999-paid).padStart(4,'0'),124,132,'#f6d64a',1)}
  else if(t<WIN){ // colour comes back
    const e=t-BACKT;gray=1-sm(e,0,.7);stage(q,980,1);const u=sm(e,.35,.9),j=e>1.1?Math.abs(Math.sin((e-1.1)*7))*10:0;if(e<.9){R(74-e*30,60,22+e*60,GY-60,'#f6d64a');R(80,60,14,GY-60,'#f7f2e8')}p2(126,{dir:-1,pose:P({hl:[-40,-44],hr:[50,-56],mood:'happy'})},GY-j);p1(82,{pose:lerpPose(lieP({mood:'shock'}),P({hl:[-40,-44],hr:[50,-54],mood:e>1?'happy':'shock'}),u)},GY-(e>1.1?Math.abs(Math.cos((e-1.1)*7))*10:0));spark(86,GY-60,e);spark(86,GY-60,e-.25,['#e03a3a','#f07aa8','#f7f2e8']);hud(e>.4?1:0,1,q);pt('PLAYER 1',90,72,'#ff8a2b',2);pt('IS BACK',90,92,'#f7f2e8',3)}
  else{const e=t-WIN;stage(q,60+e*30,2);const jx=mix(-6,0,sm(e,0,.5)),b=Math.abs(Math.sin(q*6));p1(66+jx*8,{pose:e<.5?run(q*2.5,{mood:'happy'}):P({hl:[-46,-30-b*20],hr:[56,-8],mood:'happy',lean:.04})},GY-(e>.5?b*6:0));p2(112+jx*8,{dir:e<.5?1:-1,pose:e<.5?run(q*2.5+.4,{mood:'happy'}):P({hl:[-44,-36-b*16],hr:[52,-4],mood:'happy'})},GY-(e>.5?(1-b)*6:0));for(let i=0;i<30;i++){const y=(rnd('cf',i)*260+t*70)%260-10;R((rnd('cg',i)*180+Math.sin(t*2+i)*8),y,2,3,['#e03a3a','#f6d64a','#8ad04a','#f07aa8','#5fb4e6'][i%5])}hud(1,1,q);pt('NOBODY WINS',90,72,'#f7f2e8',2);if(e>.9)pt('ALONE',90,92,'#f6d64a',4)}
  g.restore();snap(gray);
  big.imageSmoothingEnabled=false;big.drawImage(low,0,0,W,H);big.fillStyle='rgba(0,0,0,.13)';for(let y=0;y<H;y+=6)big.fillRect(0,y,W,2);
  const fl=Math.max(bump(t,LV1,.15)*.6,...hits.map(h=>bump(t,h,.12)*.5),bump(t,BACKT,.3)*.8,bump(t,EXIT,.15)*.4,bump(t,WIN,.2)*.5);if(fl>0){big.fillStyle=`rgba(255,246,226,${fl})`;big.fillRect(0,0,W,H)}
  const V=big.createRadialGradient(540,960,640,540,960,1260);V.addColorStop(0,'rgba(0,0,10,0)');V.addColorStop(1,'rgba(0,0,10,.5)');big.fillStyle=V;big.fillRect(0,0,W,H);
  big.save();big.globalAlpha=.55;big.font='600 32px Inter,"DejaVu Sans",sans-serif';big.textAlign='center';big.fillStyle='#fff';big.fillText('@TheOrangeScarfAnimated',540,1590);big.restore()}
window.TIMELINE={frames:DUR*30,fps:30,width:W,height:H};window.renderFrame=renderFrame;
