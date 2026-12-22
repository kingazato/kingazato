// ---------- story ----------
const DUR=36,UY=620,LY=1240,GAP=1500,PL=100,SG=150;
const PT=[.4,.9,1.4,1.9,2.4,2.9,3.4,8.7,9.2,9.7,10.2,10.7,11.4,11.9];           // SPEED's planks
const ST=[1.6,4.6,7.6,10.6,12.7,25,26,26.75,27.5,28.25];                       // stone segments
const RUN0=13.35,VR=270,FALL=15.35,CATCH=17.5;
const PB=i=>i>8?RUN0+(1380-i*100)/VR:i===8?FALL:i>=2?15.65+(7-i)*.22:99;         // plank break time
const nP=t=>PT.filter(q=>q<=t).length,nS=t=>ST.filter(q=>q<=t).length;
const storm=t=>sm(t,9.5,13)*(1-sm(t,19.6,22.6)),dawn=t=>sm(t,22,31);
const FL=[13,14.25,15.05,16.1];const flash=t=>Math.max(...FL.map((q,i)=>bump(t,q,.4)*(i?.55:1)));
const deckU=(x,t)=>{const k=cl(x/1400),n=nP(t)/14,w=storm(t);return UY+k*k*n*46+Math.sin(t*5.2+x*.006)*k*(3+16*w)+Math.max(...PT.map((q,i)=>bump(t,q,.25)*Math.max(0,1-Math.abs(x-i*100-50)/260)))*10};
// smoothly stepped position along a list of [t,x]
const track=(L,t)=>{for(let i=L.length-1;i>0;i--)if(t>=L[i-1][0])return mix(L[i-1][1],L[i][1],sm(t,L[i-1][0],L[i][0]));return L[0][1]};
const SX=[[0,-45],...PT.slice(0,7).map((q,i)=>[q+.3,i*100+45])],SX2=[[8.3,645],...PT.slice(7).map((q,i)=>[q+.35,(i+7)*100+45])];
const swing=(t,at)=>{const d=t-at;return d<-.28?0:d<0?sm(d,-.28,-.1)-1.7*sm(d,-.1,0):d<.2?-.7*(1-d/.2):0}; // up then strike
const UPARM=[10,-78];
function strike(t,at,o={}){const s=swing(t,at);return P({lean:.18-s*.22,hy:86+s*10,hr:[40-s*22,38-s*92],hl:[34,46],fl:[-34,0],fr:[30,0],mood:'focus',...o})}
function speed0(t){const f={dir:1,look:LOOK.S,seed:.8,rot:0};
  if(t<4){f.x=track(SX,t);f.y=deckU(f.x,t);const at=PT.slice(0,7).reduce((a,q)=>Math.abs(q-t)<Math.abs(a-t)?q:a,9);f.pose=strike(t,at,{mood:'focus'});const mv=(track(SX,t+.03)-track(SX,t-.03))/.06;if(mv>90)f.pose=lerpPose(f.pose,run(t*3.6),.7);f.prop=hammer}
  else if(t<6.05){f.x=645;f.y=deckU(645,t)-Math.abs(Math.sin(t*9))*12*sm(t,4.3,4.6);f.dir=t<4.15?1:-1;const h=Math.sin(t*18)*.06;
    f.pose=lerpPose(strike(t,9),P({lean:-.1+h,hr:[56,46+h*60],hl:[22,34],mood:'happy',tilt:-.12+h*2}),sm(t,4.1,4.5));if(t>5.92)f.pose.mood='shock'}
  else if(t<8.1){f.dir=-1;const g=sm(t,6.05,6.4),up=sm(t,7.2,8);const hx=622,hy=deckU(600,t)+4;
    const hang=P({hr:[8,-86],hl:[22,-84],fl:[-16+Math.sin(t*9)*26,-4],fr:[14-Math.sin(t*9)*26,-6],hy:100,mood:'shock',lean:0});
    f.x=mix(mix(645,hx+4,g),645,up);f.y=mix(mix(deckU(645,t),hy+262,g*g),deckU(645,t),up);f.pose=lerpPose(lerpPose(P({mood:'shock',hl:[-50,-40],hr:[56,-40]}),hang,g*2),P({hy:60,hl:[30,50],hr:[40,50],mood:'focus'}),up);f.rot=Math.sin(t*4)*.1*g*(1-up)}
  else if(t<12.35){f.x=track(SX2,t);f.y=deckU(f.x,t);const at=[8.35,...PT.slice(7)].reduce((a,q)=>Math.abs(q-t)<Math.abs(a-t)?q:a,99);f.pose=strike(t,at);const mv=(track(SX2,t+.03)-track(SX2,t-.03))/.06;if(mv>90)f.pose=lerpPose(f.pose,run(t*3.6),.7);f.prop=hammer}
  else if(t<RUN0){f.x=1345;f.y=deckU(1345,t);f.pose=lerpPose(strike(t,99),P({hr:[20,-80],hl:[-16,-80],mood:'happy',hy:98+Math.sin(t*20)*3}),sm(t,12.35,12.6));if(t<13)f.prop=plankProp,f.propFront=false;else{f.pose=P({lean:-.35,hl:[-40,-30],hr:[60,-40],mood:'shock',hy:84})}}
  else if(t<FALL){f.dir=-1;f.x=1370-(t-RUN0)*VR;f.y=deckU(f.x,t);f.pose=run(t*3.4,{mood:'shock'});f.pose.hl[1]=10;f.pose.hr[1]=10}
  else if(t<CATCH){const d=t-FALL,p=d/(CATCH-FALL);f.dir=-1;f.x=832+Math.sin(cl(p*1.02)*Math.PI)*95-35*sm(p,.5,1);f.y=mix(UY+25,1495,p*(.45+.55*p));const w=t*7;
    f.pose=lerpPose(P({hl:[-58+Math.sin(w)*18,-46+Math.cos(w)*20],hr:[58+Math.cos(w)*18,-46+Math.sin(w)*20],fl:[-46+Math.sin(w)*16,-26],fr:[44,-34+Math.cos(w)*14],mood:'shock',hy:92,lean:-.1}),P({hl:[-10,-60],hr:[6,-86],fl:[-26,-6],fr:[16,-10],mood:'shock',lean:0}),sm(t,CATCH-.45,CATCH));f.rot=-.55*Math.sin(p*Math.PI)}
  else if(t<20.2){const u=sm(t,18.6,19.3),o=sm(t,19.1,19.9),sw=Math.exp(-(t-CATCH)*1.8);f.dir=-1;f.x=mix(797,705,o);f.y=mix(mix(1495+bump(t,CATCH,.3)*22,1330,u),LY,o)-Math.sin(o*Math.PI)*46;
    f.pose=lerpPose(P({hl:[-14,60-20*sw],hr:[mix(4,40,u),mix(-86,-60,u)],fl:[-16+Math.sin(t*6)*30*sw,-4],fr:[14+Math.sin(t*6)*30*sw,-8],mood:'shock',lean:0}),SIT(t),o);f.rot=Math.sin((t-CATCH)*6)*.2*sw}
  else if(t<23.6){f.dir=-1;f.x=705;f.y=LY;f.pose=SIT(t);f.pose.tilt=t<21.2?-.35*sm(t,20.2,20.6):mix(-.1,-.35,sm(t,21.9,22.3));f.pose=lerpPose(f.pose,P({hl:[36,16],hr:[44,16],mood:'ok'}),sm(t,22.7,23.4))}
  else if(t<28.75){f.x=both(t)-46;f.y=LY;const n=ST.findIndex(q=>q>t-.18),at=n<0?28.25:ST[n],hold=P({hl:[34,14],hr:[46,14],lean:-.06,mood:'focus'}),put=P({hl:[62,64],hr:[74,64],lean:.55,hy:66,fl:[-40,0],fr:[24,0],mood:'focus'});
    const c=t<at?sm(t,at-.32,at-.03):1-sm(t,at,at+.18);f.pose=lerpPose(moving(t)?Object.assign(walk(t*1.9),{hl:[34,14],hr:[46,14],mood:'focus'}):hold,put,c);f.dir=t<24.1?-1:1;if(t<at&&t>23.1)f.prop=stoneProp,f.propFront=true}
  else endwalk(f,t,1);
  if(t>=23&&t<23.6)f.prop=stoneProp,f.propFront=true;
  return f}
const SIT=t=>P({hy:20,lean:.12+Math.sin(t*5)*.04,fl:[74,0],fr:[88,0],hl:[-30,60],hr:[26,56],mood:t<21.2?'sad':'ok'});
const both=t=>track([[24,750],[24.6,750],[25.15,750],[25.6,900],[26.1,900],[26.45,1050],[26.8,1050],[27.15,1200],[27.55,1200],[27.9,1350],[28.3,1350],[28.75,1500]],t);
const moving=t=>Math.abs(both(t+.05)-both(t-.05))>3;
function endwalk(f,t,s){const a=s?1454:1330,b=s?1660:1555,p=cl((t-30)/2.9);f.x=mix(a,b,p);f.y=LY;
  if(t<30){f.dir=s?-1:1;const u=sm(t,29,29.25)*(1-sm(t,29.6,29.9)),j=Math.sin(cl((t-29.05)/.5)*Math.PI);f.y-=j*26;f.pose=lerpPose(P({mood:'happy'}),P({hr:[52,-66],mood:'happy',lean:.05}),u)}
  else if(p<1){f.dir=1;f.pose=walk((t-30)*1.15);f.pose.mood='happy'}
  else {f.dir=1;f.pose=P({mood:'happy',tilt:Math.sin(t*2+s)*.05});if(!s)f.pose.hr=[78*sm(t,33,33.5)+16*(1-sm(t,33,33.5)),mix(74,6,sm(t,33,33.5))]}}
function patience0(t){const f={dir:1,look:LOOK.P,seed:0,rot:0,y:LY};
  if(t<13){const L=[[0,-60]];for(let i=0;i<5;i++)L.push([ST[i]+.95,-60+i*150],[ST[i]+1.5,-60+(i+1)*150]);f.x=t<14?track(L,t):690;
    const i=ST.slice(0,5).findIndex(q=>t<q+1.5),at=i<0?12.7:ST[i],mv=track(L,t+.05)-track(L,t-.05);
    const lift=sm(t,at-1.05,at-.75),put=sm(t,at-.35,at);
    const pick=P({hl:[40,70],hr:[52,70],lean:.5,hy:62,mood:'ok'}),carry=P({hl:[36,12],hr:[48,12],lean:-.08,mood:'focus'}),lay=P({hl:[66,68],hr:[78,68],lean:.6,hy:60,fl:[-42,0],fr:[26,0],mood:'focus'});
    if(t<at){f.dir=t<at-.7?-1:1;f.pose=lerpPose(lerpPose(pick,carry,lift),lay,put);if(at-t>1.05)f.pose=lerpPose(P({}),pick,sm(t,at-1.5,at-1.1));if(t>at-1.02)f.prop=stoneProp,f.propFront=true}
    else if(mv>2)f.pose=walk(t*2);
    else{const q=t<at+.5?at+.4:at+.75;f.pose=lerpPose(lay,strike(t,q,{hy:70,lean:.4-swing(t,q)*.2,hr:[62-swing(t,q)*30,50-swing(t,q)*90]}),sm(t,at,at+.12));f.prop=hammer}
    if(t>6&&t<6.5){f.pose.tilt=-.35;f.pose.mood='shock'}
    if(t>4.35&&t<4.6||t>4.9&&t<5)f.pose.tilt=-.2}
  else if(t<15.6){f.x=mix(540,690,sm(t,13.05,13.6));f.dir=1;f.pose=lerpPose(run(t*2.6,{mood:'shock'}),P({hy:46,lean:.42,hl:[34,60],hr:[46,62],fl:[-44,0],fr:[34,0],mood:'shut',tilt:-.2}),sm(t,13.45,13.7));if(t>15.1){f.pose.mood='shock';f.pose.tilt=-.7*sm(t,15.1,15.3)}}
  else if(t<18.6){const r=sm(t,16.3,17.35);f.x=mix(690,712,r);const G=[795-f.x,1240-LY];const p=P({hy:46,lean:1.0,fl:[-66,0],fr:[14,0],hl:[-6,56],mood:'focus',tilt:-.5});const s=[Math.sin(1)*76,-46-Math.cos(1)*76];p.hr=[G[0]-s[0],G[1]-s[1]+bump(t,CATCH,.25)*10];
    const w=P({hy:62,lean:.3,hl:[10,50],hr:[46,-40],mood:'shock',tilt:-.6,fl:[-44,0],fr:[30,0]});f.pose=lerpPose(w,p,r)}
  else if(t<20.2){const u=sm(t,18.6,19.9);f.x=mix(712,575,u);f.pose=lerpPose(P({hy:46,lean:1.0,fl:[-66,0],fr:[14,0],hl:[-6,56],hr:[19,87],mood:'focus',tilt:-.5}),P({lean:-.3,hy:84,hl:[50,30],hr:[64,26],fl:[-40,0],fr:[40,0],mood:'focus'}),sm(t,18.6,19.1));f.pose=lerpPose(f.pose,P({mood:'ok'}),sm(t,19.7,20.2))}
  else if(t<23.7){f.x=575;const g=sm(t,21.9,22.4)*(1-sm(t,23,23.4));const c=sm(t,21.2,21.6);f.dir=t>20.9&&t<21.5?-1:1;f.pose=lerpPose(P({mood:t>21.5?'happy':'ok'}),P({hl:[36,20],hr:[48,20],mood:'happy'}),c*(1-sm(t,23,23.4)));f.pose=lerpPose(f.pose,P({hl:[60,24],hr:[72,24],lean:.22,mood:'happy'}),g);if(t>21.45&&t<23)f.prop=stoneProp,f.propFront=true}
  else if(t<28.75){f.x=both(t)-175;const n=ST.findIndex(q=>q>t-.4),at=(n<0?28.25:ST[n])+.2;f.pose=moving(t)?walk(t*1.9):strike(t,at,{lean:.35,hy:74});f.prop=hammer;if(t<24.2)f.pose=lerpPose(P({mood:'happy'}),f.pose,sm(t,23.8,24.2))}
  else endwalk(f,t,0);
  return f}
const CAM=[[0,150,880,1.1],[1,170,880,1.1],[3.5,430,880,1.05],[4.6,450,850,1.08],[5.8,480,820,1.1],[6.3,545,790,1.36],[7.9,550,780,1.34],[8.8,620,870,1.02],[10.6,850,880,.93],[12.2,1020,870,.93],[12.75,1300,590,1.45],[13.3,1290,600,1.4],[14,1130,690,1.2],[15.3,850,740,1.2],[16.2,790,950,1.35],[17.4,770,1190,1.6],[17.55,775,1230,1.85],[18.5,770,1240,1.7],[19.9,680,1120,1.4],[21.2,670,1070,1.4],[22.3,645,1120,1.65],[23.5,660,1110,1.6],[24.8,760,1060,1.2],[28.3,1290,1060,1.12],[29.2,1400,1110,1.4],[30,1420,1110,1.35],[32.8,890,1010,.53],[36,900,1000,.505]];
function cam(t){let i=1;while(i<CAM.length-1&&t>CAM[i][0])i++;const a=CAM[i-1],b=CAM[i],p=sm(t,a[0],b[0]);const c=[1,2].map(k=>mix(a[k],b[k],p));const z=Math.exp(mix(Math.log(a[3]),Math.log(b[3]),p));
  const S=bump(t,13,.7)*26+bump(t,CATCH,.45)*30+bump(t,6.05,.3)*10+(t>13.3&&t<15.4?6:0)+Math.max(...ST.map(q=>bump(t,q,.18)))*4;const n=Math.floor(t*30);return{x:c[0]+(rnd('x',n)-.5)*S/z,y:c[1]+(rnd('y',n)-.5)*S/z,z}}

// eases one-frame snaps: weighted average of neighbouring frames that face the same way
const eased=F=>t=>{const f=F(t);let n=3,x=f.x*3,y=f.y*3,r=f.rot*3;const o={},ks=Object.keys(f.pose).filter(k=>k!=='mood');for(const k of ks)o[k]=[].concat(f.pose[k]).map(v=>v*3);
  for(const[q,w]of[[-2,1],[-1,2],[1,2],[2,1]]){const u=t+q/30;if(u<0||u>=DUR)continue;const h=F(u);if(h.dir!==f.dir)continue;n+=w;x+=h.x*w;y+=h.y*w;r+=h.rot*w;for(const k of ks)[].concat(h.pose[k]).forEach((v,i)=>o[k][i]+=v*w)}
  f.x=x/n;f.y=y/n;f.rot=r/n;for(const k of ks)f.pose[k]=o[k].length>1?o[k].map(v=>v/n):o[k][0]/n;return f};
const speed=eased(speed0),patience=eased(patience0);
