const SHOT_LEN=6.1;
const wag=mkWagon(),carA=mkCar('#b8862e','grin'),carB=mkCar('#2d5a3a','smirk');
const cop=trafficCop(COPX,COPZ,[{t:.6,o:{expr:'grump'}}],[{t:0,r:ARM.signUp,l:ARM.hang},{t:.7,r:ARM.signUp,l:ARM.hang},{t:1.0,r:ARM.signFlip,l:ARM.up},{t:1.4,r:ARM.signUp,l:ARM.up},{t:2.2,r:ARM.signUp,l:ARM.hang}]);
const TB=1.9,TS=2.7,V=1.5,X0=X_STOP-V*TB-.5*V*(TS-TB);
const ws=t=>t<TB?V*t:V*TB+V*(Math.min(t,TS)-TB)-.5*(V/(TS-TB))*Math.pow(Math.min(t,TS)-TB,2);
const CK=[[0,[-1.0,1.45,-22.4],[-1.5,1.95,-27],46],[1.35,[-1.3,1.45,-22.6],[-1.7,2.05,-27],42],[2.3,[-12.4,1.35,-23.2],[-13.2,1.6,-31.2],50],[3.5,[-12.7,1.35,-23.0],[-13.0,1.6,-31.2],48],[3.55,[-11.0,1.3,-20.0],[-11.8,1.7,-31.2],52],[6.1,[-11.6,1.3,-20.3],[-12.0,1.75,-31.2],46]];
function shotAt(t){
 const d=ws(t);wag.g.position.set(X0+d,.04,LANE_Z);wag.g.rotation.y=0;wag.upd(d,t,t<TS?Math.max(0,1-ramp(t,TB,TS)):0,wag.zz(1));
 cop.upd(t,ramp(t,.75,1.2),0);
 const a=11*(t-3.6);carA.g.position.set(-24+a,.04,-23.6);carA.g.rotation.y=0;carA.upd(a,t,1,0);carA.g.visible=t>3.55;
 const b=10*(t-4.6);carB.g.position.set(2-b,.04,-26.4);carB.g.rotation.y=Math.PI;carB.upd(b,t,1,0);carB.g.visible=t>3.55;
 camK(CK,t);faceActors();[wag,carA,carB].forEach(v=>v.view(camera));dof(t<1.5?4.6:t<3.55?8.2:11,45);
}
