// ================= SHOT: TEST traffic cop takes his helmet off, 2.6 s (deterministic: window.__t = seconds) =================
const SHOT_LEN=2.6;
const CX=-3,CZ=-27;
const cop=trafficCop(CX,CZ,[{t:1.45,o:{expr:'glad'}}],
 [{t:0,r:ARM.signUp,l:ARM.hang},{t:.8,r:ARM.signUp,l:ARM.hang},{t:1.3,r:ARM.signUp,l:ARM.toHat},{t:1.5,r:ARM.signUp,l:ARM.toHat},{t:2.2,r:ARM.signUp,l:ARM.hatChest}]);
function shotAt(t){
 const u=t<1.4?.5*ramp(t,.8,1.4):.5+.5*ramp(t,1.4,2.2);
 cop.upd(t,1,u);
 const k=sm1(t/2.6);
 setCam(V3(CX+.9-.4*k,1.35,CZ+4.6-.8*k),V3(CX,1.75,CZ),44);
 faceActors();
 pm.uniforms.cNear.value=.3;pm.uniforms.focus.value=4.2;pm.uniforms.range.value=30;
}
