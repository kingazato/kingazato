const SHOT_LEN=5.4;
bakeryFront(-13.5,-36);
const wag=mkWagon();
const kid=actor(KIDO(),KIDX,KIDZ,[{t:4.2,o:{expr:'grin',turn:-1.5}}],0,[{t:0,r:ARM.hang,l:ARM.hang},{t:2.2,r:ARM.hang,l:ARM.hang},{t:2.8,r:ARM.hang,l:KIDGIVE},{t:5.4,r:ARM.hang,l:KIDGIVE}],{life:true});
const cube=sugarCube(kid,'l');
const CK=[[0,[-12.4,2.3,-27.4],[-13.4,3.3,-36],50],[2.0,[-11.4,1.3,-23.8],[-12.0,1.6,-33],44],[3.0,[-11.4,1.25,-24.6],[-11.8,1.55,-33],38],[5.4,[-11.2,1.25,-26.6],[-11.4,1.45,-33],33]];
function shotAt(t){
 wag.g.position.set(X_STOP,.04,LANE_Z);wag.g.rotation.y=0;wag.nod=-.22-.4*sm1(ramp(t,3.4,4.1));wag.upd(0,t+14,0,wag.zz(1));
 actUpd(kid,t);cube.follow();cube.visible=t>2.4&&t<4.15;
 camK(CK,t);faceActors();wag.view(camera);dof(t<1.5?8.6:7.5+ -2.0*ramp(t,3,5.4),35);
}
