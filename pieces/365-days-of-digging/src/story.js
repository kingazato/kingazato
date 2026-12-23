// ---------- story: one deep hole against nine shallow ones ----------
const DUR=31,SX=420,CUT=2,SNAPS=13.5,FALL=15.2,CLAW=20,HIT=25,GEY=26,AQ=2075;
const HX=i=>110-130*i,HOLES=[[2,4.1,185],[5,6,150],[6.5,7.4,165],[7.9,8.6,135],[11,12,155],[12.5,13.4,140],[13.9,14.8,160],[20.7,21.8,150],[22.2,23.1,130]];
const keys=(K,t)=>{let i=1;while(i<K.length-1&&t>K[i][0])i++;const a=K[i-1],b=K[i];return mix(a[1],b[1],cl((t-a[0])/(b[0]-a[0])))};
const depth=t=>keys([[2,0],[4.5,125],[8.5,620],[13,1190],[15,1280],[20.5,1280],[25,2000],[32,2000]],t);
const day=t=>Math.floor(keys([[2,1],[4.5,24],[8.5,110],[13,190],[15,200],[20.5,203],[25,365],[32,365]],t)+1e-6);
const hole=(i,t)=>{const[a,b,d]=HOLES[i];return d*cl((t-a)/(b-a))};
const storm=t=>.42,dawn=t=>0;
const wt=t=>t<CUT?15.14+t*.9:t;                                  // the first two seconds are a flash-forward
const DOWN=P({hy:84,lean:.5,hl:[8,40],hr:[34,74],fl:[-30,0],fr:[26,0],tilt:.1,mood:'focus'}),UP=P({hy:98,lean:-.02,hl:[14,-26],hr:[46,14],fl:[-28,0],fr:[24,0],mood:'focus'});
const swing=k=>{const p=((k%1)+1)%1;return p<.6?sm(p,.08,.6):1-Math.pow(cl((p-.78)/.22),2)};
const dig=k=>lerpPose(DOWN,UP,swing(k));
const claw=k=>{const s=Math.sin(k*Math.PI*2);return P({hy:62,lean:.85,hl:[26-s*12,66+s*22],hr:[34+s*12,66-s*22],fl:[-34,0],fr:[22,0],tilt:-.15,mood:'focus'})};
function shovel(g,j){const a=j.al[1],b=j.ar[1],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=[(b[0]-a[0])/d,(b[1]-a[1])/d];g.save();g.translate(...a);g.rotate(Math.atan2(u[1],u[0]));limb(g,[[-10,0],[104,0]],8,'#a5713f');limb(g,[[-12,-10],[-12,10]],7,'#a5713f');g.beginPath();g.moveTo(98,-17);g.lineTo(128,-15);g.lineTo(148,0);g.lineTo(128,15);g.lineTo(98,17);g.closePath();g.lineJoin='round';g.lineWidth=9;g.strokeStyle='#0b0d18';g.stroke();g.fillStyle='#9aa6bb';g.fill();g.restore()}
function doubt0(t){t=Math.max(t,HOLES[0][0]);const f={look:LOOK.D,seed:.7,dir:1,rot:0,prop:shovel};
  if(t>=16.4&&t<19.6){f.x=262;f.y=0;f.prop=null;f.pose=P({lean:.42,tilt:.25,hl:[-10,70],hr:[30,66],mood:t<17.6?'shock':'happy'});if(t>17.9){f.pose.tilt=.1+Math.sin(t*15)*.05}return f}
  let i=HOLES.length-1;while(i>0&&t<HOLES[i][0]-.45)i--;const[a,b,d]=HOLES[i],hx=HX(i);f.x=hx;
  if(t<a){const p=cl((t-a+.45)/.45),x0=HX(i-1),y0=0;f.dir=-1;f.x=mix(x0,hx,p);f.y=mix(HOLES[i-1][2]*(t<a-.45?1:1)*(i===4?0:1),0,p)*(1-p)-Math.sin(p*Math.PI)*150;f.pose=P({hy:88,lean:.2,hl:[20,-20],hr:[44,10],fl:[-40,-20],fr:[36,-30],mood:'focus'});return f}
  if(t<b){f.y=hole(i,t);f.pose=dig(t*2+.5);return f}
  f.y=d;f.pose=P({hl:[-6,50],hr:[26,74],mood:'sad',tilt:.2});
  if(i===3){const o=sm(t,8.65,8.95);f.y=mix(d,0,o)-Math.sin(o*Math.PI)*60;f.x=hx+75*o;f.pose=P({prop:0,hl:[-14,70],hr:[t<10.7?64:20,t<10.7?-8+Math.sin(t*9)*8:60],lean:.08,mood:'happy',tilt:Math.sin(t*8)*.05});f.prop=null}
  if(i===8&&t>23.1){const q=t-23.1,o=sm(t,23.1,23.5);f.dir=-1;f.y=mix(d,0,o)-Math.sin(o*Math.PI)*60;f.x=hx-mix(0,60,o);f.prop=null;f.pose=t<24.2?P({mood:'sad',tilt:.25}):walk(t*1.6);if(t>24.2){f.x-=Math.min(t-24.2,2)*30;f.pose.mood='sad';f.pose.tilt=.2}
    if(t>26.35){f.dir=1;f.pose=P({mood:'shock',lean:-.1,hl:[-30,30],hr:[36,20]});if(t>28.4){const k=sm(t,28.4,28.9);f.pose=lerpPose(f.pose,P({hy:52,lean:.25,fl:[-54,0],fr:[20,0],hl:[-6,70],hr:[20,70],mood:'sad',tilt:.3}),k)}}}
  return f}
function patience0(t){const f={look:LOOK.P,seed:0,dir:-1,rot:0,x:SX+14,y:depth(t),prop:shovel};
  if(t<SNAPS){f.pose=dig(t*2);if(t>9&&t<10.6)f.pose.tilt-=.25;return f}
  f.prop=null;
  if(t<14.1){f.pose=P({hl:[20,30],hr:[40,34],tilt:.25,mood:'shock'});return f}
  if(t<14.75){f.pose=claw(t*3);return f}
  if(t<FALL+.25){f.pose=P({hy:80,lean:-.05,hl:[-20,40],hr:[30,30],tilt:-.65,mood:'shock'});return f}
  if(t<CLAW-.05){const o=sm(t,FALL+.25,FALL+.5);f.pose=lerpPose(P({hy:80,lean:-.05,hl:[-20,-50],hr:[30,-60],tilt:-.5,mood:'shock'}),P({hy:46,lean:.75,hl:[24,-44],hr:[34,-40],fl:[-34,0],fr:[24,0],tilt:.35,mood:'shut'}),o);return f}
  if(t<20.5){const u=sm(t,CLAW-.05,CLAW+.12);f.pose=lerpPose(P({hy:46,lean:.75,hl:[24,-44],hr:[34,-40],mood:'focus'}),P({hy:100,lean:-.05,hl:[-20,-84],hr:[24,-84],fl:[-30,0],fr:[28,0],tilt:-.2,mood:'focus'}),u);return f}
  if(t<HIT){f.pose=claw(t*4);return f}
  if(t<GEY){f.pose=P({hy:62,lean:.6,hl:[26,60],hr:[34,60],fl:[-34,0],fr:[22,0],tilt:.15,mood:'shock'});return f}
  f.y=crest(t)+8;const w=t*7;f.pose=t<27.2?P({hl:[-52,-44+Math.sin(w)*12],hr:[54,-50+Math.cos(w)*12],fl:[-36,-10],fr:[34,-18],mood:'shock'}):P({hy:96,hl:[-30,50],hr:[34,46],fl:[-28,0],fr:[26,0],mood:'focus',tilt:.05});return f}
const crest=t=>t<GEY?depth(t):mix(2000,-330,1-Math.pow(1-cl((t-GEY)/.62),2))+sm(t,26.6,27.6)*165+Math.sin(t*5)*8*sm(t,26.6,27);
const eased=F=>t=>{const f=F(t);let n=3,x=f.x*3,y=f.y*3,r=f.rot*3;const o={},ks=Object.keys(f.pose).filter(k=>Array.isArray(f.pose[k])||typeof f.pose[k]==='number');for(const k of ks)o[k]=[].concat(f.pose[k]).map(v=>v*3);
  for(const[q,w]of[[-2,1],[-1,2],[1,2],[2,1]]){const u=t+q/30;if(u<0||u>=DUR)continue;const h=F(u);if(h.dir!==f.dir||Math.abs(h.x-f.x)>120)continue;n+=w;x+=h.x*w;y+=h.y*w;r+=h.rot*w;for(const k of ks)[].concat(h.pose[k]).forEach((v,i)=>o[k][i]+=v*w)}
  f.x=x/n;f.y=y/n;f.rot=r/n;for(const k of ks)f.pose[k]=o[k].length>1?o[k].map(v=>v/n):o[k][0]/n;return f};
const doubt=eased(doubt0),patience=eased(patience0);
const CAM=[[0,420,1150,1.75],[1.97,420,1180,2.15],[2,280,-70,1.45],[4.4,260,0,1.35],[6.5,110,260,.95],[8.4,-10,270,.8],[10.8,-10,280,.82],[12.6,-110,520,.62],[13.1,420,1090,1.7],[14.2,420,1110,1.75],[15,420,1150,1.75],[16.4,420,1180,2.1],[17.3,340,-60,1.6],[19,340,-50,1.7],[19.5,420,1180,1.9],[20.3,420,1180,1.75],[21.3,-190,570,.5],[22.8,-210,570,.5],[24.1,-210,570,.5],[24.7,420,1900,1.6],[25.9,420,1930,2],[26.5,420,-120,.95],[27.5,-300,440,.6],[32,-300,430,.58]];
const HITS=[FALL,FALL+.35,FALL+.7,CLAW,HIT,GEY,SNAPS];
function cam(t){let i=1;while(i<CAM.length-1&&t>CAM[i][0])i++;const a=CAM[i-1],b=CAM[i],p=t<CUT?cl((t-a[0])/(b[0]-a[0])):sm(t,a[0],b[0]);const c=[1,2].map(k=>mix(a[k],b[k],p)),z=Math.exp(mix(Math.log(a[3]),Math.log(b[3]),p)),u=wt(t);
  const S=Math.max(0,...HITS.map(q=>bump(u,q,.5)))*26+(u>14.4&&u<FALL?6:0)+(t>GEY&&t<27.5?9:0),n=Math.floor(t*30);return{x:c[0]+(rnd('x',n)-.5)*S/z,y:c[1]+(rnd('y',n)-.5)*S/z,z}}
