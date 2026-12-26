// ---------- helpers ----------
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), mix=(a,b,p)=>a+(b-a)*p;
const sm=(t,a,b)=>{const p=cl((t-a)/(b-a));return p*p*(3-2*p)};
const back=p=>{p=cl(p);const c=1.9;return 1+(c+1)*Math.pow(p-1,3)+c*Math.pow(p-1,2)};
const rnd=(...k)=>{let h=2166136261;for(const c of k.join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return (h>>>0)/4294967296};
const mc=(a,b,p)=>a.map((v,i)=>v+(b[i]-v)*p), rgb=(c,a=1)=>`rgba(${c.map(v=>Math.round(v)).join(',')},${a})`;
const bump=(t,at,d)=>t<at?0:Math.max(0,1-(t-at)/d);
// ---------- stick figure ----------
// pose: hy hip height, lean, hl/hr hands from the shoulder (x forward, y down), fl/fr feet from root, tilt, mood
const base=()=>({hy:98,lean:.04,hl:[-14,74],hr:[16,74],fl:[-20,0],fr:[18,0],tilt:0,ab:1,mood:'ok'});
const P=o=>Object.assign(base(),o);
function lerpPose(a,b,p){p=cl(p);const o={};for(const k in a)o[k]=Array.isArray(a[k])?a[k].map((v,i)=>mix(v,b[k][i],p)):typeof a[k]==='number'?mix(a[k],b[k],p):(p<.5?a[k]:b[k]);return o}
const gait=(ph,st,lift,o={})=>{const f=q=>{q=((q%1)+1)%1;return q<.5?[mix(st,-st,q*2),0]:[mix(-st,st,(q-.5)*2),-Math.sin((q-.5)*2*Math.PI)*lift]};
  const s=Math.sin(ph*2*Math.PI);return P({fl:f(ph),fr:f(ph+.5),hy:94+Math.abs(Math.cos(ph*2*Math.PI))*5,hl:[-s*st*.9+8,62],hr:[s*st*.9+8,62],...o})};
const walk=ph=>gait(ph,38,16), run=(ph,o)=>gait(ph,66,46,{lean:.32,hy:92,...o});
function ik(a,b,l1,l2,s){let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;const m=l1+l2-.5;if(d>m){dx*=m/d;dy*=m/d;d=m;b=[a[0]+dx,a[1]+dy]}
  const c=cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),A=Math.atan2(dy,dx)+s*Math.acos(c);return[[a[0]+Math.cos(A)*l1,a[1]+Math.sin(A)*l1],b]}
function joints(f){const p=f.pose,hip=[0,-p.hy],sh=[Math.sin(p.lean)*76,-p.hy-Math.cos(p.lean)*76];
  const arm=h=>ik(sh,[sh[0]+h[0],sh[1]+h[1]],44,44,p.ab),leg=q=>ik(hip,q,52,52,-1);
  const A=p.lean*.6+p.tilt;return{hip,sh,al:arm(p.hl),ar:arm(p.hr),ll:leg(p.fl),lr:leg(p.fr),head:[sh[0]+Math.sin(A)*44,sh[1]-Math.cos(A)*44],A}}
const toWorld=(f,q)=>[f.x+q[0]*f.dir,f.y+q[1]];
function limb(g,pts,w,col){g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.lineCap=g.lineJoin='round';g.strokeStyle='#0b0d18';g.lineWidth=w+9;g.stroke();g.strokeStyle=col;g.lineWidth=w;g.stroke()}
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
function drawFig(g,f,T,wind){const j=joints(f),p=f.pose,K=f.ice?{...f.look,body:rgb(mc(hx(f.look.body),[150,214,250],f.ice)),far:rgb(mc(hx(f.look.far),[84,150,205],f.ice))}:f.look;
  g.save();g.translate(f.x,f.y);if(f.rot){g.translate(0,-120);g.rotate(f.rot);g.translate(0,120)}g.scale(f.dir,1);
  limb(g,[j.sh,...j.al],f.coat?20:15,f.coat?'#5a2f9c':K.far);limb(g,[j.hip,...j.ll],17,K.far);
  if(K.scarf){ // tail streams behind, against the wind in world space
    const w=wind*f.dir,b=[j.sh[0]-4,j.sh[1]+2],pt=[b];for(let i=1;i<=6;i++){const k=i/6;pt.push([b[0]+(-70*k)*(w>=0?1:1)+(-w*30*k)+0,b[1]+k*(34-Math.abs(wind)*36)+Math.sin(T*(5+Math.abs(wind)*7)-i*.9)*9*k])}
    limb(g,pt,17,K.scarf2)}
  limb(g,[j.hip,j.sh],22,K.body);limb(g,[j.hip,...j.lr],17,K.body);
  g.save();g.translate(...j.head);g.rotate(j.A);
  if(K.steam&&f.heat>1)for(const s of[-1,1])for(let i=0;i<4;i++){const q=(T*1.9+i*.25+(s>0?.1:0))%1;g.fillStyle=`rgba(240,240,248,${.75*(1-q)*Math.min(1,(f.heat-1)*2)})`;g.beginPath();g.arc(s*(36+q*52),-4-q*24,6+q*13,0,7);g.fill()}
  g.beginPath();g.arc(0,0,37,0,7);g.fillStyle='#0b0d18';g.fill();
  const hg=g.createRadialGradient(-10,-12,4,0,0,36);hg.addColorStop(0,K.hi||'#fff');hg.addColorStop(1,K.body);g.beginPath();g.arc(0,0,32.5,0,7);g.fillStyle=hg;g.fill();
  if(K.goggle){g.save();g.beginPath();g.arc(0,0,32.5,0,7);g.clip();g.fillStyle=K.goggle;g.fillRect(-40,-24,80,11);g.restore();
    const w=Math.sin(T*9)*5;for(const s of[0,1]){g.beginPath();g.moveTo(-31,-19);g.quadraticCurveTo(-52,-26+s*8+w,-66-s*6,-16+s*12-w-wind*0);g.lineWidth=8;g.lineCap='round';g.strokeStyle=K.goggle;g.stroke()}}
  if(K.crown){g.beginPath();g.moveTo(-27,-22);g.lineTo(-31,-56);g.lineTo(-13,-40);g.lineTo(0,-62);g.lineTo(13,-40);g.lineTo(31,-56);g.lineTo(27,-22);g.closePath();g.lineJoin='round';g.lineWidth=9;g.strokeStyle='#0b0d18';g.stroke();g.fillStyle='#ffc62e';g.fill();g.fillStyle='#e5322d';g.beginPath();g.arc(0,-34,5,0,7);g.fill()}
  if(K.straw){g.lineJoin='round';for(const[w,c]of[[9,'#0b0d18'],[0,0]]){g.beginPath();g.ellipse(2,-20,54,9,-.06,0,7);g.moveTo(-26,-24);g.quadraticCurveTo(-22,-58,2,-58);g.quadraticCurveTo(26,-58,29,-26);g.closePath();if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.fillStyle='#d9b45f';g.fill()}}g.fillStyle='#7c4a22';g.fillRect(-25,-33,53,7)}
  if(K.rage){for(const[r,c]of[[1,'#0b0d18'],[.86,'#ff4a1e'],[.55,'#ffb03a']]){g.beginPath();g.moveTo(-30*r,-18);for(let i=0;i<4;i++){const x=-30*r+i*15*r;g.quadraticCurveTo(x-4,-34,x+7*r,-22-(40+Math.sin(T*(f.heat>1.2?21:13)+i*2)*8)*r*(f.heat||1));g.quadraticCurveTo(x+10*r,-32,x+15*r,-24)}g.lineTo(28*r,-16);g.closePath();g.fillStyle=c;g.fill()}}
  if(K.tophat){g.lineJoin='round';g.lineWidth=9;g.strokeStyle='#0b0d18';g.beginPath();g.rect(-26,-76,52,52);g.moveTo(-42,-26);g.lineTo(42,-26);g.lineTo(42,-18);g.lineTo(-42,-18);g.closePath();g.stroke();g.fillStyle='#2f5a35';g.fill();g.fillStyle='#ffc62e';g.fillRect(-26,-40,52,11);g.strokeStyle='#ffc62e';g.lineWidth=4;g.beginPath();g.arc(20,0,12,0,7);g.stroke()}
  if(K.horns){g.lineJoin='round';g.fillStyle='#6d4a35';g.strokeStyle='#0b0d18';g.lineWidth=8;g.beginPath();g.arc(0,-3,35,Math.PI*1.03,Math.PI*1.97);g.closePath();g.stroke();g.fill();g.lineCap='round';for(const s of[-1,1])for(const[w,c]of[[25,'#0b0d18'],[16,'#e9d3a4']]){g.beginPath();g.moveTo(s*22,-24);g.bezierCurveTo(s*44,-56,s*70,-34,s*56,-8);g.lineWidth=w;g.strokeStyle=c;g.stroke()}}
  if(K.clover){limb(g,[[0,-30],[4,-50]],6,'#3f8f3a');for(const[r,c]of[[17,'#0b0d18'],[12.5,'#4fc04a']])for(const[x,y]of[[-9,-58],[17,-58],[4,-76]]){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()}}
  if(K.shades){g.lineJoin='round';g.beginPath();g.moveTo(-32,-10);g.lineTo(-42,-40);g.lineTo(-20,-36);g.lineTo(-14,-62);g.lineTo(4,-40);g.lineTo(24,-60);g.lineTo(26,-36);g.lineTo(38,-30);g.lineTo(28,-16);g.closePath();g.lineWidth=9;g.strokeStyle='#0b0d18';g.stroke();g.fillStyle='#ffd23e';g.fill()}
  if(K.swoop){g.lineJoin='round';g.beginPath();g.moveTo(30,-14);g.quadraticCurveTo(14,-50,-22,-46);g.quadraticCurveTo(-48,-44,-62,-66);g.quadraticCurveTo(-64,-28,-46,-14);g.quadraticCurveTo(-60,-10,-66,-14);g.quadraticCurveTo(-54,8,-31,4);g.quadraticCurveTo(-20,-20,30,-14);g.closePath();g.lineWidth=9;g.strokeStyle='#0b0d18';g.stroke();g.fillStyle='#1f8a4c';g.fill()}
  if(K.sweat)for(let i=0;i<2;i++){const q=(T*1.3+i*.5)%1;g.globalAlpha=1-q;g.fillStyle='#8fd4ff';g.beginPath();g.ellipse(-30-i*5,-14+q*34,4,7,0,0,7);g.fill();g.globalAlpha=1}
  // eyes
  if(K.hat){g.lineJoin='round';g.beginPath();g.moveTo(-36,-8);g.quadraticCurveTo(-34,-46,0,-46);g.quadraticCurveTo(34,-46,36,-8);g.closePath();g.lineWidth=9;g.strokeStyle='#0b0d18';g.stroke();g.fillStyle=K.hat;g.fill();g.fillStyle=K.hat2;g.fillRect(-36,-20,72,12);g.beginPath();g.arc(0,-50,11,0,7);g.lineWidth=7;g.stroke();g.fill()}
  const m=K.blank?'none':p.mood,bl=(m==='ok'||m==='focus')&&((T+f.seed)%2.7)<.1;g.fillStyle=g.strokeStyle='#10131f';g.lineWidth=5;g.lineCap='round';
  for(const ex of K.blank?[]:[4,20]){if(m==='happy'){g.beginPath();g.arc(ex,2,6,Math.PI*1.1,Math.PI*1.9);g.stroke()}
    else if(m==='mad'||m==='yell'){const s=ex<10?1:-1;g.fillStyle='#fff';g.beginPath();g.ellipse(ex,2,7.5,9,0,0,7);g.fill();g.lineWidth=3;g.stroke();g.fillStyle='#10131f';g.beginPath();g.arc(ex+1,4,3.4,0,7);g.fill();g.lineWidth=7.5;g.beginPath();g.moveTo(ex-9,-7-s*6);g.lineTo(ex+9,-7+s*6);g.stroke();g.lineWidth=5}
    else if(m==='shut'||bl){g.beginPath();g.moveTo(ex-5,1);g.lineTo(ex+5,1);g.stroke()}
    else{const r=m==='shock'?[7,10]:[4.5,7.5];g.beginPath();g.ellipse(ex,0,r[0],r[1],0,0,7);g.fill();if(m==='shock'){g.fillStyle='#fff';g.beginPath();g.arc(ex+2,-3,2.4,0,7);g.fill();g.fillStyle='#10131f'}
      if(m==='focus'||m==='sad'){const s=(m==='focus'?1:-1)*(ex<10?1:-1);g.beginPath();g.moveTo(ex-6,-12-s*3);g.lineTo(ex+6,-12+s*3);g.stroke()}}}
  if(m==='shock'||m==='laugh'){}
  if(m==='mad'){g.fillStyle='#fff';g.beginPath();g.roundRect(1,14,23,10,3);g.fill();g.lineWidth=3.5;g.stroke();g.lineWidth=2.5;g.beginPath();for(const x of[7,12.5,18]){g.moveTo(x,14);g.lineTo(x,24)}g.moveTo(1,19);g.lineTo(24,19);g.stroke()}
  if(m==='yell'){const o=9+Math.abs(Math.sin(T*17))*3;g.fillStyle='#3a0808';g.beginPath();g.ellipse(12,20,11,o,0,0,7);g.fill();g.lineWidth=4;g.stroke();g.fillStyle='#fff';g.fillRect(5,20-o+2,14,4)}
  if(m==='happy'){g.beginPath();g.arc(12,10,8,.15,Math.PI-.15);g.closePath();g.fill()}
  if(m==='shock'){g.beginPath();g.ellipse(12,18,5,7,0,0,7);g.fill()}
  if(K.shades){const y=m==='shock'?-14:-1;g.fillStyle='#10131f';g.fillRect(-30,y-7,62,5);for(const x of[-7,14]){g.beginPath();g.roundRect(x,y-8,19,17,5);g.fill()}g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=3;g.beginPath();g.moveTo(-1,y+3);g.lineTo(5,y-4);g.moveTo(20,y+3);g.lineTo(26,y-4);g.stroke()}
  g.restore();
  if(K.scarf){limb(g,[[j.sh[0]-9,j.sh[1]-7],[j.sh[0]+11,j.sh[1]-5]],15,K.scarf)}
  if(f.prop&&!f.propFront)f.prop(g,j);
  if(f.lost){const e=[j.sh[0]+(j.ar[0][0]-j.sh[0])*.5,j.sh[1]+(j.ar[0][1]-j.sh[1])*.5];limb(g,[j.sh,e],15,K.body);limb(g,[e,e],15,'#9adcff')}else limb(g,[j.sh,...j.ar],f.coat?20:15,f.coat?'#7a45c9':f.armIce?rgb(mc(hx(K.body),[120,200,255],f.armIce)):K.body);
  if(f.prop&&f.propFront)f.prop(g,j);
  g.restore();return j}
const LOOK={G2:{body:'#ffe9a0',far:'#b79543',tophat:1},N:{body:'#a4e8b2',far:'#4f9a68',swoop:1},A0:{body:'#ff7058',far:'#a83020',steam:1},T:{body:'#b9f3e4',far:'#5fa898',shades:1},L:{body:'#d2f5b6',far:'#7cab63',clover:1},B:{body:'#ffb8a4',far:'#b0604e',horns:1},A:{body:'#ff4f36',far:'#a02216',rage:1,steam:1},G:{body:'#d6eba6',far:'#7f9a55',tophat:1},O:{body:'#ffc2ba',far:'#b8625c',goggle:'#e0282c'},M:{body:'#fff3bd',far:'#bda55a',goggle:'#ff9d1e'},D:{body:'#cfe6b8',far:'#86a06c',straw:1},E:{body:'#ffd3c4',far:'#c98472',crown:1},F:{body:'#d8caff',far:'#9385c4',sweat:1},S2:{body:'#a9c6dc',far:'#6f8fa8'},S:{body:'#c4e6ff',far:'#7ea9cc',goggle:'#22b8ff'},P:{body:'#fdf6ea',far:'#b9ad9f',scarf:'#ff8a2b',scarf2:'#e06a12'}};
// props, in figure space
function hammer(g,j){const h=j.ar[1],e=j.ar[0],a=Math.atan2(h[1]-e[1],h[0]-e[0])-.9;g.save();g.translate(...h);g.rotate(a);limb(g,[[-12,0],[48,0]],8,'#a5713f');limb(g,[[48,-15],[48,15]],20,'#8d97ab');g.restore()}
function plankProp(g,j){const h=[(j.al[1][0]+j.ar[1][0])/2,(j.al[1][1]+j.ar[1][1])/2];g.save();g.translate(h[0],h[1]-8);g.rotate(-.06);wood(g,-52,-11,104,22,5);g.restore()}
function stoneProp(g,j){const h=[(j.al[1][0]+j.ar[1][0])/2,(j.al[1][1]+j.ar[1][1])/2];block(g,h[0]-44,h[1]-30,88,52,3,0)}
function wood(g,x,y,w,h,k){g.fillStyle='#0b0d18';g.fillRect(x-4,y-4,w+8,h+8);g.fillStyle=['#a86f3d','#94602f','#b57c48'][k%3];g.fillRect(x,y,w,h);g.fillStyle='rgba(255,225,170,.28)';g.fillRect(x,y,w,4);g.strokeStyle='rgba(50,25,8,.45)';g.lineWidth=2;for(let i=0;i<2;i++){g.beginPath();const q=y+8+i*7;g.moveTo(x+6,q);g.quadraticCurveTo(x+w*.5,q+4*(rnd(k,i)-.5),x+w-8,q);g.stroke()}
  g.fillStyle='#d6dbe8';for(const nx of[x+9,x+w-9]){g.beginPath();g.arc(nx,y+7,3,0,7);g.fill()}}

function block(g,x,y,w,h,k,d){const c=mc([112,122,152],[196,160,140],WARM),v=.9+.2*rnd('b',k);g.fillStyle='#0b0d18';g.beginPath();g.roundRect(x-4,y-4,w+8,h+8,9);g.fill();
  const G=g.createLinearGradient(0,y,0,y+h);G.addColorStop(0,rgb(c.map(q=>q*v*1.12)));G.addColorStop(1,rgb(c.map(q=>q*v*.62)));g.fillStyle=G;g.beginPath();g.roundRect(x,y,w,h,6);g.fill();
  g.fillStyle=rgb(mc([200,212,240],[255,214,160],WARM),.75);g.fillRect(x+4,y,w-8,4);g.strokeStyle='rgba(20,22,40,.35)';g.lineWidth=2.5;g.beginPath();const a=x+w*(.2+.5*rnd('c',k));g.moveTo(a,y+h*.35);g.lineTo(a+10,y+h*.55);g.lineTo(a+4,y+h*.8);g.stroke()}
