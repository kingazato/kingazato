const SHOT_LEN=2.85;
const wag=mkWagon();
const cop=trafficCop(COPX,COPZ,[{t:0,o:{expr:'glad'}}],[{t:0,r:ARM.signUp,l:ARM.hatChest}]);
function shotAt(t){
 cop.upd(t,1,1);
 wag.g.position.set(X_STOP,.04,LANE_Z);wag.g.rotation.y=0;wag.nod=-.22*sm1(ramp(t,1.6,2.4));wag.upd(0,t+11,0,wag.zz(1));
 if(t<1.25){const k=t/1.25;setCam(V3(COPX+.7-.2*k,2.25,COPZ+2.6),V3(COPX+.45,2.55,COPZ),36-4*k);dof(2.4,12)}
 else{const k=sm1((t-1.25)/1.6);setCam(V3(-12.2+.3*k,1.7,-26.9),V3(-12.3+.3*k,1.85,LANE_Z),38-3*k);dof(4.0,30)}
 faceActors();wag.view(camera);
}
