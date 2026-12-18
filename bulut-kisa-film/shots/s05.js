const SHOT_LEN=2.05;
const wag=mkWagon();
function shotAt(t){
 wag.g.position.set(X_STOP,.04,LANE_Z);wag.g.rotation.y=0;wag.upd(0,t+7,0,wag.zz(1));
 const u=sm1(t/2.05);setCam(V3(-10.2-.3*u,1.0,-27.8+.35*u),V3(-11.7,2.05,LANE_Z),40-5*u);
 wag.view(camera);dof(3.9,30);
}
