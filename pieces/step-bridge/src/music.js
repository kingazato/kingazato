 // dark orchestra: war drums and bowed strings, D minor
 const PG=[[38,[50,57,62,65]],[34,[46,53,58,62]],[31,[43,50,55,58]],[33,[45,52,57,61]]];
 const chase=(a,b,v=1,full=0)=>{let k=0;for(let t=a;t<b-.01;t+=.125,k++){const bar=Math.floor(k/16)%4,[r,c]=PG[bar],s=k%16;spic([r+12,r+12,r+19,r+12,r+24,r+12,r+19,r+15][s%8],t,(s%4?.65:1)*v);if([0,3,6,10,12].includes(s))taiko(t,(s?.75:1.15)*v,s===10?92:66);if(full&&s%2)rim(t,.45*v);if(full&&s===8)clap(t,1.1);if(!s){bass(r,t,.8,.8*v);str(c,t,Math.min(2,b-t),v*(full?1.5:1));if(full)horn(r+24,t,.9,1.1);}if(full&&s===8)horn(r+27,t,.9,1)}};
 taiko(0,1.3);chase(0,2.05,1);
 taiko(2.1,1.5,55);str([38,50],2.1,3.5,1.2);for(let t=2.1;t<4;t+=.25)taiko(t,.4,90);taiko(4,1.2,50);str([50,57,63],4,1.6,1);beat(4.2,5.5,.7);taiko(5.55,1.4);
 chase(FIRST-.98,12.1,.85);STEPS.forEach((t,i)=>{taiko(t,1.2+i*.05,60);horn(38+[0,0,1,0,3,1,0,3,1][i],t,.4,.7)});chase(12.1,SLIP-.3,1.1,1);riser(14.4,SLIP-.02,.7);
 taiko(SLIP,1.8,45);str([38,39,50],SLIP,2.6,1.3);beat(17,20.2,.68);str([50,53,57],18.9,2,1.2);
 taiko(19,1.1);taiko(BAG,1);riser(20.4,GRAB-.02,.9);taiko(GRAB,1.8,45);clap(GRAB,1.5);chase(GRAB,UP+.1,1.15,1);
 [[50,54,57,62],[48,52,55,60],[43,50,55,59],[50,54,57,62]].forEach((c,i)=>{const t=UP+.1+i*1.6;str(c.map(v=>v+(i>1?0:0)),t,1.75,2.1,2600);horn(c[3],t,1.4,1.2);bass(c[0]-12,t,1.2,.9);taiko(t,1.2);taiko(t+.8,.8);taiko(t+1.2,.7,90);clap(t+.8,.8)});
 // effects
 const step=(t,v=1)=>{noise('lowpass',500,.7,t,.002,.1,1.1*v,.1);osc('sine',90,t,.002,.14,.8*v,0,48)};
 noise('lowpass',520,.6,0,.1,29,.2,.2);noise('bandpass',900,.5,0,.05,25.5,.1,.1);noise('lowpass',300,.6,14,3,9,.45,.1);
 for(const t of[.45,1.33])step(t,1.5);for(let t=2.2;t<3.8;t+=.09)step(t,.4);noise('bandpass',700,1,LIEAT-.1,.02,.2,.9,.2);STEPS.forEach(t=>{step(t,1.6);noise('bandpass',420,3,t+.03,.02,.16,.5,.2,300);step(t+.4,.7)});for(let t=7;t<16;t+=.21)step(t,.3);
 crack(SLIP,1.6);noise('bandpass',1500,.8,SLIP,.02,.5,1.2,.3,300);for(let t=17;t<18.6;t+=.3)step(t,.6*(1.4-(t-17)*.4));for(let t=19.1;t<20.4;t+=.16)step(t,.9);noise('bandpass',900,.8,BAG,.02,.4,.9,.2,300);noise('lowpass',900,.7,BAG+1.05,.01,.7,1,.4,200);noise('bandpass',1800,.8,GRAB,.002,.12,1.6,.2);noise('bandpass',500,1,UP-.5,.1,.5,.7,.2);step(UP+.3,1.4);tap(25.6,1.4);
