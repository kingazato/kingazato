const SHOT_LEN=4.6;
const wag=mkWagon(),carA=mkCar('#9e2824','grin'),carB=mkCar('#1f3a5a','yell'),carC=mkCar('#27272d','smirk');
function shotAt(t){
 const d=1.4*t;wag.g.position.set(-25.3+d,.04,LANE_Z);wag.g.rotation.y=0;wag.upd(d,t,1,wag.zz(0));
 const a=9.5*t;carA.g.position.set(-15.5+a,.04,-23.6);carA.g.rotation.y=0;carA.upd(a,t,1,0);                 // near lane, left -> right, passes the lens at ~0.6 s
 const c=8.5*t;carC.g.position.set(3-c,.04,-26.6);carC.g.rotation.y=Math.PI;carC.upd(c,t,1,0);                // middle lane, right -> left, ~1.4 s
 const b=10*(t-1.4);carB.g.position.set(-22+b,.04,-23.6);carB.g.rotation.y=0;carB.upd(b,t,1,0);carB.g.visible=t>1.4;   // second car near lane ~2.6 s
 const u=sm1(t/4.6);setCam(V3(-8.6-4.6*u,1.25,-19.6-1.2*u),V3(-9.2-4.4*u,1.6+.15*u,LANE_Z),60-16*u);
 [wag,carA,carB,carC].forEach(v=>v.view(camera));dof(5+6*u,45);
}
