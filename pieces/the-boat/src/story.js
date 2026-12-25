// ---------- story: one leaking boat, one life vest, one orange scarf ----------
const DUR=31,CUT=2,WS=330,GIVE=8.1,ST=[10.3,10.65,11,11.4,11.75,12.1],BRK=12.1,GONE=15,TH=17.35,WAVE=19.2,GRAB=24.1,UPT=25,DAY=25.7;
const keys=(K,t)=>{let i=1;while(i<K.length-1&&t>K[i][0])i++;const a=K[i-1],b=K[i];return mix(a[1],b[1],cl((t-a[0])/(b[0]-a[0])))};
const skeys=(K,t)=>{let i=1;while(i<K.length-1&&t>K[i][0])i++;const a=K[i-1],b=K[i];return mix(a[1],b[1],sm(t,a[0],b[0]))};
const wt=t=>t<CUT?20.95+t*.5:t;
const storm=t=>t<DAY?.8:0,dawn=t=>t<DAY?0:1;
const wave=(x,t)=>{const A=t<DAY?25+9*bump(t,WAVE,1.2):7;return WS+Math.sin(x*.0075+t*1.7)*A+Math.sin(x*.019-t*2.4)*A*.36};
// boat frame
const boat=t=>({x:Math.sin(t*.7)*10,y:wave(0,t)*.6+WS*.4-34+skeys([[2,0],[BRK,24],[13.4,80],[GONE,330],[17.5,1300]],t),r:Math.sin(t*1.35)*.045+skeys([[2,-.01],[5,-.05],[BRK,-.05],[14,-.2],[GONE+.6,-.75]],t)});
const inBoat=(lx,t,ly=0)=>{const b=boat(t);return[b.x+lx*Math.cos(b.r)-ly*Math.sin(b.r),b.y+lx*Math.sin(b.r)+ly*Math.cos(b.r)]};
const SW=176,inSea=(x,t,d=SW)=>[x,wave(x,t)+d];
const at=(f,q)=>{f.x=q[0];f.y=q[1];return f};
const hop=(t,a,b,A,B,h)=>{const p=cl((t-a)/(b-a));return[mix(A[0],B[0],p),mix(A[1],B[1],p)-Math.sin(p*Math.PI)*h]};
const sit=o=>P({hy:34,lean:.1,hl:[34,34],hr:[42,38],fl:[36,0],fr:[58,0],...o});
const flail=(t,s,o={})=>P({hy:84,lean:.1,hl:[-50,-48+Math.sin(t*15+s)*26],hr:[52,-48+Math.cos(t*14+s)*26],fl:[-26+Math.sin(t*8+s)*14,-8],fr:[24+Math.cos(t*8+s)*14,-14],mood:'shock',tilt:Math.sin(t*9+s)*.1,...o});
const swim=(t,o={})=>P({hy:80,lean:.5,hl:[40+Math.cos(t*8)*38,-6+Math.sin(t*8)*34],hr:[40-Math.cos(t*8)*38,-6-Math.sin(t*8)*34],fl:[-60+Math.sin(t*12)*12,-24],fr:[-50-Math.sin(t*12)*12,-14],mood:'focus',tilt:-.35,...o});
const talk=(t,o={})=>P({hl:[-30,50],hr:[52,-14+Math.sin(t*9)*8],mood:'focus',lean:.12,...o});
const GX=-222,EX=-78,KX=72,AX=222;
function greed0(t){const f={look:LOOK.G2,seed:.3,dir:1,rot:0};
  if(t<14.5){const w=t>BRK;f.pose=sit({hy:30,lean:w?.25:.05,hl:[20,64],hr:[44,60],fl:[40,34],fr:[58,38],mood:w?'shock':t>3.8&&t<5.4?'happy':'ok',tilt:w?Math.sin(t*20)*.05:-.05});return at(f,inBoat(GX,t,-84))}
  const a=inBoat(GX,14.5,-84),u=t-14.5,x=mix(a[0],-300,sm(t,14.5,16)),y=t<15.2?mix(a[1],inSea(-300,t,130)[1],sm(t,14.5,15.2)):wave(-300,t)+130+Math.pow(t-15.2,1.7)*190;
  f.pose=sit({hy:36,lean:.35,hl:[30,66],hr:[50,62],fl:[34,20],fr:[52,26],mood:'shock',tilt:.1+Math.sin(t*9)*.05});f.hide=t>19;return at(f,[x,y])}
function envy0(t){const f={look:LOOK.N,seed:1.2,dir:1,rot:0};if(t>=GIVE+.35&&t<DAY)f.prop=vest;
  if(t<14.3){if(t<5.6){f.pose=P({hl:[-20,60],hr:[34,40],mood:'ok',tilt:.05});if(t>3.8&&t<5.5)f.dir=-1}
    else if(t<7.2)f.pose=talk(t,{mood:'focus',lean:.22});else if(t<GIVE+.4)f.pose=P({hl:[50,10],hr:[58,4],lean:.24,mood:t>7.9?'happy':'shock'});
    else if(t<BRK)f.pose=P({hl:[-34,40],hr:[34,38],lean:-.08,mood:'happy',tilt:-.1});else f.pose=flail(t,1);return at(f,inBoat(EX,t))}
  if(t<15.2){f.pose=flail(t,1);return at(f,hop(t,14.3,15.2,inBoat(EX,14.3),inSea(-170,t,150),150))}
  if(t<21.55){const p=cl((t-16)/5);f.dir=t<16?1:-1;f.pose=t<16?flail(t,1):swim(t);if(t>21)f.pose=lerpPose(f.pose,P({hy:88,hl:[-34,20],hr:[36,20],mood:'sad',tilt:.25}),sm(t,21,21.25));return at(f,inSea(mix(-170,-470,p),t,150))}
  if(t<22.35){f.pose=P({hy:88,hl:[-30,30],hr:[40,24],mood:'focus',tilt:-.05});return at(f,inSea(-470,t,150))}
  if(t<23.95){f.pose=swim(t*1.25);return at(f,inSea(mix(-470,-165,cl((t-22.35)/1.55)),t,150))}
  if(t<DAY){const p=sm(t,GRAB+.1,UPT);f.pose=lerpPose(P({hy:78,lean:.55,hl:[62,50],hr:[70,44],mood:'focus',fl:[-50,-10],fr:[-20,-16]}),P({hy:90,lean:-.25,hl:[62,-4],hr:[70,-10],mood:t>UPT?'happy':'focus',fl:[-30,-6],fr:[26,-10]}),p);return at(f,inSea(-165,t,mix(168,140,p)))}
  f.pose=P({hl:[-22,66],hr:[64,20],lean:.08,mood:'happy',fl:[-24,0],fr:[22,0]});return at(f,[735,WS-24])}
function kind0(t){const f={look:LOOK.P,seed:0,dir:1,rot:0};if(t<GIVE)f.prop=vest;
  if(t<14.4){if(t<5.6){const b=Math.sin(t*5);f.pose=t<3.7?P({lean:.12,hl:[34,30],hr:[52,-6+b*14],mood:'ok',tilt:-.1}):P({lean:.3+b*.12,hl:[44,40+b*20],hr:[56,34+b*20],mood:'focus'});f.bucket=t>=3.7}
    else if(t<GIVE+.5){f.dir=-1;f.pose=t<7.25?P({hl:[-10,60],hr:[30,30],mood:'shock',lean:-.06}):P({hl:[52,14],hr:[60,8],lean:.2,mood:'ok',tilt:.05})}
    else if(t<BRK){f.pose=P({hl:[-14,72],hr:[16,72],mood:t<10?'sad':'shock',tilt:t<10?.2:-.05})}else f.pose=flail(t,2,{mood:'focus'});return at(f,inBoat(KX,t))}
  if(t<15.5){f.pose=flail(t,2);return at(f,hop(t,14.4,15.5,inBoat(KX,14.4),[20,wave(20,t)-12],170))}
  const pl=[20,wave(20,t)-12];
  if(t<WAVE){if(t<16.6)f.pose=sit({mood:'shock',lean:.05,tilt:-.05});else if(t<TH){const u=sm(t,TH-.25,TH);f.pose=lerpPose(P({hy:62,lean:-.25,hl:[20,20],hr:[-50,-50],fl:[-36,0],fr:[40,0],mood:'focus'}),P({hy:62,lean:.35,hl:[40,20],hr:[84,-10],fl:[-40,0],fr:[40,0],mood:'focus'}),u)}
    else{const b=Math.sin((t-TH)*7);f.pose=P({hy:58,lean:t<18.7?-.1-.2*b:.1,hl:[58,8+b*6],hr:[66,2+b*6],fl:[-34,0],fr:[46,0],mood:'focus'})}pl[0]=mix(20,-52,sm(t,18,18.9));return at(f,pl)}
  // the plank holds one: the wave takes the one who gave the most
  if(t<UPT){const d=skeys([[WAVE,-12],[WAVE+.22,-60],[WAVE+.6,SW],[20.5,262],[GRAB,385],[UPT,150]],t),x=skeys([[WAVE,-52],[WAVE+.6,-118],[WAVE+1.3,-72],[GRAB,-66],[UPT,-60]],t);f.dir=t<WAVE+.9?1:-1;f.pose=t<WAVE+.8?flail(t,2):lerpPose(P({hy:92,lean:.05,hl:[-34,-26+Math.sin(t*2)*8],hr:[36,-40+Math.sin(t*2.2)*8],fl:[-22,-6],fr:[20,-14+Math.sin(t*2)*5],mood:'shut',tilt:.35}),P({hy:92,lean:0,hl:[-30,-50],hr:[40,-60],fl:[-20,-6],fr:[20,-6],mood:'shut',tilt:-.2}),sm(t,GRAB,UPT));return at(f,[x,wave(-66,t)+d])}
  if(t<DAY){f.dir=-1;f.pose=P({hy:90,lean:.05,hl:[44,0],hr:[56,-4],fl:[-20,-6],fr:[20,-6],mood:'shock',tilt:-.3});return at(f,inSea(-58,t,150))}
  f.pose=P({hl:[-40,58],hr:[40,58],mood:t>27.2?'happy':'ok',fl:[-22,0],fr:[22,0],tilt:-.04+Math.sin(t*1.5)*.02});return at(f,[910,WS-24])}
function anger0(t){const wet=t>15.1&&t<DAY,f={look:wet?LOOK.A0:LOOK.A,seed:1.8,dir:-1,rot:0};
  f.heat=t<15.1?mix(1.25,2,sm(t,8.5,BRK)):t<DAY?(t>19.6&&t<22.5?1.6:1):.75;
  if(t<14.5){const beat=Math.abs(Math.sin(t*7.5));
    if(t<4.1)f.pose=P({hl:[-46,-30-beat*26],hr:[50,-34-beat*30],lean:.12,fr:[26,-34*Math.max(0,Math.sin(t*9))],mood:t>3.1?'yell':'mad',tilt:Math.sin(t*13)*.07});
    else if(t<8.6)f.pose=P({hl:[30,18-beat*34],hr:[46,24+beat*30],lean:.22+beat*.08,fr:[28,-30*Math.max(0,Math.sin(t*7.5))],mood:'mad',tilt:.05});
    else if(t<10)f.pose=P({hl:[-52,-30-beat*20],hr:[84,-12+beat*8],lean:.36,fl:[-28,0],fr:[34,0],mood:'yell',tilt:-.08});
    else if(t<BRK+.15){let k=0,n=0;ST.forEach((q,i)=>{const v=cl(1-Math.abs(t-q+.14)/.16);if(v>k){k=v;n=i}});const big=n>2?1:.75;f.pose=P({hl:[-46,20-90*k],hr:[50,16-96*k],lean:.2-.22*k,fr:[32,-96*k*big],fl:[-20,0],hy:92+6*k,mood:t<11.5||k<.3?'yell':'mad',tilt:Math.sin(t*26)*.06})}else f.pose=flail(t,3);return at(f,inBoat(AX,t))}
  if(t<15.3){f.pose=flail(t,3);return at(f,hop(t,14.5,15.3,inBoat(AX,14.5),inSea(370,t),190))}
  if(t<TH+.1){f.pose=flail(t,3);return at(f,inSea(370,t,SW+Math.sin(t*5)*16))}
  if(t<18.55){const p=cl((t-TH-.1)/1.05),b=Math.sin((t-TH)*7)*.05;f.pose=P({hy:84,lean:.3,hl:[70,-20],hr:[78,-26],fl:[-40,-10],fr:[-16,-14],mood:'shock',tilt:-.2});return at(f,inSea(mix(370,175,cl(p+b*p*(1-p)*4)),t))}
  if(t<19){f.pose=P({hy:60,lean:.4,hl:[60,30],hr:[66,24],fl:[-30,0],fr:[30,0],mood:'focus'});return at(f,hop(t,18.55,19,inSea(175,t),[72,wave(20,t)-12],50))}
  if(t<DAY){f.pose=t<22.5&&t>19.6?sit({mood:t<21.4?'yell':'mad',lean:.05+Math.abs(Math.sin(t*8))*.2,hl:[40,-44+Math.abs(Math.sin(t*8))*96],hr:[54,-48+Math.abs(Math.sin(t*8))*96],tilt:Math.sin(t*11)*.08}):t<21?sit({mood:'shock',lean:.25,hl:[44,40],hr:[60,20]}):sit({mood:t>UPT?'happy':t>22.5?'shock':'sad',lean:.2,hl:[30,44],hr:[44,40],tilt:t>22.5?-.05:.3});return at(f,[mix(72,48,sm(t,19.3,19.8)),wave(20,t)-12])}
  f.pose=P({hl:[-18,70],hr:[30,56],mood:t>27.2?'happy':'sad',tilt:t>27.2?0:.2,fl:[-22,0],fr:[22,0]});return at(f,[1085,WS-24])}
const eased=F=>t=>{const f=F(t);let n=3,x=f.x*3,y=f.y*3;const o={},ks=Object.keys(f.pose).filter(k=>Array.isArray(f.pose[k])||typeof f.pose[k]==='number');for(const k of ks)o[k]=[].concat(f.pose[k]).map(v=>v*3);
  for(const[q,w]of[[-2,1],[-1,2],[1,2],[2,1]]){const u=t+q/30;if(u<0||u>=DUR||(u<DAY)!==(t<DAY))continue;const h=F(u);if(h.dir!==f.dir||Math.abs(h.x-f.x)>120)continue;n+=w;x+=h.x*w;y+=h.y*w;for(const k of ks)[].concat(h.pose[k]).forEach((v,i)=>o[k][i]+=v*w)}
  f.x=x/n;f.y=y/n;for(const k of ks)f.pose[k]=o[k].length>1?o[k].map(v=>v/n):o[k][0]/n;return f};
const greed=eased(greed0),envy=eased(envy0),kind=eased(kind0),anger=t=>{const f=eased(anger0)(t),n=Math.floor(t*30),m=f.pose.mood;if(m==='mad'||m==='yell'){const k=m==='yell'?4:2.5;f.x+=(rnd('ax',n)-.5)*k*2;f.y+=(rnd('ay',n)-.5)*k}return f};
const CAM=[[0,-50,440,1.45],[1.97,-55,450,1.75],[2,0,110,1],[3.5,0,115,1.03],[4,-190,170,1.5],[5.3,-190,170,1.55],[5.9,0,165,1.5],[8.5,0,165,1.6],[8.9,110,170,1.4],[9.8,120,170,1.42],[10.15,205,110,2.2],[11.1,205,115,2.35],[11.6,190,185,1.75],[BRK,185,200,1.7],[12.9,0,160,1],[14.8,0,230,1],[15.6,30,330,1],[16.7,40,330,1.02],[17.3,170,310,1.35],[18.9,60,320,1.5],[19.8,-20,370,1.35],[20.7,-50,440,1.45],[21.2,-70,440,1.45],[21.7,-420,330,1.5],[22.6,-400,340,1.45],[23.7,-110,420,1.3],[GRAB,-100,440,1.35],[UPT,-90,340,1.6],[DAY-.02,-90,340,1.7],[DAY,890,160,.98],[31,890,158,1.05]];
function cam(t){let i=1;while(i<CAM.length-1&&t>CAM[i][0])i++;const a=CAM[i-1],b=CAM[i],p=t<CUT?cl((t-a[0])/(b[0]-a[0])):sm(t,a[0],b[0]);const x=mix(a[1],b[1],p),y=mix(a[2],b[2],p),z=Math.exp(mix(Math.log(a[3]),Math.log(b[3]),p)),u=wt(t);
  const S=Math.max(bump(u,WAVE,.6)*36,bump(u,BRK,.5)*34,bump(u,UPT,.4)*22,...ST.map(q=>bump(u,q,.2)*14)),n=Math.floor(t*30);return{x:x+(rnd('x',n)-.5)*S/z,y:y+(rnd('y',n)-.5)*S/z,z}}
