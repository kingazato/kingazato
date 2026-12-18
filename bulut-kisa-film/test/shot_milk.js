// ================= SHOT: TEST milk wagon + sleepy driver, 2.0 s (deterministic: window.__t = seconds) =================
const SHOT_LEN=2.0,TS=1.1,sm1=x=>x<=0?0:x>=1?1:x*x*(3-2*x),ramp=(t,a,b)=>sm1((t-a)/(b-a)),V3=(x,y,z)=>new T.Vector3(x,y,z);
scene.add(camera);camera.near=.3;camera.updateProjectionMatrix();
// ---- ONE sun for every character: same direction as the building shadows (SUN). Lit side warm, shadow side cool violet (~22% darker), thin warm rim on the sun side ----
const SUNU={value:SUN.clone().normalize()};
function sunify(root){root.traverse(m=>{
 if(!m.isMesh||!m.material||m.material===shadowM||m.userData.sh)return;
 const g=m.geometry.type,round=g==='CircleGeometry'||(g==='PlaneGeometry'&&Math.abs(m.scale.x-m.scale.y)<.01*m.scale.x),mt=m.material.clone(),tx=!!mt.map,body=tx&&!round,sc=g==='CircleGeometry'?'.5':'1.';
 const key='sun'+(round?'R':'C')+(body?'B':'')+(tx?'T':'')+sc;mt.customProgramCacheKey=()=>key;
 mt.onBeforeCompile=sh=>{sh.uniforms.uSun=SUNU;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 uSun;varying vec3 vSL;varying vec2 vLP;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\n vec3 ax_=normalize((modelMatrix*vec4(1.,0.,0.,0.)).xyz),ay_=normalize((modelMatrix*vec4(0.,1.,0.,0.)).xyz),az_=normalize((modelMatrix*vec4(0.,0.,1.,0.)).xyz);vSL=vec3(dot(uSun,ax_),dot(uSun,ay_),dot(uSun,az_));vLP=position.xy;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSL;varying vec2 vLP;')
   .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`{
  vec2 p=vLP*${sc}*2.;float fr=gl_FrontFacing?1.:-1.;vec3 n;
  ${round?'float r2=min(dot(p,p),.94);n=vec3(p,fr*sqrt(1.-r2));':'float px=clamp(p.x,-.97,.97);n=vec3(px,0.,fr*sqrt(1.-px*px));'}
  vec3 L=normalize(vec3(vSL.x*1.3,vSL.y,vSL.z));float d=dot(n,L);float lit=smoothstep(-.12,.5,d);
  vec3 tint=mix(vec3(.72,.77,.99),vec3(1.07,1.0,.88),lit);
  ${body?'tint*=mix(.88,1.,smoothstep(-1.,.5,p.y));':''}
  outgoingLight*=tint;
  ${tx?`float sg=vSL.x>=0.?1.:-1.,rs=.5+.5*smoothstep(0.,.4,abs(vSL.x));vec2 ts=vec2(1./256.,0.);
  float a5=texture2D(map,vUv+ts*5.*sg).a,a10=texture2D(map,vUv+ts*10.*sg).a;
  outgoingLight+=vec3(1.,.74,.42)*(1.-a10)*a5*diffuseColor.a*(.55*rs);`:''}
  gl_FragColor = vec4( outgoingLight, diffuseColor.a );}`)};
 m.material=mt})}
// ---- arms: shoulder -> elbow -> hand, coat sleeves + skin hands, posed by two angles (upper arm, forearm) ----
const ARM={hang:[.09,.13,1,1],hold:[.45,-2.35,1,1],throw:[2.7,3.0,1,1],up:[1.95,3.05,1,1],chin:[.2,-2.5,.8,1.34]};
// thinking pose from the real proportions: elbow down and slightly outward (upper arm foreshortened, the elbow is in front), forearm up in front of the body, hand just under the chin
function chinPose(o){const U=(o.hem-246)/2,sx=o.wt/2-8,a1=.2,s1=.8,L1=U*s1,ex=L1*Math.sin(a1),ey=-L1*Math.cos(a1),T=[(128+30)-(128+sx),248-236];   // T = where the mitten should sit (just under the chin), px from the shoulder
 const solve=(hx,hy)=>{const fx=hx-ex,fy=hy-ey;return{fx,fy,d:Math.hypot(fx,fy)}};let q=solve(T[0],T[1]);const h=[T[0]-22*q.fx/q.d,T[1]-22*q.fy/q.d];q=solve(h[0],h[1]);return[a1,Math.atan2(q.fx,-q.fy),s1,q.d/U]}
function mkArms(a){   // smooth painted sleeve ribbon (bends round the elbow, no joint discs) + mitten hand with a thumb
 const o=a.o,{k,X,Y}=common(o),U=Math.max(.3,(o.hem-246)*k)/2,W=(o.kind==='kid'?22:24)*k;
 a.arm=[-1,1].map(s=>({S:[X(128+s*(o.wt/2-8)),Y(248)],rb:limbMesh(a.r.root,'sleeve',o.coat,.05),mt:mittenMesh(a.r.root,o.skin,.58*k,.095),U,s,W}));
 a.r.arms.forEach(x=>x.visible=false)}
const mixA=(p,q,u)=>[0,1,2,3].map(i=>{const a=p[i]===undefined?1:p[i],b=q[i]===undefined?1:q[i];return a+(b-a)*u});
function armPose(a,t){const K=a.keys;let i=0;while(i<K.length-1&&t>=K[i+1].t)i++;const A=K[i],B=K[Math.min(i+1,K.length-1)],u=B.t>A.t?sm1((t-A.t)/(B.t-A.t)):0;
 a.arm.forEach(m=>{const side=m.s>0?'r':'l',p=mixA(A[side]||A.r,B[side]||B.r,u),L1=m.U*p[2],L2=m.U*p[3],th1=m.s*p[0],th2=m.s*p[1],
  E=[m.S[0]+L1*Math.sin(th1),m.S[1]-L1*Math.cos(th1)],H=[E[0]+L2*Math.sin(th2),E[1]-L2*Math.cos(th2)];
  m.rb.userData.set(m.S,E,H,m.W*1.02,m.W*.86,m.W*.72,m.W*.3);m.mt.userData.set(H,th2,m.s>0?1:-1)})}
const acts=[];
const CST=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(12,8,30,.62)');gr.addColorStop(.5,'rgba(12,8,30,.30)');gr.addColorStop(1,'rgba(12,8,30,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
function actor(o,x,z,t0,keys){
 o.prop='none';const r=buildPerson(o),g=new T.Group(),sh=new T.Mesh(shadowGeo,shadowM);sh.rotation.x=-Math.PI/2;sh.scale.set(2.3,.3,1);
 const cs=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:CST,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));cs.userData.sh=true;cs.rotation.x=-Math.PI/2;{const kk=common(o).k;cs.scale.set(100*kk,42*kk,1)}cs.position.y=.03;
 g.add(sh,cs,r.root);scene.add(g);const y0=gY(x,z);g.position.set(x,y0,z);
 const a={g,r,o,x0:x,z0:z,y0,t0,sh,cs,keys};mkArms(a);sunify(r.root);acts.push(a);return a}

// ---- TEST: Bulut's milk wagon in profile, the driver falls asleep at 1.0 s ----
const WD=Object.assign(driverSpec(),{expr:'calm',coat:'#5a4632',hat:'flat',hc:'#3a3028',stache:true,skin:'#f2dcc4'});
const wag=carriage({driver:WD,milk:true});wag.g.rotation.order='YXZ';scene.add(wag.g);
[wag.driver,wag.fdrv].forEach(d=>sunify(d.root));
const zz=sleepyDriver(wag,WD);
const VIEW=(location.hash||'#wide').slice(1);
function shotAt(t){
 const v=1.6,d=v*t,s=sm1(ramp(t,.9,1.4));        // slow walk 1.6 m/s; driver dozes 0.9-1.4 s
 wag.g.position.set(-6+d,.04,-27.0);wag.g.rotation.y=0;
 wag.upd(d,t,1,zz(s));
 const wx=wag.g.position.x;
 if(VIEW==='close'){camera.position.set(wx+1.2,1.75,-23.2);camera.fov=40;camera.lookAt(wx+1.75,1.95,-27)}
 else if(VIEW==='front'){camera.position.set(wx+9,1.3,-24.5);camera.fov=50;camera.lookAt(wx+2,1.5,-27)}
 else{camera.position.set(wx+1.6,1.3,-16.0);camera.fov=50;camera.lookAt(wx+1.6,1.6,-27)}
 camera.updateProjectionMatrix();camera.projectionMatrix.elements[9]=0;camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();camera.updateMatrixWorld();
 wag.view(camera);
 pm.uniforms.cNear.value=.3;pm.uniforms.focus.value=VIEW==='close'?4:11;pm.uniforms.range.value=45;
}
window.__K={sleepyDriver,drawHead,driverSpec,spec,buildPerson,buildSide,modelT,carriage,limbMesh,mittenMesh};
