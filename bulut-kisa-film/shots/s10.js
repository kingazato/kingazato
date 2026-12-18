const SHOT_LEN=4.92;
bakeryFront(-13.5,-36);
const wag=mkWagon();
const kid=actor(KIDO(),KIDX,KIDZ,[{t:0,o:{expr:'happy',turn:-1.5}}],0,[{t:0,r:ARM.hang,l:[1.85,2.4,1,1]},{t:.6,r:ARM.hang,l:[1.65,2.0,1,1]},{t:1.2,r:ARM.hang,l:[1.85,2.4,1,1]},{t:1.8,r:ARM.hang,l:[1.65,2.0,1,1]},{t:3.6,r:ARM.hang,l:ARM.hang},{t:4.1,r:ARM.wave,l:ARM.hang}],{life:true});
// move the corner street-name pole out of the crane's path
scene.children.forEach(m=>{if(m.isMesh&&Math.abs(m.position.x+7.35)<.15&&Math.abs(m.position.z+20.4)<.15){m.position.x=-10.5;m.position.z=-21.0}});
const CK=[[0,[-10.9,1.3,-24.6],[-11.8,1.6,-32.5],44],[4.92,[-9.0,4.6,-19.5],[-11.4,1.3,-31.6],52]];
function shotAt(t){
 const go=Math.max(0,t-3.7),d=.5*.9*go*go;
 wag.g.position.set(X_STOP+d,.04,LANE_Z);wag.g.rotation.y=0;wag.nod=-.5*(1-sm1(ramp(t,.8,1.8)));wag.upd(d,t+20,Math.min(1,go*.9),wag.zz(1));
 actUpd(kid,t);
 camK(CK,t);faceActors();wag.view(camera);dof(8+6*sm1(t/4.92),50);
}
