// ---------- story: four rooms, five matches each, one night ----------
const DUR=31,CUT=2,DAWN=25.8,PULL=23,OUTA=8.8,EATA=10.4,EATG=14.8,OUTP=21.5;
const RM={A:{x:-270,y:-14,o:-1},G:{x:270,y:-14,o:1},P:{x:-270,y:526,o:-1},F:{x:270,y:526,o:1}};
const keys=(K,t)=>{let i=1;while(i<K.length-1&&t>K[i][0])i++;const a=K[i-1],b=K[i];return mix(a[1],b[1],cl((t-a[0])/(b[0]-a[0])))};
const wt=t=>t<CUT?20.1+t*1.25:t;
const storm=t=>.5,dawn=t=>0,day=t=>sm(t,DAWN,DAWN+.9);
const LIT={A:[[4,OUTA]],G:[],P:[[2.7,6.2],[6.8,10.5],[11,14.6],[15.2,18.4],[19,OUTP]],F:[[2.6,8],[8.4,13],[13.4,18],[18.3,22.2],[22.4,27.5]]};
const flame=(k,t)=>{let L=0,p=0;for(const[a,b]of LIT[k])if(t>=a&&t<b){p=(t-a)/(b-a);L=cl((t-a)/.12)*cl((b-t)/(k==='P'&&b===OUTP?1.1:.5));if(b===OUTP&&b-t<1.2)L*=.55+.45*Math.sin(t*37)*Math.sin(t*23)}return[L*(.93+.07*Math.sin(t*19)),p]};
const used=(k,t)=>k==='A'?(t>=4?5:0):LIT[k].filter(q=>t>=q[0]).length;
const clock=t=>{const m=Math.floor(keys([[2,1200],[8.8,1330],[11,1400],[15,1560],[19,1740],[21.5,1782],[25.5,1797],[26.2,1800],[31,1800]],t)/5)*5,h=Math.floor(m/60)%24;return`${h%12||12}:${String(m%60).padStart(2,'0')} ${h<12?'AM':'PM'}`};
const BOARDS=[[3.7,-248,-.07],[4.9,-172,.06],[6.2,-96,-.04],[7.4,-30,.05]],WBOARDS=[[9.2,-352,.08],[10.4,-300,-.06]],BANG=[15.5,16.1,16.7,17.3,24.8,25.2];
const NAIL=[...BOARDS,...WBOARDS].map(b=>b[0]).concat([24,24.35]);
const place=(f,k,lx,ly=0)=>{f.x=RM[k].x+lx;f.y=RM[k].y+ly;return f};
const breathe=(t,s)=>Math.sin(t*2.2+s)*2;
const hold=(t,o={})=>P({hl:[-12,66+breathe(t,1)],hr:[46,6+breathe(t,0)],tilt:.05,mood:'ok',...o});
const curl=(t,o={})=>P({hy:34,lean:.2,hl:[40,30],hr:[46,36],fl:[36,0],fr:[58,0],tilt:.15,mood:'shut',...o});
function anger0(t){const f={look:LOOK.A,seed:.4,dir:1,rot:0,hide:t>EATA};let x=20;
  if(t<4)f.pose=lerpPose(hold(t,{mood:'focus'}),P({hl:[30,20],hr:[40,14],mood:'focus',tilt:.2}),sm(t,3,3.4));
  else if(t<OUTA){const h=Math.sin(t*17);f.pose=P({hl:[-40,-40+h*5],hr:[30,-80+h*3],lean:-.06,tilt:-.1+h*.03,mood:'happy',fl:[-34,0],fr:[34,0]});if(t>5.9&&t<7.9){f.pose.hl=[-10,40];f.pose.tilt=.12+h*.05}if(t>8.2)f.pose=lerpPose(f.pose,hold(t,{hr:[40,-20],mood:'shock',tilt:-.1}),sm(t,8.2,8.5))}
  else{const b=sm(t,9.5,9.8);f.dir=t>9.25?-1:1;f.pose=P({hl:[18,50],hr:[34,40],lean:-.08-.1*b,mood:'shock',tilt:0,fl:[-26,0],fr:[22,0]});f.pose.hr=[mix(34,50,b),mix(40,-20,b)];x=20+sm(t,9.4,10.2)*55;f.pose.lean+=Math.sin(t*50)*.012}
  return place(f,'A',x)}
function greed0(t){const f={look:LOOK.G,seed:1.2,dir:-1,rot:0,hide:t>EATG,prop:box,propFront:true};
  if(t<12.6){f.pose=curl(t,{mood:t>4.4&&t<6?'happy':t>10.2&&t<11.6?'shock':t%3<1.4?'focus':'ok',tilt:.1,hl:[34,22],hr:[40,28]});f.pose.tilt+=Math.sin(t*30)*.01*(t>9?2:0);return place(f,'G',-70)}
  f.dir=1;const u=sm(t,13.3,13.7);f.pose=lerpPose(curl(t,{mood:'shock',hl:[34,22],hr:[40,28],tilt:-.1}),P({hy:92,lean:-.18,hl:[24,34],hr:[34,38],fl:[-30,0],fr:[22,0],mood:'shock',tilt:.02+Math.sin(t*46)*.03}),u);return place(f,'G',-70-34*sm(t,13.5,14.5))}
function patience0(t){const f={look:LOOK.P,seed:0,dir:1,rot:0},L=flame('P',t)[0];
  const strike=LIT.P.find(q=>t>q[0]-.45&&t<q[0]+.1);
  if(t<OUTP){f.pose=P({hy:52,lean:.12,fl:[34,0],fr:[56,0],hl:[34,44],hr:[50,14+breathe(t,0)],tilt:.12,mood:t>OUTP-1.2?'shock':'ok'});if(strike){const s=Math.sin(t*34)*8;f.pose.hl=[42,28];f.pose.hr=[48+s,24];f.pose.mood='focus'}if((t>10.3&&t<11)||(t>14.7&&t<15.2))f.pose.tilt=-.35,f.pose.mood='shock';return place(f,'P',-20)}
  if(t<PULL-.05){const u=sm(t,21.95,22.25);f.dir=t>21.95?-1:1;f.pose=lerpPose(P({hy:52,lean:.12,fl:[34,0],fr:[56,0],hl:[34,44],hr:[50,14],tilt:.1,mood:'shock'}),P({hy:86,lean:-.22,hl:[30,10],hr:[46,-16],fl:[-32,0],fr:[20,0],mood:'shock',tilt:Math.sin(t*44)*.03}),u);return place(f,'P',-20+150*sm(t,22.05,22.85))}
  if(t<23.55){const p=sm(t,PULL+.05,23.5);f.dir=-1;f.pose=P({hy:78,lean:-.5,hl:[60,-20],hr:[64,-6],fl:[40,-16],fr:[60,-28],mood:'shock',tilt:.2});f.x=mix(-140,150,p);f.y=RM.P.y-Math.sin(p*Math.PI)*74;return f}
  const u=sm(t,23.55,23.9),d=sm(t,26.4,26.9);f.dir=-1;f.pose=lerpPose(P({hy:78,lean:-.5,hl:[60,-20],hr:[64,-6],fl:[40,-10],fr:[60,-10],mood:'shock',tilt:.2}),P({hy:50,lean:-.1,hl:[24,50],hr:[36,44],fl:[34,0],fr:[56,0],mood:'shock',tilt:.05}),u);f.pose=lerpPose(f.pose,P({hy:98,lean:0,mood:'ok',tilt:-.1}),d);return place(f,'F',-120+30*u+14*d)}
function fear0(t){const f={look:LOOK.F,seed:1.6,dir:1,rot:0},sh=Math.sin(t*41)*2;let x=62;
  const swing=(x0,y0)=>{const n=NAIL.reduce((a,b)=>Math.abs(b-t)<Math.abs(a-t)?b:a),d=t-n,k=d<-.9||d>.5?.4:Math.abs(((d+9)%.3)/.3*2-1);f.prop=hammer;return P({hl:[52,y0+14],hr:[mix(26,x0,k),mix(y0-46,y0,k)],lean:.1,mood:'focus',fl:[-28,0],fr:[26,0]})};
  if(t<3.1){f.pose=P({hl:[26,26+sh],hr:[36,22+sh],mood:'shock',lean:-.04,tilt:Math.sin(t*3)*.12});return place(f,'F',10+40*sm(t,2.5,3.1))}
  if(t<8.1){f.pose=swing(60,keys([[3.1,-46],[4.3,-46],[4.7,0],[5.6,0],[6,40],[6.8,40],[7.2,66],[8.1,66]],t));if(t>5.6){f.pose.hy=mix(98,60,sm(t,5.6,7.2));f.pose.lean=.2}return place(f,'F',62)}
  if(t<11){f.dir=-1;f.pose=swing(40,-66);f.pose.hl=[36,-76];return place(f,'F',mix(62,-18,sm(t,8.1,8.7)))}
  if(t<15.2){f.pose=lerpPose(P({hl:[36,-76],hr:[30,-70],lean:.1,mood:'focus',fl:[-28,0],fr:[26,0]}),curl(t,{mood:t%2.2<1.2?'shut':'shock',tilt:sh*.01+.1}),sm(t,11,11.45));f.dir=t<14.2?-1:1;return place(f,'F',-10)}
  if(t<17.8){const b=Math.max(0,...BANG.map(q=>bump(t,q,.3)));f.pose=lerpPose(curl(t),P({hy:84,lean:.42,hl:[56,-6],hr:[60,20],fl:[-60,0],fr:[-6,0],mood:t%1.2<.7?'shut':'shock',tilt:.1}),sm(t,15.2,15.6));f.pose.lean-=b*.16;return place(f,'F',mix(-10,34,sm(t,15.2,15.6))-b*12)}
  if(t<22.35){const u=sm(t,18,18.6);f.dir=-1;f.pose=lerpPose(P({hy:84,lean:.3,hl:[56,-6],hr:[60,20],fl:[-60,0],fr:[-6,0],mood:'shock'}),P({hl:[24,46+sh],hr:[44,-10],lean:.16*u,mood:t>21.6?'focus':'shock',tilt:.1}),sm(t,17.8,18.2));return place(f,'F',mix(34,-150,u))}
  if(t<PULL){const k=sm(t,22.4,22.75),h=sm(t,22.82,PULL-.02);f.dir=-1;f.prop=hammer;f.pose=lerpPose(P({hl:[24,46],hr:[44,-10],lean:.16,mood:'focus'}),P({hl:[30,20],hr:[-30,-74],lean:-.22,mood:'focus',fl:[-24,0],fr:[34,0]}),k);f.pose=lerpPose(f.pose,P({hl:[40,20],hr:[74,-10],lean:.4,mood:'focus',fl:[-40,0],fr:[34,0]}),h);return place(f,'F',-150)}
  if(t<23.55){const p=sm(t,PULL+.05,23.5);f.dir=-1;f.pose=P({hy:84,lean:mix(.45,-.4,p),hl:[mix(82,60,p),mix(-8,-12,p)],hr:[mix(84,62,p),mix(0,-4,p)],fl:[-46,0],fr:[40,0],mood:'focus'});return place(f,'F',mix(-150,10,p))}
  if(t<24.65){f.dir=-1;f.pose=swing(60,-20);return place(f,'F',mix(10,-160,sm(t,23.55,23.85)))}
  if(t<DAWN+.3){const b=Math.max(0,...BANG.map(q=>bump(t,q,.3)));f.dir=-1;f.pose=P({hy:84,lean:.42-b*.16,hl:[60,-14],hr:[64,14],fl:[-60,0],fr:[-6,0],mood:t%1.2<.6?'shut':'focus',tilt:.1});f.pose=lerpPose(f.pose,P({hy:88,lean:0,mood:'shock'}),sm(t,DAWN-.1,DAWN+.28));return place(f,'F',-172+b*10)}
  const u=sm(t,DAWN+.3,DAWN+.9);f.dir=1;f.pose=lerpPose(P({hy:88,lean:0,mood:'shock'}),P({lean:-.05,hl:[-24,66],hr:[24,66],mood:t>27.2?'happy':'ok',tilt:-.15}),u);return place(f,'F',mix(-172,84,u))}
const eased=F=>t=>{const f=F(t);let n=3,x=f.x*3,y=f.y*3;const o={},ks=Object.keys(f.pose).filter(k=>Array.isArray(f.pose[k])||typeof f.pose[k]==='number');for(const k of ks)o[k]=[].concat(f.pose[k]).map(v=>v*3);
  for(const[q,w]of[[-2,1],[-1,2],[1,2],[2,1]]){const u=t+q/30;if(u<0||u>=DUR)continue;const h=F(u);if(h.dir!==f.dir||Math.abs(h.x-f.x)>120)continue;n+=w;x+=h.x*w;y+=h.y*w;for(const k of ks)[].concat(h.pose[k]).forEach((v,i)=>o[k][i]+=v*w)}
  f.x=x/n;f.y=y/n;for(const k of ks)f.pose[k]=o[k].length>1?o[k].map(v=>v/n):o[k][0]/n;return f};
const anger=eased(anger0),greed=eased(greed0),patience=eased(patience0),fear=eased(fear0);
const CAM=[[0,-265,350,1.65],[1.97,-285,340,1.95],[2,0,60,1],[8.5,0,60,1.01],[9.2,-285,-190,1.7],[10.7,-290,-200,1.9],[11.2,0,60,1],[12.5,0,60,1],[13.2,280,-190,1.7],[15,285,-200,1.9],[15.5,0,130,1],[18.6,0,140,1],[19.2,-250,350,1.6],[21.5,-260,350,1.85],[22.6,-250,350,1.7],[23,-40,340,1.35],[23.6,60,340,1.35],[25.4,130,335,1.45],[26.5,0,92,.82],[31,0,92,.84]];
function cam(t){let i=1;while(i<CAM.length-1&&t>CAM[i][0])i++;const a=CAM[i-1],b=CAM[i],p=t<CUT?cl((t-a[0])/(b[0]-a[0])):sm(t,a[0],b[0]);const x=mix(a[1],b[1],p),y=mix(a[2],b[2],p),z=Math.exp(mix(Math.log(a[3]),Math.log(b[3]),p)),u=wt(t);
  const S=Math.max(...[EATA,EATG,PULL].map(q=>bump(u,q,.5)*30),...BANG.map(q=>bump(t,q,.3)*13),...NAIL.map(q=>bump(t,q,.12)*5)),n=Math.floor(t*30);return{x:x+(rnd('x',n)-.5)*S/z,y:y+(rnd('y',n)-.5)*S/z,z}}
