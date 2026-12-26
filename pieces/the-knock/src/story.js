// ---------- story: three knocks means me ----------
const DUR=31,CUT=2,DAY=25.8,DX=430,EATG=14.12,EATA=17.8,SLAM=24.45;
const KN=[7.9,8.3,20,20.45,20.9],KEND=[29.95,30.35],KCOLD=[.12,.5],HIT=[SLAM,24.85,25.3];
const keys=(K,t)=>{let i=1;while(i<K.length-1&&t>K[i][0])i++;const a=K[i-1],b=K[i];return mix(a[1],b[1],cl((t-a[0])/(b[0]-a[0])))};
const skeys=(K,t)=>{let i=1;while(i<K.length-1&&t>K[i][0])i++;const a=K[i-1],b=K[i];return mix(a[1],b[1],sm(t,a[0],b[0]))};
const wt=t=>t<CUT?8.95+t*.58:t;
const storm=t=>t<DAY?.45:0,dawn=t=>t<DAY?0:1;
const doorO=t=>skeys([[5.1,0],[5.45,1],[5.95,1],[6.2,0],[16.1,0],[16.35,1],[17.95,1],[18.15,0],[23.25,0],[23.5,1],[24.28,1],[SLAM,0]],t);
const shutO=t=>skeys([[13.3,0],[13.6,1],[14.4,1],[14.75,0]],t);
const FL=t=>t>=DAY?1:keys([[2,.8],[6,.7],[7.6,.5],[14,.4],[18,.28],[19.5,.14],[25.8,.12]],t);
const put=(f,x,y=0)=>{f.x=x;f.y=y;return f};
const curl=(t,o={})=>P({hy:34,lean:.2,hl:[40,30],hr:[46,36],fl:[36,0],fr:[58,0],tilt:.15,mood:'shut',...o});
const scared=(t,o={})=>P({hl:[24,28+Math.sin(t*41)*2],hr:[34,22+Math.sin(t*41)*2],lean:-.06,mood:'shock',tilt:Math.sin(t*3)*.08,...o});
const push=(t,o={})=>P({hy:84,lean:.42,hl:[56,-6],hr:[60,20],fl:[-60,0],fr:[-6,0],mood:t%1.2<.7?'shut':'shock',tilt:.1,...o});
function patience0(t){const f={look:LOOK.P,seed:0,dir:-1,rot:0,hide:(t>6.6&&t<22.35)};
  if(t<4.9){f.pose=t<3.4?P({hl:[-14,72],hr:[44,30+Math.sin(t*6)*8],mood:'ok',lean:.08}):P({hl:[-14,72],hr:[40,-46+Math.sin(t*5)*3],mood:'focus',lean:.05});f.three=t>3.5;return put(f,292)}
  if(t<7){f.dir=1;const p=sm(t,5.25,6.5);f.pose=lerpPose(P({hl:[-14,72],hr:[50,10],mood:'focus'}),walk(t*2.1),sm(t,5.2,5.4));f.pose.lean=.16;return put(f,mix(292,900,p))}
  if(t<21.1){const k=Math.max(0,...KN.map(q=>cl(1-Math.abs(t-q)/.16)));f.pose=P({hy:66,lean:.35,hl:[30,50],hr:[34+k*16,-10],fl:[-50,0],fr:[20,0],mood:'sad',tilt:.2+Math.sin(t*40)*.02});return put(f,520)}
  if(t<23.6){f.pose=curl(t,{lean:.35,tilt:.35,hl:[30,40],hr:[34,44]});return put(f,535)}
  if(t<DAY){const p=sm(t,23.6,24.3);f.dir=-1;f.pose=lerpPose(P({hy:30,lean:.75,hl:[70,-6],hr:[76,2],fl:[-96,-14],fr:[-92,-4],mood:'shut',tilt:-.2}),curl(t,{mood:'shock',lean:.05,tilt:-.1}),sm(t,24.35,24.7));f.dir=-1;return put(f,mix(535,150,p))}
  f.dir=t>30.1?1:-1;f.pose=t>29.97?scared(t,{lean:-.12}):P({hl:[-16,70],hr:[44,30],mood:t>27.4?'happy':'ok',tilt:.05});return put(f,30)}
function fear0(t){const f={look:LOOK.F,seed:1.6,dir:1,rot:0};
  if(t<6.3){f.pose=t>4.95?scared(t,{hr:[62,-6],lean:.18}):scared(t);return put(f,140)}
  if(t<8){f.pose=lerpPose(scared(t),curl(t,{mood:'shock'}),sm(t,6.4,6.8));return put(f,140)}
  if(t<11.3){f.pose=lerpPose(lerpPose(curl(t,{mood:'shock'}),scared(t),sm(t,8,8.3)),P({hl:[34,20],hr:[50,-14+Math.sin(t*39)*2],lean:.14,mood:'shock',tilt:.12+Math.sin(t*43)*.02,fl:[-26,0],fr:[22,0]}),sm(t,8.5,8.8));f.pose.hr=t>10.1?[36,-52]:f.pose.hr;return put(f,mix(140,322,sm(t,8.2,8.85)))}
  if(t<16.3){f.dir=-1;f.pose=scared(t,{lean:t>13.9&&t<14.7?-.25:-.08});return put(f,mix(322,190,sm(t,14.6,15.3)))}
  if(t<18.75){const p=sm(t,17.75,17.98);f.pose=lerpPose(scared(t,{lean:-.2}),push(t,{mood:'shock'}),p);return put(f,mix(190,350,p))}
  if(t<21.3){f.pose=lerpPose(push(t),curl(t,{mood:t<20?'shut':'shock',tilt:t<20?.3:-.1}),sm(t,18.75,19.15));return put(f,mix(350,235,sm(t,18.75,19.15)))}
  if(t<22.3){f.pose=lerpPose(curl(t,{mood:'shock'}),P({hy:52,lean:1.15,hl:[34,62],hr:[52,60],fl:[-56,0],fr:[-30,0],mood:'shock',tilt:.1}),sm(t,21.3,21.7));return put(f,mix(235,215,sm(t,21.3,21.7)))}
  if(t<23.55){f.pose=lerpPose(P({hy:52,lean:1.15,hl:[34,62],hr:[52,60],fl:[-56,0],fr:[-30,0],mood:'shock',tilt:.1}),P({hl:[40,10],hr:[64,14+Math.sin(t*45)*3],lean:.15,mood:t>22.9?'focus':'shock',fl:[-26,0],fr:[24,0]}),sm(t,22.3,22.65));return put(f,mix(215,345,sm(t,22.4,22.8)))}
  if(t<24.1){const p=sm(t,23.6,24.1);f.pose=P({hy:82,lean:mix(.5,-.35,p),hl:[66,30],hr:[72,36],fl:[-44,0],fr:[42,0],mood:'focus'});return put(f,mix(385,150,p))}
  if(t<DAY){const p=sm(t,24.1,SLAM-.05),b=Math.max(0,...HIT.map(q=>bump(t,q,.3)));f.pose=lerpPose(run(t*3,{mood:'focus'}),push(t),sm(t,24.25,SLAM));f.pose.lean-=b*.2;return put(f,mix(150,352,p)-b*13)}
  f.dir=t>30.05?1:-1;f.pose=t>29.97?scared(t,{lean:-.2}):P({hl:[-22,68],hr:[22,66],mood:t>27.4?'happy':'ok',tilt:-.08});return put(f,215)}
function greed0(t){const f={look:LOOK.G2,seed:1.2,dir:1,rot:0,hide:t>EATG};
  if(t<11.5){f.pose=curl(t,{hy:62,fl:[34,0],fr:[54,0],mood:t>7.9&&t<11?'shock':'ok',tilt:.02,hl:[24,44],hr:[36,40]});return put(f,-262)}
  if(t<12.55){f.dir=-1;f.pose=curl(t,{hy:62,fl:[34,0],fr:[54,0],mood:t>11.95?'happy':'shock',tilt:-.12,hl:[24,30],hr:[36,24]});return put(f,-262)}
  if(t<13.85){f.dir=-1;const p=sm(t,12.6,13.15);f.pose=P({hl:[30,20],hr:[56,-18],lean:.12+.1*p,mood:t>13.62?'shock':'happy',fl:[-26,0],fr:[20,0]});return put(f,mix(-262,-345,p))}
  const p=sm(t,13.85,EATG);f.dir=-1;f.pose=P({hy:84,lean:mix(.2,1,p),hl:[70,-10],hr:[74,6],fl:[-60,-10],fr:[-40,-30],mood:'shock'});return put(f,mix(-345,-560,p),-90*p)}
function anger0(t){const out=t>17.25,f={look:out?LOOK.A0:LOOK.A,seed:.4,dir:1,rot:0,hide:t>EATA};f.heat=keys([[2,.8],[8,.95],[14.2,1.2],[15,1.8],[16.6,1.9],[17.25,.5]],t);
  if(t<14.6){f.dir=t>11.4&&t<14.6?-1:1;f.pose=P({hl:[28,26],hr:[40,20+Math.sin(t*6)*3],lean:.08,mood:t>13.95?'yell':'mad',tilt:Math.sin(t*2.2)*.05});if(t>8.4&&t<11){f.pose.hr=[60,-10];f.pose.lean=.16}return put(f,-50)}
  if(t<15.55){f.pose=P({hl:[-46,-34],hr:[50,-40+Math.sin(t*18)*14],lean:.14,mood:'yell',tilt:Math.sin(t*19)*.06});return put(f,-50)}
  if(t<16.4){const p=sm(t,15.55,16.1);f.pose=lerpPose(run(t*2.6,{mood:'mad'}),P({hl:[-20,40],hr:[60,-4],lean:.2,mood:'mad'}),sm(t,16,16.12));return put(f,mix(-50,330,p))}
  if(t<17.05){f.pose=run(t*2.6,{mood:'yell'});return put(f,mix(330,650,cl((t-16.4)/.65)))}
  f.pose=t<17.3?P({hl:[-46,-30],hr:[54,-36],lean:.1,mood:'yell',fl:[-34,0],fr:[34,0]}):P({hl:[20,30],hr:[34,24],lean:-.25,mood:'shock',fl:[-24,0],fr:[24,0],tilt:-.15});return put(f,650+60*sm(t,17.68,EATA),-30*sm(t,17.68,EATA))}
const eased=F=>t=>{const f=F(t);let n=3,x=f.x*3,y=f.y*3;const o={},ks=Object.keys(f.pose).filter(k=>Array.isArray(f.pose[k])||typeof f.pose[k]==='number');for(const k of ks)o[k]=[].concat(f.pose[k]).map(v=>v*3);
  for(const[q,w]of[[-2,1],[-1,2],[1,2],[2,1]]){const u=t+q/30;if(u<0||u>=DUR||(u<DAY)!==(t<DAY))continue;const h=F(u);if(h.dir!==f.dir||Math.abs(h.x-f.x)>120)continue;n+=w;x+=h.x*w;y+=h.y*w;for(const k of ks)[].concat(h.pose[k]).forEach((v,i)=>o[k][i]+=v*w)}
  f.x=x/n;f.y=y/n;for(const k of ks)f.pose[k]=o[k].length>1?o[k].map(v=>v/n):o[k][0]/n;return f};
const patience=eased(patience0),fear=eased(fear0),greed=eased(greed0),anger=t=>{const f=eased(anger0)(t),n=Math.floor(t*30),m=f.pose.mood;if(m==='yell'){f.x+=(rnd('ax',n)-.5)*8;f.y+=(rnd('ay',n)-.5)*4}return f};
// the thing outside: [x,y,size,alpha]
function thing(t){if(t>=8.55&&t<11.35)return[606+Math.sin(t*1.7)*8,-222,1.15,sm(t,8.55,8.95)*(1-sm(t,11.1,11.35))];
  if(t>=11.5&&t<EATG+.04){const g0=Math.pow(cl((t-13.68)/.42),2.2);return[mix(-590,-440,g0),-235,mix(.95,2.7,g0),sm(t,11.5,11.8)]}
  if(t>=17.2&&t<EATA+.04){const g0=Math.pow(cl((t-17.42)/.38),2);return[mix(900,690,g0),-240,mix(1,2.8,g0),sm(t,17.2,17.35)]}
  if(t>=22.3&&t<25.75){const g0=sm(t,23.65,24.42);return[mix(690,560,g0),mix(-330,-225,g0),mix(.5,2.1,g0),sm(t,22.3,22.6)*(1-sm(t,25.4,25.75))]}return null}
const CAM=[[0,400,-150,1.6],[1.97,420,-165,1.85],[2,0,-215,1],[3.1,40,-215,1.03],[3.7,215,-190,1.5],[5,225,-190,1.55],[5.6,330,-190,1.3],[6.4,60,-215,1.02],[7.8,60,-215,1.05],[8.4,350,-180,1.4],[10,400,-180,1.55],[11.2,380,-180,1.5],[11.7,-360,-190,1.4],[13.3,-380,-190,1.55],[14.3,-390,-190,1.65],[14.8,-10,-190,1.35],[15.5,-10,-190,1.45],[16.2,330,-190,1.3],[17,580,-200,1.35],[17.85,640,-200,1.5],[18.3,330,-185,1.3],[19.4,240,-150,1.4],[21,300,-150,1.45],[21.6,335,-90,1.8],[22.3,335,-95,1.85],[22.8,400,-170,1.45],[23.6,400,-180,1.35],[24.4,350,-180,1.45],[25.75,370,-180,1.55],[DAY,40,-258,1],[29.8,50,-258,1.02],[30.2,130,-258,1.08],[31,140,-258,1.09]];
function cam(t){let i=1;while(i<CAM.length-1&&t>CAM[i][0])i++;const a=CAM[i-1],b=CAM[i],p=t<CUT?cl((t-a[0])/(b[0]-a[0])):sm(t,a[0],b[0]);const x=mix(a[1],b[1],p),y=mix(a[2],b[2],p),z=Math.exp(mix(Math.log(a[3]),Math.log(b[3]),p)),u=wt(t);
  const S=Math.max(bump(u,EATG,.5)*32,bump(u,EATA,.5)*32,...HIT.map(q=>bump(t,q,.35)*26),...[...KN,...KEND,...KCOLD].map(q=>bump(t,q,.18)*12)),n=Math.floor(t*30);return{x:x+(rnd('x',n)-.5)*S/z,y:y+(rnd('y',n)-.5)*S/z,z}}
