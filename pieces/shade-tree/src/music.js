 // piano and low strings, 90 bpm in three, C minor that opens into E flat
 const Q=60/90,V3=[[36,[60,63,67,72]],[44,[60,63,68,72]],[39,[58,63,67,70]],[43,[59,62,67,71]]];
 const waltz=(a,b,v,o={})=>{let k=0;for(let t=a;t<b-.05;t+=Q/2,k++){const bar=Math.floor(k/6)%4,s=k%6,[r,c]=V3[bar];if(!s){keysy(r,t,1.5*v,2.4);bass(r,t,1.2,.6*v);str(c.slice(0,3).map(m=>m-12),t,Math.min(Q*3,b-t),v*(o.str||.9),o.big?2600:1300);if(o.big){taiko(t,1.1);horn(c[3]-12,t,Q*2.6,1.1)}}
   keysy(c[[0,2,3,1,2,3][s]],t,(s%2?.6:.95)*v);if(o.mel&&s%2===0)keysy(c[[3,2,1][s/2]]+12,t,.8*v);if(o.big){if(s===4)clap(t,1);if(s===2||s===5)taiko(t,.7,95);spic(c[s%3],t,.8);hat(t,.3)}else if(o.dr&&!s)taiko(t,.9,55)}};
 waltz(0,PLANT-.05,1.1,{dr:1});waltz(PLANT,CUP-.05,.95,{});drone(36,CUP,3.4,1.2);beat(CUP+.2,CUP+2.5,.72);[67,63,60].forEach((m,i)=>keysy(m,CUP+i*.8,1));[63,67,72,75].forEach((m,i)=>keysy(m,CUP+2.5+i*.2,1.1));
 for(let t=STORM,k=0;t<Y10-.1;t+=Q/4,k++){spic([36,36,43,36,44,36,43,39][k%8]+12,t,.95);if(k%8===0||k%8===3||k%8===6)taiko(t,1.25,k%8?85:55);if(k%16===0)horn([48,51,50,55][k/16%4],t,1,1.2);if(k%4===0)clap(t,k%8===4?1:.001)}drone(36,STORM,3.6,1.4);
 waltz(Y10,Y30-.05,1,{mel:1});waltz(Y30,LEAVE-.05,.9,{mel:1,dr:1});
 [[36,[60,63,67]],[44,[60,63,68]],[43,[59,62,67]]].forEach(([r,c],i)=>{const t=LEAVE+i*1.35;keysy(r,t,1.4,2.6);str(c.map(m=>m-12),t,1.4,1.2,1100);keysy(c[2]+12,t,.9,2);keysy(c[1]+12,t+.67,.7,2)});beat(LEAVE+1.8,LEAVE+3.8,.95);
 riser(GROW-.6,GROW,.5);osc('sine',95,GROW,.001,1,2,.2,30);waltz(GROW,KID-.05,1.2,{big:1,str:1.7,mel:1});
 waltz(KID,DUR-1,1.05,{str:1.4,mel:1,dr:1});[48,55,60,64,67,72].forEach((m,i)=>keysy(m,DUR-1+i*.05,1.1,1.4));
 // effects
 const scr=(t,v=1)=>noise('bandpass',2600,1.2,t,.02,.12,.35*v,.05,1500),st=(t,v=1)=>{noise('bandpass',900,.8,t,.003,.07,.7*v,.05,400);noise('lowpass',300,.7,t,.002,.08,.7*v)};
 noise('lowpass',420,.6,0,.1,32,.12,.1);for(let i=0;i<9;i++)for(const f of[260,330,215])osc('sawtooth',f*(1+rnd('lg',i,f)*.2),.05+i*.24+rnd('lh',i,f)*.06,.01,.09,.16,.2,f*.8);
 for(const c of[PLANT,CUP,STORM,Y10,Y30,LEAVE,GROW,KID]){scr(c,2);scr(c+.07,1.4)}for(let t=PLANT;t<CUP;t+=.24)st(t,.35);st(PLANT+1.15,1.4);for(let t=PLANT+1.6;t<PLANT+3.2;t+=.15)osc('sine',900+rnd('dr',t)*500,t,.002,.06,.25,.3,500);osc('sine',1300,CUP+2.5,.002,.18,.7,.6,520);
 noise('bandpass',620,.7,STORM,.4,3.3,1.1,.2,900);noise('highpass',2600,.6,STORM,.3,3.3,.45,.1);for(let t=STORM;t<STORM+.7;t+=.15)st(t,1);for(let t=Y10;t<Y30;t+=.3)st(t,.35);for(const t of[LEAVE+1.2,KID+.85])noise('bandpass',1200,.8,t,.04,.3,.9,.2,600);for(let t=LEAVE+1.85;t<LEAVE+3.1;t+=.42){st(t,1);tap(t+.15,1)}noise('bandpass',500,.6,LEAVE+1.5,.5,2,.4,.2);
 for(let t=GROW;t<GROW+2.8;t+=.09)noise('bandpass',1800+rnd('gw',t)*2400,1.4,t,.005,.07,.4,.1);for(let i=0;i<8;i++)osc('sine',2400+rnd('bd',i)*900,GROW+2.6+i*.33,.01,.1,.12,.4,3300);st(KID+2,1.2);[72,76,79].forEach((m,i)=>osc('sine',n(m),KID+3+i*.12,.01,.4,.3,.5));
