 // arcade metal: 160 bpm, driven bass under square-wave runs, E minor
 const B16=60/160/4,AR=[[40,[64,67,71,76]],[36,[64,67,72,76]],[38,[62,66,69,74]],[35,[63,66,71,75]]];
 const arc=(a,b,o={})=>{let k=0;const v=o.v||1;for(let t=a;t<b-.02;t+=B16,k++){const s=k%16,[r,c]=AR[Math.floor(k/16)%4];
   if(o.boss?s%4===0||s===14||s===6:s===0||s===6||s===8)kick(t,1.1*v);if(s===4||s===12)clap(t,1.5*v);if(s%2===0)hat(t,.6*v);
   if(s%2===0||o.boss)reese(r+(s===14?-1:s===10?3:0),t,B16*(o.boss?.9:1.7),.9*v);if(!s)bass(r-12+12,t,.3,.9*v);
   const m=c[[0,2,1,3,2,1,3,2][k%8]]+(o.hi?12:0);chip(m,t,B16*.9,1.15*v);if(o.big&&s%4===0)chip(c[(k/4)%4|0]+12,t,B16*3.6,1.5,'sawtooth')}};
 for(let i=0;i<8;i++)keysy([64,67,71,76,75,71,67,63][i],i*.25,1);drone(40,0,2.1,1.4);bass(28,0,1.6,1);
 arc(LV1,4,{v:1});drone(40,4,2.2,1.6);bass(28,4,1.4,1);beat(4.6,6.1,.7);[64,67,71,76].forEach((m,i)=>chip(m+12,GIVE1+.6+i*.07,.2,1.6));
 arc(GIVE1+1.4,BOSS,{hi:1});riser(BOSS-1,BOSS,.5);arc(BOSS,SMASH,{boss:1,v:1.1});bass(28,SMASH,1.8,1.2);
 drone(40,SMASH+.3,FALLEN-SMASH,1.4);beat(14.9,17.9,.7);for(let i=0;i<11;i++)keysy([64,67,71,76,75,71,67,63,64,67,71][i],LASTG-1.7+i*.27,1.1);
 bass(28,FALLEN,2.2,1.3);drone(39,FALLEN,2.5,1.7);[64,63,59,56,52].forEach((m,i)=>chip(m,OVER+i*.2,.3,1.6));
 [76,79,83,88].forEach((m,i)=>chip(m,EXIT+i*.08,.3,1.3));str([52,59,64],EXIT+1.1,1.1,1.3);
 arc(PAY,BACKT-.05,{v:.85});riser(PAY+.8,BACKT-.02,1);bass(28,BACKT,1.6,1.3);arc(BACKT,WIN,{big:1,hi:1,v:1.1});
 [[40,[64,68,71,76]],[45,[64,69,73,76]],[40,[64,68,71,76]]].forEach(([r,c],i)=>{const t=WIN+i*1.12;for(let k=0;k<12;k++){const u=t+k*B16;if(u>DUR-.3)break;chip(c[[0,2,1,3][k%4]]+12,u,B16*.9,1.2);reese(r,u,B16*.9,k%2?.6:1);if(k%4===0)kick(u,1.1);if(k%8===4)clap(u,1.3);hat(u,.4)}chip(c[3]+12,t,1,1.7,'sawtooth');bass(r-12,t,.9,1)});
 // effects: bleeps that belong to the machine
 const bl=(a,b,t,d,v=1)=>osc('square',a,t,.002,d,.28*v,.08,b),boom=(t,v=1)=>{noise('lowpass',1400,.6,t,.001,.4,1.3*v,.2,90);bl(300,40,t,.3,v)};
 noise('lowpass',300,.6,0,.1,30,.14,.1);bl(500,1000,.6,.12);for(let t=LV1;t<DUR;t+=.21)if((t<4)||(t>RUN&&t<BOSS)||(t>EXIT&&t<EXIT+.6))bl(170,120,t,.03,.5);
 for(const t of[4,...BLK,SMASH])boom(t,1.2);bl(400,90,4.2,.4);[523,659,784,1046].forEach((f,i)=>bl(f,f,GIVE1+.6+i*.07,.08,1.1));for(let i=0;i<4;i++)bl(i%2?520:390,i%2?520:390,BOSS+i*.33,.22,1.1);boom(BOSS+.6,1.1);bl(1800,200,SMASH-.4,.4,1);for(const t of[15.2,15.7,16.2])bl(700,700,t,.04,.7);[523,659,784].forEach((f,i)=>bl(f,f,LASTG+.55+i*.07,.1,1));
 bl(300,50,FALLEN+.1,.8,1.2);for(let t=PAY;t<BACKT-.1;t+=.1)bl(988+rnd('cb',t)*300,1319,t,.05,.6);for(let i=0;i<9;i++)bl(440,440,PAY+i*(BACKT-PAY)/9,.06,1);boom(BACKT,1.3);[523,659,784,1046,1318].forEach((f,i)=>bl(f,f,BACKT+.3+i*.08,.14,1.1));[784,988,1175,1568].forEach((f,i)=>bl(f,f,WIN+.9+i*.08,.2,1));
