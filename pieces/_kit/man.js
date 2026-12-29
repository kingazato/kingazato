// ---------- one figure, many materials: a style supplies LB(points,width,colour) and HD(x,y,r,colour) ----------
let INK='#1b1622',LB=(p,w,c)=>{},HD=(x,y,r,c)=>{};
const line=p=>{g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length;i++)g.lineTo(...p[i])};
function face(m,T=0,o={}){g.save();g.fillStyle=g.strokeStyle=INK;g.lineCap='round';g.lineWidth=4.6;const bl=(m==='ok'||m==='focus')&&(T%2.7)<.1;
  for(const[i,x]of[-1,15].entries()){const s=i?-1:1;
    if(m==='happy'){g.beginPath();g.arc(x,1,6.5,Math.PI*1.1,Math.PI*1.9);g.stroke()}
    else if(m==='shut'||bl){g.beginPath();g.moveTo(x-6,1);g.lineTo(x+6,1);g.stroke()}
    else if(m==='pain'){g.beginPath();g.moveTo(x-6*s,-6);g.lineTo(x+5*s,0);g.lineTo(x-6*s,6);g.stroke()}
    else{const r=m==='shock'?[7,10]:[4.6,7.6];g.beginPath();g.ellipse(x,0,r[0],r[1],0,0,7);g.fill();if(m==='shock'||m==='cry'||m==='sad'){g.fillStyle='#fff';g.beginPath();g.arc(x+2,-3,2.3,0,7);g.fill();g.fillStyle=INK}
      if(m!=='ok'&&m!=='shock'){const q=m==='focus'?1:-1;g.beginPath();g.moveTo(x-7,-13-s*q*3.5);g.lineTo(x+7,-13+s*q*3.5);g.stroke()}}}
  if(m==='happy'){g.beginPath();g.arc(7,10,9,.1,Math.PI-.1);g.closePath();g.fill()}
  if(m==='shock'){g.beginPath();g.ellipse(7,18,5,7,0,0,7);g.fill()}
  if(m==='sad'||m==='cry'){g.beginPath();g.arc(7,21,6.5,Math.PI*1.15,Math.PI*1.85);g.stroke()}
  if(m==='pain'){g.fillStyle='#fff';g.beginPath();g.roundRect(-5,12,24,10,3);g.fill();g.lineWidth=3;g.stroke();g.beginPath();for(const x of[1,7,13]){g.moveTo(x,12);g.lineTo(x,22)}g.stroke()}
  if(m==='cry'||o.tear)for(let i=0;i<2;i++){const q=(T*.9+i*.5)%1;g.fillStyle=o.tearCol||'#7cc8f0';g.globalAlpha=1-q*q;g.beginPath();g.ellipse([-3,18][i],10+q*30,3.6,5.6,0,0,7);g.fill()}
  g.restore()}
// o: s,dir,rot,pose,col,far,scarf,scarf2,face(bool),wind,front(j),behind(j),hat(fn) ; origin between the feet
function man(x,y,o){const s=o.s||1,d=o.dir||1,p=o.pose,j=joints({pose:p}),T=o.T||0;g.save();g.translate(x,y);if(o.rot){g.translate(0,-120*s);g.rotate(o.rot);g.translate(0,120*s)}g.scale(d*s,s);
  if(o.behind)o.behind(j);LB([j.sh,...j.al],15,o.far);LB([j.hip,...j.ll],17,o.far);
  if(o.scarf){const w=o.wind??.5,b=[j.sh[0]-4,j.sh[1]+2],n=o.tail??1,pt=[b];if(n>0){for(let i=1;i<=6;i++){const k=i/6*n;pt.push([b[0]-(40+60*w)*k,b[1]+k*(62-w*66)+Math.sin(T*(4+w*8)-i*.9)*10*k])}LB(pt,17,o.scarf2||o.scarf)}}
  LB([j.hip,j.sh],o.fat||22,o.col);LB([j.hip,...j.lr],17,o.col);if(o.mid)o.mid(j);
  g.save();g.translate(...j.head);g.rotate(j.A);HD(0,0,33,o.col);if(o.face!==false)face(p.mood,T,o);if(o.hat)o.hat(p);g.restore();
  if(o.scarf)LB([[j.sh[0]-11,j.sh[1]-7],[j.sh[0]+13,j.sh[1]-5]],16,o.scarf);
  if(o.prop)o.prop(j);LB([j.sh,...j.ar],15,o.col);if(o.front)o.front(j);g.restore();
  const w=q=>[x+q[0]*d*s,y+q[1]*s];return{sh:w(j.sh),head:w(j.head),r:w(j.ar[1]),l:w(j.al[1]),hip:w(j.hip)}}
const keys=(K,t)=>{let i=1;while(i<K.length-1&&t>K[i][0])i++;const a=K[i-1],b=K[i];return mix(a[1],b[1],sm(t,a[0],b[0]))};
const stand=(o={})=>P({hl:[-12,72],hr:[16,72],...o});
