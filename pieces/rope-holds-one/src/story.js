// ---------- story: three on one rope ----------
const DUR=40,LEDGE=1300,WX=420;                                   // wall face x, ledge y; cliff top is y=0
const STR=[.15,3,6.5,11,24.9,27];                                 // a strand snaps (6 -> 0)
const JUMP=12.5,GRAB=14.6,CUT=21.3,SNAP=27,TOP=33;
const strands=t=>6-STR.filter(q=>q<=t).length;
const storm=t=>.72,dawn=t=>0;
const theta=t=>{const s=.022*Math.sin(t*1.7)+Math.max(0,...STR.slice(0,5).map(q=>bump(t,q,.8)*Math.sin((t-q)*16)*.03));if(t<8.4||t>18)return s;
  const A=t<JUMP?.34*sm(t,8.4,12.1):.3*Math.exp(-(t-JUMP)*.75);return s+A*Math.cos((t-JUMP)*2*Math.PI/1.65)};
const at=(L,t)=>{const a=theta(t);return[Math.sin(a)*L,-40+Math.cos(a)*L]};
const jolt=t=>Math.max(0,...STR.slice(0,5).map(q=>bump(t,q,.35)*Math.abs(Math.sin((t-q)*14))*16));
// hang the figure so that the chosen hand sits on the rope at length L
function hang(f,L,t,hand='ar'){const a=theta(t),r=-a;f.rot=r;const j=joints(f)[hand][1],lx=j[0]*f.dir,ly=j[1]+120,g=at(L+jolt(t),t);f.x=g[0]-(lx*Math.cos(r)-ly*Math.sin(r));f.y=g[1]+120-(lx*Math.sin(r)+ly*Math.cos(r));return f}
const HANG=(t,o={})=>P({ab:-1,hl:[-36,-58],hr:[-34,-76],fl:[-22+Math.sin(t*2.3)*7,-8],fr:[8+Math.sin(t*2.3+1)*7,-2],lean:.02,mood:'focus',...o});
const KICKS=[2.5,3,3.75,4.25,16,16.5];
function ego0(t){const f={look:LOOK.E,seed:.4,dir:1,rot:0};
  if(t<CUT+1.9){let L=300;f.pose=HANG(t);const k=KICKS.find(q=>t>q-.28&&t<q+.2);
    if(k){const u=t<k-.06?sm(t,k-.28,k-.1):1-sm(t,k-.06,k);f.pose.fr=[mix(-8,34,u),mix(4,-62,u)];f.pose.fl=[-20,mix(0,-20,u)];f.pose.tilt=.3}
    if(t>14.9&&t<19.3){const h=Math.sin(t*18);f.pose.mood='happy';f.pose.tilt=.15+h*.06;f.pose.lean=.05+h*.03}
    if(t>8.6&&t<13.4)f.pose.mood='shock';
    if(t>19.4){const s=t>20&&t<CUT?Math.sin(t*26)*13:0,u=sm(t,19.4,19.9);f.pose.hl=[-34,-76];f.pose.ab=1;f.pose.hr=[mix(-34,-26+s,u),mix(-76,74,u)];f.pose.tilt=.35*u;f.pose.mood=t>CUT?'happy':'focus';f.prop=t>19.7?knife:null;f.propFront=true;if(t>CUT)f.pose.hr=[60,-6],f.pose.tilt=-.1;return hang(f,L,t,'al')}
    return hang(f,L,t)}
  if(t<SNAP){const up=t<24.9?0:cl((t-25.2)/1.8),c=(t-25.2)*3.4;const L=300-190*up;
    if(t<24.9){const h=Math.sin(t*16);f.pose=HANG(t,{ab:1,hl:[-34,-76],hr:[48,-62+h*10],mood:t<24.4?'happy':'ok',tilt:-.15-.35*sm(t,24.3,24.6)});return hang(f,L,t,'al')}
    f.pose=HANG(t,{mood:'shock',tilt:-.35});const a=Math.sin(c*Math.PI)*22*(up>0&&up<1?1:0);f.pose.hl=[-36,-54+a];f.pose.hr=[-34,-70-a*.4];f.pose.fl=[-16,-24-a];f.pose.fr=[12,-24+a];return hang(f,L,t)}
  const d=t-SNAP,w=t*8,g=at(110,SNAP);f.x=g[0]+30+d*46;f.y=g[1]+255+d*150+d*d*980;f.rot=-d*1.1;f.hide=d>1.7;f.pose=P({hl:[-56+Math.sin(w)*18,-46],hr:[56,-50+Math.cos(w)*20],fl:[-44+Math.sin(w)*16,-26],fr:[42,-34+Math.cos(w)*14],mood:'shock',lean:-.1});return f}
function fear0(t){const f={look:LOOK.F,seed:1.6,dir:1,rot:0},sh=Math.sin(t*47)*(t>5&&t<7?4:2);
  if(t<CUT){f.pose=HANG(t,{hl:[-38+sh*.5,-50],hr:[-36+sh*.5,-70],fl:[-30,-30],fr:[-8,-22],mood:'shock',tilt:sh*.02-.1,lean:-.02});
    const k=KICKS.find(q=>t>=q&&t<q+.3);if(k){f.pose.tilt=.35*(1-(t-k)/.3);f.pose.mood='shut'}else if(t>5.2&&t<6.9)f.pose.mood=(t%.9)<.45?'shut':'shock';
    if(t>17.6&&t<19.6)f.pose.tilt=.35*Math.sin(cl((t-18.4)/.9)*Math.PI*4)*(t>18.4?1:0)+.3*sm(t,17.6,17.9);return hang(f,560,t)}
  const g=at(560,CUT),d=t-CUT;f.pose=P({ab:-1,hl:[-38,-50],hr:[-36,-70],fl:[-34,-34],fr:[18,-26],mood:'shock',lean:-.05});f.x=g[0]+30+d*22;f.y=g[1]+240+d*90+d*d*640;f.rot=-d*.4;f.hide=d>1.8;return f}
function patience0(t){const f={look:LOOK.P,seed:0,dir:1,rot:0};
  if(t<JUMP){f.pose=HANG(t,{mood:'ok'});if(t>7.2&&t<8.4){f.pose.tilt=t<7.8?.45:-.1;f.pose.mood='focus'}
    if(t>8.4){const v=Math.sin((t-JUMP)*2*Math.PI/1.65),A=sm(t,8.4,10);f.pose.mood='focus';f.pose.fl=[-22+v*48*A,-10-14*A];f.pose.fr=[8+v*56*A,-4-16*A];f.pose.lean=-v*.12*A}return hang(f,820,t)}
  if(t<GRAB){const p0={x:300,y:985},d=t-JUMP,c=13.25;
    if(t<c){const p=d/(c-JUMP);f.x=mix(p0.x,372,p);f.y=p0.y-70*Math.sin(p*Math.PI)+150*p*p;f.rot=.18*Math.sin(p*Math.PI);f.pose=lerpPose(P({hl:[30,-70],hr:[56,-62],fl:[-60,-20],fr:[-20,-36],lean:.25,mood:'shock'}),CLIMB(0),sm(t,c-.2,c))}
    else{const p=(t-c)/(GRAB-c),s=Math.sin(t*40)*4;f.x=360+s*.4;f.y=mix(1135,1565,p*(.5+.5*p));f.pose=P({hl:[46,-40+s*2],hr:[50,-70-s*2],fl:[20,-20+s],fr:[30,-50-s],lean:-.05,mood:'shock',tilt:-.2})}
    return f}
  if(t<16.8){const o=sm(t,15.7,16.7),sw=Math.exp(-(t-GRAB)*1.6);f.x=mix(330,366,o);f.y=mix(1560+bump(t,GRAB,.3)*18,LEDGE,o);f.rot=Math.sin((t-GRAB)*7)*.16*sw*(1-o);f.pose=lerpPose(P({hl:[-12,mix(60,-60,sm(t,15.2,15.6))],hr:[6,-86],fl:[-16+Math.sin(t*7)*24*sw,-4],fr:[14,-8],mood:'focus',lean:0}),P({mood:'focus'}),o);return f}
  f.x=350;f.y=LEDGE;
  if(t<CUT){const u=sm(t,17,17.5);f.dir=-1;f.pose=lerpPose(P({mood:'ok'}),P({hr:[48,-70],hl:[-20,60],lean:.12,tilt:-.4,mood:'ok',fl:[-30,0],fr:[26,0]}),u);if(t>20)f.pose.mood='shock';return f}
  if(t<23.2){f.dir=-1;const u=sm(t,CUT+.2,CUT+.65),v=sm(t,22.4,23.1);f.x=mix(350,322,u);f.pose=lerpPose(P({hr:[48,-70],hl:[-20,60],lean:.12,tilt:-.4,mood:'shock'}),P({hy:52,lean:1,fl:[-54,0],fr:[20,0],hr:[70,48],hl:[-10,56],mood:'shock',tilt:.1}),u);f.pose=lerpPose(f.pose,P({hy:52,lean:.45,fl:[-54,0],fr:[20,0],hr:[34,60],hl:[20,60],mood:'sad',tilt:.3}),v);return f}
  if(t<28.4){f.dir=-1;f.x=322;f.pose=P({hy:52,lean:.45,fl:[-54,0],fr:[20,0],hr:[34,60],hl:[20,60],mood:'sad',tilt:.3});const u=sm(t,SNAP+.1,SNAP+.3);f.pose=lerpPose(f.pose,P({hy:60,lean:.1,fl:[-50,0],fr:[24,0],hr:[40,30],hl:[-20,60],mood:'shock',tilt:t<27.9?-.4:.3}),u);return f}
  if(t<29){const u=sm(t,28.4,28.9);f.x=mix(322,366,u);f.pose=lerpPose(P({hy:60,lean:.1,fl:[-50,0],fr:[24,0],mood:'focus'}),CLIMB(0),u);return f}
  if(t<TOP){const k=(t-29)/.5,n=Math.floor(k),q=sm(k-n,.05,.7);f.x=366+Math.sin(k*2)*3;f.y=LEDGE-(n+q)*147;f.pose=CLIMB(k);return f}
  const o=sm(t,TOP,33.7);f.x=mix(366,505,o);f.y=mix(LEDGE-8*147,0,o)-Math.sin(o*Math.PI)*24;f.pose=lerpPose(CLIMB(0),P({mood:'ok'}),o);if(t>34){f.dir=-1;f.pose.tilt=.22;f.pose.mood='sad'}if(t>37.2){f.pose.tilt=0;f.pose.mood='focus'}return f}
function CLIMB(k){const s=Math.sin(k*Math.PI);return P({hy:88,lean:.02,hl:[46,-46-s*30],hr:[48,-46+s*30],fl:[34,-26+s*24],fr:[36,-26-s*24],mood:'focus',tilt:-.25})}
const eased=F=>t=>{const f=F(t);let n=3,x=f.x*3,y=f.y*3,r=f.rot*3;const o={},ks=Object.keys(f.pose).filter(k=>k!=='mood');for(const k of ks)o[k]=[].concat(f.pose[k]).map(v=>v*3);
  for(const[q,w]of[[-2,1],[-1,2],[1,2],[2,1]]){const u=t+q/30;if(u<0||u>=DUR)continue;const h=F(u);if(h.dir!==f.dir)continue;n+=w;x+=h.x*w;y+=h.y*w;r+=h.rot*w;for(const k of ks)[].concat(h.pose[k]).forEach((v,i)=>o[k][i]+=v*w)}
  f.x=x/n;f.y=y/n;f.rot=r/n;for(const k of ks)f.pose[k]=o[k].length>1?o[k].map(v=>v/n):o[k][0]/n;return f};
const ego=eased(ego0),fear=eased(fear0),patience=eased(patience0);
function knife(g,j){const h=j.ar[1];g.save();g.translate(...h);limb(g,[[6,2],[-12,2]],9,'#5b3a22');g.beginPath();g.moveTo(-14,-6);g.lineTo(-62,-3);g.lineTo(-54,9);g.lineTo(-14,9);g.closePath();g.lineJoin='round';g.lineWidth=8;g.strokeStyle='#0b0d18';g.stroke();g.fillStyle='#dfe8f5';g.fill();g.restore()}
const CAM=[[0,150,470,1.2],[2,130,470,1.22],[2.45,70,450,1.55],[4.7,70,470,1.6],[5.2,60,630,1.68],[6.9,60,630,1.72],[7.35,80,900,1.7],[8.4,100,900,1.65],[9.2,190,560,1.05],[10.72,190,560,1.05],[10.76,14,45,3.3],[11.45,14,45,3.5],[11.5,190,600,1.08],[12.5,230,680,1.12],[13.25,310,1010,1.4],[14.6,320,1400,1.6],[14.8,325,1420,1.8],[15.1,325,1420,1.75],[15.6,190,800,.95],[17,190,800,.95],[17.6,190,880,1.04],[19.3,190,880,1.06],[19.7,40,440,1.75],[21.25,40,460,1.85],[21.9,170,1100,1.15],[23,220,1220,1.25],[23.5,60,330,1.6],[24.62,60,320,1.65],[24.66,14,45,3.3],[25.25,14,45,3.5],[25.3,50,200,1.6],[27,40,140,1.7],[27.7,190,1000,1.1],[28.4,280,1230,1.6],[29,330,1190,1.7],[29.5,300,1050,1.35],[33,310,20,1.3],[34.4,290,250,.8],[40,290,240,.77]];
function cam(t){let i=1;while(i<CAM.length-1&&t>CAM[i][0])i++;const a=CAM[i-1],b=CAM[i],p=sm(t,a[0],b[0]);const c=[1,2].map(k=>mix(a[k],b[k],p)),z=Math.exp(mix(Math.log(a[3]),Math.log(b[3]),p));
  const S=Math.max(0,...STR.map(q=>bump(t,q,.4)))*15+bump(t,GRAB,.45)*32+bump(t,CUT,.3)*18+Math.max(0,...KICKS.map(q=>bump(t,q,.16)))*9+(t>13.25&&t<GRAB?8:0),n=Math.floor(t*30);return{x:c[0]+(rnd('x',n)-.5)*S/z,y:c[1]+(rnd('y',n)-.5)*S/z,z}}
