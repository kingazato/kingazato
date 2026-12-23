// ---------- story: four climbers, one summit ----------
const DUR=33,CUT=2,STORM=9,DROP=11,FALL=16,SNAP=18,OUT=20,TOPT=24,ICE=25.7,SX=3150,C0=2050,C1=2180,EDGE=C1+6;
const keys=(K,t)=>{let i=1;while(i<K.length-1&&t>K[i][0])i++;const a=K[i-1],b=K[i];return mix(a[1],b[1],cl((t-a[0])/(b[0]-a[0])))};
const gy=x=>keys([[-3000,700],[0,0],[700,-240],[3060,-2110],[3110,-2130],[5000,-2130]],x)+(x<3060?Math.sin(x*.013)*8+Math.sin(x*.031)*4:0);
const wt=t=>t<CUT?16.25+t*.86:t;
const storm=t=>mix(.25,.95,sm(wt(t),STORM-.6,STORM+.8)),dawn=t=>0;
const mx=t=>keys([[2,480],[5.2,1010],[6.6,1165],[7.3,1185],[33,1185]],t);
const ex=t=>keys([[2,300],[9,1090],[10.4,1420],[11.4,1440],[14.5,1990],[15,2240],[22,2880],[TOPT,SX],[33,SX]],t);
const ox=t=>keys([[2,120],[9,1000],[11.5,1300],[15.75,2020],[FALL,2085],[OUT,2150],[OUT+.45,2235],[24,2560],[33,2740]],t);
const px=t=>keys([[2,-60],[9,890],[11.9,1290],[12.4,1330],[14.8,1330],[20,1800],[21.9,2020],[22.35,2215],[26.3,3010],[28,3014],[33,2885]],t);
const left=t=>Math.max(0,Math.round((SX-Math.max(mx(t),ex(t)))/2.7)),temp=t=>-Math.round(keys([[2,5],[9,12],[11,24],[18,38],[24,52],[26,60],[33,60]],t));
const onSlope=f=>{const y=gy(f.x);for(const k of['fl','fr'])f.pose[k]=[f.pose[k][0],f.pose[k][1]+cl(gy(f.x+f.pose[k][0]*f.dir)-y,-46,46)];f.y=y;return f};
const climb=(x,o={})=>{const q=x/132,s=Math.sin(q*Math.PI*2);return gait(q,33,18,{lean:.46,hy:84,hl:[44-s*16,26+s*18],hr:[44+s*16,26-s*18],tilt:-.25,mood:'focus',...o})};
// packs and the coat
function bagAt(g,x,y,c){g.lineJoin='round';const R=(a,b,w,h,r,q)=>{g.beginPath();g.roundRect(a,b,w,h,r);g.lineWidth=9;g.strokeStyle='#0b0d18';g.stroke();g.fillStyle=q;g.fill()};R(x-42,y-136,84,136,22,c[0]);R(x-48,y-162,96,34,17,c[1]);R(x-28,y-56,56,42,10,c[2]);g.fillStyle='rgba(255,240,210,.2)';g.fillRect(x-34,y-124,12,100)}
const BAG={E:['#7a45c9','#ffc62e','#9a68e0'],O:['#8d2f33','#3b2a33','#b04a4a'],M:['#d9921e','#fff0a8','#f0b545'],P:['#4d6a58','#ff8a2b','#658872']};
const pack=k=>(g,j)=>{g.save();g.translate((j.hip[0]+j.sh[0])/2,(j.hip[1]+j.sh[1])/2);g.rotate(Math.atan2(j.sh[0]-j.hip[0],j.hip[1]-j.sh[1]));g.scale(.76,.76);bagAt(g,-66,60,BAG[k]);g.restore();limb(g,[[j.sh[0]-10,j.sh[1]+4],[j.sh[0]+10,j.sh[1]+16],[j.sh[0]-2,j.sh[1]+42]],6,'#2c2030')};
const coat=(g,j)=>{const d=[j.hip[0]-j.sh[0],j.hip[1]-j.sh[1]];limb(g,[[j.sh[0],j.sh[1]+14],[j.hip[0],j.hip[1]+8]],46,'#7a45c9');limb(g,[[j.hip[0]-22,j.hip[1]+16],[j.hip[0]+22,j.hip[1]+16]],10,'#ffc62e');limb(g,[[j.sh[0]+16,j.sh[1]+20],[j.hip[0]+17,j.hip[1]+4]],5,'#ffc62e')};
const both=(g,j)=>{pack('P')(g,j);coat(g,j);limb(g,[[j.sh[0]-9,j.sh[1]-7],[j.sh[0]+11,j.sh[1]-5]],15,'#ff8a2b')};
function moti0(t){const f={look:LOOK.M,seed:.3,dir:1,rot:0,x:mx(t),prop:pack('M')};
  if(t<5.6){f.pose=run(f.x/215,{lean:.42,hy:88,mood:'happy',tilt:-.2});if(t>2.5&&t<4){f.pose.hr=[30,-76];f.pose.hl=[-30,-50]}return onSlope(f)}
  const tired=sm(t,5.6,6.6);if(t<7.3){f.pose=lerpPose(run(f.x/215,{lean:.42,mood:'shock'}),climb(f.x,{lean:.7,hy:74,mood:'shut',tilt:.2,hl:[20,72],hr:[30,72]}),tired);return onSlope(f)}
  const u=sm(t,7.3,7.75);f.pose=lerpPose(climb(f.x,{lean:.7,hy:74,mood:'shut',tilt:.2,hl:[20,72],hr:[30,72]}),P({hy:32,lean:-.12,hl:[-34,46],hr:[42,44],fl:[52,0],fr:[74,0],tilt:.25,mood:t>9.5&&t<13?'sad':'shut'}),u);return onSlope(f)}
function ego0(t){const f={look:LOOK.E,seed:.6,dir:1,rot:0,x:ex(t),prop:t<DROP?pack('E'):null};
  if(t<10.4){f.pose=climb(f.x,{lean:.5,tilt:t>8.6&&t<9.8?-.5:-.25});return onSlope(f)}
  if(t<11.45){const u=sm(t,10.4,10.7),k=sm(t,DROP-.12,DROP+.12);f.pose=lerpPose(climb(f.x),P({lean:.1,hl:[-14,20],hr:[20,14],tilt:.1,mood:'focus'}),u);f.pose=lerpPose(f.pose,P({lean:.3,hl:[-66,-30],hr:[-50,-10],fl:[-26,0],fr:[34,0],tilt:-.1,mood:'focus'}),k);return onSlope(f)}
  const cold=sm(t,20.5,24);
  if(t<TOPT){f.pose=t<16?run(f.x/215,{lean:.5,hy:88,mood:'happy',tilt:-.2}):climb(f.x,{lean:.5+.2*cold,mood:cold>.4?'shut':'focus',tilt:-.2+.3*cold+Math.sin(t*44)*.04*cold});if(cold>.5){f.pose.hl=[26,36];f.pose.hr=[14,34]}f.ice=cold*.45;return onSlope(f)}
  const u=sm(t,24.2,24.55),fr=sm(t,25.1,ICE);f.ice=.45+.55*fr;f.pose=lerpPose(climb(SX,{lean:.7,mood:'shut'}),P({lean:-.06,hy:100,hl:[-26,56],hr:[46,-74],fl:[-24,0],fr:[24,0],tilt:-.12,mood:'happy'}),u);if(t<ICE&&t>24.6){f.pose.tilt+=Math.sin(t*50)*.05*(1-fr);f.pose.hr=[46+Math.sin(t*46)*4*(1-fr),-74]}f.solid=fr;return onSlope(f)}
function obs0(t){const f={look:LOOK.O,seed:1.7,dir:1,rot:0,x:ox(t),prop:t<FALL+.1?pack('O'):null};
  if(t<15.75){f.pose=climb(f.x,{lean:.56});return onSlope(f)}
  const ey=gy(EDGE);
  if(t<SNAP){const u=sm(t,FALL,FALL+.35),sw=Math.sin((t-FALL)*5)*(t<17?.09:.05);f.pose=P({hl:[-24,mix(-30,58,sm(t,16.6,17))],hr:[EDGE-2140,-84],fl:[-20+Math.sin(t*9)*18,-6],fr:[12+Math.cos(t*8)*16,-2],lean:.02,tilt:-.2,mood:t<17?'shock':'focus'});f.pose.hr=[40,-76];f.x=mix(2060,EDGE-44,u);f.y=mix(gy(2040),ey+258,u*u)+(u<1?0:Math.sin(t*5)*3);f.rot=sw*.5;f.armIce=sm(t,16.5,17.7);return f}
  f.lost=1;const fy=ey+420;
  if(t<OUT){const d=t-SNAP,q=cl(d/.32);f.x=EDGE-54;f.y=mix(ey+258,fy,q*q);const land=sm(t,SNAP+.3,SNAP+.42),up=sm(t,19,19.5);f.pose=lerpPose(P({hl:[-40,-50],fl:[-26,-20],fr:[24,-26],mood:'shock',hr:[20,10]}),P({hy:42,lean:.7,hl:[34,50],hr:[20,20],fl:[-46,0],fr:[26,0],tilt:.35,mood:'shut'}),land);f.pose=lerpPose(f.pose,P({hy:88,lean:.2,hl:[24,-40],hr:[20,20],fl:[-28,0],fr:[24,0],tilt:-.5,mood:'focus'}),up);return f}
  if(t<OUT+.45){const p=(t-OUT)/.45;f.x=mix(EDGE-54,2235,p*p);f.y=mix(fy,gy(2235),p)-Math.sin(p*Math.PI)*150;f.pose=P({hy:88,lean:.5,hl:[50,-46],hr:[20,20],fl:[-46,-14],fr:[34,-34],mood:'focus',tilt:-.2});return f}
  f.pose=climb(f.x,{lean:.62,hr:[14,16]});if(t>28){f.pose.lean=.72}return onSlope(f)}
function patience0(t){const f={look:LOOK.P,seed:0,dir:1,rot:0,x:px(t),prop:t<14.2?pack('P'):both,coat:t>=14.2};
  if(t<12.4){f.pose=climb(f.x,{lean:.4});return onSlope(f)}
  if(t<14.8){const k=sm(t,12.4,12.75),up=sm(t,13.4,13.8),on=sm(t,14,14.3)*(1-sm(t,14.5,14.8));f.pose=lerpPose(climb(1330,{lean:.4}),P({hy:62,lean:.7,hl:[44,60],hr:[56,58],fl:[-30,0],fr:[26,0],tilt:.1,mood:'ok'}),k);f.pose=lerpPose(f.pose,P({lean:.1,hl:[34,10],hr:[46,4],tilt:-.3,mood:'ok'}),up);if(on>0)f.pose=lerpPose(f.pose,P({hl:[-30,-20],hr:[34,-30],mood:'focus'}),on);if(t>13.4&&t<14.2){f.prop=(g,j)=>{pack('P')(g,j);const h=j.ar[1];limb(g,[[h[0]-10,h[1]+4],[h[0]-4,h[1]+66]],44,'#7a45c9');limb(g,[[h[0]-26,h[1]+88],[h[0]+18,h[1]+88]],9,'#ffc62e')}}return onSlope(f)}
  if(t<21.9||(t>22.35&&t<26.3)){f.pose=climb(f.x,{lean:.42});return onSlope(f)}
  if(t<=22.35){const p=(t-21.9)/.45;f.pose=P({hy:88,lean:.35,hl:[40,-10],hr:[46,-20],fl:[-50,-16],fr:[44,-30],mood:'focus'});f.y=mix(gy(2020),gy(2215),p)-Math.sin(p*Math.PI)*90;return f}
  if(t<28){const k=sm(t,26.3,26.6);f.pose=lerpPose(climb(3010,{lean:.42}),P({lean:.02,tilt:-.38,mood:t<27.2?'shock':'sad',hl:[-10,70],hr:[20,68]}),k);if(t>27.5)f.pose.tilt=mix(-.38,.25,sm(t,27.5,27.9));return onSlope(f)}
  f.dir=-1;f.pose=walk(f.x/110);f.pose.lean=-.02;f.pose.tilt=.15;f.pose.mood='focus';return onSlope(f)}
const eased=F=>t=>{const f=F(t);let n=3,x=f.x*3,y=f.y*3;const o={},ks=Object.keys(f.pose).filter(k=>Array.isArray(f.pose[k])||typeof f.pose[k]==='number');for(const k of ks)o[k]=[].concat(f.pose[k]).map(v=>v*3);
  for(const[q,w]of[[-2,1],[-1,2],[1,2],[2,1]]){const u=t+q/30;if(u<0||u>=DUR)continue;const h=F(u);if(h.dir!==f.dir||Math.abs(h.x-f.x)>120||!!h.lost!==!!f.lost)continue;n+=w;x+=h.x*w;y+=h.y*w;for(const k of ks)[].concat(h.pose[k]).forEach((v,i)=>o[k][i]+=v*w)}
  f.x=x/n;f.y=y/n;for(const k of ks)f.pose[k]=o[k].length>1?o[k].map(v=>v/n):o[k][0]/n;return f};
const moti=eased(moti0),ego=eased(ego0),obs=eased(obs0),patience=eased(patience0);
const CAM=[[0,2120,30,1.6],[1.97,2125,40,2.05],[2,215,-120,1.18],[3,370,-120,1.0],[4.8,730,-60,.86],[5.8,900,-60,.86],[7.1,1190,-110,1.4],[8.9,1190,-110,1.45],[9.9,1390,-120,1.35],[11,1420,-140,1.5],[11.6,1390,-120,1.25],[12.6,1370,-120,1.4],[14.5,1360,-130,1.6],[15.3,2000,-110,1.35],[16.2,2125,30,1.5],[18,2125,50,1.9],[18.4,2125,240,1.6],[19.6,2130,230,1.6],[20.2,2215,-120,1.35],[21.2,2320,-110,1.25],[21.9,2870,-130,1.3],[24,3120,-140,1.35],[25.7,3150,-190,1.75],[26.2,3140,-185,1.75],[26.8,3080,-150,1.3],[28.1,3070,-150,1.3],[29.1,2200,40,.455],[30.3,2200,40,.45],[31.3,3215,-190,1.35],[33,3245,-195,1.55]];
function cam(t){let i=1;while(i<CAM.length-1&&t>CAM[i][0])i++;const a=CAM[i-1],b=CAM[i],p=t<CUT?cl((t-a[0])/(b[0]-a[0])):sm(t,a[0],b[0]);const x=mix(a[1],b[1],p),y=mix(gy(a[1])+a[2],gy(b[1])+b[2],p),z=Math.exp(mix(Math.log(a[3]),Math.log(b[3]),p)),u=wt(t);
  const S=Math.max(bump(u,FALL,.5)*28,bump(u,SNAP,.45)*(t>CUT?34:0),bump(u,SNAP+.32,.35)*24,bump(t,STORM,.5)*18,bump(t,ICE,.35)*14,bump(t,OUT+.45,.3)*20)+(t>STORM&&t<ICE?3:0)+(u>17&&u<SNAP?5:0),n=Math.floor(t*30);return{x:x+(rnd('x',n)-.5)*S/z,y:y+(rnd('y',n)-.5)*S/z,z}}
