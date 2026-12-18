// ================= SHOT: TEST milk wagon + sleepy driver, 2.0 s (deterministic: window.__t = seconds) =================
const SHOT_LEN=2.0;
const WD=Object.assign(driverSpec(),{expr:'calm',coat:'#5a4632',hat:'flat',hc:'#3a3028',stache:true,skin:'#f2dcc4'});
const wag=carriage({driver:WD,milk:true});wag.g.rotation.order='YXZ';scene.add(wag.g);
[wag.driver,wag.fdrv].forEach(d=>sunify(d.root));
const zz=sleepyDriver(wag,WD);
const VIEW=(location.hash||'#wide').slice(1);
function shotAt(t){
 const d=1.6*t,s=sm1(ramp(t,.9,1.4));
 wag.g.position.set(-6+d,.04,-27.0);wag.g.rotation.y=0;wag.upd(d,t,1,zz(s));
 const wx=wag.g.position.x;
 if(VIEW==='close')setCam(V3(wx+1.2,1.75,-23.2),V3(wx+1.75,1.95,-27),40);
 else if(VIEW==='front')setCam(V3(wx+9,1.3,-24.5),V3(wx+2,1.5,-27),50);
 else setCam(V3(wx+1.6,1.3,-16),V3(wx+1.6,1.6,-27),50);
 wag.view(camera);
 pm.uniforms.cNear.value=.3;pm.uniforms.focus.value=VIEW==='close'?4:11;pm.uniforms.range.value=45;
}
