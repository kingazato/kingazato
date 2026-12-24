// ---------- story: a flooding cell, one door, ten bolts the prisoners cannot see ----------
const DUR=31,CUT=2,FY=540,KICK=3.7,KO=13.15,LAST=19.6,WIN=23.8;
const keys=(K,t)=>{let i=1;while(i<K.length-1&&t>K[i][0])i++;const a=K[i-1],b=K[i];return mix(a[1],b[1],cl((t-a[0])/(b[0]-a[0])))};
const skeys=(K,t)=>{let i=1;while(i<K.length-1&&t>K[i][0])i++;const a=K[i-1],b=K[i];return mix(a[1],b[1],sm(t,a[0],b[0]))};
const wt=t=>t<CUT?18.85+t*1.06:t;
const storm=t=>.45*(1-dawn(t)),dawn=t=>sm(t,WIN+.1,25.4);
const WL=t=>keys([[2,14],[6,34],[9,58],[13,88],[19.6,150],[21.5,164],[WIN,176],[24.7,34],[26,6],[31,4]],t);
const HS=[[7,3],[7.7,5],[8.3,7],[8.8,10],[9.25,14],[9.65,18]].concat([...Array(9)].map((_,i)=>[10+i*.35,21+i*3])).concat([[KO,50]]);
const HP=[...Array(11)].map((_,i)=>[14.4+i*.3,54+i*4]).concat([[17.85,96],[18.3,97],[18.9,98],[LAST,99]]);
const HIT=[[KICK,1],...HS,...HP,[WIN,100]];
const count=t=>{let c=0;for(const[a,n]of HIT)if(t>=a)c=n;return c};
const hitAt=n=>HIT.find(h=>h[1]>=n)[0];
// 1 at the blow, 0 pulled back
const blow=(L,t)=>{let a=9,b=9,gp=.8;for(let i=0;i<L.length;i++){const d=t-L[i][0];if(d>=0)a=d;else{b=-d;break}}gp=Math.min(.8,a+b);return Math.max(1-cl(a/(gp*.5)),cl(1-b/Math.min(.16,gp*.4)))};
const at=(f,x,y=FY)=>{f.x=x;f.y=y;return f};
const sit=o=>P({hy:34,lean:.1,hl:[34,34],hr:[42,38],fl:[36,0],fr:[58,0],...o});
const arc=(t,a,b,x0,y0,x1,y1,h)=>{const p=cl((t-a)/(b-a));return[mix(x0,x1,p),mix(y0,y1,p)-Math.sin(p*Math.PI)*h]};
const flail=(t,s)=>P({hy:80,lean:.2,hl:[50,-50+Math.sin(t*19+s)*24],hr:[-46,-44+Math.cos(t*17+s)*24],fl:[-44,-12+Math.sin(t*15+s)*14],fr:[42,-16],mood:'shock',tilt:.1});
const LEDGE=[-385,FY-215],BLK=[-85,FY-120],crateY=t=>FY-Math.max(74,WL(t)+34);
function talent0(t){const f={look:LOOK.T,seed:.4,dir:1,rot:0};
  if(t<2.75){f.pose=P({hl:[-34,44],hr:[34,40],lean:-.06,tilt:-.08,mood:'happy',fl:[-26,0],fr:[24,0]});return at(f,40)}
  if(t<3.4){const x=mix(40,95,cl((t-2.75)/.65));f.pose=run(x/150,{mood:'happy'});return at(f,x)}
  if(t<KICK+.04){const p=cl((t-3.4)/.3);f.pose=P({hy:100,lean:-.5*p,hl:[-50,10],hr:[30,30],fl:[mix(10,-20,p),-46*p],fr:[mix(20,104,p),-96*p],mood:'happy'});return at(f,mix(95,138,p),FY-46*Math.sin(p*1.9))}
  if(t<4.35){const p=cl((t-KICK-.04)/.6),q=arc(t,KICK+.04,4.35,138,FY-44,70,FY,90);f.pose=lerpPose(flail(t,0),sit({mood:'shock',lean:-.2}),p);return at(f,...q)}
  if(t<5){f.pose=lerpPose(sit({mood:'shock',lean:-.2}),P({hl:[-34,44],hr:[34,40],mood:'sad',tilt:.1}),sm(t,4.45,4.9));return at(f,70)}
  if(t<6.1){const p=cl((t-5.1)/1);f.dir=-1;f.pose=lerpPose(P({hl:[-34,44],hr:[34,40],mood:'ok'}),walk(p*3),sm(t,5,5.2));f.pose.mood='sad';return at(f,mix(70,-290,p))}
  if(t<6.75){const p=cl((t-6.1)/.65);f.dir=-1;f.pose=lerpPose(walk(3),P({hy:30,hl:[30,30],hr:[36,30],fl:[20,0],fr:[40,0],mood:'ok'}),p);return at(f,...arc(t,6.1,6.75,-290,FY,LEDGE[0],LEDGE[1],70))}
  const L=P({hy:16,lean:-.12,hl:[-30,60],hr:[24,54],fl:[50,42+Math.sin(t*3)*7],fr:[62,34-Math.sin(t*3)*7],mood:(t>9.7&&t<11.8)||(t>13.2&&t<14.4)?'happy':t>20.4||(t>13&&t<13.2)?'shock':'ok',tilt:t>9.7&&t<11.8?Math.sin(t*20)*.05-.1:0});
  if(t<24.15){f.pose=L;return at(f,...LEDGE)}
  const q=arc(t,24.15,25.5,LEDGE[0],LEDGE[1],470,FY,60);f.pose=lerpPose(flail(t,1),sit({mood:t>27.3?'sad':'shock',lean:-.15,hl:[-24,70],hr:[30,40]}),sm(t,25.2,25.6));if(t<25.5)f.y=0;return at(f,...q)}
function luck0(t){const f={look:LOOK.L,seed:1.1,dir:1,rot:0};const y=crateY(t)+Math.sin(t*2.1)*3;const c=((t+.2)%1.6)/1.6,up=t<24&&!(t>19.8);
  f.pose=sit({lean:0,hl:[20,46],hr:[40,up&&c<.12?-4:20],tilt:up?-.12-.2*Math.sin(cl(c/.7)*Math.PI):.05,mood:t>WIN||(t>KICK&&t<4.2)?'shock':t>19.8?'sad':t>5.3&&t<7?'happy':'ok'});f.coin=up&&c<.7?Math.sin(c/.7*Math.PI)*150:0;f.up=up;
  if(t<23.95)return at(f,-235,y);const q=arc(t,23.95,25.4,-235,crateY(23.95),665,FY-74,50);f.pose=lerpPose(f.pose,sit({lean:-.1,hl:[-30,60],hr:[36,30],mood:t>27.3?'happy':'shock'}),sm(t,23.9,24.2));return at(f,...q)}
function stubborn0(t){const f={look:LOOK.B,seed:1.7,dir:1,rot:0};
  if(t<6){f.pose=P({hl:[30,40],hr:[34,34],lean:.02,mood:t>KICK&&t<4.3?'shock':'focus',tilt:.04});return at(f,-385)}
  if(t<6.75){const p=cl((t-6)/.75);f.pose=run(p*3.1,{lean:.3,mood:'focus'});return at(f,mix(-385,62,p))}
  if(t<KO+.03){const k=blow(HS,t);f.pose=lerpPose(P({hl:[-24,58],hr:[-8,64],lean:-.12,mood:'focus',tilt:-.05,fl:[-34,0],fr:[22,0]}),P({hy:86,hl:[-46,40],hr:[-40,48],lean:.86,tilt:.1,mood:'focus',fl:[-62,0],fr:[24,0]}),k);return at(f,mix(62,124,k))}
  if(t<13.95){const p=cl((t-KO-.03)/.75);f.rot=-Math.sin(p*Math.PI)*.7;f.pose=lerpPose(flail(t,2),sit({lean:-.22,hl:[-20,60],hr:[24,60],mood:'shut',tilt:.4}),sm(t,13.6,13.92));return at(f,...arc(t,KO+.03,13.93,110,FY,BLK[0],BLK[1],110))}
  const S0=sit({lean:-.2,hl:[-20,60],hr:[24,60],mood:'shut',tilt:.42+Math.sin(t*1.6)*.05});
  if(t<22.2){f.pose=t>21.75?lerpPose(S0,sit({lean:.05,hl:[-20,60],hr:[24,60],mood:'focus',tilt:0}),sm(t,21.75,22.05)):S0;return at(f,...BLK)}
  const st=P({hl:[-30,52],hr:[36,50],lean:.05,mood:'focus',fl:[-28,0],fr:[26,0]}),cr=P({hy:62,hl:[-50,10],hr:[-40,20],lean:.55,mood:'focus',fl:[-34,0],fr:[30,0]});
  if(t<23.4){f.pose=lerpPose(lerpPose(sit({lean:.05,hl:[-20,60],hr:[24,60],mood:'focus'}),st,sm(t,22.2,22.65)),cr,sm(t,22.95,23.3));return at(f,...BLK)}
  const dv=P({hy:98,hl:[-30,70],hr:[-20,72],lean:0,mood:'focus',fl:[-18,6],fr:[10,6]});
  if(t<WIN){const p=cl((t-23.4)/.4);f.rot=1.42*sm(p,0,.6);f.pose=lerpPose(cr,dv,p*2);return at(f,...arc(t,23.4,WIN,BLK[0],BLK[1],112,FY-75,70))}
  const p=cl((t-WIN)/1.3);f.rot=mix(1.42,Math.PI*2,p);if(p>=1)f.rot=0;f.pose=lerpPose(dv,P({hl:[-30,48],hr:[44,-78],lean:-.05,mood:t>27?'happy':'focus',fl:[-30,0],fr:[28,0],tilt:-.08}),sm(p,.6,1));return at(f,...arc(t,WIN,WIN+1.3,112,FY-75,1120,FY-58,190))}
function patience0(t){const f={look:LOOK.P,seed:0,dir:1,rot:0};
  if(t<12.35){f.pose=P({hl:[-14,72],hr:[30,56],mood:t>KICK&&t<4.2?'shock':'ok',tilt:t>7?.12:.03});if(t>12){const u=sm(t,12,12.3);f.pose=lerpPose(f.pose,P({hy:80,lean:.2}),u)}return at(f,...BLK)}
  if(t<12.85){f.pose=P({hy:88,lean:.1,hl:[-40,20],hr:[44,20],mood:'focus'});return at(f,...arc(t,12.35,12.85,BLK[0],BLK[1],0,FY,50))}
  if(t<13.6){f.dir=t>13.3?-1:1;f.pose=P({hy:t<13.8?86:98,hl:[-30,30],hr:[36,20],mood:'shock',tilt:-.12});return at(f,0)}
  if(t<14.2){const p=cl((t-13.7)/.5);f.prop=hammer;f.pose=lerpPose(P({hy:92,hl:[-20,50],hr:[36,20],mood:'focus'}),walk(p*1.5),sm(t,13.6,13.8));f.pose.hr=[36,10];f.pose.mood='focus';return at(f,mix(0,118,p))}
  if(t<20.15){const k=blow(HP,t),w=sm(t,17.4,19.4);f.prop=hammer;f.pose=lerpPose(P({hl:[10,-20],hr:[-22,-66],lean:-.16+.08*w,mood:'focus',fl:[-34,0],fr:[24,0],hy:98-10*w,tilt:.2*w}),P({hl:[50,26],hr:[66,14],lean:.26+.1*w,mood:'focus',fl:[-44,0],fr:[30,0],hy:92-10*w,tilt:.1+.1*w}),k);if(t>LAST+.25)f.pose.mood='sad';return at(f,118)}
  const tired=P({hy:88,lean:.2,hl:[6,72],hr:[14,74],tilt:.4,mood:'sad'});
  if(t<21.4){const p=cl((t-20.45)/.95);f.dir=t>20.42?-1:1;f.pose=lerpPose(P({hl:[30,50],hr:[36,48],lean:.2,hy:86,mood:'sad',tilt:.2}),tired,sm(t,20.15,20.4));if(p>0){const w=walk(p*1.4);f.pose.fl=w.fl;f.pose.fr=w.fr}return at(f,mix(118,66,p))}
  if(t<23.95){f.dir=t>23.5?1:-1;f.pose=t>23.35?P({hy:92,lean:-.1,hl:[-30,30],hr:[36,10],mood:'shock',tilt:-.15}):lerpPose(tired,P({hy:92,lean:0,hl:[-12,70],hr:[16,70],mood:'shock',tilt:-.12}),sm(t,22.3,22.6));return at(f,66)}
  f.pose=lerpPose(flail(t,3),sit({lean:-.05,hl:[30,40],hr:[42,36],mood:t>28?'ok':'shock',tilt:-.12}),sm(t,25,25.35));return at(f,...arc(t,23.95,25.3,66,FY,860,FY,90))}
const eased=F=>t=>{const f=F(t);let n=3,x=f.x*3,y=f.y*3;const o={},ks=Object.keys(f.pose).filter(k=>Array.isArray(f.pose[k])||typeof f.pose[k]==='number');for(const k of ks)o[k]=[].concat(f.pose[k]).map(v=>v*3);
  for(const[q,w]of[[-2,1],[-1,2],[1,2],[2,1]]){const u=t+q/30;if(u<0||u>=DUR)continue;const h=F(u);if(h.dir!==f.dir||Math.abs(h.x-f.x)>120)continue;n+=w;x+=h.x*w;y+=h.y*w;for(const k of ks)[].concat(h.pose[k]).forEach((v,i)=>o[k][i]+=v*w)}
  f.x=x/n;f.y=y/n;for(const k of ks)f.pose[k]=o[k].length>1?o[k].map(v=>v/n):o[k][0]/n;return f};
const talent=eased(talent0),luck=eased(luck0),stubborn=eased(stubborn0),patience=eased(patience0);
const CAM=[[0,190,330,1.5],[1.97,235,335,1.75],[2,0,140,1],[4.4,0,150,1.02],[5.2,-150,250,1.2],[6.5,-150,250,1.22],[7.1,110,300,1.4],[9.2,125,300,1.5],[9.8,0,160,1],[11.4,0,160,1],[11.9,330,330,1.75],[12.8,330,330,1.85],[13.2,0,190,1.1],[14,20,200,1.12],[14.6,170,300,1.35],[17.2,180,300,1.4],[18.6,190,310,1.55],[20.5,190,320,1.55],[21,345,345,2.3],[21.6,345,345,2.45],[21.95,-85,250,1.55],[23,-85,250,1.65],[23.45,20,260,1.15],[WIN,130,280,1.12],[24.7,620,250,.86],[25.7,830,240,.86],[31,815,236,.94]];
function cam(t){let i=1;while(i<CAM.length-1&&t>CAM[i][0])i++;const a=CAM[i-1],b=CAM[i],p=t<CUT?cl((t-a[0])/(b[0]-a[0])):sm(t,a[0],b[0]);const x=mix(a[1],b[1],p),y=mix(a[2],b[2],p),z=Math.exp(mix(Math.log(a[3]),Math.log(b[3]),p)),u=wt(t);
  const S=Math.max(bump(u,WIN,.7)*46,bump(u,LAST,.35)*20,bump(u,KO,.4)*24,bump(u,KICK,.3)*16,...HS.map(q=>bump(u,q[0],.2)*8),...HP.map(q=>bump(u,q[0],.2)*8),bump(u,WIN+1.3,.3)*18),n=Math.floor(t*30);return{x:x+(rnd('x',n)-.5)*S/z,y:y+(rnd('y',n)-.5)*S/z,z}}
