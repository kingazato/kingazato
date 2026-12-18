const SHOT_LEN=5.8;
const wag=mkWagon();
function shotAt(t){
 const d=1.5*t,zw=6-d;wag.g.position.set(-4.4,.04,zw);wag.g.rotation.y=Math.PI/2;wag.upd(d,t,1,wag.zz(0));
 const zh=zw-5.3,u=sm1(ramp(t,1.3,4.2));
 setCam(lerp3(V3(-.9,1.95,zh+.4),V3(4.6,1.35,zw-2.0),u),lerp3(V3(-4.4,2.0,zh),V3(-4.4,1.55,zw-2.4),u),36+16*u);
 wag.view(camera);dof(3.6+6*u,40);
}
