const SHOT_LEN=6.4;
const wag=mkWagon();
function shotAt(t){
 const d=1.5*t,wx=-62+d;wag.g.position.set(wx,.04,LANE_Z);wag.g.rotation.y=0;
 const s=sm1(ramp(t,.9,1.5));wag.upd(d,t,1,wag.zz(s));
 const u=sm1(ramp(t,2.9,4.6));
 setCam(lerp3(V3(wx+1.1,1.78,-27.6),V3(wx+7.2,1.0,-24.0),u),lerp3(V3(wx+1.7,1.98,LANE_Z),V3(wx+3.6,1.75,LANE_Z),u),40+12*u);
 wag.view(camera);dof(3.8+4*u,40);
}
