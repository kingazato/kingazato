// ---------- score (synthesized) ----------
window.renderAudioWav=async()=>{const SR=48000,C=new OfflineAudioContext(2,DUR*SR,SR),M=C.createGain();
 const comp=C.createDynamicsCompressor();comp.threshold.value=-9;comp.ratio.value=6;comp.attack.value=.002;comp.release.value=.15;M.connect(comp);
 {const eq=(ty,f,g,q=.8)=>{const b=C.createBiquadFilter();b.type=ty;b.frequency.value=f;b.gain.value=g;b.Q.value=q;return b},c=new Float32Array(4096);for(let i=0;i<4096;i++){const x=(i/2048-1)*1.45;c[i]=.9*Math.tanh(x+.15*x*x*x)}
  const cl=C.createWaveShaper();cl.curve=c;cl.oversample='4x';[eq('highpass',32,0),eq('peaking',260,-4),eq('lowshelf',90,-2.5),eq('peaking',2800,9,.6),eq('highshelf',6000,8),cl,C.destination].reduce((a,b)=>(a.connect(b),b),comp)}let BUS=M;
 const nb=C.createBuffer(1,SR*4,SR),nd=nb.getChannelData(0);for(let i=0,h=1234567;i<nd.length;i++){h=(Math.imul(h,1664525)+1013904223)>>>0;nd[i]=h/2147483648-1}
 const ir=C.createBuffer(2,SR*2.2,SR);for(let c=0;c<2;c++){const q=ir.getChannelData(c);for(let i=0,h=99+c*7;i<q.length;i++){h=(Math.imul(h,1664525)+1013904223)>>>0;q[i]=(h/2147483648-1)*Math.pow(1-i/q.length,3)}}
 const rv=C.createConvolver();rv.buffer=ir;const rg=C.createGain();rg.gain.value=.5;rv.connect(rg);rg.connect(M);
 const env=(at,a,d,v,wet=0)=>{const e=C.createGain();e.gain.setValueAtTime(0,at);e.gain.linearRampToValueAtTime(v,at+a);e.gain.exponentialRampToValueAtTime(.0001,at+a+d);e.connect(BUS);if(wet){const w=C.createGain();w.gain.value=wet;e.connect(w);w.connect(rv)}return e};
 const osc=(ty,f,at,a,d,v,wet,f2)=>{const o=C.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,at);if(f2)o.frequency.exponentialRampToValueAtTime(f2,at+a+d);o.connect(env(at,a,d,v,wet));o.start(at);o.stop(at+a+d+.05)};
 const noise=(ft,f,q,at,a,d,v,wet,f2)=>{const s=C.createBufferSource();s.buffer=nb;s.loop=true;const b=C.createBiquadFilter();b.type=ft;b.frequency.setValueAtTime(f,at);if(f2)b.frequency.exponentialRampToValueAtTime(f2,at+a+d);b.Q.value=q;s.connect(b);b.connect(env(at,a,d,v,wet));s.start(at,(at*.37)%3);s.stop(at+a+d+.05)};
 const n=m=>440*Math.pow(2,(m-69)/12);
 const wood=(t,v=1)=>{v*=.6;noise('bandpass',1500,1.5,t,.001,.06,.9*v,.1);osc('triangle',260,t,.001,.09,.5*v,.1,150)};
 const stone=(t,v=1)=>{v*=.75;osc('sine',95,t,.002,.35,.7*v,.15,42);noise('lowpass',900,.7,t,.002,.16,.8*v,.2)};
 const tap=(t,v=1)=>{osc('triangle',310,t,.001,.09,.25*v,.3);osc('sine',523,t,.001,.1,.1*v,.3);noise('highpass',3000,.7,t,.001,.03,.2*v)};
 const crack=(t,v=1)=>{for(let i=0;i<4;i++)noise('bandpass',900+i*700,1,t+i*.022,.001,.08,.7*v,.2);osc('sawtooth',180,t,.001,.12,.25*v,.1,60)};
 const thunder=(t,v=1)=>{noise('highpass',1200,.5,t,.001,.18,.9*v,.5);noise('lowpass',420,.6,t+.02,.02,2,1.3*v,.4,70);osc('sine',62,t,.005,1.1,.9*v,0,28)};
 let pluck=(m,t,v,d=.5)=>{osc('triangle',n(m),t,.004,d,v,.4);osc('sine',n(m+12),t,.004,d*.5,v*.35,.4)};
 let pad=(ms,t,d,v)=>ms.forEach((m,i)=>{for(const k of[-4,4]){const o=C.createOscillator(),f=C.createBiquadFilter(),e=C.createGain();o.type='sawtooth';o.frequency.value=n(m);o.detune.value=k;f.type='lowpass';f.frequency.value=750;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+Math.min(.5,d*.3));e.gain.setValueAtTime(v,t+d*.75);e.gain.linearRampToValueAtTime(0,t+d);o.connect(f);f.connect(e);e.connect(BUS);const w=C.createGain();w.gain.value=.4;e.connect(w);w.connect(rv);o.start(t);o.stop(t+d)}});
 // ---- music: phonk: cowbell riff, driven 808, four on the floor, 16 steps per 2 s bar ----
 const DUCK=C.createGain(),DR=C.createGain(),SH=C.createWaveShaper(),B8=C.createGain();const SAT=C.createWaveShaper(),SG=C.createGain();{const c=new Float32Array(2048);for(let i=0;i<2048;i++)c[i]=Math.tanh((i/1024-1)*3.2);SAT.curve=c}SAT.oversample='2x';SG.gain.value=.62;DUCK.connect(SAT);DR.connect(SAT);SAT.connect(SG);SG.connect(M);DR.gain.value=.75;
 {const c=new Float32Array(1024);for(let i=0;i<1024;i++)c[i]=Math.tanh((i/512-1)*7);SH.curve=c;B8.connect(SH);const g8=C.createGain();g8.gain.value=.3;SH.connect(g8);g8.connect(DUCK);
  const G=C.createWaveShaper(),k=new Float32Array(2048),bp=C.createBiquadFilter(),gg=C.createGain();for(let i=0;i<2048;i++){const x=(i/1024-1)*26;k[i]=Math.max(-1,Math.min(1,x+.25))}G.curve=k;G.oversample='4x';bp.type='bandpass';bp.frequency.value=850;bp.Q.value=.35;gg.gain.value=.42;B8.connect(G);G.connect(bp);bp.connect(gg);gg.connect(DUCK)}
 const on=(bus,f)=>{BUS=bus;f();BUS=M};
 let kick=(t,v=1)=>{on(DR,()=>{osc('sine',340,t,.0005,.05,1.1*v,0,70);osc('sine',150,t,.0005,.22,1.25*v,0,46);osc('square',1800,t,.0005,.012,.5*v,0,300);noise('highpass',3200,.7,t,.0005,.014,1.1*v)});DUCK.gain.setValueAtTime(.18,t);DUCK.gain.linearRampToValueAtTime(1,t+.13)};
 let clap=(t,v=1)=>on(DR,()=>{for(const k of[0,.009,.019])noise('bandpass',2300,.7,t+k,.0005,k===.019?.15:.018,1.9*v,.18);noise('highpass',5200,.6,t,.0005,.11,1.1*v,.1);osc('triangle',330,t,.0005,.07,.9*v,0,170)});
 let hat=(t,v=1,o=0)=>on(DR,()=>{noise('highpass',7600,.8,t,.0005,o?.15:.035,1.35*v);noise('bandpass',10500,2,t,.0005,o?.1:.025,.8*v)});
 let bass=(m,t,d,v=1,to)=>on(B8,()=>{osc('sine',n(m),t,.004,d,.8*v,0,to&&n(to));osc('triangle',n(m+12),t,.004,d*.6,.2*v,0,to&&n(to+12))});
 const CBF=C.createBiquadFilter();CBF.type='bandpass';CBF.frequency.value=2700;CBF.Q.value=.45;{const D=C.createWaveShaper(),c=new Float32Array(2048),o=C.createGain();for(let i=0;i<2048;i++)c[i]=Math.tanh((i/1024-1)*6);D.curve=c;D.oversample='4x';o.gain.value=.5;CBF.connect(D);D.connect(o);o.connect(DUCK)}{const w=C.createGain();w.gain.value=.12;CBF.connect(w);w.connect(rv)}
 let bell=(m,t,v,d=.3)=>{v*=2.6;for(const[q,k]of[[1,1],[1.482,.8]]){const o=C.createOscillator(),e=C.createGain();o.type='square';o.frequency.value=n(m)*q;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v*k,t+.001);e.gain.exponentialRampToValueAtTime(v*k*.32,t+.035);e.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(e);e.connect(CBF);o.start(t);o.stop(t+d+.02)}};
 let lead=(m,t,d,v)=>{v*=2;for(const k of[-7,7]){const o=C.createOscillator(),f=C.createBiquadFilter(),e=C.createGain();o.type='sawtooth';o.frequency.value=n(m);o.detune.value=k;f.type='lowpass';f.frequency.setValueAtTime(5200,t);f.frequency.exponentialRampToValueAtTime(1100,t+d);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.008);e.gain.setValueAtTime(v,t+d*.6);e.gain.linearRampToValueAtTime(0,t+d);o.connect(f);f.connect(e);e.connect(DUCK);const w=C.createGain();w.gain.value=.35;e.connect(w);w.connect(rv);o.start(t);o.stop(t+d+.02)}};
 let riser=(a,b,v)=>on(M,()=>{const s=C.createBufferSource(),f=C.createBiquadFilter(),e=C.createGain();s.buffer=nb;s.loop=true;f.type='bandpass';f.Q.value=1.4;f.frequency.setValueAtTime(300,a);f.frequency.exponentialRampToValueAtTime(7000,b);e.gain.setValueAtTime(.001,a);e.gain.exponentialRampToValueAtTime(v,b);e.gain.linearRampToValueAtTime(0,b+.02);s.connect(f);f.connect(e);e.connect(M);s.start(a);s.stop(b+.05);
   const o=C.createOscillator(),g2=C.createGain();o.type='sawtooth';o.frequency.setValueAtTime(110,a);o.frequency.exponentialRampToValueAtTime(880,b);g2.gain.setValueAtTime(.001,a);g2.gain.exponentialRampToValueAtTime(v*.16,b);g2.gain.linearRampToValueAtTime(0,b+.02);o.connect(g2);g2.connect(M);o.start(a);o.stop(b+.05)});
 const ROOT=[33,33,29,28],CH=[[57,60,64],[57,60,64],[53,57,60],[52,56,59]];
 const HOOK=[81,0,0,81,0,0,84,0,81,0,79,0,76,0,79,0, 81,0,0,81,0,0,84,0,86,0,84,0,81,0,79,0,
  77,0,0,77,0,0,81,0,84,0,81,0,77,0,76,0, 76,0,0,76,0,0,80,0,83,0,82,0,80,0,76,80];     // 16ths over four bars
 const NM=window.SFX_ONLY;                                                  // true: effects only, room for a library song
 // slowed electro lead: wide detuned saws that glide in and sag like tape, driven, long tail
 const EB=C.createGain(),ES=C.createWaveShaper(),EG=C.createGain(),EW=C.createGain();{const c=new Float32Array(2048);for(let i=0;i<2048;i++)c[i]=Math.tanh((i/1024-1)*4);ES.curve=c}ES.oversample='4x';EG.gain.value=.3;EW.gain.value=.16;EB.connect(ES);ES.connect(EG);EG.connect(DUCK);ES.connect(EW);EW.connect(rv);
 let LAST=0;let syn=(m,t,d,v=1)=>{const f=C.createBiquadFilter(),e=C.createGain(),from=LAST||m;LAST=m;f.type='lowpass';f.Q.value=3;f.frequency.setValueAtTime(7500,t);f.frequency.exponentialRampToValueAtTime(2200,t+d);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.17*v,t+.004);e.gain.setValueAtTime(.15*v,t+d*.7);e.gain.linearRampToValueAtTime(0,t+d);
   for(const[k,c,ty]of[[0,-16,'sawtooth'],[0,0,'square'],[0,16,'sawtooth'],[-12,5,'sawtooth']]){const o=C.createOscillator();o.type=ty;o.detune.setValueAtTime(c,t);o.detune.linearRampToValueAtTime(c-28,t+d);o.frequency.setValueAtTime(n(from+k),t);o.frequency.exponentialRampToValueAtTime(n(m+k),t+.035);o.connect(f);o.start(t);o.stop(t+d+.02)}f.connect(e);e.connect(EB)};
 // chopped voice-like stab: a saw through two vowel formants
 let chop=(m,t,d=.11,v=1,ah=1)=>{for(const[fr,g0]of ah?[[760,1],[1250,.8],[2700,.4]]:[[430,1],[2050,.7],[2800,.4]]){const o=C.createOscillator(),f=C.createBiquadFilter(),e=C.createGain();o.type='sawtooth';o.frequency.setValueAtTime(n(m)*1.06,t);o.frequency.exponentialRampToValueAtTime(n(m),t+.03);f.type='bandpass';f.frequency.value=fr;f.Q.value=7;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(1.1*v*g0,t+.004);e.gain.setValueAtTime(.9*v*g0,t+d*.6);e.gain.linearRampToValueAtTime(0,t+d);o.connect(f);f.connect(e);e.connect(DUCK);const w=C.createGain();w.gain.value=.25;e.connect(w);w.connect(rv);o.start(t);o.stop(t+d+.02)}};
 if(NM)kick=clap=hat=bass=bell=lead=riser=pad=pluck=syn=chop=()=>{};
 // low, sparse riff: minor with the flat second and the tritone, nothing above the middle of the keyboard
 const HK2=[[42,5],0,0,0,0,0,[42,2],0,[43,4],0,0,0,[42,3],0,0,0, [42,5],0,0,0,0,0,[45,2],0,[48,4],0,0,0,[47,2],0,[43,2],0,
  [38,5],0,0,0,0,0,[38,2],0,[42,4],0,0,0,[45,3],0,0,0, [37,5],0,0,0,0,0,[43,2],0,[42,4],0,0,0,[41,2],0,[43,2],0];
 // reese: two octaves of beating saws behind a slowly opening filter
 let reese=(m,t,d,v=1)=>{const f=C.createBiquadFilter(),e=C.createGain();f.type='lowpass';f.Q.value=5;f.frequency.setValueAtTime(380,t);f.frequency.exponentialRampToValueAtTime(3400,t+Math.min(.12,d*.4));f.frequency.exponentialRampToValueAtTime(900,t+d);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.2*v,t+.006);e.gain.setValueAtTime(.18*v,t+d*.75);e.gain.linearRampToValueAtTime(0,t+d);
   for(const[k,c]of[[0,-22],[0,19],[12,-9],[12,13],[7,4]]){const o=C.createOscillator(),q=C.createGain();q.gain.value=k===7?.35:k?.6:1;o.type='sawtooth';o.detune.value=c;o.frequency.value=n(m+k);o.connect(q);q.connect(f);o.start(t);o.stop(t+d+.02)}f.connect(e);e.connect(EB)};
 // low choir-like drone, minor second and tritone inside
 let drone=(m,t,d,v=1)=>{for(const[k,g0]of[[0,1],[1,.35],[6,.4],[12,.5]])for(const c of[-8,8]){const o=C.createOscillator(),f=C.createBiquadFilter(),e=C.createGain();o.type='sawtooth';o.detune.value=c;o.frequency.value=n(m+k);f.type='bandpass';f.frequency.value=430;f.Q.value=1.6;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.09*v*g0,t+Math.min(.3,d*.3));e.gain.setValueAtTime(.09*v*g0,t+d*.8);e.gain.linearRampToValueAtTime(0,t+d);o.connect(f);f.connect(e);e.connect(DUCK);e.connect(rv);o.start(t);o.stop(t+d+.02)}};
 // struck iron, inharmonic and dark
 let iron=(t,v=1)=>on(DR,()=>{for(const[f,q]of[[196,1],[311,.7],[523,.45],[857,.25]])osc('triangle',f,t,.001,.45,.3*v*q,.5,f*.985);noise('bandpass',1700,1,t,.0005,.05,.8*v,.3)});
 if(NM)reese=drone=iron=()=>{};
 {const L0=lead;bell=(m,t,v,d=.3)=>reese(m-36,t,Math.min(d,.3),v*4);lead=(m,t,d,v)=>L0(m-12,t,d,v)}      // one-off fills drop into the same low register
 const groove=(a,b,o={})=>{for(let k=Math.round(a*8);k<Math.round(b*8);k++){const t=k/8,st=k%16,bar=Math.floor(k/16)%4,R=ROOT[bar];
   if(st===0||st===6||st===10||(o.busy&&st===3)||(o.big&&(st===13||st===14)))kick(t,st===0?1.25:1);          // half-time stomp
   if(st===8){clap(t,1.9);on(DR,()=>noise('lowpass',1800,.6,t,.001,.32,1.1,.5));iron(t,.8)}                    // one huge backbeat
   if(o.big&&st===4)clap(t,.7);
   if(st%2===0)hat(t,st%4?.55:.8);if(o.busy&&st>=12)hat(t+.0625,.45);if(bar===3&&st===15)for(const q of[0,.0417,.0833])hat(t+q,.7);
   if(st===0)bass(R,t,.72,1);if(st===6)bass(R,t,.4,1);if(st===10)bass(R,t,.5,1,ROOT[(bar+1)%4]);
   const h=HK2[k%64];if(h)reese(h[0]+(3),t,h[1]*.125,o.big?1.35:1.05);if(o.big&&st===12)iron(t,.5);
   if(st===0)drone(R+12,t,Math.min(2,b-t),o.big?1.3:1)}};
 const pulse=(a,b,r,v=1)=>{for(let t=a;t<b-.05;t+=.5){kick(t,.7*v);kick(t+.19,.45*v);bass(r,t,.42,.85*v);hat(t+.25,.5*v)}};
 kick(0,1.1);groove(0,6);                                                         // hook and beat from the first frame
 osc('sawtooth',220,6.0,.002,.5,.16,.2,40);                                    // the beat trips with the plank
 for(let k=0;k<8;k++){hat(6.5+k*.25,.7);if(k%4===0)bass(33,6.5+k*.25,.5,.6)}[81,81,84,79].forEach((m,i)=>bell(m,6.5+i*.5,.12,.4));riser(7.4,8.5,.22);
 groove(8.5,12,{busy:1,hv:.28});                                       // back in, harder
 riser(11,13,.55);for(let k=0;k<8;k++)clap(12+k*.125*(k<4?1:1),.35+k*.08);bass(33,12,.9,.8,45);on(DUCK,()=>pad([57,60,64,69],12,1,.05));
 for(let k=0;k<9;k++){const t=13+k*.25;kick(t,k%2?.7:1);hat(t,.8);hat(t+.125,.8);if(k%4===2)clap(t);bass(k<4?33:k<8?34:32,t,.22);if(k<8){const m=[81,82,81,80][k%4]+(k>3?3:0);bell(m,t,.26);bell(m,t+.125,.18);lead(m-12,t,.2,.07)}}  // the chase
 // the fall: heartbeat only, then a reversed swell into the catch
 for(const t of[15.75,15.97,16.5,16.72,17.1,17.25])osc('sine',58,t,.005,.17,.55,0,40);riser(16.1,17.44,.34);
 osc('sine',110,CATCH,.001,.9,2.2,.2,36);noise('lowpass',2600,.6,CATCH,.001,.3,2,.4);[45,57,60,64,69].forEach(m=>NM||osc('sawtooth',n(m),CATCH,.003,.6,.24,.5));
 pulse(15.75,17.3,33,.8);for(let k=0;k<5;k++)hat(17.75+k*.2,.35+.1*k);
 // the slip: everything stops, a falling tone, one deep boom out of the fog
 osc('sine',700,SLIP,.02,1.3,.16,.5,70);osc('sine',70,SLIP+1.35,.004,1.4,1,.5,26);noise('lowpass',300,.6,SLIP+1.35,.005,1,.7,.5,60);
 noise('highpass',2500,.4,19,2,4.5,.04,0);
 // the same hook, slow and alone
 pulse(20.75,23,33,.9);[[20.75,81],[21.125,81],[21.5,84],[22,81],[22.25,79],[22.5,76]].forEach(([t,m])=>bell(m,t,.2,.35));
 for(let k=0;k<8;k++){const t=23+k*.25;kick(t,.4+k*.07);if(k>3)clap(t+.125,.2+k*.05)}riser(23,25,.5);on(DUCK,()=>pad([53,57,60,64],23,2,.045));
 groove(25,32.5,{big:1,busy:1,hv:.3});on(DR,()=>noise('highpass',4500,.5,25,.002,1.6,.45,.3));osc('sine',90,25,.002,.9,.9,.1,32);     // the drop: stone after stone
 riser(31.5,33,.4);
 [[33,45,[57,60,64,69]],[34,41,[57,60,65,69]],[35.4,45,[57,64,69,72,76]]].forEach(([t,b,c])=>{kick(t,1);clap(t,.7);bass(b-12,t,1.1);c.forEach(m=>{lead(m,t,.8,.05)});noise('highpass',5000,.5,t,.002,1,.22,.3)});
 [[36,81],[36.375,81],[36.75,84],[37,81],[37.25,79],[37.5,76]].forEach(([t,m])=>bell(m,t,.24,.35));[36,36.5,37].forEach(t=>{bass(33,t,.4,.7);kick(t,.7)});for(let k=0;k<6;k++)hat(36+k*.25,.6);
 // effects
 PT.forEach(t=>wood(t));wood(8.23,1.1);ST.forEach((t,i)=>{stone(t,i>4?.8:1);if(i<5){tap(t+.4);tap(t+.75)}});
 for(let i=0;i<5;i++){const t=4.4+i*.27;osc('square',430-i*22,t,.01,.1,.07,.1,300-i*14)}
 crack(6.03,1.1);osc('sine',900,6.1,.01,.35,.12,.1,220);
 noise('bandpass',420,.8,9.6,3.2,3,.35,.1,800);noise('bandpass',900,.7,12,1,3,.32,.1,500);
 thunder(13,.95);thunder(14.3,.55);thunder(15.1,.5);thunder(26.4,.12);
 for(let i=13;i>=2;i--)crack(PB(i),i>=8?.6:.16);for(let k=0;k<8;k++)noise('lowpass',500,.7,RUN0+k*.15*1.0+.05,.001,.05,.5);
 crack(32.9,.5);crack(33.15,.5);osc('square',90,33.45,.002,.12,.08,.2);noise('bandpass',900,.8,12.4,.4,.15,.25,0,2400);
 const B=await C.startRendering(),L=B.getChannelData(0),R=B.getChannelData(1);let pk=0;for(let i=0;i<L.length;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));const G=.89/pk,out=new DataView(new ArrayBuffer(44+L.length*4));
 const w=(o,s)=>[...s].forEach((c,i)=>out.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');out.setUint32(4,36+L.length*4,true);w(8,'WAVEfmt ');out.setUint32(16,16,true);out.setUint16(20,1,true);out.setUint16(22,2,true);out.setUint32(24,SR,true);out.setUint32(28,SR*4,true);out.setUint16(32,4,true);out.setUint16(34,16,true);w(36,'data');out.setUint32(40,L.length*4,true);
 const fade=i=>Math.min(1,(L.length-i)/(SR*.25));for(let i=0;i<L.length;i++){out.setInt16(44+i*4,L[i]*G*fade(i)*32767,true);out.setInt16(46+i*4,R[i]*G*fade(i)*32767,true)}
 const u=new Uint8Array(out.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
if(!location.search.includes('export')){const t0=performance.now(),f=()=>{renderFrame(((performance.now()-t0)/1000)%DUR);requestAnimationFrame(f)};f()}
