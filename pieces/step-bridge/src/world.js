// ---------- CUT PAPER: one step was missing, he became the step ----------
const DUR=30,W=1080,H=1920,cv=document.getElementById('c'),g=cv.getContext('2d');let T0=0,TQ=0;
const GAP=170,LIEAT=5.6,FIRST=6.6,LASTIN=15.6,SLIP=16.4,HANG=18.2,BAG=20.6,GRAB=21.6,UP=23.6,END=26;
const HERO={col:'#fff6e4',far:'#d8c4a6',scarf:'#ff8126',scarf2:'#e2600f'};
const FOLK=['#4a5674','#5b4f70','#3f6070','#665668','#50627e','#6b5a60'];
INK='#241a28';
// paper: hard soft-ish shadow, cream torn rim, flat colour
LB=(p,w,c)=>{g.lineCap=g.lineJoin='round';g.save();g.translate(6,9);line(p);g.lineWidth=w+7;g.strokeStyle='rgba(20,8,30,.28)';g.stroke();g.restore();line(p);g.lineWidth=w+7;g.strokeStyle='#fbf1dc';g.stroke();line(p);g.lineWidth=w;g.strokeStyle=c;g.stroke()};
HD=(x,y,r,c)=>{const q=(R,k)=>{g.beginPath();for(let i=0;i<=22;i++){const a=i/22*Math.PI*2,rr=R+(rnd('hd',k,i%22)-.5)*2.6;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath()};g.save();g.translate(6,9);q(r+3,1);g.fillStyle='rgba(20,8,30,.28)';g.fill();g.restore();q(r+3.5,1);g.fillStyle='#fbf1dc';g.fill();q(r,2);g.fillStyle=c;g.fill()};
const tear=(p,k,j,o=0)=>{const r=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.min(90,Math.round(d/20)));for(let u=0;u<m;u++){const q=u/m,nx=(b[1]-a[1])/(d||1),ny=-(b[0]-a[0])/(d||1),v=(rnd(k,i,u)-.5)*j+o;r.push([mix(a[0],b[0],q)+nx*v,mix(a[1],b[1],q)+ny*v])}}return r};
const poly=p=>{line(p);g.closePath()};
// one torn sheet; points clockwise
function cut(p,c,k,o={}){const j=o.j??7,rim=o.rim??7,sh=o.sh??14;g.save();g.translate(sh*.5,sh);poly(tear(p,k,j,rim));g.fillStyle='rgba(16,6,28,.13)';g.fill();g.translate(-sh*.2,-sh*.4);g.fill();g.restore();poly(tear(p,k+'r',j*1.3,rim));g.fillStyle=o.rc||'#f6ead2';g.fill();const q=tear(p,k,j);poly(q);g.fillStyle=c;g.fill();
  if(o.cray||o.dots||o.wood){g.save();poly(q);g.clip();const xs=p.map(v=>v[0]),ys=p.map(v=>v[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);if(o.cray){g.strokeStyle=o.cray;g.lineWidth=5;g.lineCap='round';for(let i=0;i<Math.min(90,(x1-x0)/26);i++){const x=x0+i*26+rnd(k,'c',i)*14,y=y0+rnd(k,'cy',i)*Math.min(260,(y1-y0)*.6);g.beginPath();g.moveTo(x,y);g.lineTo(x-34,y+70+rnd(k,'cl',i)*90);g.stroke()}}if(o.dots){g.fillStyle=o.dots;for(let y=y0,r=0;y<Math.min(y1,y0+900);y+=54,r++)for(let x=x0+(r%2)*27;x<x1;x+=54){g.beginPath();g.arc(x,y,6,0,7);g.fill()}}if(o.wood){g.strokeStyle=o.wood;g.lineWidth=3;for(let y=y0+7;y<y1;y+=9){g.beginPath();g.moveTo(x0,y+2);g.quadraticCurveTo((x0+x1)/2,y-4,x1,y+1);g.stroke()}}g.restore()}}
const grain=(()=>{const c=document.createElement('canvas');c.width=540;c.height=960;const x=c.getContext('2d'),d=x.createImageData(540,960);let h=77;for(let i=0;i<d.data.length;i+=4){h=(Math.imul(h,1664525)+1013904223)>>>0;const v=226+(h>>>24)/255*29;d.data[i]=v;d.data[i+1]=v;d.data[i+2]=v-3;d.data[i+3]=255}x.putImageData(d,0,0);x.strokeStyle='rgba(150,130,110,.16)';for(let i=0;i<260;i++){x.beginPath();const a=rnd('fa',i)*540,b=rnd('fb',i)*960;x.moveTo(a,b);x.quadraticCurveTo(a+rnd('fc',i)*30-15,b+10,a+rnd('fd',i)*40-20,b+rnd('fe',i)*30);x.stroke()}return c})();
const wave=(y,amp,len,ph,x0,x1,dep)=>{const p=[];for(let x=x0;x<=x1;x+=len/4)p.push([x,y+Math.sin(x/len*Math.PI*2+ph)*amp-Math.abs(Math.sin(x/len*Math.PI+ph*.5))*amp]);p.push([x1,y+dep],[x0,y+dep]);return p};
function sky(t,d,px){const G=g.createLinearGradient(0,0,0,H);G.addColorStop(0,rgb(mc([38,30,66],[255,196,120],d)));G.addColorStop(1,rgb(mc([150,64,82],[255,232,190],d)));g.fillStyle=G;g.fillRect(0,0,W,H);
  const sx=300-px*.03,sy=mix(560,430,d),sc=[];for(let i=0;i<20;i++){const a=i/20*Math.PI*2;sc.push([sx+Math.cos(a)*150,sy+Math.sin(a)*150])}cut(sc,rgb(mc([236,92,74],[255,244,200],d)),'sun',{j:5,sh:10});
  for(let L=0;L<3;L++){const p=[],by=[840,980,1120][L];for(let i=0;i<=10;i++)p.push([-300+i*170-px*[.05,.09,.14][L],by-(i%2?190:40)*(1-L*.2)-rnd('mt',L,i)*110]);p.push([1500,1900],[-300,1900]);cut(p,rgb(mc([[104,52,88],[74,42,82],[50,34,72]][L],[[246,170,122],[222,130,110],[176,96,104]][L],d)),'mt'+L,{cray:'rgba(255,220,200,.07)'})}
  for(let i=0;i<5;i++){const x=((rnd('cl',i)*1700+t*(d>.5?14:46)*(1+i*.2)-px*.06)%1700+1700)%1700-300,y=170+i*120+rnd('cz',i)*60,p=[];for(let a=0;a<=12;a++){const u=a/12*Math.PI*2;p.push([x+Math.cos(u)*(150+rnd('cw',i,a)*34),y+Math.sin(u)*(44+rnd('cv',i,a)*16)])}cut(p,rgb(mc([[70,54,92],[88,60,98]][i%2],[255,250,234],d)),'cl'+i,{sh:12})}}
function cliff(sd,d){const e=sd*GAP,f=sd*1500,p=sd<0?[[f,0],[e,0],[e-14,60],[e-60,220],[e-26,420],[e-90,760],[e-60,1900],[f,1900]]:[[e,0],[f,0],[f,1900],[e+70,1900],[e+90,800],[e+24,460],[e+70,240],[e+12,60]];cut(p,rgb(mc([92,58,78],[196,120,92],d)),'cf'+sd,{cray:'rgba(255,214,180,.14)',sh:22,j:12});
  cut(sd<0?[[f,-14],[e+4,-14],[e-4,34],[f,40]]:[[e-4,-14],[f,-14],[f,40],[e+4,34]],rgb(mc([66,108,96],[120,176,92],d)),'gr'+sd,{sh:10,rim:5});
  // the bridge ends short on both sides
  for(let i=0;i<3;i++){const x=e+sd*(60+i*250);cut([[x-13,-176],[x+13,-176],[x+13,0],[x-13,0]],'#a8693a','po'+sd+i,{wood:'rgba(70,34,20,.3)',j:3,rim:4,sh:8})}
  LB([[e+sd*60,-150],[e+sd*180,-120],[e+sd*310,-150],[e+sd*430,-120],[e+sd*560,-150]],7,'#d9a45e');
  // the snapped rope and a hanging plank at the edge
  LB([[e+sd*60,-150],[e+sd*26,-90+Math.sin(TQ*3)*8],[e+sd*22,-30+Math.sin(TQ*3)*12]],7,'#d9a45e');}
const river=(t,rise,d)=>{for(let L=0;L<4;L++)cut(wave(620-rise+L*90,34,300-L*30,t*(2.6+L*.5)*(L%2?1:-1)+L,-1500,1500,900),rgb(mc([[34,92,116],[28,76,104],[22,60,90],[16,44,74]][L],[[92,190,190],[70,168,178],[52,142,160],[40,116,140]][L],d)),'rv'+L+Math.floor(t*7.5),{sh:12,rim:9,rc:'#eaf4ea',j:9})};
const rain=(t,k)=>{if(k<=0)return;g.lineCap='round';g.lineWidth=5;g.strokeStyle=`rgba(236,240,250,${.5*k})`;for(let i=0;i<60;i++){const x=((rnd('ra',i)*1400-t*500)%1400+1400)%1400-160,y=(rnd('rb',i)*2100+t*2300)%2100-100;g.beginPath();g.moveTo(x,y);g.lineTo(x-14,y+58);g.stroke()}};
const label=(s,y,a,size,bg='#fff6e2',col='#241a28')=>{if(a<=0)return;g.save();g.font=`900 ${size}px Inter,"DejaVu Sans",sans-serif`;const w=g.measureText(s).width/2+44,h=size*.82,k=back(cl(a));g.translate(540,y);g.rotate(-.02);g.scale(k,k);cut([[-w,-h],[w,-h+6],[w-6,h],[-w+8,h-4]],bg,'lb'+s,{sh:14,rim:6,j:6});g.textAlign='center';g.fillStyle=col;g.fillText(s,0,size*.36);g.restore()};
const view=(x,y,z,s,f)=>{const n=Math.floor(T0*30);g.save();g.translate(540,1040);g.scale(z,z);g.translate(-x+(rnd('hx',n)-.5)*s,-y+(rnd('hy',n)-.5)*s);f();g.restore()};
// the steps on his back: time of each footfall
const STEPS=Array.from({length:9},(_,i)=>FIRST+i*1.0-(i>4?(i-4)*.12:0));
// he lies across: feet left, hands right. sag, slip 0..1, hang 0..1
function plank(t,sag,mood,slip=0,hang=0){const F=[mix(-GAP-22,-40+Math.sin(t*2.2)*26,hang),mix(-24,372,hang)],Hn=[GAP+26+slip*-2,-20],sh=[mix(GAP-62,GAP-28,hang),mix(-16+sag*.7,74,hang)],hip=[mix(-28,GAP-66+Math.sin(t*2.2)*8,hang),mix(-14+sag,176,hang)],kn=[mix(-105,10+Math.sin(t*2.2)*16,hang),mix(-22+sag*.6,276,hang)],o=HERO,S=1.12;
  const tail=[sh];for(let i=1;i<=6;i++)tail.push([sh[0]-6-i*mix(9,27,hang)+Math.sin(t*6-i*.8)*7,sh[1]+16+i*mix(22,7,hang)+Math.sin(t*7-i)*9*hang]);
  LB([sh,[mix(sh[0],Hn[0],.5),sh[1]-10],[Hn[0]+16,Hn[1]]],17,o.far);LB([hip,[kn[0]+8,kn[1]+12],[F[0]+14,F[1]+4]],19,o.far);if(!hang)LB(tail,19,o.scarf2);LB([hip,sh],25,o.col);LB([hip,kn,F],19,o.col);
  if(hang)LB(tail,19,o.scarf2);const hx=mix(sh[0]+6,sh[0]-34,hang),hy=mix(sh[1]+48,sh[1]-34,hang);g.save();g.translate(hx,hy);g.rotate(mix(.12,-.15,hang));g.scale(S,S);HD(0,0,33,o.col);face(mood,t);if(mood==='pain'||slip)for(let i=0;i<3;i++){const q=(t*1.6+i*.33)%1;g.fillStyle='#8fd4ee';g.globalAlpha=1-q;g.beginPath();g.ellipse(-30-q*22,-18-i*8+q*q*40,4.5,7,.5,0,7);g.fill()}g.restore();
  LB([[sh[0]-9,sh[1]-10],[sh[0]+10,sh[1]+10]],18,o.scarf);LB([sh,[mix(sh[0],Hn[0],.5)+4,sh[1]+mix(12,-30,hang)],Hn],17,o.col);HD(Hn[0]+4,Hn[1],10,o.col);return{sh,hand:Hn}}
const bag=(x,y,k,s=1,r=0)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);LB([[-16,-34],[-14,-52],[14,-52],[16,-34]],6,'#7a4a2a');cut([[-42,-34],[42,-34],[40,30],[-40,30]],k,'bag'+k,{j:4,rim:4,sh:7});cut([[-42,-8],[42,-8],[42,2],[-42,2]],'#f2cf6a','bb'+k,{j:2,rim:0,sh:0});g.restore()};
const GOLD='#c9483f';
function folk(i,x,y,p,o={}){return man(x,y,{s:1.05,T:TQ+i,col:FOLK[i%6],far:rgb(hx(FOLK[i%6]).map(v=>v*.72)),face:false,pose:p,dir:1,...o})}
function renderFrame(t){t=cl(t,0,DUR-1e-4);T0=t;TQ=Math.floor(t*15)/15;const q=TQ;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;const day=sm(t,END-.6,END+1.6);
  // the first two seconds are the middle of the story
  const cold=t<2.1,u=cold?t+9.55:t,uq=cold?q+9.55:q;let cam;
  if(cold)cam=[20,40,mix(1.75,1.55,t/2.1)];
  else{const K=[[2.1,-420,-120,1.12],[3.6,-330,-90,1.15],[4.6,-150,20,1.5],[5.6,-60,10,1.45],[7.4,0,-20,1.02],[11,20,0,1.12],[13,50,20,1.45],[14.6,110,30,1.75],[15.8,60,40,1.4],[SLIP,60,60,1.35],[17.4,60,120,1.2],[HANG,110,130,1.6],[19.6,130,110,1.7],[20.3,200,30,1.25],[GRAB,170,30,1.5],[22.8,170,30,1.62],[UP+.4,320,-110,1.35],[END,360,-110,1.2],[30,360,-150,1.02]];cam=[1,2,3].map(i=>keys(K.map(k=>[k[0],k[i]]),t))}
  const px=cam[0];sky(u,day,px);const st=STEPS.findLast(s=>u>s)??-9,hit=u<LASTIN+1?Math.max(0,1-(u-st)/.45):0,sag=26*hit+16*sm(u,FIRST,LASTIN)+Math.sin(uq*30)*1.6*sm(u,11,14);
  const shake=hit*12+bump(t,SLIP,.5)*26+bump(t,GRAB,.4)*22+bump(t,BAG,.2)*6;
  view(cam[0],cam[1],cam[2],shake,()=>{river(u,mix(0,190,sm(t,14,20))*(1-day)-day*120,day);cliff(-1,day);cliff(1,day);
    const lying=u>=LIEAT&&u<UP;
    // whoever has crossed walks away on the right
    const gone=[];
    if(u<LIEAT+1.2){ // the crowd arrives and stops at the edge
      for(let i=8;i>=0;i--){const X=mix(-1300-i*150,-330-i*96,sm(u,2,3.4+i*.12)),mv=u<3.3+i*.1,sc=i===0&&u>3.5;folk(i,X,-12,mv?{...run(uq*2.1+i*.3)}:P({hy:96,hl:sc?[30,-40]:[-14,70],hr:sc?[44,-30]:[20,66+Math.sin(uq*3+i)*6],lean:sc?-.12:.12,tilt:.2}),i===2||i===5?{front:j=>bag(j.ar[1][0],j.ar[1][1]+44,i===2?'#d99a3a':'#4d8f8a',.8)}:{})}}
    if(u<LIEAT+.05&&!cold){ // he looks at the gap, and understands
      const X=mix(-900,-GAP-60,sm(u,2.6,4)),dn=sm(u,5,5.6),lk=u>4;man(X+dn*80,-12+dn*4,{...HERO,s:1.12,T:uq,wind:.8,rot:dn*1.2,pose:u<4?run(uq*2.3,{mood:'focus'}):lerpPose(P({hy:92,lean:.28,hl:[-6,66],hr:[24,60],tilt:.35,mood:u<4.6?'shock':'focus'}),P({hy:60,lean:.8,hl:[80,-10],hr:[86,-6],mood:'focus'}),dn)})}
    if(lying&&u<BAG+9){const hang=sm(u,SLIP,SLIP+.35),m=u<FIRST?'focus':u<SLIP?(hit>.25||u>13?'pain':'focus'):u<17.3?'shock':u<20.4?(u<18.9?'pain':'sad'):u<GRAB+.2?'shock':u<22.9?'pain':'shock';if(u<GRAB)plank(uq,sag,m,u>14.6&&u<SLIP?1:0,hang);
      else{const L=sm(u,GRAB+.15,UP);g.save();g.translate(L*20,-L*130);plank(uq,0,m,0,1);g.restore()}}
    // the crossing: every step lands on him
    if(u>=FIRST-1.2&&u<SLIP+2)STEPS.forEach((s,i)=>{const v=u-s,X=v<0?mix(-260-i*8,-60,cl((v+.5)/.5)):v*330-40;if(v<-.5){if(i>2+0&&v<-3.4)return;const xx=-330+(v+.5)*110;if(xx>-1150)folk(i,Math.max(xx,-330-i*96),-12,gait(uq*1.6+i*.3,30,12,{lean:.1}),bags(i));return}if(X>1500)return;const over=X>-GAP&&X<GAP,y=over?-46+sag*.8-Math.abs(Math.sin(v*7))*14:-12;folk(i,X,y,over?{...gait(v*1.7,56,30),lean:.12,hl:[-40,30],hr:[42,26],tilt:-.05}:{...gait(uq*2.2+i*.3,54,28),lean:.22},bags(i))});
    // the one who had the heaviest bag stops
    if(u>=SLIP+2||(u>=17&&!cold)){const stop=sm(u,18.6,19),X=u<18.6?mix(620,880,(u-17)/1.6):mix(880,GAP+150,sm(u,19.1,20.4)),hold=u<BAG,kn=sm(u,BAG+.25,GRAB-.1),pull=sm(u,GRAB+.15,UP),warm=sm(u,BAG,GRAB+.5),dir=u<18.75?1:-1;
      if(u<END+9){const c=mc(hx(FOLK[3]),[246,196,140],warm),po=u<18.6?gait(uq*1.7,48,22,{lean:.1,hr:[14,72]}):u<19.1?P({lean:-.05,hr:[14,72],tilt:.1}):u<20.4?run(uq*2.4,{hr:[16,70]}):u<BAG+.25?P({hr:mixp([16,70],[70,-20],sm(u,20.4,BAG)),lean:.1}):null;
        const A=P({hy:36,lean:.85,hl:[34,60],hr:[54,58],fl:[-70,0],fr:[14,0]}),Bp=P({hy:78,lean:-.35,hl:[80,22],hr:[84,18],fl:[-40,0],fr:[44,0]});
        const seat=sm(u,UP,UP+.7);man(mix(mix(X,285,pull),470,seat),-12,{s:1.12,T:uq,dir,col:rgb(c),far:rgb(c.map(v=>v*.74)),face:warm>.3,wind:.4,pose:{...(po||lerpPose(lerpPose(lerpPose(P({lean:.2}),A,kn),Bp,pull),P({hy:34,lean:.12,hl:[30,34],hr:[40,30],fl:[52,0],fr:[70,0]}),seat)),mood:u<UP?'pain':'happy'},front:hold&&dir===1||u<BAG?(j=>bag(j.ar[1][0],j.ar[1][1]+44,GOLD,1)):null});
        if(u>=BAG){const v=u-BAG;bag(GAP+150-70-v*150,-90+v*v*520-v*180,GOLD,1.1,-v*3.4)}}}
    // both safe on the grass
    if(u>=UP){const s=sm(u,UP,UP+.7);man(GAP+76+50*s,-12-Math.sin(s*Math.PI)*46,{...HERO,s:1.12,T:uq,wind:.35,dir:1,pose:lerpPose(P({hy:40,lean:.9,hl:[60,40],hr:[70,44],mood:'shock',fl:[-80,0],fr:[-60,0]}),P({hy:34,lean:.08,hl:[-34,60],hr:[mix(44,96,sm(u,25,25.6)),mix(36,-6,sm(u,25,25.6))],fl:[52,0],fr:[72,0],mood:u>24.6?'happy':'sad',tilt:u>24.6?.05:.25}),s)})}
  });
  rain(t,(1-day)*sm(u,1,4));
  g.save();g.globalCompositeOperation='multiply';g.drawImage(grain,0,0,W,H);g.restore();
  const V=g.createRadialGradient(540,980,560,540,980,1260);V.addColorStop(0,'rgba(24,8,34,0)');V.addColorStop(1,`rgba(24,8,34,${.62*(1-day*.8)})`);g.fillStyle=V;g.fillRect(0,0,W,H);
  if(cold){label('Everyone stepped on him.',420,cl((t+.3)/.25),62)}
  label('One step was missing.',420,cl((t-3.9)/.2)*(t<5.7?1:0),70);
  label('Nobody looked down.',420,cl((t-12.2)/.2)*(t<14.9?1:0),70);
  label('One man turned around.',420,cl((t-19)/.2)*(t<21.3?1:0),66,'#ffd27a');
  if(t>END){label('Everyone stepped on him.',330,cl((t-END-.1)/.2),62);label('One reached down.',480,cl((t-END-1.2)/.2),78,'#ff8f3a')}
  const fl=Math.max(bump(t,2.1,.15)*.5,bump(t,SLIP,.15)*.35,bump(t,GRAB,.18)*.45,bump(t,UP,.3)*.5);if(fl>0){g.fillStyle=`rgba(255,240,214,${fl})`;g.fillRect(0,0,W,H)}
  g.save();g.globalAlpha=.5;g.font='600 32px Inter,"DejaVu Sans",sans-serif';g.textAlign='center';g.fillStyle='#fff6e2';g.fillText('@TheOrangeScarfAnimated',540,1580);g.restore()}
const mixp=(a,b,p)=>[mix(a[0],b[0],p),mix(a[1],b[1],p)],bags=i=>i===2||i===5||i===7?{front:j=>bag(j.ar[1][0],j.ar[1][1]+40,['','','#d99a3a','','','#4d8f8a','','#8a6fc0'][i],.8)}:{};
window.TIMELINE={frames:DUR*30,fps:30,width:W,height:H};window.renderFrame=renderFrame;
