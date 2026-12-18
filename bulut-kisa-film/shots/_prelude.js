// ---- Bulut world layout (same in every shot): cross street lanes along x, far lane z -31.2; the wagon stops with the horse's muzzle at x ~ -11.4 ----
const LANE_Z=-31.2,X_STOP=-17,COPX=-1.5,COPZ=-27,KIDX=-11.0,KIDZ=-33.6;
const WD=Object.assign(driverSpec(),{expr:'calm',coat:'#5a4632',hat:'flat',hc:'#3a3028',stache:true,skin:'#f2dcc4'});
function mkWagon(){const w=carriage({driver:WD,milk:true});w.g.rotation.order='YXZ';scene.add(w.g);[w.driver,w.fdrv].forEach(d=>sunify(d.root));w.zz=sleepyDriver(w,WD);return w}
function mkCar(color,expr){const o=Object.assign(driverSpec(),{expr:expr||'smirk',coat:'#3a4a58',hat:'flat'}),c=modelT({color,driver:o});c.g.rotation.order='YXZ';scene.add(c.g);[c.driver,c.fdrv].forEach(d=>sunify(d.root));return c}
const KIDO=()=>mkO('kid',{coat:'#f4ecd8',shirt:'#f4ecd8',hat:'flat',hc:'#c9b48a',expr:'glad',h:1.22,turn:-1.5,glasses:false});
const KIDGIVE=[1.75,2.1,1,1];
const dof=(f,r)=>{pm.uniforms.cNear.value=.3;pm.uniforms.focus.value=f;pm.uniforms.range.value=r||40};
const camK=(K,t)=>{let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const A=K[i],B=K[i+1],u=sm1(Math.min(1,Math.max(0,(t-A[0])/(B[0]-A[0]))));setCam(lerp3(V3(...A[1]),V3(...B[1]),u),lerp3(V3(...A[2]),V3(...B[2]),u),A[3]+(B[3]-A[3])*u)};   // keys [t,[pos],[look],fov]
