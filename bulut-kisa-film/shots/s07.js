const SHOT_LEN=2.9;
const cop=trafficCop(COPX,COPZ,[{t:.85,o:{expr:'glad'}}],[{t:0,r:ARM.signUp,l:ARM.hang},{t:.15,r:ARM.signUp,l:ARM.hang},{t:.6,r:ARM.signUp,l:ARM.toHat},{t:.75,r:ARM.signUp,l:ARM.toHat},{t:1.5,r:ARM.signUp,l:ARM.hatChest}]);
function shotAt(t){
 const u=t<.7?.5*ramp(t,.15,.7):.5+.5*ramp(t,.7,1.5);cop.upd(t,1,u);
 const k=sm1(t/2.9);setCam(V3(COPX-2.1+.5*k,1.0,COPZ+4.0-.7*k),V3(COPX,1.95,COPZ),48-6*k);
 faceActors();dof(4.2,30);
}
