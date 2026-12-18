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
