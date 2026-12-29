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
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
