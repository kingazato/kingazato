const SHOT_LEN=2.9;
const wag=mkWagon();
const P=[[mkO('woman',{expr:'shock',turn:-2.4,h:1.62}),-8.4,-34.1,.45],[mkO('man',{expr:'shock',turn:-2.4,h:1.78,hat:'bowler'}),-7.3,-34.4,.65],[mkO('elder',{expr:'shock',turn:-2.4,h:1.66}),-6.2,-34.0,.85],[mkO('man',{expr:'shock',turn:-2.4,h:1.74,hat:'flat',type:'work'}),-5.0,-34.5,.55]];
const ppl=P.map(([o,x,z,tg])=>actor(o,x,z,[{t:tg,o:{expr:'glad',turn:-2.4}}],0,[{t:0,r:ARM.hang,l:ARM.hang}],{life:true}));
function shotAt(t){
 wag.g.position.set(X_STOP,.04,LANE_Z);wag.g.rotation.y=0;wag.upd(0,t+9,0,wag.zz(1));
 for(const a of ppl)actUpd(a,t);
 const u=sm1(t/2.9);setCam(lerp3(V3(-5.4,1.3,-28.6),V3(-5.7,1.35,-29.3),u),lerp3(V3(-6.2,1.45,-34.2),V3(-6.5,1.5,-34.2),u),50-6*u);
 faceActors();wag.view(camera);dof(5.5,30);
}
